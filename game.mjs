import { DICE } from './symbols.mjs';

export const MAX_PLAYERS = 9;
export const MAX_NAME_LENGTH = 24;
export const TURN_DURATION_MS = 30_000;

export function createGame() {
  return { phase: 'setup', players: [], dice: [], claims: [], round: 0, activeTurn: null };
}

function requirePhase(state, phase) {
  if (state.phase !== phase) throw new Error(`This action is not available during ${state.phase}.`);
}

export function addPlayer(state, input) {
  requirePhase(state, 'setup');
  const name = input.trim();
  if (!name) throw new Error('Your hero needs a name. Type one first!');
  if (name.length > MAX_NAME_LENGTH) throw new Error(`Keep names to ${MAX_NAME_LENGTH} characters.`);
  if (state.players.length >= MAX_PLAYERS) throw new Error('The party is full! Nine heroes maximum.');
  if (state.players.some(player => player.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    throw new Error('That hero has already joined. Try a different name.');
  }
  return { ...state, players: [...state.players, name] };
}

export function removePlayer(state, index) {
  requirePhase(state, 'setup');
  if (!Number.isInteger(index) || index < 0 || index >= state.players.length) {
    throw new Error('That player is not in the party.');
  }
  return { ...state, players: state.players.filter((_, position) => position !== index) };
}

export function beginRound(state, random = Math.random) {
  requirePhase(state, 'setup');
  if (!state.players.length) throw new Error('Add at least one player to start the adventure.');
  const dice = DICE.map((_, id) => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new Error('Could not roll a valid face. Clear the board and try again.');
    }
    return { id, face: Math.floor(value * 6) };
  });
  return { ...state, phase: 'rolling', dice, claims: [], round: state.round + 1 };
}

export function finishRoll(state) {
  requirePhase(state, 'rolling');
  return { ...state, phase: 'playing' };
}

export function currentPlayer(state) {
  if (state.phase !== 'playing') return null;
  return state.players[state.claims.length % state.players.length];
}

export function selectCube(state, id, now = Date.now()) {
  requirePhase(state, 'playing');
  if (state.activeTurn) throw new Error('Finish the current countdown before choosing another cube.');
  if (!Number.isInteger(id) || !state.dice.some(die => die.id === id)) {
    throw new Error('Choose a cube on the board.');
  }
  if (state.claims.some(claim => claim.dieId === id)) throw new Error('That cube is already part of the story.');
  if (!Number.isFinite(now)) throw new Error('Could not start a valid countdown.');
  return { ...state, activeTurn: { dieId: id, endsAt: now + TURN_DURATION_MS } };
}

export function finishTurn(state, now = Date.now(), { early = false } = {}) {
  requirePhase(state, 'playing');
  if (!state.activeTurn) throw new Error('Choose a cube to start the countdown first.');
  if (!Number.isFinite(now) || (!early && now < state.activeTurn.endsAt)) throw new Error('The countdown is not finished yet.');
  const id = state.activeTurn.dieId;
  const claims = [...state.claims, { dieId: id, player: currentPlayer(state) }];
  return { ...state, claims, activeTurn: null, phase: claims.length === DICE.length ? 'finished' : 'playing' };
}

export function prepareNextRound(state) {
  requirePhase(state, 'finished');
  return { ...createGame(), players: [...state.players], round: state.round };
}
