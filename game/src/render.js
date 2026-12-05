// Blend Lab's renderer: turns the game state into HTML. One screen at a time —
// title (rules + twist), playing (flasks, answer row, guesses), and the end of a
// round or of the game. It never changes state; it only reads it.

import { ROUND_SECONDS, MAX_WRONG, MAX_HINTS, HINT_COST } from './words.js';
import { currentWord, answerPattern, finalGrade } from './game.js';

const $ = (sel) => document.querySelector(sel);

// A flask: a word in big letters with its one-line clue underneath.
function flask(word, clue, tag) {
  return `<div class="flask"><div class="flask-tag">${tag}</div>` +
    `<div class="flask-word">${word}</div><div class="flask-clue">${clue}</div></div>`;
}

// One past guess, its letters coloured by the marks game.js computed.
function guessRow(guess) {
  const letters = guess.text.split('').map((ch, i) =>
    `<span class="tile mark-${guess.marks[i]}">${ch}</span>`).join('');
  return `<div class="guess-row">${letters}</div>`;
}

// The answer row: revealed letters as filled tiles, the rest as dots.
function answerRow(game) {
  return answerPattern(game).map((ch) =>
    ch === '·'
      ? '<span class="tile slot-empty">·</span>'
      : `<span class="tile slot-hint">${ch}</span>`).join('');
}

function titleScreen(game) {
  const best = game.best > 0 ? `<p class="best-line">Best score so far: <b>${game.best}</b></p>` : '';
  return `<section class="screen title-screen">
    <p class="kicker">A WORD GAME ABOUT MAKING WORDS</p>
    <h1>BLEND&nbsp;LAB</h1>
    <p class="tagline">Mash two words into one. English has been doing it for centuries —<br>now it is your turn at the bench.</p>
    <div class="twist-box">
      <h2>What makes it unusual</h2>
      <p>Most word games ask you to <b>find</b> words. Blend Lab asks you to <b>build</b> them:
      take two words, mash them together, and re-invent the blend English already invented —
      <i>smoke + fog = smog</i>, <i>breakfast + lunch = brunch</i>. Some rounds run backwards:
      the blend is given and one half is missing. The last rounds use Lewis Carroll's own
      inventions, words he mashed up for <i>Jabberwocky</i>.</p>
    </div>
    <div class="howto">
      <h2>How to play</h2>
      <ol>
        <li><b>10 rounds, 30 seconds each.</b> Each round shows two words with a clue each.</li>
        <li><b>Type the blend</b> they mash into, then press Enter. Green letter = right spot,
        amber = in the word, grey = not in it.</li>
        <li><b>3 wrong guesses</b> ends the round with no points; the clock running out does too.</li>
        <li><b>Hint (H)</b> reveals one letter for −${HINT_COST} points, up to ${MAX_HINTS} a round.</li>
        <li><b>Score:</b> 100 per blend + up to 50 for speed + up to 50 for a streak. No sound — pure wordplay.</li>
      </ol>
    </div>
    ${best}
    <button class="big-btn" data-action="start">Start blending</button>
    <p class="foot">Keyboard: type + Enter to guess, H for a hint. Mouse: buttons work too. No install, no network.</p>
  </section>`;
}

function playScreen(game) {
  const word = currentWord(game);
  const round = game.round;
  const n = game.roundIndex + 1;
  const pct = Math.round((100 * round.secondsLeft) / ROUND_SECONDS);
  const low = round.secondsLeft <= 10 ? ' low' : '';

  let prompt;
  if (word.kind === 'reverse') {
    prompt = `<p class="prompt-line">The blend is <b>${word.blendShown}</b>. One half is <b>${word.a}</b> — what is the other half?</p>
      <div class="flasks">
        ${flask(word.blendShown, word.answerClue, 'THE BLEND')}
        <div class="plus">+</div>
        ${flask(word.a, word.clueA, 'GIVEN HALF')}
        <div class="plus">→</div>
        <div class="flask missing"><div class="flask-tag">MISSING HALF</div><div class="flask-word">?</div><div class="flask-clue">${word.kind === 'reverse' ? (word.b === word.answer ? word.clueB : word.clueA) : ''}</div></div>
      </div>`;
  } else {
    prompt = `<p class="prompt-line">Mash these two words into <b>one</b> word:</p>
      <div class="flasks">
        ${flask(word.a, word.clueA, 'WORD 1')}
        <div class="plus">+</div>
        ${flask(word.b, word.clueB, 'WORD 2')}
        <div class="plus">→</div>
        <div class="flask result"><div class="flask-tag">THE BLEND</div><div class="flask-word">?</div><div class="flask-clue">${word.answerClue}</div></div>
      </div>`;
  }

  const guesses = round.guesses.map(guessRow).join('');
  const wrongLeft = MAX_WRONG - round.wrongCount;
  const hintLeft = MAX_HINTS - round.hintsUsed;

  let panel = '';
  if (round.done) {
    if (round.correct) {
      panel = `<div class="result-panel good">
        <h2>Blended! +${round.points} points</h2>
        <p><b>${word.answer}</b> — ${word.answerClue}</p>
        <p class="streak-line">Streak: ${game.streak} in a row</p>
        <button class="big-btn" data-action="next">${n >= 10 ? 'See my score' : 'Next round'}</button>
      </div>`;
    } else {
      const why = round.timedOut ? 'Time ran out.' : 'Three wrong guesses.';
      panel = `<div class="result-panel bad">
        <h2>${why}</h2>
        <p>The answer was <b>${word.answer}</b> — ${word.answerClue}</p>
        <button class="big-btn" data-action="next">${n >= 10 ? 'See my score' : 'Next round'}</button>
      </div>`;
    }
  }

  return `<section class="screen play-screen">
    <header class="hud">
      <div class="hud-item">Round <b>${n} / 10</b></div>
      <div class="hud-item">Score <b>${game.score}</b></div>
      <div class="hud-item">Streak <b>${game.streak} 🔥</b></div>
      <div class="hud-item timer${low}"><b>${round.secondsLeft}s</b></div>
    </header>
    <div class="timer-bar"><div class="timer-fill${low}" style="width:${pct}%"></div></div>
    ${prompt}
    <div class="answer-row">${answerRow(game)}</div>
    <p class="answer-len">${word.answer.length} letters · ${wrongLeft} ${wrongLeft === 1 ? 'guess' : 'guesses'} left</p>
    ${panel}
    <div class="guess-area">
      <input id="guess" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
        maxlength="${word.answer.length}" placeholder="Type the ${word.kind === 'reverse' ? 'missing word' : 'blend'}…" value="${round.input}" ${round.done ? 'disabled' : ''}>
      <button class="btn" data-action="guess" ${round.done ? 'disabled' : ''}>Guess ⏎</button>
      <button class="btn ghost" data-action="hint" ${round.done || hintLeft === 0 ? 'disabled' : ''}>Hint (−${HINT_COST}) · ${hintLeft} left</button>
    </div>
    <div class="guesses">${guesses}</div>
    <p class="foot">Green = right letter, right spot · Amber = in the word, wrong spot · Grey = not in it</p>
  </section>`;
}

function overScreen(game) {
  const { grade, line } = finalGrade(game);
  const rows = game.results.map((r, i) => {
    const mark = r.correct ? '✓' : '✗';
    const cls = r.correct ? 'win' : 'lose';
    return `<tr class="${cls}"><td>${i + 1}</td><td>${r.id}</td><td>${mark}</td><td>${r.points}</td></tr>`;
  }).join('');
  const isBest = game.score > game.best && game.score > 0;
  return `<section class="screen over-screen">
    <p class="kicker">FINAL SCORE</p>
    <div class="grade">${grade}</div>
    <p class="grade-line">${line}</p>
    <p class="final-score">${game.score} points</p>
    <p class="final-stats">${game.correctCount} of 10 blends found · best streak ${game.bestStreak}${isBest ? ' · <b>new best!</b>' : ''}</p>
    <table class="results"><thead><tr><th>#</th><th>Blend</th><th></th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table>
    <button class="big-btn" data-action="again">Blend again</button>
    <p class="foot">Every blend in this game is a real English word. Smoke + fog = smog. What will you mash up next?</p>
  </section>`;
}

// Render the whole app from state. Called after every action and every tick.
export function render(game) {
  const app = $('#app');
  if (game.screen === 'title') app.innerHTML = titleScreen(game);
  else if (game.screen === 'playing') app.innerHTML = playScreen(game);
  else app.innerHTML = overScreen(game);
  const input = $('#guess');
  if (input && !input.disabled) input.focus();
}
