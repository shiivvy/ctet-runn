/* Lesson engine shared by every course: router, canvas scenes, controls, question bank, saved progress.
   A course page loads this file, then its own course.js (fills COURSE) and chapter files (push into CH). */
const W = 400, H = 300; // logical canvas size for every scene
const CH = []; // chapters pushed by ch*.js: {n,title,color,blurb,scenes:[...],quiz:[...]}
// Course settings, filled in by the course's course.js. hub = link to the list of all courses (null inside the Android app).
const COURSE = { id: 'course', title: 'Course', sub: '', color: '#14324a', hero: total => total + ' animations', hub: null };

/* ---------- drawing helpers (logical coordinates) ---------- */
const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const D = {
  clear(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); },
  circ(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  ell(c, x, y, rx, ry, stroke, lw, dash) { if (typeof lw === 'string') { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = stroke; c.fill(); stroke = lw; lw = dash; dash = null; } c.beginPath(); c.setLineDash(dash || []); c.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), 0, 0, 7); c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); c.setLineDash([]); },
  line(c, x1, y1, x2, y2, col, lw, dash) { c.beginPath(); c.setLineDash(dash || []); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw || 1; c.stroke(); c.setLineDash([]); },
  arrow(c, x1, y1, x2, y2, col, lw, head) {
    head = head || 7; D.line(c, x1, y1, x2, y2, col, lw); const a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - head * Math.cos(a - .45), y2 - head * Math.sin(a - .45)); c.lineTo(x2 - head * Math.cos(a + .45), y2 - head * Math.sin(a + .45)); c.closePath(); c.fillStyle = col; c.fill();
  },
  txt(c, s, x, y, size, col, align, weight) { c.font = (weight || 600) + ' ' + (size || 12) + 'px ' + FONT; c.fillStyle = col || '#fff'; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); },
  rect(c, x, y, w, h, fill, stroke, r, lw) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 0); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  // smooth closed/open curve through points (Catmull-Rom)
  curve(c, pts, close) {
    const n = pts.length, P = i => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  },
  label(c, s, x, y, bg, fg, size) { c.font = '700 ' + (size || 11) + 'px ' + FONT; const w = c.measureText(s).width + 12; D.rect(c, x - w / 2, y - 9.5, w, 19, bg || 'rgba(0,0,0,.55)', null, 6); D.txt(c, s, x, y + .5, size || 11, fg || '#fff', 'center', 700); },
  stars(c, seed, n, t) { let s = seed || 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < (n || 70); i++) { const x = r() * W, y = r() * H, sz = r() * 1.1 + .2, a = .3 + r() * .6, tw = t ? .75 + .25 * Math.sin(t * (1 + r() * 2) + i) : 1; D.circ(c, x, y, sz, 'rgba(255,255,255,' + (a * tw).toFixed(3) + ')'); } },
  grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; },
  sky(c, top, bottom, h) { c.fillStyle = D.grad(c, 0, 0, 0, h || H, [[0, top], [1, bottom]]); c.fillRect(0, 0, W, h || H); },
  img(src) { const i = new Image(); i.src = src; return i; },
  ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
  clamp(x, a, b) { return Math.max(a, Math.min(b, x)); },
  lerp(a, b, u) { return a + (b - a) * u; },
  // 0 -> 1 -> 0 over `period` seconds, resting `hold` seconds at each end (no jumps)
  swing(t, period, hold) { hold = hold || 0; const run = period / 2 - hold, ph = t % period; if (ph < run) return D.ease(ph / run); if (ph < run + hold) return 1; if (ph < 2 * run + hold) return 1 - D.ease((ph - run - hold) / run); return 0; },
  // 0 -> 1 over `run` seconds, rest `hold`, then fade back quickly: for build-up animations
  build(t, run, hold) { const p = run + hold + .8, ph = t % p; return ph < run ? D.ease(ph / run) : ph < run + hold ? 1 : 1 - (ph - run - hold) / .8; },
  hhmm(mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; let h = Math.floor(mins / 60), m = mins % 60; const ap = h < 12 ? 'a.m.' : 'p.m.'; let h12 = h % 12; if (h12 === 0) h12 = 12; return h12 + ':' + String(m).padStart(2, '0') + ' ' + ap; }
};

/* ---------- progress ---------- */
const Store = {
  _c: null,
  get() { if (Store._c) return Store._c; try { Store._c = JSON.parse(localStorage.getItem(COURSE.id) || '{}'); } catch (e) { Store._c = {}; } return Store._c; },
  set(v) { Store._c = v; try { localStorage.setItem(COURSE.id, JSON.stringify(v)); } catch (e) {} },
  seen(ch, i) { const s = Store.get(); s.seen = s.seen || {}; if (!s.seen[ch + '.' + i]) { s.seen[ch + '.' + i] = 1; Store.set(s); } },
  isSeen(ch, i) { const s = Store.get(); return !!(s.seen && s.seen[ch + '.' + i]); },
  ans(ch, i, v) { const s = Store.get(); s.ans = s.ans || {}; if (v === undefined) return s.ans[ch + '.' + i]; if (v === null) delete s.ans[ch + '.' + i]; else s.ans[ch + '.' + i] = v; Store.set(s); },
  last(h) { const s = Store.get(); if (h === undefined) return s.last; s.last = h; Store.set(s); }
};
const qState = (ch, i) => { const a = Store.ans(ch.n, i); return a === undefined ? 'todo' : a === ch.quiz[i].a ? 'ok' : 'bad'; };
const isReal = q => /^Real/.test(q.tag || '');
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);

/* ---------- app ---------- */
const App = {
  raf: 0, cleanup: null,
  start() {
    document.getElementById('back').onclick = () => { if (!App.back() && COURSE.hub) location.href = COURSE.hub; };
    window.addEventListener('hashchange', () => App.route());
    document.addEventListener('keydown', e => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') { document.getElementById('back').click(); return; }
      if (App.onkey) App.onkey(e);
    });
    App.route();
    App.offline();
  },
  // Android back button calls this; returns true if it handled navigation. Goes one level up.
  back() {
    const p = (location.hash || '#/').slice(2).split('/');
    if (p[0] === 'bank' || p[0] === 'tests' || p[0] === 'report') { location.replace('#/'); return true; }
    if (p[0] === 't') { location.replace('#/tests'); return true; }
    if (p[0] !== 'c') return false;
    if (p[2] === 'q' && App.from === 'bank') { location.replace('#/bank/' + (App.bankFilter || 'all')); return true; }
    location.replace(p.length > 2 ? '#/c/' + p[1] : '#/');
    return true;
  },
  head(t, sub, color, showBack) {
    document.getElementById('ttl').textContent = t; document.getElementById('sub').textContent = sub || '';
    document.title = t === COURSE.title ? COURSE.sub + ' · CTET Run' : t + ' · ' + COURSE.sub;
    document.getElementById('bar').style.background = color || '#14324a';
    document.getElementById('back').style.visibility = showBack ? 'visible' : 'hidden';
    document.querySelector('meta[name=theme-color]').content = color || '#14324a';
  },
  go(h) { location.hash = h; },
  route() {
    cancelAnimationFrame(App.raf); App.onkey = null; if (App.cleanup) { App.cleanup(); App.cleanup = null; }
    const p = (location.hash || '#/').slice(2).split('/');
    const v = document.getElementById('view');
    v.classList.remove('in'); void v.offsetWidth; v.classList.add('in');
    if (p[0] === 'bank') { App.from = 'bank'; App.bankFilter = p[1] || 'all'; App.bank(v, App.bankFilter); return App.top(App.bankY || 0); }
    if (App.routes && App.routes[p[0]]) { App.from = null; App.top(0); return App.routes[p[0]](v, p); }
    if (p[0] === 'c') {
      const ch = CH.find(x => x.n == p[1]); if (!ch) return App.home(v);
      if (p[2] !== 'q') { App.from = null; }
      App.top(0);
      if (p[2] === 's') return App.scene(v, ch, D.clamp(+p[3] || 0, 0, ch.scenes.length - 1));
      if (p[2] === 'quiz') { const first = ch.quiz.findIndex((_, i) => qState(ch, i) === 'todo'); return location.replace('#/c/' + ch.n + '/q/' + ((first < 0 ? 0 : first) + 1)); }
      if (p[2] === 'q') return App.question(v, ch, D.clamp((+p[3] || 1) - 1, 0, ch.quiz.length - 1));
      return App.chapter(v, ch);
    }
    App.from = null; App.bankY = 0; App.top(0);
    App.home(v);
  },
  top(y) { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); },
  // Offline copy: a service worker keeps every file after the first visit (web only; the Android app ships the files).
  offline() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    const me = [...document.scripts].find(s => /core\/engine\.js/.test(s.src)); if (!me) return;
    const root = me.src.replace(/core\/engine\.js.*$/, '');
    navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(() => {});
  },
  home(v) {
    App.head(COURSE.title, COURSE.sub, COURSE.color, !!COURSE.hub);
    const total = CH.reduce((a, c) => a + c.scenes.length, 0);
    const seen = CH.reduce((a, c) => a + c.scenes.filter((_, i) => Store.isSeen(c.n, i)).length, 0);
    const qs = CH.reduce((a, c) => a + c.quiz.length, 0), done = CH.reduce((a, c) => a + c.quiz.filter((_, i) => qState(c, i) !== 'todo').length, 0);
    const last = Store.last(), wrong = CH.reduce((a, c) => a + c.quiz.filter((_, i) => qState(c, i) === 'bad').length, 0);
    v.innerHTML = `<div class="hero"><div class="big">See it move. Then it sticks.</div>
      ${COURSE.hero(total)}
      <div class="bar2" style="background:rgba(255,255,255,.15)"><i style="width:${Math.round(100 * seen / total)}%;background:#ffd27a"></i></div>
      <div style="font-size:12px;margin-top:5px;opacity:.8">${seen} of ${total} animations watched · ${done} of ${qs} questions tried</div></div>
      <div class="quick">${last ? `<a class="qbtn" href="${last}">&#9654; Continue where you left off</a>` : `<a class="qbtn" href="#/c/${CH[0].n}">&#9654; Start with Chapter ${CH[0].n}</a>`}<a class="qbtn alt" href="#/bank">Question bank: all ${qs} questions</a><a class="qbtn alt" href="#/report">My results: every question done, right or wrong</a>${wrong ? `<a class="qbtn alt bad" href="#/bank/bad">Revise my ${wrong} wrong answer${wrong > 1 ? 's' : ''}</a>` : ''}</div>
      ${typeof TESTS !== 'undefined' && TESTS.length ? `<h2>Mock tests <span class="h2n">CTET pattern, no timer</span></h2>` + App.testCards() : ''}
      <h2>Chapters</h2>` + CH.map(c => {
        const s = c.scenes.filter((_, i) => Store.isSeen(c.n, i)).length, ok = c.quiz.filter((_, i) => qState(c, i) === 'ok').length, tried = c.quiz.filter((_, i) => qState(c, i) !== 'todo').length;
        return `<a class="chap" href="#/c/${c.n}"><div class="no" style="background:${c.color}">${c.n}</div>
          <div style="flex:1;min-width:0"><div class="nm">${c.title}</div><div class="meta">${c.scenes.length} animations · ${c.quiz.length} questions${tried ? ` · ${ok}/${tried} right` : ''}</div>
          <div class="bar2"><i style="width:${Math.round(100 * s / c.scenes.length)}%"></i></div></div></a>`;
      }).join('') + (COURSE.credits ? `<p class="credits">${COURSE.credits}</p>` : '');
  },
  chapter(v, ch) {
    Store.last('#/c/' + ch.n);
    App.head('Ch ' + ch.n + ' · ' + ch.title, '', ch.color, true);
    const ok = ch.quiz.filter((_, i) => qState(ch, i) === 'ok').length, tried = ch.quiz.filter((_, i) => qState(ch, i) !== 'todo').length;
    v.innerHTML = `<div class="hero" style="background:${ch.color}">${ch.blurb}</div><h2>Animations</h2>` +
      ch.scenes.map((s, i) => `<a class="scene ${Store.isSeen(ch.n, i) ? 'done' : ''}" href="#/c/${ch.n}/s/${i}"><div class="k">${i + 1}</div><div><div class="s">${s.t}</div><div class="d">${s.d || ''}</div></div></a>`).join('') +
      `<h2>Questions <span class="h2n">${tried ? ok + ' right of ' + tried + ' tried' : ch.quiz.length + ' questions'}</span></h2>` + App.palette(ch, -1) +
      `<button class="quizbtn" onclick="App.go('#/c/${ch.n}/quiz')">${tried && tried < ch.quiz.length ? 'Continue practice' : tried ? 'Review practice' : 'Start practice'}</button>` + App.nextCh(ch);
  },
  nextCh(ch) {
    const k = CH.indexOf(ch), nx = CH[k + 1];
    return nx ? `<a class="nextch" href="#/c/${nx.n}"><span>Next chapter</span><b>${nx.n}. ${esc(nx.title)}</b></a>` : `<a class="nextch" href="#/"><span>Last chapter done</span><b>Back to all chapters</b></a>`;
  },
  palette(ch, cur) {
    return `<div class="pal">` + ch.quiz.map((q, i) => `<a href="#/c/${ch.n}/q/${i + 1}" class="${qState(ch, i)}${i === cur ? ' cur' : ''}${isReal(q) ? ' real' : ''}" title="${esc(q.tag || '')}">${i + 1}</a>`).join('') +
      `</div><div class="legend"><span class="ok"></span>right <span class="bad"></span>wrong <span class="todo"></span>not tried <span class="realdot"></span>real CTET</div>`;
  },
  scene(v, ch, i) {
    const sc = ch.scenes[i];
    Store.seen(ch.n, i); Store.last('#/c/' + ch.n + '/s/' + i);
    App.head(sc.t, 'Ch ' + ch.n + ' · ' + (i + 1) + '/' + ch.scenes.length, ch.color, true);
    v.innerHTML = `<div class="chips">${ch.scenes.map((s, j) => `<a href="#/c/${ch.n}/s/${j}" class="${j === i ? 'cur' : ''}${Store.isSeen(ch.n, j) ? ' seen' : ''}" title="${esc(s.t)}" onclick="event.preventDefault();location.replace(this.getAttribute('href'))">${j + 1}</a>`).join('')}<span>${esc(sc.d || '')}</span></div>
      <div class="stage"><div class="cvwrap"><canvas id="cv" role="img" aria-label="${esc(sc.t + '. ' + (sc.d || ''))}"></canvas></div><div class="ctl" id="ctl"></div>
      <div class="why">${sc.why}</div><div class="key">${sc.key}</div></div>
      <div class="nav">${i > 0 ? `<button class="ghost" onclick="location.replace('#/c/${ch.n}/s/${i - 1}')">&#8592; Previous</button>` : `<button class="ghost" onclick="location.replace('#/c/${ch.n}')">Chapter</button>`}
      ${i < ch.scenes.length - 1 ? `<button onclick="location.replace('#/c/${ch.n}/s/${i + 1}')">Next &#8594;</button>` : `<button onclick="App.go('#/c/${ch.n}/quiz')">Practice questions &#8594;</button>`}</div>`;
    const cv = document.getElementById('cv'), c = cv.getContext('2d');
    const st = { t: 0, play: true, mem: {}, manual: {} };
    (sc.ctl || []).forEach(k => st[k.k] = k.v);
    (sc.tog || []).forEach(k => st[k.k] = !!k.v);
    const ctl = document.getElementById('ctl');
    const pb = document.createElement('button'); pb.className = 'on';
    const setPlay = p => { st.play = p; pb.innerHTML = p ? '&#10074;&#10074; Pause' : '&#9654; Play'; pb.className = p ? 'on' : ''; if (p) st.manual = {}; };
    pb.onclick = () => setPlay(!st.play); setPlay(true); ctl.appendChild(pb);
    const rb = document.createElement('button'); rb.innerHTML = '&#8634; Restart';
    rb.onclick = () => { st.t = 0; st.mem = {}; st.manual = {}; st.err = 0; (sc.ctl || []).forEach(k => { st[k.k] = k.v; }); sync(true); setPlay(true); }; ctl.appendChild(rb);
    (sc.tog || []).forEach(k => {
      const b = document.createElement('button'); const upd = () => { b.textContent = k.label[st[k.k] ? 1 : 0]; b.className = st[k.k] ? 'on' : ''; };
      b.onclick = () => { st[k.k] = !st[k.k]; upd(); }; upd(); ctl.appendChild(b);
    });
    const sliders = [];
    (sc.ctl || []).forEach(k => {
      const l = document.createElement('label'); const sp = document.createElement('span'); const r = document.createElement('input');
      r.type = 'range'; r.min = k.min; r.max = k.max; r.step = k.auto ? 'any' : (k.step || 1); r.value = k.v;
      let shown = '';
      const show = () => { const h = k.label + ': <b>' + (k.fmt ? k.fmt(k.auto ? +(+r.value).toFixed(3) : +r.value) : Math.round(+r.value)) + '</b>'; if (h !== shown) { sp.innerHTML = h; shown = h; } };
      r.oninput = () => { st[k.k] = +r.value; st.drag = k.k; st.manual[k.k] = true; show(); };
      r.onchange = () => { st.drag = null; };
      l.appendChild(sp); l.appendChild(r); ctl.appendChild(l); sliders.push({ k, r, show }); show();
    });
    let lastSync = 0;
    const sync = force => { const now = performance.now(); if (!force && now - lastSync < 90) return; lastSync = now; sliders.forEach(s => { if (st.drag !== s.k.k) { s.r.value = st[s.k.k]; s.show(); } }); };
    st.sync = () => sync(true);
    // continuous auto-play for sliders marked { auto: units per second, bounce: true|false, hold: seconds }
    const autoMove = dt => (sc.ctl || []).forEach(k => {
      if (!k.auto || st.manual[k.k] || st.drag === k.k) return;
      const span = k.max - k.min; st.mem['_a' + k.k] = st.mem['_a' + k.k] || { dir: 1, hold: 0 };
      const a = st.mem['_a' + k.k];
      if (a.hold > 0) { a.hold -= dt; return; }
      let x = st[k.k] + a.dir * k.auto * dt;
      if (k.bounce) { if (x >= k.max) { x = k.max; a.dir = -1; a.hold = k.hold || 0; } if (x <= k.min) { x = k.min; a.dir = 1; a.hold = k.hold || 0; } }
      else if (x > k.max) x = k.min + (x - k.max) % span;
      st[k.k] = x;
    });
    const fit = () => { const w = cv.clientWidth || 360, dpr = Math.min(window.devicePixelRatio || 1, 2); const pw = Math.round(w * dpr), ph = Math.round(w * dpr * H / W); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } };
    fit();
    const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; if (ro) ro.observe(cv); else window.onresize = fit;
    let visible = true; const io = window.IntersectionObserver ? new IntersectionObserver(es => { visible = es[0].isIntersecting; }) : null; if (io) io.observe(cv);
    cv.onpointerdown = e => { if (!sc.tap) return; const b = cv.getBoundingClientRect(); sc.tap((e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height, st); };
    App.onkey = e => {
      if (e.key === 'ArrowRight' && i < ch.scenes.length - 1) location.replace('#/c/' + ch.n + '/s/' + (i + 1));
      else if (e.key === 'ArrowLeft' && i > 0) location.replace('#/c/' + ch.n + '/s/' + (i - 1));
      else if (e.key === ' ') { e.preventDefault(); setPlay(!st.play); }
    };
    App.cleanup = () => { if (ro) ro.disconnect(); if (io) io.disconnect(); };
    let last = performance.now();
    const loop = now => {
      App.raf = requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = Math.max(last, now);
      if (!visible || document.hidden) return;
      if (st.play) { st.t += dt; autoMove(dt); }
      sync();
      c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      if (st.err) return;
      try { c.save(); sc.draw(c, st, st.t, st.play ? dt : 0); c.restore(); }
      catch (err) {
        console.error(err); st.err = 1; c.restore(); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.globalAlpha = 1;
        D.clear(c, '#14324a'); D.txt(c, 'This animation stopped.', W / 2, H / 2 - 10, 16, '#fff', 'center', 700); D.txt(c, 'Press Restart to play it again.', W / 2, H / 2 + 14, 12, '#cfe0ee', 'center', 500);
      }
    };
    App.raf = requestAnimationFrame(loop);
  },
  question(v, ch, i) {
    const q = ch.quiz[i], n = ch.quiz.length;
    Store.last('#/c/' + ch.n + '/q/' + (i + 1));
    App.head('Ch ' + ch.n + ' · Q ' + (i + 1) + ' of ' + n, ch.title, ch.color, true);
    const ok = ch.quiz.filter((_, j) => qState(ch, j) === 'ok').length, tried = ch.quiz.filter((_, j) => qState(ch, j) !== 'todo').length;
    const render = () => {
      const a = Store.ans(ch.n, i), done = a !== undefined;
      v.innerHTML = `<details class="palbox"${n <= 30 ? ' open' : ''}><summary>Question ${i + 1} of ${n} <span class="h2n">${ok} right · ${tried} tried</span></summary>${App.palette(ch, i)}</details>
        <div class="q">${q.tag ? `<div class="tag${isReal(q) ? '' : ' prac'}">${esc(q.tag)}</div>` : ''}<div class="qt">${esc(q.q)}</div>` +
        q.o.map((o, j) => `<button class="opt${done && j === q.a ? ' ok' : ''}${done && j === a && a !== q.a ? ' bad' : ''}" data-j="${j}"${done ? ' disabled' : ''}><b>${j + 1}</b>${esc(o)}</button>`).join('') +
        (done ? `<div class="expl">${a === q.a ? '<b>Correct.</b> ' : '<b>Answer: (' + (q.a + 1) + ').</b> '}${q.e || ''}<button class="retry" id="retry">Try this one again</button></div>` : '') + `</div>
        <div class="nav"><button class="ghost" id="prev"${i === 0 ? ' disabled' : ''}>&#8592; Previous</button><button id="next">${i < n - 1 ? 'Next &#8594;' : 'Finish'}</button></div>
        ${i === n - 1 || tried === n ? App.summary(ch) + App.nextCh(ch) : ''}`;
      v.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (Store.ans(ch.n, i) !== undefined) return; Store.ans(ch.n, i, +b.dataset.j); App.question(v, ch, i);
        const ex = v.querySelector('.expl'); if (ex) { const r = ex.getBoundingClientRect(); if (r.bottom > innerHeight) ex.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
      const rt = document.getElementById('retry'); if (rt) rt.onclick = () => { Store.ans(ch.n, i, null); App.question(v, ch, i); };
      document.getElementById('prev').onclick = () => location.replace('#/c/' + ch.n + '/q/' + i);
      document.getElementById('next').onclick = () => { if (i < n - 1) location.replace('#/c/' + ch.n + '/q/' + (i + 2)); else location.replace(App.from === 'bank' ? '#/bank' : '#/c/' + ch.n); };
    };
    render();
    App.onkey = e => {
      if (/^[1-4]$/.test(e.key)) { const b = v.querySelectorAll('.opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
      else if (e.key === 'ArrowRight' && i < n - 1) location.replace('#/c/' + ch.n + '/q/' + (i + 2));
      else if (e.key === 'ArrowLeft' && i > 0) location.replace('#/c/' + ch.n + '/q/' + i);
    };
  },
  summary(ch) {
    const ok = ch.quiz.filter((_, j) => qState(ch, j) === 'ok').length, tried = ch.quiz.filter((_, j) => qState(ch, j) !== 'todo').length, wrong = ch.quiz.map((_, j) => j).filter(j => qState(ch, j) === 'bad');
    return `<div class="q sum"><div class="score">${ok} / ${ch.quiz.length}</div><div class="muted">${tried < ch.quiz.length ? (ch.quiz.length - tried) + ' not tried yet. ' : ''}${wrong.length ? 'Wrong ones: ' + wrong.map(j => `<a href="#/c/${ch.n}/q/${j + 1}">${j + 1}</a>`).join(' ') : tried ? 'No wrong answers.' : ''}</div>
      ${tried ? `<button class="retry" onclick="if(confirm('Clear your answers for this chapter?')){App.reset(${ch.n})}">Clear answers and start again</button>` : ''}</div>`;
  },
  reset(n) { const ch = CH.find(x => x.n == n); ch.quiz.forEach((_, i) => Store.ans(n, i, null)); location.replace('#/c/' + n + '/q/1'); App.route(); },
  bank(v, filter) {
    App.head('Question bank', COURSE.sub, COURSE.color, true);
    const F = { all: ['All', () => true], real: ['Real CTET', q => isReal(q.q)], bad: ['Wrong', q => q.s === 'bad'], todo: ['Not tried', q => q.s === 'todo'] };
    const rows = CH.flatMap(ch => ch.quiz.map((q, i) => ({ ch, q, i, s: qState(ch, i) })));
    v.innerHTML = `<div class="filt">${Object.entries(F).map(([k, [l, f]]) => `<a href="#/bank/${k}" class="${k === filter ? 'cur' : ''}" onclick="event.preventDefault();App.bankY=0;location.replace(this.getAttribute('href'))">${l} <b>${rows.filter(f).length}</b></a>`).join('')}</div>
      <input id="qs" class="search" type="search" placeholder="Search questions, e.g. monsoon, Tropic, plateau" autocomplete="off">
      <div id="bl"></div>`;
    const draw = term => {
      term = (term || '').toLowerCase().trim();
      const list = rows.filter(F[filter] ? F[filter][1] : F.all[1]).filter(r => !term || (r.q.q + ' ' + r.q.o.join(' ')).toLowerCase().includes(term));
      document.getElementById('bl').innerHTML = CH.map(ch => {
        const mine = list.filter(r => r.ch === ch); if (!mine.length) return '';
        return `<h2>Ch ${ch.n} · ${esc(ch.title)} <span class="h2n">${mine.length}</span></h2>` + mine.map(r => `<a class="brow ${r.s}" href="#/c/${ch.n}/q/${r.i + 1}" onclick="App.bankY=window.scrollY"><span class="bn">${r.i + 1}</span><span class="bt">${esc(r.q.q.length > 140 ? r.q.q.slice(0, 137) + '…' : r.q.q)}${isReal(r.q) ? `<i>${esc(r.q.tag)}</i>` : ''}</span></a>`).join('');
      }).join('') || `<p class="empty">${term ? 'No question matches “' + esc(term) + '”.' : filter === 'bad' ? 'No wrong answers. Well done.' : filter === 'todo' ? 'You have tried every question.' : 'Nothing here yet.'}</p>`;
    };
    const box = document.getElementById('qs'); box.value = App.bankTerm || ''; box.oninput = () => { App.bankTerm = box.value; draw(box.value); };
    draw(box.value);
  }
};
