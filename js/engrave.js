// Turns notes into sheet music, as an SVG string.
(function (root) {
  const SM = root.SM = root.SM || {};
  const EPS = 1e-6;
  const VALUES = [[4, 'w', 0], [3, 'h', 1], [2, 'h', 0], [1.5, 'q', 1], [1, 'q', 0], [0.75, 'e', 1], [0.5, 'e', 0], [0.25, 's', 0]];
  const r2 = (n) => Math.round(n * 100) / 100;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

  // Cut one length, starting at beat t of its bar, into lengths that have a note shape.
  function pieces(t, d) {
    const out = [];
    while (d > EPS) {
      const toBeat = 1 - (t % 1);
      const room = t % 1 > EPS && d > toBeat + EPS && Math.abs(d - 1) > EPS ? toBeat : d;
      const v = VALUES.find((x) => x[0] <= room + EPS);
      if (!v) break;
      out.push({ t, d: v[0], v: v[1], dot: v[2] });
      t += v[0]; d -= v[0];
    }
    return out;
  }

  // Lay notes into bars, tying over bar lines and filling silence with rests.
  function toBars(notes, barLen, pickup, count) {
    const bars = [], start = (i) => (pickup ? (i === 0 ? 0 : pickup + (i - 1) * barLen) : i * barLen);
    for (let i = 0; i < count; i++) {
      const a = start(i), b = pickup && i === 0 ? pickup : a + barLen, items = [];
      let at = a;
      const rest = (to) => { if (to > at + EPS) items.push(...(at === a && to >= b - EPS && b - a > barLen - EPS ? [{ t: 0, d: b - a, v: 'w', rest: true, full: true }] : pieces(at - a, to - at).map((p) => ({ ...p, rest: true })))); };
      notes.forEach((n, k) => {
        const s = Math.max(n.t, a, at), e = Math.min(n.t + n.d, b);
        if (e <= s + EPS) return;
        rest(s);
        const ps = pieces(s - a, e - s);
        ps.forEach((p, q) => items.push({ ...p, m: n.m, i: k, w: q === 0 && s === n.t ? n.w : undefined, tie: q < ps.length - 1 || n.t + n.d > b + EPS }));
        at = e;
      });
      rest(b);
      bars.push({ a, len: b - a, items });
    }
    return bars;
  }

  // o: { staves: [notes (written pitch)], clef, ks, time: [n, d], pickup, W, sp, title }
  function engrave(o) {
    const s = o.sp, G = SM.GLYPHS, base = o.clef === 'G' ? 30 : 18, barLen = o.time[0] * 4 / o.time[1];
    const group = o.time[1] === 8 && o.time[0] % 3 === 0 ? 1.5 : 1;
    const end = Math.max(barLen, o.end || 0, ...o.staves.flat().map((n) => n.t + n.d));
    const count = Math.max(1, Math.ceil((end - (o.pickup || 0)) / barLen - EPS)) + (o.pickup ? 1 : 0);
    const staves = o.staves.map((n) => toBars(n, barLen, o.pickup || 0, count));
    const hasWords = staves.map((b) => b.some((x) => x.items.some((i) => i.w)));
    const glyph = (n, x, y) => G[n].replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => r2(x + a * s) + ',' + r2(y + b * s));
    const box = (x, y, w, h) => `M${r2(x)},${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;
    const dotAt = (x, y) => { const r = r2(s * 0.22); return `M${r2(x - r)},${r2(y)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`; };

    // Which accidentals to print: only when a pitch differs from the key or from earlier in the bar.
    let hi = base + 8, lo = base;
    staves.forEach((bars) => bars.forEach((bar) => {
      const seen = {};
      let tiedFrom = null;
      bar.items.forEach((n) => {
        if (n.rest) { tiedFrom = null; return; }
        const p = SM.spell(n.m, o.ks), was = seen[p.pos] ?? SM.keyAlter(SM.LETTERS[SM.mod(p.pos, 7)], o.ks);
        n.p = p.pos; hi = Math.max(hi, p.pos); lo = Math.min(lo, p.pos);
        if (p.alter !== was && tiedFrom !== n.i) n.acc = p.alter > 0 ? 's' : p.alter < 0 ? 'b' : 'n';
        seen[p.pos] = p.alter; tiedFrom = n.tie ? n.i : null;
      });
    }));

    const slots = staves[0].map((bar, bi) => {
      const items = staves.flatMap((b) => b[bi].items), ts = [...new Set(items.map((n) => r2(n.t)))].sort((a, b) => a - b), at = {};
      let w = 0;
      ts.forEach((t, k) => { if (items.some((n) => n.acc && r2(n.t) === t)) w += 0.28; at[t] = w; w += Math.max(0.5, Math.pow((ts[k + 1] ?? bar.len) - t, 0.6)); });
      return { at, w };
    });
    const nk = Math.abs(o.ks), headW = (first) => s * (3.4 + nk * 1.02 + (nk ? 0.5 : 0) + (first ? 2.4 : 0));
    const minUnit = s * (hasWords.some(Boolean) ? 4.4 : 3.5), lines = [[]];
    let used = headW(true);
    slots.forEach((sl, i) => {
      const w = sl.w * minUnit + s * 1.1;
      if (lines[lines.length - 1].length && used + w > o.W) { lines.push([]); used = headW(false); }
      lines[lines.length - 1].push(i); used += w;
    });

    const above = s * Math.max(3.2, (hi - base - 8) / 2 + 1.6), below = Math.max(3.4, (base - lo) / 2 + 1.6);
    const wordY = 4 + Math.max(2.6, (base - lo) / 2 + 2), staffGap = s * Math.max(hasWords[0] ? wordY + 1.2 : 0, 4 + below) + above * 0.75;
    const lineH = above + staffGap * (staves.length - 1) + s * (hasWords[staves.length - 1] ? wordY + 1.4 : 4 + below - 1);
    let out = '';
    const spots = []; // where each note of the top staff starts, for adding notes by tapping
    const lineTops = [];
    lines.forEach((ln, li) => {
      const y0 = li * lineH + above, last = li === lines.length - 1, x0 = headW(li === 0);
      lineTops.push(y0);
      const sum = ln.reduce((a, i) => a + slots[i].w, 0), natural = x0 + sum * minUnit * 1.25 + ln.length * s * 1.1;
      const right = (last && lines.length > 1 ? Math.min(o.W, natural) : o.W) - s * 0.1, unit = (right - x0 - ln.length * s * 1.1) / sum;
      let lineInk = '', ink = '', notesOut = '', wordsOut = '';
      staves.forEach((bars, si) => {
        const yt = y0 + si * staffGap, Y = (p) => yt + (8 - (p - base)) * s / 2, tie = [];
        for (let k = 0; k < 5; k++) lineInk += box(0, yt + k * s - s * 0.06, right, s * 0.13);
        ink += o.clef === 'G' ? glyph('G', s * 0.4, yt + 3 * s) : glyph('F', s * 0.4, yt + s);
        const order = o.ks > 0 ? [38, 35, 39, 36, 33, 37, 34] : [34, 37, 33, 36, 32, 35, 31];
        for (let k = 0; k < nk; k++) ink += glyph(o.ks > 0 ? 's' : 'b', s * (3.5 + k * 1.02), Y(order[k] - (o.clef === 'G' ? 0 : 14)));
        if (li === 0) o.time.forEach((n, k) => { ink += glyph('t' + n, x0 - s * 2.1, yt + (k ? 3 : 1) * s); });
        const draw = {}, add = (n, d) => { const k = n.i; draw[k] = draw[k] || { d: '', x: n.x, n }; draw[k].d += d; };
        let x = x0;
        ln.forEach((bi) => {
          const bar = bars[bi], sl = slots[bi], items = bar.items.map((n) => ({ ...n, x: x + s * 0.7 + sl.at[r2(n.t)] * unit }));
          for (let k = 0; k < items.length; k++) {
            const n = items[k];
            if (n.rest) {
              const y = yt + 2 * s, sh = n.full ? 'rw' : { w: 'rw', h: 'rh', q: 'r', e: 're', s: 'rs' }[n.v], rx = n.full ? x + (sl.w * unit) / 2 - s * 0.2 : n.x;
              ink += glyph(sh, rx, sh === 'rw' ? y - s : y) + (n.dot ? dotAt(rx + s * 1.6, y - s / 2) : '');
              continue;
            }
            const beam = [n];
            if (n.v === 'e' || n.v === 's')
              while (items[k + 1] && !items[k + 1].rest && 'es'.includes(items[k + 1].v) && Math.floor(items[k + 1].t / group + EPS) === Math.floor(n.t / group + EPS)) beam.push(items[++k]);
            beam.forEach((b) => {
              const y = Y(b.p);
              let d = glyph(b.v === 'w' ? 'w' : b.v === 'h' ? 'h' : 'q', b.x, y);
              if (b.acc) d += glyph(b.acc, b.x - s * (b.acc === 'b' ? 1.1 : 1.2), y);
              if (b.dot) d += dotAt(b.x + s * 1.7, y - (SM.mod(b.p - base, 2) === 0 ? s / 2 : 0));
              for (let l = base - 2; l >= b.p; l -= 2) lineInk += box(b.x - s * 0.4, Y(l) - s * 0.08, s * 2, s * 0.16);
              for (let l = base + 10; l <= b.p; l += 2) lineInk += box(b.x - s * 0.4, Y(l) - s * 0.08, s * 2, s * 0.16);
              add(b, d);
              if (!si && !spots.some((q) => q.i === b.i)) spots.push({ i: b.i, line: li, x: b.x + s * 0.6 });
              tie.push(b);
              if (b.w) wordsOut += `<text x="${r2(b.x + s * 0.59)}" y="${r2(yt + s * wordY)}">${esc(b.w)}</text>`;
            });
            if (n.v === 'w') continue;
            const up = beam.reduce((a, b) => a + b.p, 0) / beam.length < base + 4, sx = (b) => (up ? b.x + s * 1.06 : b.x);
            if (beam.length === 1) {
              const y = Y(n.p), len = Math.max(3.5 * s, Math.abs(y - (yt + 2 * s))), ye = up ? y - len : y + len;
              add(n, box(sx(n), up ? ye : y + s * 0.17, s * 0.12, len - s * 0.17) + (n.v === 'e' ? glyph(up ? 'fu' : 'fd', sx(n), ye) : n.v === 's' ? glyph(up ? 'su' : 'sd', sx(n), ye) : ''));
              continue;
            }
            const ys = beam.map((b) => Y(b.p)), by = up ? Math.min(...ys) - 3.3 * s : Math.max(...ys) + 3.3 * s;
            beam.forEach((b, q) => add(b, box(sx(b), up ? by : ys[q] + s * 0.17, s * 0.12, Math.abs(ys[q] - by) - s * 0.17)));
            const bar1 = (xa, xb, lvl) => { const yy = up ? by + lvl * s * 0.75 : by - s * 0.5 - lvl * s * 0.75; ink += box(xa, yy, xb - xa + s * 0.12, s * 0.5); };
            bar1(sx(beam[0]), sx(beam[beam.length - 1]), 0);
            beam.forEach((b, q) => {
              if (b.v !== 's') return;
              if (beam[q + 1]?.v === 's') bar1(sx(b), sx(beam[q + 1]), 1);
              else if (beam[q - 1]?.v !== 's') q ? bar1(sx(b) - s, sx(b), 1) : bar1(sx(b), sx(b) + s, 1);
            });
          }
          x += sl.w * unit + s * 1.1;
          if (last && bi === ln[ln.length - 1]) ink += box(right - s * 0.45, yt, s * 0.45, 4 * s) + box(right - s, yt, s * 0.14, 4 * s);
          else lineInk += box(x - s * 0.14, yt, s * 0.14, 4 * s);
        });
        tie.forEach((b, q) => {
          if (!b.tie) return;
          const to = tie[q + 1], x1 = b.x + s * 1.2, x2 = to ? to.x : right - s * 0.3, dir = b.p < base + 4 ? 1 : -1, y = Y(b.p) + dir * s * 0.7, c = dir * s;
          ink += `M${r2(x1)},${r2(y)}Q${r2((x1 + x2) / 2)},${r2(y + c)} ${r2(x2)},${r2(y)}Q${r2((x1 + x2) / 2)},${r2(y + c * 0.7)} ${r2(x1)},${r2(y)}Z`;
        });
        for (const k in draw) {
          const { d, x: nx, n } = draw[k];
          notesOut += `<g class="note" data-staff="${si}" data-i="${k}" data-line="${li}"${si ? '' : ` tabindex="0" role="button" aria-label="${esc(SM.noteName(n.m, o.ks))}"`}><rect x="${r2(nx - s * 0.7)}" y="${r2(yt - s * 1.6)}" width="${r2(s * 2.6)}" height="${r2(s * 7.2)}" fill="transparent"/><path d="${d}"/></g>`;
        }
      });
      if (staves.length > 1) ink += box(0, y0, s * 0.22, staffGap + 4 * s);
      out += `<g class="line"><path class="staff" d="${lineInk}"/><path d="${ink}"/>${notesOut}<g class="words" font-size="${r2(Math.max(12, s * 1.35))}">${wordsOut}</g></g>`;
    });
    const H = Math.ceil(lines.length * lineH);
    return { svg: `<svg role="group" aria-label="${esc(o.title || 'Sheet music')}" width="${o.W}" height="${H}" viewBox="0 0 ${o.W} ${H}">${out}</svg>`, height: H, sp: s, base, spots, lineTops, lineH, bars: count, staves };
  }
  Object.assign(SM, { engrave, toBars, esc });
})(globalThis);
