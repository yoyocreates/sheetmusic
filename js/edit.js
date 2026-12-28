// Changes to a tune being written: { lead: notes in order, end: its length in beats, ks, time, bpm }.
(function (root) {
  const SM = root.SM = root.SM || {};
  const STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
  const last = (t) => t.lead.reduce((a, n) => Math.max(a, n.t + n.d), 0);
  const shift = (t, from, by) => { t.lead.forEach((n, k) => { if (k >= from) n.t += by; }); t.end += by; };

  // Add a note before note k (or at the end). It uses up any silence there first, then moves the rest along.
  function insert(t, k, m, d) {
    if (k >= t.lead.length) { t.lead.push({ m, t: t.end, d }); t.end += d; return t.lead.length - 1; }
    const at = k ? t.lead[k - 1].t + t.lead[k - 1].d : 0, gap = t.lead[k].t - at;
    shift(t, k, Math.max(0, d - gap));
    t.lead.splice(k, 0, { m, t: at, d });
    return k;
  }
  const rest = (t, k, d) => shift(t, k, d);
  function remove(t, i) {
    const n = t.lead[i], next = t.lead[i + 1], by = (next ? next.t : t.end) - n.t;
    t.lead.splice(i, 1); shift(t, i, -by);
  }
  function resize(t, i, dir) {
    const n = t.lead[i], d = (dir > 0 ? STEPS.find((x) => x > n.d) : [...STEPS].reverse().find((x) => x < n.d)) ?? n.d, by = d - n.d;
    n.d = d; shift(t, i + 1, by);
  }
  const middle = (ns) => ns.reduce((a, n) => a + n.m, 0) / ns.length;
  // Put another part on the end, starting on the next beat. Returns the range of its notes.
  // Voices often sit an octave away from what is written, so a part that lands far off is moved by whole octaves.
  function join(t, lead) {
    const at = Math.ceil(t.end - 1e-6), from = t.lead.length, off = from ? middle(t.lead) - middle(lead) : 0, by = Math.abs(off) >= 9 ? 12 * Math.round(off / 12) : 0;
    lead.forEach((n) => t.lead.push({ ...n, m: n.m + by, t: n.t + at }));
    t.end = last(t);
    return { from, to: t.lead.length };
  }
  SM.edit = { insert, rest, remove, resize, join, last };
})(globalThis);
