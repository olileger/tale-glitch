import test from 'node:test';
import assert from 'node:assert/strict';
import { DICE } from '../symbols.mjs';
import { createGame, addPlayer, removePlayer, beginRound, finishRoll, currentPlayer, selectCube, finishTurn, prepareNextRound } from '../game.mjs';

const party = (...names) => names.reduce(addPlayer, createGame());
const playing = (...names) => finishRoll(beginRound(party(...names), () => 0));
const claimCube = (state, id) => finishTurn(selectCube(state, id, 1000), 31_000);

test('roster rejects empty, duplicate, long and tenth names without changing prior state', () => {
  const initial = createGame();
  assert.throws(() => addPlayer(initial, '  '), /needs a name/);
  const state = addPlayer(initial, '  Alice  ');
  assert.deepEqual(initial.players, []);
  assert.deepEqual(state.players, ['Alice']);
  assert.throws(() => addPlayer(state, 'ALICE'), /already joined/);
  assert.throws(() => addPlayer(state, 'x'.repeat(25)), /24 characters/);
  const full = party(...Array.from({ length: 9 }, (_, i) => `Player ${i + 1}`));
  assert.throws(() => addPlayer(full, 'Tenth'), /Nine heroes maximum/);
  assert.deepEqual(removePlayer(full, 0).players, full.players.slice(1));
  assert.equal(addPlayer(removePlayer(full, 8), 'New hero').players.length, 9);
  assert.throws(() => removePlayer(state, -1), /not in the party/);
});

test('rolling requires a player and locks all claims and roster edits until landing', () => {
  assert.throws(() => beginRound(createGame()), /at least one/);
  const rolling = beginRound(party('Alice'));
  assert.equal(rolling.phase, 'rolling');
  assert.equal(rolling.round, 1);
  assert.equal(currentPlayer(rolling), null);
  assert.throws(() => addPlayer(rolling, 'Bob'), /not available/);
  assert.throws(() => removePlayer(rolling, 0), /not available/);
  assert.throws(() => claimCube(rolling, 0), /not available/);
  assert.throws(() => beginRound(rolling), /not available/);
  assert.equal(finishRoll(rolling).phase, 'playing');
});

test('every one of the six faces can be rolled on each fixed cube', () => {
  const catalog = JSON.stringify(DICE);
  for (let face = 0; face < 6; face++) {
    const state = beginRound(party('Alice'), () => (face + .5) / 6);
    assert.equal(state.dice.length, 9);
    assert.deepEqual(state.dice.map(die => die.id), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    for (const rolled of state.dice) {
      assert.equal(rolled.face, face);
      assert.ok(DICE[rolled.id].faces[rolled.face].drawing);
    }
  }
  assert.ok(beginRound(party('Alice'), () => 0).dice.every(die => die.face === 0));
  assert.ok(beginRound(party('Alice'), () => .999999).dice.every(die => die.face === 5));
  assert.equal(JSON.stringify(DICE), catalog);
  assert.equal(DICE.length, 9);
  assert.ok(DICE.every(die => die.faces.length === 6 && Object.isFrozen(die.faces)));
  assert.equal(new Set(DICE.flatMap(die => die.faces.map(face => face.name))).size, 54);
});

test('invalid randomness fails explicitly instead of producing undefined faces', () => {
  for (const value of [-1, 1, NaN, Infinity, undefined]) {
    assert.throws(() => beginRound(party('Alice'), () => value), /valid face/);
  }
});

test('claims follow selection order, wrap players, and cannot reuse a cube', () => {
  const initial = playing('Alice', 'Bob');
  const first = claimCube(initial, 8);
  assert.equal(currentPlayer(first), 'Bob');
  assert.equal(initial.claims.length, 0);
  assert.deepEqual(first.claims[0], { dieId: 8, player: 'Alice' });
  assert.throws(() => claimCube(first, 8), /already part/);
  for (const id of [-1, 9, 0.5, '1']) assert.throws(() => claimCube(first, id), /Choose a cube/);
  const second = claimCube(first, 0);
  assert.equal(currentPlayer(second), 'Alice');
  assert.deepEqual(second.claims[1], { dieId: 0, player: 'Bob' });
});

test('selecting a cube keeps the same player and chapter until exactly 30 seconds', () => {
  const initial = playing('Alice', 'Bob');
  const selected = selectCube(initial, 8, 1000);
  assert.equal(initial.activeTurn, null);
  assert.deepEqual(selected.activeTurn, { dieId: 8, endsAt: 31_000 });
  assert.equal(selected.phase, 'playing');
  assert.equal(currentPlayer(selected), 'Alice');
  assert.deepEqual(selected.claims, []);
  assert.throws(() => finishTurn(selected, 30_999), /not finished/);
  for (const id of [8, 0]) assert.throws(() => selectCube(selected, id, 2000), /current countdown/);
  const finished = finishTurn(selected, 31_000);
  assert.deepEqual(finished.claims, [{ dieId: 8, player: 'Alice' }]);
  assert.equal(finished.activeTurn, null);
  assert.equal(currentPlayer(finished), 'Bob');
  assert.throws(() => finishTurn(finished, 32_000), /Choose a cube/);
  assert.deepEqual(selected.claims, []);
});

test('delayed expiry completes only the selected turn; invalid clocks cannot bypass it', () => {
  const initial = playing('Alice', 'Bob');
  assert.throws(() => finishTurn(initial, 0), /Choose a cube/);
  for (const now of [NaN, Infinity, '0']) assert.throws(() => selectCube(initial, 0, now), /valid countdown/);
  const selected = selectCube(initial, 4, 1000);
  for (const now of [NaN, Infinity, '31000']) assert.throws(() => finishTurn(selected, now), /not finished/);
  const late = finishTurn(selected, 500_000);
  assert.equal(late.claims.length, 1);
  assert.equal(late.claims[0].dieId, 4);
  assert.equal(late.activeTurn, null);
  assert.equal(currentPlayer(late), 'Bob');
  assert.equal(selectCube(late, 5, 500_000).activeTurn.endsAt, 530_000);
});

test('explicit early finish completes the selected chapter once and supports the last turn', () => {
  const selected = selectCube(playing('Alice', 'Bob'), 8, 1000);
  const finished = finishTurn(selected, 2000, { early: true });
  assert.equal(finished.activeTurn, null);
  assert.deepEqual(finished.claims, [{ dieId: 8, player: 'Alice' }]);
  assert.equal(currentPlayer(finished), 'Bob');
  assert.deepEqual(selected.claims, []);
  assert.throws(() => finishTurn(finished, 31_000), /Choose a cube/);
  assert.throws(() => finishTurn(finished, 2000, { early: true }), /Choose a cube/);
  assert.throws(() => finishTurn(selected, NaN, { early: true }), /not finished/);
  let state = playing('Alice');
  for (let id = 0; id < 9; id++) state = finishTurn(selectCube(state, id, 1000), 2000, { early: true });
  assert.equal(state.phase, 'finished');
  assert.equal(state.claims.length, 9);
  assert.equal(prepareNextRound(state).activeTurn, null);
});

test('ninth selection stays active until its deadline; resetting discards a pending turn', () => {
  let state = playing('Alice');
  for (let id = 0; id < 8; id++) state = claimCube(state, id);
  const ninth = selectCube(state, 8, 1000);
  assert.equal(ninth.phase, 'playing');
  assert.equal(ninth.claims.length, 8);
  assert.equal(currentPlayer(ninth), 'Alice');
  assert.throws(() => prepareNextRound(ninth), /not available/);
  const reset = createGame();
  assert.equal(reset.activeTurn, null);
  assert.throws(() => finishTurn(reset, 31_000), /not available/);
  const finished = finishTurn(ninth, 31_000);
  assert.equal(finished.phase, 'finished');
  assert.equal(finished.claims.length, 9);
  assert.equal(prepareNextRound(finished).activeTurn, null);
});

test('the ninth unique claim ends a round for parties of one, two or nine', () => {
  for (const size of [1, 2, 9]) {
    let state = playing(...Array.from({ length: size }, (_, i) => `Player ${i + 1}`));
    for (let id = 0; id < 9; id++) {
      assert.equal(currentPlayer(state), `Player ${(id % size) + 1}`);
      state = claimCube(state, id);
      assert.equal(state.phase, id === 8 ? 'finished' : 'playing');
    }
    assert.equal(currentPlayer(state), null);
    assert.throws(() => claimCube(state, 0), /not available/);
    assert.throws(() => addPlayer(state, 'Extra'), /not available/);
  }
});

test('replay retains the roster but clears claims and rolls new faces', () => {
  let state = playing('Alice', 'Bob');
  assert.throws(() => prepareNextRound(state), /not available/);
  for (let id = 0; id < 9; id++) state = claimCube(state, id);
  const prepared = prepareNextRound(state);
  assert.deepEqual(prepared.players, ['Alice', 'Bob']);
  assert.deepEqual(prepared.claims, []);
  assert.deepEqual(prepared.dice, []);
  const replay = finishRoll(beginRound(prepared, () => .99));
  assert.equal(replay.round, 2);
  assert.equal(currentPlayer(replay), 'Alice');
  assert.ok(replay.dice.every(die => die.face === 5));
});

test('a fresh game empties players, round, claims and dice regardless of old phase', () => {
  const old = claimCube(playing('Alice'), 4);
  const cleared = createGame();
  assert.deepEqual(cleared, { phase: 'setup', players: [], dice: [], claims: [], round: 0, activeTurn: null });
  assert.throws(() => beginRound(cleared), /at least one/);
  assert.equal(old.claims.length, 1);
});
