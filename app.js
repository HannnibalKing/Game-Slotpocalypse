(() => {
  const symbols = ['7', 'A', 'K', 'X', 'C', '0'];
  const state = { credits: 100, survival: 0, seed: Date.now() >>> 0 };
  const plugins = [];

  function randomIndex() {
    state.seed = (1664525 * state.seed + 1013904223) >>> 0;
    return state.seed % symbols.length;
  }

  function spin(stake) {
    const result = [0, 1, 2].map(() => symbols[randomIndex()]);
    const jackpot = result.every(symbol => symbol === result[0]);
    const pair = new Set(result).size === 2;
    const payout = jackpot ? stake * 12 : pair ? stake * 2 : 0;
    return { result, payout, jackpot, pair };
  }

  function emit(event, payload) {
    plugins.forEach(plugin => plugin[event]?.(payload));
    window.dispatchEvent(new CustomEvent(`slotpocalypse:${event}`, { detail: payload }));
  }

  function log(message) {
    const entry = document.createElement('li');
    entry.textContent = message;
    document.querySelector('#event-log').prepend(entry);
    while (document.querySelectorAll('#event-log li').length > 6) {
      document.querySelector('#event-log li:last-child').remove();
    }
  }

  function render() {
    document.querySelector('#credits').textContent = String(state.credits);
    document.querySelector('#survival').textContent = `${state.survival}%`;
  }

  function handleSpin() {
    const stake = Number(document.querySelector('#stake').value);
    const status = document.querySelector('#status');
    if (!Number.isInteger(stake) || stake < 1 || stake > 20 || stake > state.credits) {
      status.textContent = 'Choose a valid stake within your available credits.';
      status.className = 'status loss';
      return;
    }

    const outcome = spin(stake);
    state.credits -= stake;
    state.credits += outcome.payout;
    state.survival = Math.min(100, state.survival + (outcome.jackpot ? 15 : outcome.pair ? 4 : 1));
    outcome.result.forEach((symbol, index) => {
      document.querySelector(`#reel-${index}`).textContent = symbol;
    });

    const message = outcome.jackpot ? `Jackpot: +${outcome.payout} credits.` : outcome.pair ? `Pair: +${outcome.payout} credits.` : `No match: -${stake} credits.`;
    status.textContent = message;
    status.className = outcome.payout ? 'status win' : 'status loss';
    log(message);
    emit('spin', { ...outcome, stake, credits: state.credits });
    localStorage.setItem('slotpocalypse-state', JSON.stringify(state));
    render();
  }

  function reset() {
    state.credits = 100;
    state.survival = 0;
    state.seed = Date.now() >>> 0;
    localStorage.removeItem('slotpocalypse-state');
    document.querySelector('#status').textContent = 'The grid is waiting.';
    document.querySelector('#status').className = 'status';
    log('Run reset. System online.');
    render();
    emit('reset', { ...state });
  }

  window.Slotpocalypse = {
    register(plugin) { plugins.push(plugin); return () => plugins.splice(plugins.indexOf(plugin), 1); },
    spin,
    getState: () => ({ ...state }),
  };

  const saved = JSON.parse(localStorage.getItem('slotpocalypse-state') || 'null');
  if (saved && Number.isFinite(saved.credits)) Object.assign(state, saved);
  document.querySelector('#spin').addEventListener('click', handleSpin);
  document.querySelector('#reset').addEventListener('click', reset);
  render();
})();
