// Self-tests for the Glacier House engine. Run: node tests/engine.test.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
// The engine ships inline in game/index.html (so the game opens from file://);
// extract that exact section and evaluate it here.
const html = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8');
const engineSrc = html.split('// ===== engine (physics, rules, AI) =====')[1]
  .split('// ===== app (rendering, input, sound) =====')[0];
const { SHEET, makeStone, simulate, scoreEnd, chooseShot, newMatch,
  currentTeam, settleEnd, endComplete } =
  new Function(engineSrc + '; return { SHEET, makeStone, simulate, scoreEnd, chooseShot, newMatch, currentTeam, settleEnd, endComplete };')();

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok -', name); };
const at = (team, dx, dy) => makeStone(team, SHEET.houseX + dx, SHEET.houseY + dy);

test('draw weight reaches the house and stops near the button', () => {
  const sim = simulate([], { angle: 0, power: 372, spin: 0 }, 0);
  const s = sim[sim.length - 1];
  assert(!s.out && Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) < 60, JSON.stringify(s));
});
test('curl bends the stone sideways, sign follows spin', () => {
  const y = spin => simulate([], { angle: 0, power: 372, spin }, 0).at(-1).y;
  assert(y(0.8) > SHEET.houseY + 25 && y(-0.8) < SHEET.houseY - 25);
});
test('sweeping carries the stone farther', () => {
  const x = sweep => simulate([], { angle: 0, power: 340, spin: 0, sweep }, 0).at(-1).x;
  assert(x(true) > x(false) + 60);
});
test('hogged stone is removed, touching stone is not', () => {
  const short = simulate([], { angle: 0, power: 250, spin: 0 }, 0).at(-1);
  assert(short.out);
  const guard = makeStone(1, 430, SHEET.houseY);
  const sim = simulate([guard], { angle: 0, power: 300, spin: 0 }, 0);
  assert(sim.some(s => s.team === 0 && !s.out) || sim[0].x !== 430);
});
test('takeout removes the target from the house', () => {
  const target = at(1, 0, 0);
  const sim = simulate([target], { angle: 0, power: 540, spin: 0 }, 0);
  assert(sim[0].out || Math.hypot(sim[0].x - SHEET.houseX, sim[0].y - SHEET.houseY) > SHEET.houseR);
});
test('scoring: only closest team counts, per stone inside best opponent', () => {
  const stones = [at(0, 10, 0), at(0, -30, 20), at(1, 60, 0), at(0, 90, 0), at(1, 400, 0)];
  const sc = scoreEnd(stones);
  assert(sc.team === 0 && sc.points === 2);
  assert(scoreEnd([at(0, 400, 0)]).team === null); // blank end
});
test('turn order alternates, hammer throws last', () => {
  const m = newMatch(6); // hammer = 1
  const order = [];
  for (let i = 0; i < 16; i++) { const t = currentTeam(m); order.push(t); m.thrown[t]++; }
  assert(order[0] === 0 && order[15] === 1 && endComplete(m));
});
test('settleEnd: score, hammer passes, blank keeps hammer, extra end on tie', () => {
  const m = newMatch(1); m.stones = [at(0, 5, 0)]; m.thrown = [8, 8];
  settleEnd(m);
  assert(m.over && m.winner === 0 && m.score[0] === 1);
  const m2 = newMatch(1); m2.stones = []; m2.thrown = [8, 8]; const h = m2.hammer;
  settleEnd(m2);
  assert(!m2.over && m2.hammer === h && m2.end === 2); // tied 0-0 -> extra end
});
test('AI finds a scoring draw on an empty house (all difficulties)', () => {
  for (const d of [0, 1, 2]) {
    const shot = chooseShot([], 1, d, () => 0.5);
    const sc = scoreEnd(simulate([], shot, 1));
    assert(sc.team === 1, `difficulty ${d}`);
  }
});
test('AI champion removes an opponent counter when behind', () => {
  const stones = [at(0, 0, 0)];
  const shot = chooseShot(stones, 1, 2, () => 0.5);
  const sc = scoreEnd(simulate(stones, shot, 1));
  assert(sc.team !== 0, 'champion should not leave red counting');
});
test('full simulated match completes with a winner', () => {
  const m = newMatch(4);
  while (!m.over) {
    while (!endComplete(m)) {
      const team = currentTeam(m);
      const shot = chooseShot(m.stones, team, 1, () => 0.5);
      m.stones = simulate(m.stones, shot, team);
      m.thrown[team]++;
    }
    settleEnd(m);
  }
  assert(m.winner === 0 || m.winner === 1);
  assert(m.endScores.length >= 4);
  console.log('   simulated final:', m.score.join('-'), 'ends:', m.endScores.length);
});
console.log(`\n${passed} tests passed`);
