/* Lesson engine shared by every course: router, canvas scenes, controls, quiz, progress (localStorage).
   A course page loads this file, then its own course.js (fills COURSE) and chapter files (push into CH). */
const W = 400, H = 300; // logical canvas size for every scene
const CH = []; // chapters pushed by ch*.js: {n,title,color,blurb,scenes:[...],quiz:[...]}
// Course settings, filled in by the course's course.js. hub = link to the list of all courses (null inside the Android app).
const COURSE = { id: 'course', title: 'Course', sub: '', color: '#14324a', hero: total => total + ' animations', hub: null };

/* ---------- drawing helpers (logical coordinates) ---------- */
const D = {
  clear(c, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); },
  circ(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  ell(c, x, y, rx, ry, stroke, lw, dash) { if (typeof lw === 'string') { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = stroke; c.fill(); stroke = lw; lw = dash; dash = null; } c.beginPath(); c.setLineDash(dash || []); c.ellipse(x, y, rx, ry, 0, 0, 7); c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); c.setLineDash([]); },
  line(c, x1, y1, x2, y2, col, lw, dash) { c.beginPath(); c.setLineDash(dash || []); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw || 1; c.stroke(); c.setLineDash([]); },
  arrow(c, x1, y1, x2, y2, col, lw, head) {
    head = head || 7; D.line(c, x1, y1, x2, y2, col, lw); const a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - head * Math.cos(a - .45), y2 - head * Math.sin(a - .45)); c.lineTo(x2 - head * Math.cos(a + .45), y2 - head * Math.sin(a + .45)); c.closePath(); c.fillStyle = col; c.fill();
  },
  txt(c, s, x, y, size, col, align, weight) { c.font = (weight || 600) + ' ' + (size || 12) + 'px system-ui,Roboto,sans-serif'; c.fillStyle = col || '#fff'; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); },
  rect(c, x, y, w, h, fill, stroke, r, lw) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 0); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); } },
  label(c, s, x, y, bg, fg, size) { c.font = '700 ' + (size || 11) + 'px system-ui,Roboto,sans-serif'; const w = c.measureText(s).width + 10; D.rect(c, x - w / 2, y - 9, w, 18, bg || 'rgba(0,0,0,.55)', null, 5); D.txt(c, s, x, y, size || 11, fg || '#fff', 'center', 700); },
  stars(c, seed, n) { let s = seed || 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < (n || 70); i++) D.circ(c, r() * W, r() * H, r() * 1.1 + .2, 'rgba(255,255,255,' + (.3 + r() * .6) + ')'); },
  img(src) { const i = new Image(); i.src = src; return i; },
  ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
  clamp(x, a, b) { return Math.max(a, Math.min(b, x)); },
  hhmm(mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; let h = Math.floor(mins / 60), m = mins % 60; const ap = h < 12 ? 'a.m.' : 'p.m.'; let h12 = h % 12; if (h12 === 0) h12 = 12; return h12 + ':' + String(m).padStart(2, '0') + ' ' + ap; }
};

/* ---------- progress ---------- */
const Store = {
  get() { try { return JSON.parse(localStorage.getItem(COURSE.id) || '{}'); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem(COURSE.id, JSON.stringify(v)); } catch (e) {} },
  seen(ch, i) { const s = Store.get(); s.seen = s.seen || {}; s.seen[ch + '.' + i] = 1; Store.set(s); },
  isSeen(ch, i) { const s = Store.get(); return !!(s.seen && s.seen[ch + '.' + i]); },
  best(ch, v) { const s = Store.get(); s.best = s.best || {}; if (v !== undefined) { s.best[ch] = Math.max(s.best[ch] || 0, v); Store.set(s); } return (s.best || {})[ch]; }
};

/* ---------- app ---------- */
const App = {
  raf: 0,
  start() {
    document.getElementById('back').onclick = () => { if (!App.back() && COURSE.hub) location.href = COURSE.hub; };
    window.addEventListener('hashchange', () => App.route());
    App.route();
  },
  // Android back button calls this; returns true if it handled navigation
  // Goes one level up (scene/quiz -> chapter -> course home). Works the same for deep links.
  back() {
    const p = (location.hash || '#/').slice(2).split('/');
    if (p[0] !== 'c') return false;
    location.replace(p.length > 2 ? '#/c/' + p[1] : '#/');
    return true;
  },
  head(t, sub, color, showBack) {
    document.getElementById('ttl').textContent = t; document.getElementById('sub').textContent = sub || '';
    document.getElementById('bar').style.background = color || '#14324a';
    document.getElementById('back').style.visibility = showBack ? 'visible' : 'hidden';
    document.querySelector('meta[name=theme-color]').content = color || '#14324a';
  },
  route() {
    cancelAnimationFrame(App.raf); window.scrollTo(0, 0);
    const p = (location.hash || '#/').slice(2).split('/');
    const v = document.getElementById('view');
    if (p[0] === 'c') {
      const ch = CH.find(x => x.n == p[1]); if (!ch) return App.home(v);
      if (p[2] === 's') return App.scene(v, ch, +p[3]);
      if (p[2] === 'quiz') return App.quiz(v, ch);
      return App.chapter(v, ch);
    }
    App.home(v);
  },
  home(v) {
    App.head(COURSE.title, COURSE.sub, COURSE.color, !!COURSE.hub);
    const total = CH.reduce((a, c) => a + c.scenes.length, 0);
    const seen = CH.reduce((a, c) => a + c.scenes.filter((_, i) => Store.isSeen(c.n, i)).length, 0);
    v.innerHTML = `<div class="hero"><div class="big">See it move. Then it sticks.</div>
      ${COURSE.hero(total)}
      <div class="bar2" style="background:rgba(255,255,255,.15)"><i style="width:${Math.round(100 * seen / total)}%;background:#ffd27a"></i></div>
      <div style="font-size:12px;margin-top:5px;opacity:.8">${seen} of ${total} watched</div></div>
      <h2>Chapters</h2>` + CH.map(c => {
        const s = c.scenes.filter((_, i) => Store.isSeen(c.n, i)).length, b = Store.best(c.n);
        return `<div class="chap" onclick="location.hash='#/c/${c.n}'"><div class="no" style="background:${c.color}">${c.n}</div>
          <div style="flex:1"><div class="nm">${c.title}</div><div class="meta">${c.scenes.length} animations · ${c.quiz.length} questions${b !== undefined ? ' · best ' + b + '/' + c.quiz.length : ''}</div>
          <div class="bar2"><i style="width:${Math.round(100 * s / c.scenes.length)}%"></i></div></div></div>`;
      }).join('');
  },
  chapter(v, ch) {
    App.head('Ch ' + ch.n + ' · ' + ch.title, '', ch.color, true);
    v.innerHTML = `<div class="hero" style="background:${ch.color}">${ch.blurb}</div><h2>Animations</h2>` +
      ch.scenes.map((s, i) => `<div class="scene ${Store.isSeen(ch.n, i) ? 'done' : ''}" onclick="location.hash='#/c/${ch.n}/s/${i}'"><div class="k">${i + 1}</div><div><div class="s">${s.t}</div><div class="d">${s.d || ''}</div></div></div>`).join('') +
      `<button class="quizbtn" onclick="location.hash='#/c/${ch.n}/quiz'">Practice ${ch.quiz.length} questions</button>`;
  },
  scene(v, ch, i) {
    const sc = ch.scenes[i]; if (!sc) return App.chapter(v, ch);
    Store.seen(ch.n, i);
    App.head(sc.t, 'Ch ' + ch.n + ' · ' + (i + 1) + '/' + ch.scenes.length, ch.color, true);
    v.innerHTML = `<div class="stage"><canvas id="cv"></canvas><div class="ctl" id="ctl"></div>
      <div class="why">${sc.why}</div><div class="key">${sc.key}</div></div>
      <div class="nav">${i > 0 ? `<button class="ghost" onclick="location.replace('#/c/${ch.n}/s/${i - 1}')">Previous</button>` : ''}
      ${i < ch.scenes.length - 1 ? `<button onclick="location.replace('#/c/${ch.n}/s/${i + 1}')">Next animation</button>` : `<button onclick="location.replace('#/c/${ch.n}/quiz')">Practice questions</button>`}</div>`;
    const cv = document.getElementById('cv'), c = cv.getContext('2d');
    const st = { t: 0, play: true, mem: {} };
    (sc.ctl || []).forEach(k => st[k.k] = k.v);
    (sc.tog || []).forEach(k => st[k.k] = !!k.v);
    const ctl = document.getElementById('ctl');
    const pb = document.createElement('button'); pb.className = 'on'; pb.textContent = 'Pause';
    pb.onclick = () => { st.play = !st.play; pb.textContent = st.play ? 'Pause' : 'Play'; pb.className = st.play ? 'on' : ''; }; ctl.appendChild(pb);
    const rb = document.createElement('button'); rb.textContent = 'Restart';
    rb.onclick = () => { st.t = 0; st.mem = {}; (sc.ctl || []).forEach(k => { if (k.reset) { st[k.k] = k.v; sync(); } }); }; ctl.appendChild(rb);
    (sc.tog || []).forEach(k => {
      const b = document.createElement('button'); const upd = () => { b.textContent = k.label[st[k.k] ? 1 : 0]; b.className = st[k.k] ? 'on' : ''; };
      b.onclick = () => { st[k.k] = !st[k.k]; upd(); }; upd(); ctl.appendChild(b);
    });
    const sliders = [];
    (sc.ctl || []).forEach(k => {
      const l = document.createElement('label'); const sp = document.createElement('span'); const r = document.createElement('input');
      r.type = 'range'; r.min = k.min; r.max = k.max; r.step = k.step || 1; r.value = k.v;
      const show = () => sp.innerHTML = k.label + ': <b>' + (k.fmt ? k.fmt(+r.value) : r.value) + '</b>';
      r.oninput = () => { st[k.k] = +r.value; st.drag = k.k; show(); }; r.onchange = () => { st.drag = null; };
      l.appendChild(sp); l.appendChild(r); ctl.appendChild(l); sliders.push({ k, r, show }); show();
    });
    const sync = () => sliders.forEach(s => { s.r.value = st[s.k.k]; s.show(); });
    st.sync = sync;
    const fit = () => { const w = cv.clientWidth || 360, dpr = Math.min(window.devicePixelRatio || 1, 2.5); cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr * H / W); };
    fit(); window.onresize = fit;
    cv.onpointerdown = e => { if (!sc.tap) return; const b = cv.getBoundingClientRect(); sc.tap((e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height, st); };
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; if (st.play) st.t += dt;
      c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      try { sc.draw(c, st, st.t, st.play ? dt : 0); } catch (err) { D.clear(c, '#300'); D.txt(c, String(err), 10, 150, 10, '#fff'); console.error(err); }
      App.raf = requestAnimationFrame(loop);
    };
    App.raf = requestAnimationFrame(loop);
  },
  quiz(v, ch) {
    App.head('Practice · Ch ' + ch.n, ch.title, ch.color, true);
    let i = 0, score = 0;
    const show = () => {
      if (i >= ch.quiz.length) {
        Store.best(ch.n, score);
        v.innerHTML = `<div class="q"><div class="score">${score} / ${ch.quiz.length}</div><div class="muted">${score === ch.quiz.length ? 'Full marks.' : 'Watch the animations again for the ones you missed.'}</div></div>
          <div class="nav"><button class="ghost" onclick="location.replace('#/c/${ch.n}')">Back to chapter</button><button onclick="location.replace('#/c/${ch.n}/quiz');App.route()">Try again</button></div>`;
        return;
      }
      const q = ch.quiz[i];
      v.innerHTML = `<div class="muted" style="text-align:left;margin:2px 2px 6px">Question ${i + 1} of ${ch.quiz.length}</div><div class="q">${q.tag ? `<div class="tag">${q.tag}</div>` : ''}<div class="qt">${q.q}</div>` +
        q.o.map((o, j) => `<button class="opt" data-j="${j}">(${j + 1}) ${o}</button>`).join('') + `<div id="ex"></div></div><div class="nav" id="nx"></div>`;
      v.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (v.querySelector('.opt.ok')) return;
        const j = +b.dataset.j; v.querySelectorAll('.opt')[q.a].classList.add('ok'); if (j !== q.a) b.classList.add('bad'); else score++;
        document.getElementById('ex').innerHTML = `<div class="expl">${j === q.a ? '<b>Correct.</b> ' : '<b>Answer: (' + (q.a + 1) + ').</b> '}${q.e || ''}</div>`;
        document.getElementById('nx').innerHTML = `<button>${i < ch.quiz.length - 1 ? 'Next question' : 'See score'}</button>`;
        document.querySelector('#nx button').onclick = () => { i++; show(); window.scrollTo(0, 0); };
      });
    };
    show();
  }
};
