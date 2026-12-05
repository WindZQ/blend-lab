// Blend Lab's rules, as pure functions over a plain state object: no DOM here, so
// the whole game can be driven and tested headlessly. The renderer only reads state;
// the input layer only calls these functions.

import { WORDS, ROUND_PLAN, TOTAL_ROUNDS, ROUND_SECONDS, MAX_WRONG, MAX_HINTS, HINT_COST, BASE_POINTS, MAX_TIME_BONUS, STREAK_STEP, STREAK_CAP, gradeFor } from './words.js';
import { mulberry32, draw } from './random.js';

// Build a fresh game: deal ten rounds from the plan, seeded so a seed replays the
// same game. `best` is the player's stored best score, shown on the title screen.
export function createGame(seed, best = 0) {
  const rand = mulberry32(seed);
  const deck = [];
  for (const step of ROUND_PLAN) {
    const pool = WORDS.filter((w) => w.kind === step.kind && w.tier === step.tier);
    deck.push(...draw(pool, step.count, rand));
  }
  return {
    screen: 'title',
    seed,
    best,
    deck,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    results: [],
    round: null,
  };
}

// The word entry and prompt for the round now being played.
export function currentWord(game) {
  return game.deck[game.roundIndex];
}

// Open a round: fresh timer, no guesses yet, no hints spent.
export function startRound(game) {
  const word = currentWord(game);
  game.screen = 'playing';
  game.round = {
    secondsLeft: ROUND_SECONDS,
    wrongCount: 0,
    hintsUsed: 0,
    revealed: new Set(),
    guesses: [],
    input: '',
    done: false,
    timedOut: false,
    points: 0,
  };
  return word;
}

// Start the game from the title screen: round one, score zeroed.
export function startGame(game) {
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.correctCount = 0;
  game.results = [];
  game.roundIndex = 0;
  return startRound(game);
}

// Wordle-style marks for a wrong guess: 'hit' (right letter, right spot),
// 'present' (in the word, wrong spot), 'miss'. Duplicate letters are counted
// once each, hits first, so a guess can never claim more of a letter than the
// answer holds.
export function letterMarks(guess, answer) {
  const marks = new Array(guess.length).fill('miss');
  const left = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) marks[i] = 'hit';
    else left[answer[i]] = (left[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (marks[i] === 'hit') continue;
    const ch = guess[i];
    if (left[ch] > 0) {
      marks[i] = 'present';
      left[ch]--;
    }
  }
  return marks;
}

// Points for a correct answer right now: base, plus a time bonus for answering
// fast, plus a streak bonus for consecutive correct rounds, minus hint costs.
export function pointsFor(game) {
  const round = game.round;
  const timeBonus = Math.round((MAX_TIME_BONUS * round.secondsLeft) / ROUND_SECONDS);
  const streakBonus = Math.min(game.streak * STREAK_STEP, STREAK_CAP);
  return Math.max(0, BASE_POINTS + timeBonus + streakBonus - round.hintsUsed * HINT_COST);
}

// A guess: only letters, and it must be exactly the answer's length. Returns a
// small report the renderer shows; the state changes live on the game object.
export function submitGuess(game, rawText) {
  const round = game.round;
  const word = currentWord(game);
  const answer = word.answer;
  const text = rawText.toLowerCase().replace(/[^a-z]/g, '');
  if (round.done) return { ok: false, reason: 'round-over' };
  if (text.length !== answer.length) {
    return { ok: false, reason: 'length', want: answer.length, got: text.length };
  }
  if (text === answer) {
    const points = pointsFor(game);
    round.done = true;
    round.points = points;
    round.correct = true;
    game.score += points;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.correctCount += 1;
    game.results.push({ id: word.id, kind: word.kind, correct: true, points, answer });
    return { ok: true, correct: true, points };
  }
  round.guesses.push({ text, marks: letterMarks(text, answer) });
  round.wrongCount += 1;
  if (round.wrongCount >= MAX_WRONG) {
    round.done = true;
    round.points = 0;
    round.correct = false;
    game.streak = 0;
    game.results.push({ id: word.id, kind: word.kind, correct: false, points: 0, answer });
    return { ok: true, correct: false, outOfGuesses: true };
  }
  return { ok: true, correct: false, left: MAX_WRONG - round.wrongCount };
}

// Spend a hint: reveal the next still-hidden letter of the answer, left to right.
// Costs HINT_COST points off a later correct answer; at most MAX_HINTS a round.
export function useHint(game) {
  const round = game.round;
  const answer = currentWord(game).answer;
  if (round.done || round.hintsUsed >= MAX_HINTS) return null;
  for (let i = 0; i < answer.length; i++) {
    if (!round.revealed.has(i)) {
      round.revealed.add(i);
      round.hintsUsed += 1;
      return { index: i, letter: answer[i] };
    }
  }
  return null;
}

// One second of the round clock. At zero the round ends unanswered.
export function tick(game) {
  const round = game.round;
  if (!round || round.done || game.screen !== 'playing') return false;
  round.secondsLeft -= 1;
  if (round.secondsLeft <= 0) {
    round.secondsLeft = 0;
    round.done = true;
    round.timedOut = true;
    round.points = 0;
    round.correct = false;
    game.streak = 0;
    const word = currentWord(game);
    game.results.push({ id: word.id, kind: word.kind, correct: false, points: 0, answer: word.answer });
    return true;
  }
  return false;
}

// Move on after a finished round: next round, or the end screen after round ten.
export function advance(game) {
  if (game.roundIndex + 1 >= TOTAL_ROUNDS) {
    game.screen = 'over';
    game.round = null;
    return null;
  }
  game.roundIndex += 1;
  return startRound(game);
}

// The answer as the player currently sees it: revealed letters shown, the rest
// as dots — the hint trail across the top of the answer row.
export function answerPattern(game) {
  const word = currentWord(game);
  const round = game.round;
  return word.answer.split('').map((ch, i) => (round.revealed.has(i) ? ch : '·'));
}

// Grade for the finished game, from the word list's own scale.
export function finalGrade(game) {
  return gradeFor(game.score);
}
