const test = require('node:test'), assert = require('node:assert');
for (const f of ['glyphs', 'music', 'songs', 'engrave', 'hum']) require('../js/' + f + '.js');
const SM = globalThis.SM;

test('every song: tune, backing and words line up', () => {
  for (const s of SM.SONGS) {
    const end = (n) => n[n.length - 1].t + n[n.length - 1].d;
    assert.strictEqual(end(s.lead), end(s.backing), s.id);
    assert.ok(s.lead.every((n) => n.w), s.id + ' has a note without a word');
    assert.strictEqual(((end(s.lead) - s.pickup) * s.time[1] / 4) % s.time[0], 0, s.id + ' ends mid-bar');
  }
});
test('pitches are spelled for the key', () => {
  assert.strictEqual(SM.noteName(66, 1), 'F♯'); assert.strictEqual(SM.noteName(70, -1), 'B♭');
  assert.strictEqual(SM.noteName(71, -1), 'B'); assert.strictEqual(SM.noteName(65, 6), 'E♯');
  assert.strictEqual(SM.noteName(70, 2), 'B♭'); assert.strictEqual(SM.noteName(68, 2), 'G♯');
  for (let ks = -6; ks <= 6; ks++) for (let m = 40; m < 90; m++) { const s = SM.spell(m, ks); assert.strictEqual([0, 2, 4, 5, 7, 9, 11][s.pos % 7] + 12 * (Math.floor(s.pos / 7) + 1) + s.alter, m); assert.ok(Math.abs(s.alter) < 2); }
  assert.strictEqual(SM.spell(60, 0).pos, 28); assert.strictEqual(SM.spell(59, -6).pos, 28);
});
test('every song fits every instrument', () => {
  for (const s of SM.SONGS) for (const i of SM.INSTRUMENTS) {
    const up = SM.octaveFor([s.lead, s.backing], i), all = [...s.lead, ...s.backing].map((n) => n.m + up);
    assert.ok(Math.min(...all) >= i.lo && Math.max(...all) <= i.hi, s.id + ' on ' + i.id);
  }
});
test('bars are always full, with ties, rests and sixteenths', () => {
  const notes = [{ m: 60, t: 0.5, d: 1 }, { m: 61, t: 1.75, d: 3.5 }, { m: 62, t: 6, d: 0.25 }, { m: 62, t: 6.25, d: 0.75 }];
  const bars = SM.toBars(notes, 4, 0, 3);
  for (const b of bars) assert.ok(Math.abs(b.items.reduce((a, x) => a + x.d, 0) - 4) < 1e-6);
  assert.ok(bars[0].items.some((x) => x.tie));
  for (const time of [[4, 4], [3, 4], [6, 8]]) for (const ks of [-6, 0, 5]) assert.doesNotMatch(SM.engrave({ staves: [notes], clef: 'F', ks, time, W: 345, sp: 7.6 }).svg, /NaN|undefined/);
});

// A sung tune: harmonics, vibrato, soft attacks, short breaths, a little noise, and 30 cents flat.
function sing(tune, bpm, rate = 44100, cents = -30) {
  const spb = 60 / bpm, total = tune.reduce((a, n) => a + n[1], 0) * spb + 0.6, x = new Float32Array(Math.floor(total * rate));
  let at = 0.3, ph = 0, seed = 1;
  for (const [m, d] of tune) {
    const len = d * spb, n0 = Math.floor(at * rate), n = Math.floor((len - 0.06) * rate);
    for (let i = 0; i < n; i++) {
      const t = i / rate, f = 440 * 2 ** ((m + cents / 100 + 0.15 * Math.sin(2 * Math.PI * 5.5 * t) - 69) / 12), env = Math.min(1, t / 0.04, (len - 0.06 - t) / 0.05);
      ph += 2 * Math.PI * f / rate;
      x[n0 + i] = 0.2 * env * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph));
    }
    at += len;
  }
  for (let i = 0; i < x.length; i++) { seed = (seed * 16807) % 2147483647; x[i] += (seed / 2147483647 - 0.5) * 0.006; }
  return x;
}
function framesOf(x, rate = 44100) { const out = []; for (let i = 0; i + 2048 < x.length; i += Math.floor(rate * 0.025)) out.push({ t: i / rate, ...SM.detect(x.subarray(i, i + 2048), rate) }); return out; }
module.exports = { sing, framesOf };

const TUNES = {
  'Ode to Joy, low voice': [[52, 1], [52, 1], [53, 1], [55, 1], [55, 1], [53, 1], [52, 1], [50, 1], [48, 1], [48, 1], [50, 1], [52, 1], [52, 1.5], [50, 0.5], [50, 2]],
  'Twinkle, high voice': [[67, 1], [67, 1], [74, 1], [74, 1], [76, 1], [76, 1], [74, 2], [72, 1], [72, 1], [71, 1], [71, 1], [69, 1], [69, 1], [67, 2]]
};
for (const [name, tune] of Object.entries(TUNES)) for (const bpm of [80, 100, 120]) test(`hums back: ${name} at ${bpm}`, () => {
  const got = SM.transcribe(framesOf(sing(tune, bpm)));
  assert.deepStrictEqual(got.lead.map((n) => n.m), tune.map((n) => n[0]));
  assert.deepStrictEqual(got.lead.map((n) => n.d), tune.map((n) => n[1]));
  assert.strictEqual(got.ks, name.startsWith('Ode') ? 0 : 1);
});
test('silence gives no notes', () => assert.deepStrictEqual(SM.transcribe(framesOf(new Float32Array(44100))).lead, []));
