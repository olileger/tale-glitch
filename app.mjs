import { DICE, iconMarkup } from './symbols.mjs';
import { createGame, addPlayer, removePlayer, beginRound, finishRoll, currentPlayer, selectCube, finishTurn, prepareNextRound, MAX_PLAYERS } from './game.mjs';

const $ = id => document.getElementById(id);
let state = createGame();
let rollTimeout;
let rollInterval;
let turnInterval;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const escapeText = text => text.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const pad = number => String(number).padStart(2, '0');

function announce(message) {
  $('announcer').textContent = message;
}

function showError(error) {
  $('notice').textContent = error.message;
}

function cancelRoll() {
  clearTimeout(rollTimeout);
  clearInterval(rollInterval);
}

function cancelTurn() {
  clearInterval(turnInterval);
}

function updateTurn({ early = false } = {}) {
  if (!state.activeTurn) return;
  try {
    const now = Date.now();
    const seconds = Math.max(0, Math.ceil((state.activeTurn.endsAt - now) / 1000));
    const cube = $('dice-grid').querySelector('.telling');
    const timer = cube.querySelector('.turn-timer');
    if (timer.dataset.seconds !== String(seconds)) {
      timer.dataset.seconds = String(seconds);
      timer.querySelector('strong').textContent = pad(seconds);
      const face = DICE[state.activeTurn.dieId].faces[state.dice[state.activeTurn.dieId].face];
      cube.setAttribute('aria-label', `${face.name}, ${currentPlayer(state)}, ${seconds} seconds remaining. Activate to finish your turn.`);
    }
    if (seconds > 0 && !early) return;
    cancelTurn();
    const restoreFocus = !$('help-dialog').open && (document.activeElement === cube || document.activeElement === document.body);
    state = finishTurn(state, now, { early });
    render();
    announce(`${early ? 'Chapter complete.' : 'Time is up.'} ${state.phase === 'finished' ? 'All nine cubes used. Your story is complete!' : `${currentPlayer(state)}, choose the next cube.`}`);
    if (restoreFocus) {
      const next = state.phase === 'finished' ? $('start-button') : $('dice-grid').querySelector('button:not(:disabled)');
      next.focus({ preventScroll: true });
    }
  } catch (error) {
    cancelTurn();
    showError(error);
  }
}

function renderRoster() {
  const editable = state.phase === 'setup';
  const player = currentPlayer(state);
  $('party-count').textContent = `${state.players.length} / ${MAX_PLAYERS}`;
  $('player-list').tabIndex = state.players.length ? 0 : -1;
  $('player-name').disabled = !editable || state.players.length === MAX_PLAYERS;
  $('add-player').disabled = $('player-name').disabled;
  $('roster-hint').textContent = !editable
    ? 'Players locked for this round.'
    : state.players.length === MAX_PLAYERS ? 'Nine players maximum.' : '1–9 players.';
  $('player-list').innerHTML = Array.from({ length: MAX_PLAYERS }, (_, index) => {
    const name = state.players[index];
    const active = name !== undefined && name === player;
    return `<li class="player-row ${name === undefined ? 'empty' : ''} ${active ? 'active' : ''}" ${active ? 'aria-current="true"' : ''}>
      <span class="player-number">${pad(index + 1)}</span>
      <span class="player-name">${name === undefined ? '—' : escapeText(name)}</span>
      ${name !== undefined && editable ? `<button class="remove-player" data-player="${index}" aria-label="Remove ${escapeText(name)}">×</button>` : ''}
      ${active ? '<span class="player-indicator" aria-hidden="true">◀</span>' : ''}
    </li>`;
  }).join('');
}

function renderDice(animated = false) {
  $('dice-grid').innerHTML = DICE.map((die, index) => {
    const roll = state.dice[index];
    const faceIndex = animated ? Math.floor(Math.random() * 6) : (roll?.face ?? 0);
    const face = die.faces[faceIndex];
    const claimIndex = state.claims.findIndex(claim => claim.dieId === index);
    const claim = state.claims[claimIndex];
    const telling = state.activeTurn?.dieId === index;
    const seconds = telling ? Math.max(0, Math.ceil((state.activeTurn.endsAt - Date.now()) / 1000)) : null;
    const statusClass = claim ? 'claimed' : telling ? 'telling' : state.phase === 'setup' ? 'ready' : state.phase === 'rolling' ? 'rolling' : '';
    const label = claim ? `${face.name}, claimed by ${claim.player}, chapter ${claimIndex + 1}` : telling ? `${face.name}, ${currentPlayer(state)}, ${seconds} seconds remaining. Activate to finish your turn.` : `${face.name}, cube ${index + 1}${state.phase === 'setup' ? ', ready to roll' : ', choose this cube'}`;
    return `<button type="button" class="cube ${statusClass}" data-die="${index}" style="--die-index:${index}" aria-label="${escapeText(label)}" ${telling ? 'title="Click again to finish your turn"' : ''} ${state.phase !== 'playing' || claim || (state.activeTurn && !telling) ? 'disabled' : ''}>
      <span class="die-number">${pad(index + 1)}</span>
      ${iconMarkup(face)}
      <span class="die-label">${face.name.toUpperCase()}</span>
      ${telling ? `<span class="turn-timer" role="timer" aria-live="off" data-seconds="${seconds}"><strong>${pad(seconds)}</strong><span>SEC</span></span>` : ''}
      ${claim ? `<span class="claim-badge">${pad(claimIndex + 1)} · ${escapeText(claim.player)}</span>` : ''}
    </button>`;
  }).join('');
}

function renderTrail() {
  $('story-count').textContent = `${state.claims.length} OF 9 CHAPTERS`;
  $('story-trail').innerHTML = Array.from({ length: 9 }, (_, index) => {
    const claim = state.claims[index];
    if (!claim) return `<li class="story-slot" aria-label="Chapter ${index + 1}, not told yet"><span class="slot-number">${pad(index + 1)}</span><span class="slot-line"></span></li>`;
    const face = DICE[claim.dieId].faces[state.dice[claim.dieId].face];
    return `<li class="story-slot filled" aria-label="Chapter ${index + 1}: ${escapeText(claim.player)}, ${face.name}">${iconMarkup(face)}<span class="chapter-name">${escapeText(claim.player)}</span></li>`;
  }).join('');
}

function render() {
  const { phase, claims, players } = state;
  document.body.dataset.phase = phase;
  renderRoster();
  renderDice();
  renderTrail();
  $('remaining-count').textContent = pad(9 - claims.length);
  $('round-label').textContent = `ROUND ${pad(Math.max(1, state.round))}`;
  $('start-button').disabled = (phase === 'setup' && !players.length) || phase === 'rolling' || phase === 'playing';
  $('start-button').innerHTML = phase === 'finished' ? '<span aria-hidden="true">↻</span> PLAY AGAIN' : phase === 'rolling' ? 'ROLLING...' : '<span aria-hidden="true">▶</span> START GAME';
  $('dice-grid').setAttribute('aria-busy', String(phase === 'rolling'));
  document.querySelector('.arcade-panel').classList.toggle('finished', phase === 'finished');

  const messages = {
    setup: ['READY', 'Ready to roll?', 'Add your players, then start.'],
    rolling: ['ROLLING', 'Rolling the cubes...', ''],
    playing: [state.activeTurn ? 'TELL YOUR STORY' : 'STORY IN PROGRESS', state.activeTurn ? `${currentPlayer(state)}, tell your story!` : `${currentPlayer(state)}, you're up!`, state.activeTurn ? 'Click your card again to finish early.' : 'Choose a cube. You have 30 seconds.'],
    finished: ['STORY COMPLETE!', 'Your story is complete!', 'Play again, or clear the board.'],
  };
  const [badge, title, description] = messages[phase];
  $('phase-badge').textContent = badge;
  $('turn-title').textContent = title;
  $('turn-description').textContent = description;
}

function start() {
  $('notice').textContent = '';
  try {
    const next = state.phase === 'finished' ? prepareNextRound(state) : state;
    state = beginRound(next);
    render();
    $('clear-button').focus({ preventScroll: true });
    announce('Rolling all nine cubes.');
    const finish = () => {
      cancelRoll();
      state = finishRoll(state);
      render();
      announce(`The cubes have landed. ${currentPlayer(state)}, choose a cube and begin your story.`);
      $('dice-grid').querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    };
    if (!reducedMotion.matches) rollInterval = setInterval(() => renderDice(true), 110);
    rollTimeout = setTimeout(finish, reducedMotion.matches ? 40 : 1100);
  } catch (error) {
    cancelRoll();
    showError(error);
  }
}

$('player-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    state = addPlayer(state, $('player-name').value);
    $('player-name').value = '';
    $('notice').textContent = '';
    render();
    announce(`${state.players.at(-1)} joined the party. ${state.players.length} players ready.`);
    if (state.players.length < MAX_PLAYERS) $('player-name').focus();
    else $('start-button').focus();
  } catch (error) {
    showError(error);
  }
});

$('player-list').addEventListener('click', event => {
  const button = event.target.closest('button[data-player]');
  if (!button) return;
  try {
    const name = state.players[Number(button.dataset.player)];
    state = removePlayer(state, Number(button.dataset.player));
    $('notice').textContent = '';
    render();
    $('player-name').focus();
    announce(`${name} left the party.`);
  } catch (error) {
    showError(error);
  }
});

$('dice-grid').addEventListener('click', event => {
  const button = event.target.closest('button[data-die]');
  if (!button || button.disabled) return;
  if (state.activeTurn) {
    if (Number(button.dataset.die) === state.activeTurn.dieId) updateTurn({ early: true });
    return;
  }
  try {
    const id = Number(button.dataset.die);
    const player = currentPlayer(state);
    const face = DICE[id].faces[state.dice[id].face];
    state = selectCube(state, id);
    render();
    announce(`${player} chose ${face.name}. You have 30 seconds to tell your story.`);
    $('dice-grid').querySelector('.telling').focus({ preventScroll: true });
    turnInterval = setInterval(updateTurn, 200);
  } catch (error) {
    cancelTurn();
    showError(error);
  }
});

$('start-button').addEventListener('click', start);
$('clear-button').addEventListener('click', () => {
  cancelRoll();
  cancelTurn();
  state = createGame();
  $('player-name').value = '';
  $('notice').textContent = '';
  render();
  $('player-name').focus({ preventScroll: true });
  announce('Board cleared. Player list emptied. Ready for a new party.');
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateTurn();
});

$('help-button').addEventListener('click', () => $('help-dialog').showModal());
$('close-help').addEventListener('click', () => $('help-dialog').close());
$('help-dialog').addEventListener('click', event => {
  if (event.target !== $('help-dialog')) return;
  const bounds = $('help-dialog').getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) $('help-dialog').close();
});
$('symbol-catalog').innerHTML = DICE.map((die, index) => `<section class="catalog-group"><h3>${pad(index + 1)} / ${die.name}</h3><div class="catalog-faces">${die.faces.map(face => `<div class="catalog-face">${iconMarkup(face)}${face.name}</div>`).join('')}</div></section>`).join('');
render();
