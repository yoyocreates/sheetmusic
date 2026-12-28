(function () {
  const SM = globalThis.SM, { esc, INSTRUMENTS, player } = SM;
  const $ = (q) => document.querySelector(q), app = $('#app');

  /* ---------- pictures ---------- */
  const dot = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
  const BODY = 'M60 36C49 34 42 41 44 49C45 54 49 55 49 59C48 63 40 64 40 74C40 85 51 88 60 88C69 88 80 85 80 74C80 64 72 63 71 59C71 55 75 54 76 49C78 41 71 34 60 36Z';
  const STRINGS = 'M60 38V80M53 62C50 65 55 69 52 73M67 62C70 65 65 69 68 73M53 78H67';
  const ART = {
    trumpet: { lw: 5, fill: 'M74 32C92 32 100 26 112 10V66C100 50 92 44 74 44ZM4 32h9v12H4ZM40 20h9v46h-9ZM53 20h9v46h-9ZM66 20h9v46h-9ZM41 11h7v6h-7ZM54 11h7v6h-7ZM67 11h7v6h-7Z', line: 'M10 38H80M32 38C18 38 18 60 32 60H82C98 60 98 38 84 38' },
    flute: { lw: 8, tf: 'rotate(-28 60 45)', fill: dot(52, 45, 6.5) + dot(66, 45, 6.5) + dot(80, 45, 6.5) + dot(94, 45, 6.5) + 'M12 45a11,8 0 1 0 22,0a11,8 0 1 0 -22,0Z', line: 'M2 45H118', cut: dot(23, 45, 1.5) + dot(52, 45, 2) + dot(66, 45, 2) + dot(80, 45, 2) + dot(94, 45, 2) },
    trombone: { lw: 5, fill: 'M60 19C76 19 84 14 94 2V48C84 36 76 31 60 31ZM28 66h9v12h-9ZM48 48h5v24h-5ZM76 48h5v24h-5Z', line: 'M66 25H24C6 25 6 49 24 49H108C117 49 117 72 108 72H34' },
    cello: { lw: 5, tf: 'translate(-8 -5)', fill: BODY + dot(60, 5, 4.5), line: 'M60 40V6M60 86V96', cut: STRINGS, bow: 'M98 10L90 90' },
    violin: { lw: 5, tf: 'rotate(52 60 48)', fill: BODY + dot(60, 3, 4.5), line: 'M60 40V4', cut: STRINGS, bow: 'M92 2L88 92' },
    clarinet: { lw: 8, tf: 'rotate(-28 60 45)', fill: 'M2 45L20 40V50ZM94 41C104 41 110 38 117 32V58C110 52 104 49 94 49Z', line: 'M18 45H98', cut: 'M28 40V50M62 40V50' + dot(38, 45, 1.8) + dot(46, 45, 1.8) + dot(54, 45, 1.8) + dot(71, 45, 1.8) + dot(79, 45, 1.8) + dot(87, 45, 1.8) }
  };
  const art = (id) => { const a = ART[id]; return `<svg class="art" aria-hidden="true" viewBox="-2 -4 124 102"><g transform="${a.tf || ''}"><path d="${a.line}" fill="none" stroke="currentColor" stroke-width="${a.lw}" stroke-linecap="round"/><path d="${a.fill}" fill="currentColor"/><path d="${a.bow || ''}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path class="cut" d="${a.cut || ''}"/></g></svg>`; };
  const ICONS = { mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3', back: 'M15 5l-7 7 7 7', find: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21', note: 'M9 18V5l11-2v13M6 15.5a3 2.5 0 1 0 0 5a3 2.5 0 1 0 0-5M17 13.5a3 2.5 0 1 0 0 5a3 2.5 0 1 0 0-5', horn: 'M3 12h11M14 9c3 0 5-1 7-4v14c-2-3-4-4-7-4M7 9v6M10.5 9v6', go: 'M9 5l7 7-7 7', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', file: 'M12 16V4M7 9l5-5 5 5M5 15v5h14v-5', print: 'M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7z', play: 'M7 4l13 8-13 8z', stop: 'M6 6h12v12H6z' };
  const icon = (n, size = 22) => `<svg aria-hidden="true" class="icon${n === 'play' || n === 'stop' ? ' solid' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;

  /* ---------- state ---------- */
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('sheet.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('sheet.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  const known = INSTRUMENTS.some((i) => i.id === store.get('inst'));
  const S = { inst: known ? store.get('inst') : 'trumpet', mine: store.get('mine', []), screen: known ? 'search' : 'inst', panel: null, song: 'birthday', part: 'vocals', q: '', bpm: 90, sel: -1, msg: '', hum: { phase: 'idle', frames: [], clef: null, tune: null, name: '' } };
  const framed = self !== top; // printing doesn't work inside another page
  let layout = '', drawn = null, rec = null;
  const inst = () => INSTRUMENTS.find((i) => i.id === S.inst);
  const all = () => [...S.mine, ...SM.SONGS];
  const song = () => all().find((x) => x.id === S.song) || SM.SONGS[0];
  const isHum = () => S.screen === 'hum';
  const pickLayout = () => (innerWidth < 700 ? 'phone' : innerWidth >= 1000 && !matchMedia('(pointer: coarse)').matches ? 'computer' : 'tablet');

  function partsOf(x) {
    const words = x.lead.some((n) => n.w), back = !!x.backing;
    return [['vocals', 'Vocals', words, 'The tune with its words'], ['music', 'Music', back, 'The backing part on its own'], ['both', 'Both', back, 'Tune on top, backing underneath'], ['melody', 'Melody only', true, 'Just the tune, no words or backing']];
  }
  const partNow = (x) => { const p = partsOf(x); return (p.find((q) => q[0] === S.part && q[2]) || p.find((q) => q[2]))[0]; };

  // What is on the page now: sounding notes for the player, written notes for the page.
  function current() {
    const i = inst();
    if (isHum()) {
      const t = S.hum.tune, clef = S.hum.clef || i.clef, up = SM.octaveFor([t.lead], i, clef);
      return { title: S.hum.name || 'My tune', clef, ks: SM.wrapKey(t.ks + i.up), time: [4, 4], pickup: 0, sound: [t.lead.map((n) => ({ ...n, m: n.m + up }))] };
    }
    const x = song(), part = partNow(x), up = SM.octaveFor([x.lead, x.backing || []], i), move = (ns, w) => ns.map((n) => ({ m: n.m + up, t: n.t, d: n.d, ...(w && n.w ? { w: n.w } : {}) }));
    const sound = { vocals: () => [move(x.lead, 1)], music: () => [move(x.backing)], both: () => [move(x.lead, 1), move(x.backing)], melody: () => [move(x.lead)] }[part]();
    return { title: x.title, clef: i.clef, ks: SM.wrapKey(x.ks + i.up), time: x.time, pickup: x.pickup, sound };
  }
  const keyLine = (c) => `${SM.MAJOR_NAMES[c.ks]} major, ${c.clef === 'G' ? 'treble' : 'bass'} clef`;

  /* ---------- pieces of screen ---------- */
  const btn = (act, inner, cls = '', attrs = '') => `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${inner}</button>`;
  const seg = (label, items) => `<div class="seg" role="group" aria-label="${label}">${items.map(([act, name, on, off]) => btn(act, name, '', `aria-pressed="${on}" ${off ? 'disabled' : ''}`)).join('')}</div>`;
  const instGrid = () => `<div class="insts">${INSTRUMENTS.map((i) => btn('inst:' + i.id, art(i.id) + `<span>${i.name}</span>`, 'inst', `aria-pressed="${i.id === S.inst}"`)).join('')}</div>`;
  const fileBtn = (text) => `<label class="btn line file">${icon('file', 20)}<span>${text}</span><input type="file" id="file" accept=".musicxml,.xml,.mxl"></label>`;
  function results() {
    const q = S.q.trim().toLowerCase(), hit = all().filter((x) => (x.title + ' ' + x.by).toLowerCase().includes(q));
    const msg = S.msg ? `<p class="warn" role="alert">${esc(S.msg)}</p>` : '';
    if (!hit.length) return msg + `<div class="none"><h2>We don’t have that one</h2><p>Newer songs belong to their writers, so the library only holds tunes that are free to share. You can still play it:</p>${btn('go:hum', icon('mic', 20) + '<span>Hum it instead</span>', 'btn main')}${fileBtn('Open a score you have')}</div>`;
    return msg + `<ul class="songs">${hit.map((x) => { const p = partsOf(x), info = x.mine ? x.by : x.by + ' · ' + (p[1][2] ? 'Vocals and music' : 'Melody'); return `<li>${btn('song:' + x.id, `<span><strong>${esc(x.title)}</strong><small>${esc(info)}</small></span>${icon('go', 18)}`, 'song', x.id === S.song && !isHum() && layout !== 'phone' ? 'aria-current="true"' : '')}${x.mine ? btn('drop:' + x.id, icon('x', 18), 'round bare', `aria-label="Remove ${esc(x.title)}"`) : ''}</li>`; }).join('')}</ul>${fileBtn('Open a score file')}`;
  }
  const finder = () => `<div class="find"><label for="q">Song or artist</label><div class="field">${icon('find')}<input id="q" type="search" autocomplete="off" placeholder="Try Happy Birthday" value="${esc(S.q)}"></div></div><div id="results">${results()}</div>`;
  const tempo = () => `<div class="tempo">${btn('slower', '−', 'round', 'aria-label="Slower"')}<span><strong>${S.bpm}</strong>beats a minute</span>${btn('faster', '+', 'round', 'aria-label="Faster"')}</div>`;
  const playBtn = () => btn('play', icon('play', 20) + '<span>Play</span>', 'btn main play');
  const noteLine = () => `<div class="noteline" id="noteline"></div>`;

  function sheet() {
    const x = song(), part = partNow(x), c = current(), about = partsOf(x).find((p) => p[0] === part)[3];
    const modes = seg('Part to play', partsOf(x).map(([id, name, ok]) => ['part:' + id, name, id === part, !ok]));
    const sub = `${layout === 'phone' ? '' : esc(x.by) + ' · '}${inst().name} · ${keyLine(c)}`, print = framed ? '' : btn('print', icon('print', 20), 'round', 'aria-label="Print"');
    if (layout === 'phone') return `<header class="bar">${btn('go:search', icon('back', 26), 'round bare', 'aria-label="Back to songs"')}<div><h1>${esc(x.title)}</h1><p>${sub}</p></div>${print}</header><div class="modes">${modes}<p>${about}</p></div><div class="paper" id="paper"></div><footer class="player">${noteLine()}<div>${playBtn()}${tempo()}</div></footer>`;
    return `<header class="bar"><div><h1>${esc(x.title)}</h1><p>${sub}</p></div><div class="tools">${print}${tempo()}${playBtn()}</div></header><div class="modes">${modes}<p>${about}</p></div><div class="paper" id="paper"></div>${noteLine()}`;
  }
  function hum() {
    const h = S.hum;
    if (h.phase === 'idle') return `<div class="mid"><h1><span>Hum it,</span> <span>sing it,</span> <span>play it</span></h1><p>Hum a few seconds of a tune. Saying “da” on each note helps. You’ll get sheet music for ${inst().name.toLowerCase()}.</p>${btn('listen', icon('mic', 64), 'mic', 'aria-label="Start listening"')}<strong>Tap to start</strong>${S.msg ? `<p class="warn" role="alert">${esc(S.msg)}</p>` : ''}<small>The recording stays on your device.</small></div>`;
    if (h.phase === 'rec') return `<div class="mid"><h1>Listening…</h1><canvas id="trace" role="img" aria-label="The pitch of your voice"></canvas><p id="heard">Start when you’re ready</p>${btn('finish', icon('stop', 20) + '<span>Done</span>', 'btn main')}</div>`;
    const c = current(), up = inst().up, clef = c.clef;
    const keys = Array.from({ length: 12 }, (_, pc) => SM.keyOf(pc)).map((ks) => ({ ks, name: SM.MAJOR_NAMES[SM.wrapKey(ks + up)] })).sort((a, b) => a.name.localeCompare(b.name));
    return `<h1>Here’s your tune</h1><div class="paper" id="paper"></div>${noteLine()}<div class="opts">${seg('Clef', [['clef:G', 'Treble clef', clef === 'G'], ['clef:F', 'Bass clef', clef === 'F']])}<label class="key" for="key"><span>Key</span><select id="key">${keys.map((k) => `<option value="${k.ks}" ${k.ks === h.tune.ks ? 'selected' : ''}>${k.name} major</option>`).join('')}</select></label></div><div class="acts">${playBtn()}${tempo()}${btn('listen', icon('mic', 20) + '<span>Try again</span>', 'btn line')}</div><form class="save" id="save"><label for="name">Name your tune</label><div><input id="name" type="text" maxlength="60" autocomplete="off" placeholder="My tune" value="${esc(h.name)}"><button class="btn tint">Save</button></div></form>${S.msg ? `<p class="ok" role="status">${esc(S.msg)}</p>` : ''}`;
  }

  /* ---------- render ---------- */
  function render(focus) {
    layout = pickLayout();
    app.className = layout;
    const main = `<main class="${isHum() ? 'hum ' + S.hum.phase : 'sheet'}">${isHum() ? hum() : sheet()}</main>`;
    const humBtn = btn('go:hum', icon('mic') + '<span>Hum a tune</span>', 'btn tint', isHum() ? 'aria-current="page"' : '');
    if (layout === 'phone') {
      const tab = (id, ic, name) => btn('go:' + id, icon(ic, 24) + `<span>${name}</span>`, 'tab', S.screen === id ? 'aria-current="page"' : '');
      const body = S.screen === 'inst' ? `<main class="pick"><h1>What do you play?</h1>${instGrid()}</main>` : S.screen === 'search' ? `<main class="search"><h1>Find a song for ${inst().name}</h1><div class="scroll">${finder()}</div></main>` : main;
      app.innerHTML = body + (S.screen === 'sheet' ? '' : `<nav aria-label="Main">${tab('inst', 'horn', 'Instrument')}${tab('search', 'note', 'Songs')}${tab('hum', 'mic', 'Hum a tune')}</nav>`);
    } else if (layout === 'computer') app.innerHTML = `<aside>${instGrid()}${finder()}${humBtn}</aside>${main}`;
    else app.innerHTML = `<div class="top">${btn('panel:inst', art(S.inst) + `<span>${inst().name}</span>${icon('down', 18)}`, 'btn line who', 'aria-haspopup="dialog"')}${btn('panel:search', icon('find') + '<span>Find a song</span>', 'btn line', 'aria-haspopup="dialog"')}${humBtn}</div>${main}${S.panel ? `<dialog id="panel" aria-label="${S.panel === 'inst' ? 'Choose an instrument' : 'Find a song'}"><header><h2>${S.panel === 'inst' ? 'What do you play?' : 'Find a song'}</h2>${btn('close', icon('x'), 'round bare', 'aria-label="Close"')}</header>${S.panel === 'inst' ? instGrid() : finder()}</dialog>` : ''}`;
    const dlg = $('#panel');
    if (dlg) { dlg.showModal(); dlg.addEventListener('close', () => { if (S.panel) { S.panel = null; render(); } }); }
    draw();
    if (isHum() && S.hum.phase === 'rec') trace();
    if (focus) $(focus)?.focus();
  }
  function draw() {
    const paper = $('#paper');
    drawn = null;
    if (!paper) return;
    const c = current(), css = getComputedStyle(paper), W = Math.max(260, Math.floor(paper.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)));
    const two = c.sound.length > 1, sp = layout === 'phone' ? (two ? 7.2 : isHum() ? 8.4 : 7.8) : Math.min(two ? 10 : 13, W / 56);
    drawn = { c, ...SM.engrave({ staves: c.sound.map((ns) => ns.map((n) => ({ ...n, m: n.m + inst().up }))), clef: c.clef, ks: c.ks, time: c.time, pickup: c.pickup, W, sp, title: c.title + ' for ' + inst().name }) };
    paper.innerHTML = drawn.svg;
    select(S.sel < c.sound[0].length ? S.sel : -1);
  }
  function select(i) {
    S.sel = i;
    const box = $('#noteline');
    document.querySelectorAll('.note.sel').forEach((n) => n.classList.remove('sel'));
    document.querySelectorAll(`.note[data-staff="0"][data-i="${i}"]`).forEach((n) => n.classList.add('sel'));
    if (!box || !drawn) return;
    const n = drawn.c.sound[0][i];
    box.innerHTML = `<span>${n ? `${SM.noteName(n.m + inst().up, drawn.c.ks)}, ${SM.lengthName(n.d)}` : isHum() ? 'Wrong note? Tap it to fix it.' : 'Tap a note to see its name'}</span>` + (n && isHum() ? `<span class="fix">${btn('fix:up', icon('up', 18), 'round', 'aria-label="Higher"')}${btn('fix:down', icon('down', 18), 'round', 'aria-label="Lower"')}${btn('fix:short', 'Shorter', 'btn line')}${btn('fix:long', 'Longer', 'btn line')}${btn('fix:drop', 'Delete', 'btn line')}</span>` : '');
  }

  /* ---------- playing ---------- */
  function halt() {
    player.stop();
    document.querySelectorAll('.note.on').forEach((n) => n.classList.remove('on'));
    document.querySelectorAll('.play').forEach((b) => { b.innerHTML = icon('play', 20) + '<span>Play</span>'; });
  }
  function start() {
    if (!drawn) return;
    const { c } = drawn, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = [], line = -1;
    select(-1);
    document.querySelectorAll('.play').forEach((b) => { b.innerHTML = icon('stop', 20) + '<span>Stop</span>'; });
    try {
      player.play({ staves: c.sound, bpm: S.bpm, inst: S.inst, onEnd: halt, onBeat(b) {
        const now = c.sound.map((ns) => ns.findIndex((n) => n.t <= b && b < n.t + n.d));
        if (now.join() === last.join()) return;
        last = now;
        document.querySelectorAll('.note.on').forEach((n) => n.classList.remove('on'));
        let el = null;
        now.forEach((i, si) => { if (i >= 0) document.querySelectorAll(`.note[data-staff="${si}"][data-i="${i}"]`).forEach((n) => { n.classList.add('on'); el = el || n; }); });
        if (el && +el.dataset.line !== line) { line = +el.dataset.line; el.closest('.line').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
      } });
    } catch (e) { halt(); }
  }

  /* ---------- humming ---------- */
  async function listen() {
    halt(); quit(); S.msg = ''; S.sel = -1;
    const fail = (m) => { quit(); S.msg = m; S.hum.phase = 'idle'; if (isHum()) render(); };
    if (!navigator.mediaDevices?.getUserMedia) return fail('This browser can’t use the microphone here. Open the app over https, or try Chrome, Edge or Safari.');
    const me = rec = { frames: [] };
    try {
      const ac = player.audio(), stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (rec !== me) return stream.getTracks().forEach((t) => t.stop());
      const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(), buf = new Float32Array(2048);
      an.fftSize = 2048; src.connect(an);
      Object.assign(me, { stream, src, t0: ac.currentTime });
      S.hum.phase = 'rec'; render();
      me.timer = setInterval(() => {
        const t = ac.currentTime - me.t0;
        an.getFloatTimeDomainData(buf);
        me.frames.push({ t, ...SM.detect(buf, ac.sampleRate) });
        trace();
        if (t > 30) finish();
      }, 25);
    } catch (e) {
      fail(e.name === 'NotAllowedError' ? 'The microphone isn’t allowed yet. If you just said yes, tap again. Otherwise allow it in your browser’s settings, or try a computer.' : e.name === 'NotFoundError' ? 'No microphone was found.' : 'The microphone didn’t start. Close other apps that use it, then try again.');
    }
  }
  function quit() { if (!rec) return; clearInterval(rec.timer); rec.src?.disconnect(); rec.stream?.getTracks().forEach((t) => t.stop()); rec = null; if (S.hum.phase === 'rec') S.hum.phase = S.hum.tune ? 'done' : 'idle'; }
  function finish() {
    if (!rec) return;
    const got = SM.transcribe(rec.frames);
    quit();
    if (!got.lead.length) { S.msg = 'We couldn’t hear a tune. Move closer to the microphone and hum a little louder.'; S.hum.phase = 'idle'; return render(); }
    Object.assign(S.hum, { phase: 'done', tune: got, clef: null, name: '' });
    S.bpm = Math.round(got.bpm / 10) * 10;
    render();
  }
  function trace() {
    const cv = $('#trace');
    if (!cv || !rec) return;
    const k = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight, g = cv.getContext('2d');
    if (cv.width !== w * k) { cv.width = w * k; cv.height = h * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = getComputedStyle(cv).color;
    const view = rec.frames.slice(-Math.floor(w / 3)), ps = view.filter((f) => f.p != null && f.r > 0.006);
    if (!ps.length) return;
    $('#heard').textContent = 'Hearing you';
    const sorted = ps.map((f) => f.p).sort((a, b) => a - b), mid = sorted[sorted.length >> 1], span = Math.max(9, sorted[Math.floor(sorted.length * 0.95)] - sorted[Math.floor(sorted.length * 0.05)]) * 1.4;
    view.forEach((f, i) => { if (f.p == null || f.r <= 0.006) return; const y = h / 2 - (f.p - mid) / span * h; if (y > 0 && y < h) g.fillRect(i * 3, y - 4, 4, 8); });
  }
  function fix(what) {
    const ns = S.hum.tune.lead, i = S.sel, n = ns[i];
    if (!n) return;
    const STEPS = [0.5, 1, 1.5, 2, 3, 4];
    if (what === 'up') n.m++;
    if (what === 'down') n.m--;
    let by = 0;
    if (what === 'drop') { if (ns.length < 2) return; by = -((ns[i + 1]?.t ?? n.t + n.d) - n.t); ns.splice(i, 1); }
    if (what === 'short') by = ([...STEPS].reverse().find((d) => d < n.d) ?? n.d) - n.d;
    if (what === 'long') by = (STEPS.find((d) => d > n.d) ?? n.d) - n.d;
    if (what !== 'drop') n.d += by;
    ns.forEach((m, k) => { if (k > i || (what === 'drop' && k === i)) m.t += by; });
    if (what === 'drop') S.sel = Math.min(i, ns.length - 1);
    draw();
    if (what === 'up' || what === 'down') player.beep(drawn.c.sound[0][i].m, S.inst);
  }

  /* ---------- events ---------- */
  function keep(x) { S.mine = [x, ...S.mine]; return store.set('mine', S.mine); }
  function go(screen) {
    halt(); if (screen !== 'hum' || S.hum.phase !== 'rec') quit();
    S.msg = ''; S.sel = -1; S.panel = null; S.screen = screen;
    render(); scrollTo(0, 0);
  }
  const ACTS = {
    go, listen, finish, close() { S.panel = null; render(); },
    panel(id) { halt(); S.msg = ''; S.panel = id; render(id === 'search' ? '#q' : null); },
    inst(id) { halt(); S.inst = id; S.hum.clef = null; store.set('inst', id); if (layout === 'phone') return go('search'); S.sel = -1; S.panel = null; render(`[data-act="inst:${id}"]`); },
    song(id) { S.song = id; S.bpm = Math.round(song().bpm / 10) * 10; go('sheet'); },
    drop(id) { halt(); S.mine = S.mine.filter((x) => x.id !== id); store.set('mine', S.mine); if (S.song === id) S.song = 'birthday'; render(); },
    part(id) { halt(); S.part = id; S.sel = -1; render(`[data-act="part:${id}"]`); },
    clef(id) { halt(); S.hum.clef = id; render(`[data-act="clef:${id}"]`); },
    slower() { halt(); S.bpm = Math.max(40, S.bpm - 10); $('.tempo strong').textContent = S.bpm; },
    faster() { halt(); S.bpm = Math.min(200, S.bpm + 10); $('.tempo strong').textContent = S.bpm; },
    play() { player.on && $('.play .solid path').getAttribute('d') === ICONS.stop ? halt() : start(); },
    print() { halt(); select(-1); print(); },
    fix(what) { halt(); fix(what); $(`[data-act="fix:${what}"]`)?.focus(); }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b) { const [a, v] = b.dataset.act.split(/:(.*)/); return ACTS[a](v); }
    const n = e.target.closest('.note[data-staff="0"]');
    if (n) tapNote(+n.dataset.i);
  });
  function tapNote(i) { halt(); const same = S.sel === i; select(same ? -1 : i); if (!same) try { player.beep(drawn.c.sound[0][i].m, S.inst); } catch (e) { /* no sound available */ } }
  document.addEventListener('keydown', (e) => { const n = e.target.closest?.('.note[role]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapNote(+n.dataset.i); } });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') { S.q = e.target.value; S.msg = ''; $('#results').innerHTML = results(); }
    if (e.target.id === 'name') S.hum.name = e.target.value;
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id === 'key') { halt(); const ks = +e.target.value, t = S.hum.tune; let by = SM.mod(SM.tonicOf(ks) - SM.tonicOf(t.ks), 12); if (by > 6) by -= 12; t.lead.forEach((n) => { n.m += by; }); t.ks = ks; render('#key'); }
    if (e.target.id === 'file' && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const x = { ...(await SM.openScore(file)), id: 'mine-' + Date.now(), mine: true };
        const kept = keep(x); S.q = ''; ACTS.song(x.id);
        if (!kept) $('.modes p').textContent += '. There’s no room to save this score for next time.';
      } catch (err) { S.msg = err instanceof SM.ScoreError ? err.message : 'That file couldn’t be opened.'; $('#results').innerHTML = results(); }
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const { tune, name } = S.hum, x = { id: 'mine-' + Date.now(), mine: true, title: name.trim() || 'My tune', by: 'You', time: [4, 4], pickup: 0, ks: tune.ks, bpm: S.bpm, lead: tune.lead.map((n) => ({ ...n })), backing: null };
    halt(); S.msg = keep(x) ? 'Saved. You’ll find it under your songs.' : 'This browser won’t let the app save tunes.'; render();
  });
  let width = innerWidth, wait;
  addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; clearTimeout(wait); wait = setTimeout(() => { halt(); pickLayout() === layout ? draw() : render(); }, 120); });
  render();
})();
