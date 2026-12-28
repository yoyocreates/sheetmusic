const test = require('node:test'), assert = require('node:assert');
for (const f of ['glyphs', 'music', 'songs', 'engrave', 'hum', 'edit']) require('../js/' + f + '.js');
const SM = globalThis.SM;

test('every song: full bars, one word per note, one chord per bar', () => {
  assert.strictEqual(new Set(SM.SONGS.map((s) => s.id)).size, SM.SONGS.length);
  for (const s of SM.SONGS) {
    const { barLen, bars, words, count, chords } = s.check, up = s.pickup;
    bars.forEach((b, i) => { if (!(up && i === 0) && i < bars.length - 1) assert.strictEqual(b.d, barLen, `${s.id} bar ${i} has ${b.d} beats`); });
    assert.ok([barLen, barLen - up].includes(bars[bars.length - 1].d), s.id + ' last bar');
    if (words) assert.strictEqual(words, count, `${s.id}: ${words} words, ${count} notes`);
    if (chords) assert.strictEqual(chords, bars.length - (up ? 1 : 0), `${s.id}: ${chords} chords, ${bars.length - (up ? 1 : 0)} bars`);
    assert.ok(SM.KINDS.some((k) => k[0] === s.kind), s.id);
    for (const i of SM.INSTRUMENTS) assert.doesNotMatch(SM.engrave({ staves: [s.lead, s.backing], clef: i.clef, ks: SM.wrapKey(s.ks + i.up), time: s.time, pickup: up, W: 345, sp: 7 }).svg, /NaN|undefined/);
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
  const bad = [];
  for (const s of SM.SONGS) for (const i of SM.INSTRUMENTS) {
    const up = SM.octaveFor([s.lead, s.backing], i), all = [...s.lead, ...s.backing].map((n) => n.m + up);
    if (Math.min(...all) < i.lo || Math.max(...all) > i.hi) bad.push(`${s.id} on ${i.id}: ${Math.min(...all)}-${Math.max(...all)}`);
  }
  assert.deepStrictEqual(bad, []);
});
test('bars are always full, with ties, rests and sixteenths', () => {
  const notes = [{ m: 60, t: 0.5, d: 1 }, { m: 61, t: 1.75, d: 3.5 }, { m: 62, t: 6, d: 0.25 }, { m: 62, t: 6.25, d: 0.75 }];
  const bars = SM.toBars(notes, 4, 0, 3);
  for (const b of bars) assert.ok(Math.abs(b.items.reduce((a, x) => a + x.d, 0) - 4) < 1e-6);
  assert.ok(bars[0].items.some((x) => x.tie));
  for (const time of [[4, 4], [3, 4], [6, 8]]) for (const ks of [-6, 0, 5]) assert.doesNotMatch(SM.engrave({ staves: [notes], clef: 'F', ks, time, W: 345, sp: 7.6 }).svg, /NaN|undefined/);
});

// A sung tune: harmonics, vibrato, soft attacks, short breaths, a little noise, and 30 cents flat.
function sing(tune, bpm, rate = 44100, cents = -30, gap = 0.06) {
  const spb = 60 / bpm, total = tune.reduce((a, n) => a + n[1], 0) * spb + 0.6, x = new Float32Array(Math.floor(total * rate));
  let at = 0.3, ph = 0, seed = 1;
  for (const [m, d] of tune) {
    const len = d * spb, n0 = Math.floor(at * rate), n = Math.floor((len - gap) * rate);
    for (let i = 0; i < n; i++) {
      const t = i / rate, f = 440 * 2 ** ((m + cents / 100 + 0.15 * Math.sin(2 * Math.PI * 5.5 * t) - 69) / 12), env = Math.min(1, t / Math.min(0.04, gap), (len - gap - t) / Math.min(0.05, gap));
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

const RUN = [[60, .5], [62, .25], [64, .25], [65, .5], [67, .5], [67, .25], [65, .25], [64, .25], [62, .25], [60, 1], [64, .5], [64, .25], [64, .25], [67, 1], [60, 2]];
for (const bpm of [80, 100, 120, 140]) test('hums back sixteenths at ' + bpm, () => {
  const x = sing(RUN, bpm, 44100, 20, 0.03), fr = [];
  for (let i = 0; i + 2048 < x.length; i += 529) fr.push({ t: i / 44100, ...SM.detect(x.subarray(i, i + 2048), 44100) });
  const got = SM.transcribe(fr, { fast: true });
  assert.deepStrictEqual(got.lead.map((n) => [n.m, n.d]), RUN);
});
test('a second part keeps the speed of the first', () => {
  const part = [[60, 2], [64, 2], [67, 2]], got = SM.transcribe(framesOf(sing(part, 100)), { near: 100 });
  assert.deepStrictEqual(got.lead.map((n) => n.d), [2, 2, 2]);
});
test('editing keeps notes in order and lengths right', () => {
  const E = SM.edit, t = { lead: [], end: 0 }, show = () => t.lead.map((n) => [n.m, n.t, n.d]);
  E.insert(t, 0, 60, 1); E.insert(t, 1, 64, 1); E.insert(t, 1, 62, .5);
  assert.deepStrictEqual(show(), [[60, 0, 1], [62, 1, .5], [64, 1.5, 1]]);
  E.rest(t, 1, 1); assert.deepStrictEqual(show(), [[60, 0, 1], [62, 2, .5], [64, 2.5, 1]]);
  E.insert(t, 1, 61, .5); assert.deepStrictEqual(show(), [[60, 0, 1], [61, 1, .5], [62, 2, .5], [64, 2.5, 1]]);
  E.rest(t, 4, 1); E.insert(t, 4, 65, 1); assert.strictEqual(t.lead[4].t, 4.5); assert.strictEqual(t.end, 5.5);
  E.remove(t, 1); assert.strictEqual(t.lead[1].t, 1); E.resize(t, 0, 1); assert.deepStrictEqual(show()[1], [62, 1.5, .5]);
  const r = E.join(t, [{ m: 70, t: 0, d: 1 }]); assert.deepStrictEqual([r.from, r.to, t.lead[r.from].t % 1], [4, 5, 0]);
  E.join(t, [{ m: 41, t: 0, d: 1 }]); assert.strictEqual(t.lead[5].m, 65);
  while (t.lead.length) E.remove(t, 0); assert.ok(Math.abs(t.end) < 1e-9);
});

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
