// Blend Lab's input layer: mouse clicks and keyboard, translated into actions for
// main.js to dispatch. It never touches game state itself — it only reports what
// the player did, and keeps the typed guess in the round's state so a re-render
// never eats what was typed.

export function bindInput(dispatch) {
  const app = document.querySelector('#app');

  // Buttons: every button carries data-action, so one listener covers all screens,
  // including screens rendered after this binding runs.
  app.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    dispatch(button.dataset.action);
  });

  // Keep the typed text in state on every keystroke (no re-render here).
  app.addEventListener('input', (event) => {
    if (event.target.id === 'guess') dispatch('typing', event.target.value);
  });

  // Keyboard: Enter guesses, H spends a hint. Typing anywhere else still lands
  // in the guess box, since render() keeps it focused while a round is live.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const input = document.querySelector('#guess');
      if (input && !input.disabled) dispatch('guess');
    } else if (event.key === 'h' || event.key === 'H') {
      const input = document.querySelector('#guess');
      if (input && !input.disabled) dispatch('hint');
    }
  });
}
