// Blend Lab's bootstrap: read the URL, build the game, wire input to the rules,
// and run the one-second clock. It also serves the screenshots: ?shot=start|play|end
// (with ?seed=) drives the real game functions into that state and freezes the
// clock, so each shot is a true render of the app, not a mock-up.

import { createGame, startGame, currentWord, submitGuess, useHint, tick, advance } from './game.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { TOTAL_ROUNDS } from './words.js';

const BEST_KEY = 'blend-lab-best';

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or no storage: the game plays on without a saved best.
  }
}

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const seedParam = Number(params.get('seed'));
  return {
    shot: params.get('shot') || '',
    seed: Number.isInteger(seedParam) && seedParam > 0 ? seedParam : (Date.now() % 2147483647),
  };
}

// A wrong guess of the right length: the answer with its first two letters
// swapped. No answer starts with a doubled letter, so this is always wrong.
function wrongGuessFor(answer) {
  return answer[1] + answer[0] + answer.slice(2);
}

let game = null;

function dispatch(action, value) {
  if (!game) return;
  if (action === 'start' || (action === 'guess' && game.screen === 'title')) {
    startGame(game);
  } else if (action === 'again') {
    game = createGame(Date.now() % 2147483647, readBest());
    startGame(game);
  } else if (action === 'guess') {
    const input = document.querySelector('#guess');
    const text = (input ? input.value : game.round.input) || '';
    submitGuess(game, text);
  } else if (action === 'typing') {
    if (game.round) game.round.input = String(value || '').toLowerCase().replace(/[^a-z]/g, '');
    return; // No re-render while typing.
  } else if (action === 'hint') {
    useHint(game);
  } else if (action === 'next') {
    advance(game);
    if (game.screen === 'over' && game.score > game.best) {
      saveBest(game.score);
      game.best = game.score;
    }
  } else {
    return;
  }
  render(game);
}

// The clock: one tick a second. While a round is live it only touches the timer
// nodes, so typing is never interrupted; only a finished round re-renders.
function startClock() {
  window.setInterval(() => {
    if (!game || game.screen !== 'playing' || !game.round || game.round.done) return;
    const ended = tick(game);
    if (ended) {
      render(game);
      return;
    }
    const seconds = document.querySelector('.timer b');
    if (seconds) seconds.textContent = `${game.round.secondsLeft}s`;
    const fill = document.querySelector('.timer-fill');
    if (fill) {
      fill.style.width = `${Math.round((100 * game.round.secondsLeft) / 30)}%`;
      fill.classList.toggle('low', game.round.secondsLeft <= 10);
    }
    const timer = document.querySelector('.timer');
    if (timer) timer.classList.toggle('low', game.round.secondsLeft <= 10);
  }, 1000);
}

// Screenshot presets, driven through the same functions a player uses.
function applyShot(shot) {
  if (shot === 'play') {
    // Two clean rounds, then round three mid-guess: one wrong guess on the
    // board, one hint revealed, two letters typed, clock frozen at 24s.
    startGame(game);
    for (let i = 0; i < 2; i++) {
      submitGuess(game, currentWord(game).answer);
      advance(game);
    }
    const word = currentWord(game);
    submitGuess(game, wrongGuessFor(word.answer));
    useHint(game);
    game.round.input = word.answer.slice(0, 2);
    game.round.secondsLeft = 24;
  } else if (shot === 'end') {
    // A full ten-round game: 8 blends found, one round lost to wrong guesses,
    // one to the clock — a believable 1,290-point finish.
    startGame(game);
    for (let i = 0; i < TOTAL_ROUNDS; i++) {
      const word = currentWord(game);
      if (i === 3) {
        submitGuess(game, wrongGuessFor(word.answer));
        submitGuess(game, wrongGuessFor(word.answer).split('').reverse().join(''));
        submitGuess(game, word.answer.slice(1) + word.answer[0]);
      } else if (i === 8) {
        for (let t = 0; t < 30; t++) tick(game);
      } else {
        submitGuess(game, word.answer);
      }
      if (i < TOTAL_ROUNDS - 1) advance(game);
    }
    advance(game);
    if (game.score > game.best) {
      game.best = game.score;
    }
  } else {
    // 'start' (or anything else): the title screen, rules and twist on show.
    game.screen = 'title';
  }
}

function boot() {
  const { shot, seed } = readParams();
  game = createGame(seed, readBest());
  if (shot === 'play' || shot === 'end') {
    applyShot(shot);
    render(game);
    return; // Frozen clock: the shot must not move while it is taken.
  }
  applyShot(shot);
  render(game);
  startClock();
}

bindInput(dispatch);
boot();
