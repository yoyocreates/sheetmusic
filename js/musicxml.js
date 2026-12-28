// Opens score files: MusicXML (.musicxml, .xml) and compressed MusicXML (.mxl).
(function (root) {
  const SM = root.SM = root.SM || {};
  class ScoreError extends Error {}

  async function unzip(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), files = {};
    let e = bytes.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new ScoreError('That file looks damaged.');
    let at = v.getUint32(e + 16, true);
    for (let k = v.getUint16(e + 10, true); k > 0 && v.getUint32(at, true) === 0x02014b50; k--) {
      const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nl = v.getUint16(at + 28, true), off = v.getUint32(at + 42, true);
      const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nl)), from = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), raw = bytes.subarray(from, from + size);
      files[name] = async () => method === 0 ? raw : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    }
    return files;
  }
  const decode = (b) => new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'utf-8').decode(b);

  async function openScore(file) {
    if (file.size > 20e6) throw new ScoreError('That file is too big to open.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (decode(bytes.subarray(0, 4)) === '%PDF') throw new ScoreError('That’s a PDF. This app opens MusicXML files (.musicxml, .xml or .mxl).');
    if (decode(bytes.subarray(0, 4)) === 'MThd') throw new ScoreError('That’s a MIDI file. This app opens MusicXML files (.musicxml, .xml or .mxl).');
    let text;
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
      const files = await unzip(bytes), box = files['META-INF/container.xml'];
      const path = box && new DOMParser().parseFromString(decode(await box()), 'text/xml').querySelector('rootfile')?.getAttribute('full-path');
      const name = path && files[path] ? path : Object.keys(files).find((n) => /\.(musicxml|xml)$/i.test(n) && !n.startsWith('META-INF'));
      if (!name) throw new ScoreError('There’s no score inside that file.');
      text = decode(await files[name]());
    } else text = decode(bytes);
    return parseScore(text, file.name.replace(/\.[^.]+$/, ''));
  }

  function parseScore(text, fallback) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.querySelector('parsererror') || !doc.querySelector('score-partwise > part')) throw new ScoreError('That doesn’t look like a MusicXML score.');
    const val = (el, q) => el?.querySelector(q)?.textContent.trim(), grid = (x) => Math.round(x * 4) / 4;
    let ks = null, time = null, pickup = 0;
    const parts = [...doc.querySelectorAll('score-partwise > part')].map((part) => {
      const byStart = new Map();
      let div = 1, shift = 0, t0 = 0, len = 4;
      [...part.children].forEach((meas, mi) => {
        let t = t0, far = t0, prev = t0;
        for (const el of meas.children) {
          if (el.tagName === 'attributes') {
            div = +val(el, 'divisions') || div;
            shift = el.querySelector('transpose') ? (+val(el, 'transpose > chromatic') || 0) + 12 * (+val(el, 'transpose > octave-change') || 0) : shift;
            if (ks === null && el.querySelector('key fifths')) ks = SM.keyOf(SM.mod(SM.tonicOf(+val(el, 'key fifths')) + shift, 12));
            if (el.querySelector('time beats')) { const n = +val(el, 'time beats'), d = +val(el, 'time beat-type'); if (n && d) { len = n * 4 / d; time = time || [n, d]; } }
          } else if (el.tagName === 'backup') t -= (+val(el, 'duration') || 0) / div;
          else if (el.tagName === 'forward') t += (+val(el, 'duration') || 0) / div;
          else if (el.tagName === 'note' && !el.querySelector('grace')) {
            const d = (+val(el, 'duration') || 0) / div, chord = !!el.querySelector('chord'), at = chord ? prev : t;
            if (!chord) { prev = t; t += d; }
            const step = val(el, 'pitch > step');
            if (step && (val(el, 'staff') || '1') === '1') {
              const m = 12 * (+val(el, 'pitch > octave') + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[step] + (+val(el, 'pitch > alter') || 0) + shift, a = grid(at), old = byStart.get(a);
              const syl = val(el, 'lyric > text'), more = /begin|middle/.test(val(el, 'lyric > syllabic') || '');
              if (!old || m > old.m) byStart.set(a, { m, t: a, e: at + d, w: syl ? syl + (more ? '-' : '') : old?.w, stop: !!el.querySelector('tie[type="stop"]') });
            }
          }
          far = Math.max(far, t);
        }
        const got = far - t0;
        if (mi === 0 && got > 0 && got < len - 0.01) pickup = grid(got);
        t0 += mi === 0 && got > 0 && got < len ? got : len;
      });
      const notes = [];
      [...byStart.values()].sort((a, b) => a.t - b.t).forEach((n) => {
        const last = notes[notes.length - 1];
        if (last && n.stop && last.m === n.m && Math.abs(last.e - n.t) < 0.13) { last.e = n.e; return; }
        if (last) last.e = Math.min(last.e, n.t);
        notes.push(n);
      });
      return notes.map((n) => ({ m: n.m, t: n.t, d: Math.max(0.25, grid(n.e - n.t)), ...(n.w ? { w: n.w } : {}) }));
    }).filter((p) => p.length);
    if (!parts.length) throw new ScoreError('That score has no notes the app can read.');
    if (time && (time.some((n) => n > 9) || ![2, 4, 8].includes(time[1]))) throw new ScoreError(`The app can’t show ${time.join('/')} time yet.`);
    const li = Math.max(0, parts.findIndex((p) => p.some((n) => n.w))), bpm = Math.round(+doc.querySelector('sound[tempo]')?.getAttribute('tempo')) || 90;
    return { title: (val(doc, 'work > work-title') || val(doc, 'movement-title') || fallback || 'My score').slice(0, 80), by: (val(doc, 'identification > creator[type="composer"]') || 'Your file').slice(0, 60), time: time || [4, 4], pickup, ks: ks || 0, bpm: Math.min(200, Math.max(40, bpm)), lead: parts[li], backing: parts.find((_, i) => i !== li) || null };
  }
  Object.assign(SM, { openScore, parseScore, ScoreError });
})(globalThis);
