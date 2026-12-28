// Turns a hummed or sung recording into notes. Everything here is plain maths, so it can be tested without a microphone.
(function (root) {
  const SM = root.SM = root.SM || {};
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

  // YIN pitch detection on one short buffer. Returns { p: pitch as a fractional MIDI number or null, r: loudness }.
  function detect(buf, rate) {
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const r = Math.sqrt(sum / buf.length);
    if (r < 0.004) return { p: null, r };
    const lo = Math.floor(rate / 1100), hi = Math.min(Math.floor(rate / 75), buf.length >> 1), win = buf.length - hi;
    const d = new Float32Array(hi + 1);
    let run = 0, tau = -1;
    for (let k = 1; k <= hi; k++) {
      let a = 0;
      for (let i = 0; i < win; i++) { const x = buf[i] - buf[i + k]; a += x * x; }
      run += a; d[k] = run ? a * k / run : 1;
    }
    for (let k = lo; k < hi; k++) if (d[k] < 0.18) { while (k + 1 < hi && d[k + 1] < d[k]) k++; tau = k; break; }
    if (tau < 0) return { p: null, r };
    const a = d[tau - 1], b = d[tau], c = d[tau + 1], q = a + c - 2 * b, t = q ? tau + (a - c) / (2 * q) : tau;
    return { p: 69 + 12 * Math.log2(rate / t / 440), r };
  }

  // frames: [{ t: seconds, p, r }] -> sung notes [{ p, a: start, b: end }]
  function segment(frames, shortest = 0.08) {
    const loud = [...frames.map((f) => f.r)].sort((a, b) => a - b)[Math.floor(frames.length * 0.9)] || 0, gate = Math.max(0.006, loud * 0.14);
    const fs = frames.map((f, i) => {
      if (f.p == null || f.r < gate) return { ...f, p: null };
      const near = frames.slice(Math.max(0, i - 2), i + 3).filter((x) => x.p != null).map((x) => x.p);
      return { ...f, p: median(near) };
    });
    const out = [];
    let cur = null, off = [], quiet = 0, peak = 0, dip = Infinity;
    const close = () => { if (cur) out.push(cur); cur = null; off = []; quiet = 0; peak = 0; dip = Infinity; };
    const open = (list) => { close(); cur = list; peak = Math.max(...list.map((f) => f.r)); };
    for (const f of fs) {
      if (f.p == null) { if (cur && ++quiet >= 3) close(); continue; }
      quiet = 0;
      if (!cur) { open([f]); continue; }
      if (Math.abs(f.p - median(cur.slice(-12).map((x) => x.p))) > 0.65) { off.push(f); if (off.length >= 3) { const next = off; open(next); } continue; }
      off = [];
      if (f.r < peak * 0.5) dip = Math.min(dip, f.r);
      if (dip < Infinity && f.r > dip * 1.7 && f.r > peak * 0.55) { open([f]); continue; } // same pitch sung again
      peak = Math.max(peak * 0.995, f.r);
      cur.push(f);
    }
    close();
    return out.map((g) => { const c = g.slice(Math.floor(g.length * 0.2), Math.ceil(g.length * 0.9)); return { p: median((c.length ? c : g).map((f) => f.p)), a: g[0].t, b: g[g.length - 1].t }; }).filter((n) => n.b - n.a >= shortest);
  }

  const PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]; // how strongly each step belongs to a major key
  function findKey(notes) {
    const w = Array(12).fill(0);
    notes.forEach((n) => { w[SM.mod(n.m, 12)] += n.d; });
    if (notes.length) w[SM.mod(notes[notes.length - 1].m, 12)] += 0.75; // tunes tend to end at home
    const mw = w.reduce((a, b) => a + b, 0) / 12, mp = PROFILE.reduce((a, b) => a + b, 0) / 12;
    let best = 0, top = -Infinity;
    for (let k = 0; k < 12; k++) { const c = w.reduce((a, x, i) => a + (x - mw) * (PROFILE[SM.mod(i - k, 12)] - mp), 0); if (c > top) { top = c; best = k; } }
    return SM.keyOf(best);
  }

  // grid: the shortest note allowed, in beats. near: the speed of the part before, if there is one.
  function findTempo(raw, grid, near) {
    const gaps = raw.slice(1).map((n, i) => n.a - raw[i].a);
    if (!gaps.length) return near || 90;
    const from = near ? Math.round(near * 0.75) : 60, to = near ? Math.round(near * 1.33) : 160;
    let best = near || 90, low = Infinity;
    for (let bpm = from; bpm <= to; bpm++) {
      const err = gaps.reduce((a, g) => { const b = g * bpm / 60, q = Math.max(grid, Math.round(b / grid) * grid); return a + Math.min(0.5, Math.abs(b - q) * 0.5 / grid); }, 0) / gaps.length + 0.05 * Math.abs(Math.log2(bpm / (near || 100)));
      if (err < low) { low = err; best = bpm; }
    }
    return best;
  }

  // Whole job: frames -> { lead, ks, bpm }
  function transcribe(frames, { fast = false, near = 0 } = {}) {
    const grid = fast ? 0.25 : 0.5, raw = segment(frames, fast ? 0.045 : 0.08);
    if (!raw.length) return { lead: [], ks: 0, bpm: 90 };
    // People rarely hum exactly in tune with a piano, so measure how far off they are overall and correct for it.
    let x = 0, y = 0;
    raw.forEach((n) => { const a = 2 * Math.PI * n.p, w = n.b - n.a; x += w * Math.cos(a); y += w * Math.sin(a); });
    const drift = Math.atan2(y, x) / (2 * Math.PI), bpm = findTempo(raw, grid, near), lead = [];
    let t = 0;
    const snap = (sec) => Math.max(grid, Math.round(sec * bpm / 60 / grid) * grid);
    raw.forEach((n, i) => {
      const next = raw[i + 1], step = next ? snap(next.a - n.a) : snap(n.b - n.a + 0.08), held = snap(n.b - n.a + 0.08);
      lead.push({ m: Math.round(n.p - drift), t, d: step - held >= 1 ? held : step });
      t += step;
    });
    return { lead, ks: findKey(lead), bpm };
  }
  Object.assign(SM, { detect, segment, findKey, transcribe });
})(globalThis);
