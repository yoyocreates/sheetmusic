// Pitch, key and instrument helpers. Notes are { m: MIDI pitch, t: start, d: length, w?: word }, in quarter-note beats.
(function (root) {
  const SM = root.SM = root.SM || {};
  const LETTERS = 'CDEFGAB', NATURAL = [0, 2, 4, 5, 7, 9, 11];
  const SHARPS = 'FCGDAEB', FLATS = 'BEADGCF';
  const MAJOR_NAMES = { '-6': 'G♭', '-5': 'D♭', '-4': 'A♭', '-3': 'E♭', '-2': 'B♭', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F♯' };
  const mod = (a, n) => ((a % n) + n) % n;

  const wrapKey = (ks) => (ks > 6 ? ks - 12 : ks < -6 ? ks + 12 : ks);
  const tonicOf = (ks) => mod(ks * 7, 12);
  const keyOf = (pc) => wrapKey(mod(pc * 7, 12));
  const keyAlter = (letter, ks) => (ks > 0 && SHARPS.slice(0, ks).includes(letter) ? 1 : ks < 0 && FLATS.slice(0, -ks).includes(letter) ? -1 : 0);

  // Name a pitch the way the key would write it: { pos: staff step (C4 = 28), alter }.
  function spell(midi, ks) {
    const make = (i, alter) => ({ pos: Math.round((midi - alter - NATURAL[i]) / 12 - 1) * 7 + i, alter });
    for (let i = 0; i < 7; i++) {
      const a = keyAlter(LETTERS[i], ks);
      if (mod(NATURAL[i] + a - midi, 12) === 0) return make(i, a);
    }
    // Outside the key: raise the 1st and 4th steps, lower the 3rd, 6th and 7th, as printed music usually does.
    const raise = [1, 6].includes(mod(midi - tonicOf(ks), 12)), tries = raise ? [1, -1] : [-1, 1];
    for (const by of tries) { const n = spell(midi - by, ks), alter = n.alter + by; if (Math.abs(alter) < 2) return { pos: n.pos, alter }; }
  }
  const noteName = (midi, ks) => { const s = spell(midi, ks); return LETTERS[mod(s.pos, 7)] + (s.alter > 0 ? '♯' : s.alter < 0 ? '♭' : ''); };

  // lo/hi: sounding range that suits most players. mid: where a tune should sit. up: semitones written above the sound.
  const INSTRUMENTS = [
    { id: 'trumpet', name: 'Trumpet', clef: 'G', up: 2, lo: 54, hi: 82, mid: 68 },
    { id: 'flute', name: 'Flute', clef: 'G', up: 0, lo: 60, hi: 93, mid: 71 },
    { id: 'trombone', name: 'Trombone', clef: 'F', up: 0, lo: 40, hi: 69, mid: 55 },
    { id: 'cello', name: 'Cello', clef: 'F', up: 0, lo: 36, hi: 69, mid: 52 },
    { id: 'violin', name: 'Violin', clef: 'G', up: 0, lo: 55, hi: 88, mid: 69 },
    { id: 'clarinet', name: 'Clarinet', clef: 'G', up: 2, lo: 50, hi: 84, mid: 67 }
  ];

  // Move a tune by whole octaves so it suits the instrument, or the middle of a clef the player chose.
  function octaveFor(tracks, inst, clef) {
    const all = tracks.flat().map((n) => n.m);
    if (!all.length) return 0;
    const mean = all.reduce((a, b) => a + b, 0) / all.length, lo = Math.min(...all), hi = Math.max(...all);
    const mid = !clef || clef === inst.clef ? inst.mid : (clef === 'G' ? 71 : 50) - inst.up;
    let best = 0, cost = Infinity;
    for (let k = -5; k <= 5; k++) {
      const s = 12 * k, out = clef && clef !== inst.clef ? 0 : Math.max(0, inst.lo - lo - s) + Math.max(0, hi + s - inst.hi);
      const c = out * 10 + Math.abs(mean + s - mid);
      if (c < cost) { cost = c; best = s; }
    }
    return best;
  }

  const NAMES = { 4: 'whole note', 3: 'dotted half note', 2: 'half note', 1.5: 'dotted quarter note', 1: 'quarter note', 0.75: 'dotted eighth note', 0.5: 'eighth note', 0.25: 'sixteenth note' };
  const lengthName = (d) => NAMES[d] || (d + ' beats');

  Object.assign(SM, { LETTERS, MAJOR_NAMES, INSTRUMENTS, mod, wrapKey, tonicOf, keyOf, keyAlter, spell, noteName, octaveFor, lengthName });
})(globalThis);
