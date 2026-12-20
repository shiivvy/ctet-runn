/* Mock tests: full papers in the CTET pattern. A course loads this after engine.js, then pushes papers into TESTS
   (see courses/<course>/tests.js). No timer. Every tap is saved on the device at once; Submit shows the result panel.
   Pages: #/tests (list), #/t/ID/q/K (question K), #/t/ID/r/<all|bad|skip|ok> (result and review). */
const TESTS = []; // { id, title, sub, about, qs: [{ ch, q, o:[4], a, e }] }, ch 0 = pedagogy

const TS = {
  get(id) { const s = Store.get(); s.tests = s.tests || {}; return (s.tests[id] = s.tests[id] || { ans: {}, mark: {}, done: 0, hist: [] }); },
  save() { Store.set(Store.get()); },
  find(id) { return TESTS.find(t => t.id == id); },
  score(t, st) {
    let ok = 0, bad = 0; const sec = {};
    t.qs.forEach((q, i) => {
      const k = q.ch, s = (sec[k] = sec[k] || { ok: 0, n: 0 }), a = st.ans[i];
      s.n++; if (a === undefined) return; if (a === q.a) { ok++; s.ok++; } else bad++;
    });
    return { ok, bad, skip: t.qs.length - ok - bad, n: t.qs.length, sec };
  },
  status(t) {
    const st = TS.get(t.id), n = Object.keys(st.ans).length;
    if (st.done) { const r = TS.score(t, st); return { label: 'Score ' + r.ok + ' / ' + r.n, href: '#/t/' + t.id + '/r', cls: 'done' }; }
    const h = st.hist[st.hist.length - 1], prev = h ? ' · last score ' + h.ok + ' / ' + h.n : '';
    if (n) return { label: 'In progress · ' + n + ' of ' + t.qs.length + ' answered' + prev, href: '#/t/' + t.id + '/q/' + TS.next(t, st), cls: 'prog' };
    return { label: t.qs.length + ' questions · ' + (h ? 'retake not started' + prev : 'not started'), href: '#/t/' + t.id + '/q/1', cls: '' };
  },
  next(t, st) { const i = t.qs.findIndex((_, j) => st.ans[j] === undefined); return (i < 0 ? 0 : i) + 1; },
  chName(ch) { if (!ch) return 'Pedagogy'; const c = CH.find(x => x.n == ch); return 'Ch ' + ch + (c ? ' · ' + c.title : ''); }
};

App.routes = App.routes || {};
App.testCards = () => TESTS.map(t => {
  const s = TS.status(t);
  return `<a class="tcard ${s.cls}" href="${s.href}"><div class="tno">${t.id}</div><div style="flex:1;min-width:0"><div class="nm">${esc(t.title)}</div><div class="meta">${esc(t.sub)}</div><div class="tstat">${s.label}</div></div><span class="go">&#8250;</span></a>`;
}).join('');

App.routes.tests = v => {
  App.head('Mock tests', COURSE.sub, COURSE.color, true);
  v.innerHTML = `<div class="hero"><div class="big">Practise like the real paper.</div>Questions in the CTET Paper 2 pattern. No timer. Every answer is saved the moment you tap it, so you can stop and come back any time. Submit when you are ready to see your result.</div><h2>Tests</h2>` + App.testCards();
};

App.routes.t = (v, p) => {
  const t = TS.find(p[1]); if (!t) return location.replace('#/tests');
  const st = TS.get(t.id);
  if (p[2] === 'r') return st.done ? App.testResult(v, t, st, p[3] || 'all') : location.replace('#/t/' + t.id + '/q/' + TS.next(t, st));
  if (st.done) return location.replace('#/t/' + t.id + '/r');
  App.testQ(v, t, st, D.clamp((+p[3] || TS.next(t, st)) - 1, 0, t.qs.length - 1));
};

App.testQ = (v, t, st, i) => {
  const q = t.qs[i], n = t.qs.length;
  Store.last('#/t/' + t.id + '/q/' + (i + 1));
  App.head(t.title.replace('Mock ', '') + ' · Q ' + (i + 1) + '/' + n, q.ch ? 'Chapter ' + q.ch : 'Pedagogy', COURSE.color, true);
  const go = k => location.replace('#/t/' + t.id + '/q/' + (k + 1));
  const render = flash => {
    const a = st.ans[i], ans = Object.keys(st.ans).length, mk = Object.keys(st.mark).length;
    v.innerHTML = `<div class="tbar"><span><b>${ans}</b> answered</span><span><b>${n - ans}</b> left</span>${mk ? `<span class="mk"><b>${mk}</b> marked</span>` : ''}<span class="saved${flash ? ' on' : ''}" id="sv">${flash ? '&#10003; Saved' : 'Auto-saved'}</span></div>
      <div class="q tq"><div class="tag${q.ch ? '' : ' ped'}">${esc(TS.chName(q.ch))}</div><div class="qt pre">${esc(q.q)}</div>` +
      q.o.map((o, j) => `<button class="opt${a === j ? ' sel' : ''}" data-j="${j}" aria-pressed="${a === j}"><b>${j + 1}</b>${esc(o)}</button>`).join('') +
      `<div class="trow"><button class="retry" id="clr"${a === undefined ? ' disabled' : ''}>Clear answer</button><button class="retry${st.mark[i] ? ' on' : ''}" id="mark">${st.mark[i] ? '&#9873; Marked for review' : '&#9872; Mark for review'}</button></div></div>
      <div class="nav"><button class="ghost" id="prev"${i === 0 ? ' disabled' : ''}>&#8592; Previous</button>${i < n - 1 ? `<button id="next">Next &#8594;</button>` : `<button id="next" class="sub">Review and submit</button>`}</div>
      <h2>All questions <span class="h2n">tap a number to jump</span></h2>
      <div class="pal tpal">${t.qs.map((_, j) => `<a href="#/t/${t.id}/q/${j + 1}" onclick="event.preventDefault();location.replace(this.getAttribute('href'))" class="${st.ans[j] !== undefined ? 'ans' : ''}${st.mark[j] ? ' mk' : ''}${j === i ? ' cur' : ''}">${j + 1}</a>`).join('')}</div>
      <div class="legend"><span class="ans"></span>answered <span></span>not answered <span class="mk"></span>marked for review</div>
      <button class="quizbtn" id="submit">Submit test</button>
      <p class="muted" style="margin-bottom:24px">No timer and no negative marking. Your answers stay saved on this device until you submit.</p>`;
    v.querySelectorAll('.opt').forEach(b => b.onclick = () => { st.ans[i] = +b.dataset.j; TS.save(); render(true); });
    document.getElementById('clr').onclick = () => { delete st.ans[i]; TS.save(); render(true); };
    document.getElementById('mark').onclick = () => { if (st.mark[i]) delete st.mark[i]; else st.mark[i] = 1; TS.save(); render(true); };
    document.getElementById('prev').onclick = () => go(i - 1);
    document.getElementById('next').onclick = () => i < n - 1 ? go(i + 1) : App.confirmSubmit(t, st);
    document.getElementById('submit').onclick = () => App.confirmSubmit(t, st);
    if (flash) setTimeout(() => { const s = document.getElementById('sv'); if (s) s.classList.remove('on'); }, 900);
  };
  render(false);
  App.onkey = e => {
    if (document.querySelector('.sheet')) return;
    if (/^[1-4]$/.test(e.key)) { const b = v.querySelectorAll('.opt')[+e.key - 1]; if (b) b.click(); }
    else if (e.key === 'ArrowRight' && i < n - 1) go(i + 1);
    else if (e.key === 'ArrowLeft' && i > 0) go(i - 1);
    else if (e.key.toLowerCase() === 'm') document.getElementById('mark').click();
  };
};

// A small panel over the page, used to confirm Submit and Retake.
App.sheet = (html, onYes, yesText) => {
  const d = document.createElement('div'); d.className = 'sheet';
  d.innerHTML = `<div class="sbox" role="dialog" aria-modal="true">${html}<div class="nav"><button class="ghost" id="sno">Go back</button><button id="syes">${yesText}</button></div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
  const close = () => { d.remove(); window.removeEventListener('hashchange', close); };
  d.onclick = e => { if (e.target === d) close(); };
  d.querySelector('#sno').onclick = close;
  d.querySelector('#syes').onclick = () => { close(); onYes(); };
  d.querySelector('#syes').focus();
  window.addEventListener('hashchange', close);
};

App.confirmSubmit = (t, st) => {
  const n = t.qs.length, skip = t.qs.map((_, j) => j).filter(j => st.ans[j] === undefined), mk = Object.keys(st.mark).map(Number).sort((a, b) => a - b);
  const links = arr => arr.map(j => `<a href="#/t/${t.id}/q/${j + 1}">${j + 1}</a>`).join(' ');
  App.sheet(`<b class="sh">Submit ${esc(t.title)}?</b>
    <div class="scount"><div><b>${n - skip.length}</b>answered</div><div><b>${skip.length}</b>not answered</div><div><b>${mk.length}</b>marked</div></div>
    ${skip.length ? `<p class="slist">Not answered: ${links(skip)}</p>` : '<p class="slist">You have answered every question.</p>'}
    ${mk.length ? `<p class="slist">Marked for review: ${links(mk)}</p>` : ''}
    <p class="muted">After submitting you will see your score and every answer with its explanation.</p>`, () => {
    const r = TS.score(t, st); st.done = 1; st.hist.push({ ok: r.ok, n: r.n, at: Date.now() }); TS.save();
    App.resultFilter = 'all'; location.replace('#/t/' + t.id + '/r');
  }, 'Submit now');
};

App.testResult = (v, t, st, filter) => {
  Store.last('#/t/' + t.id + '/r');
  App.head(t.title.replace('Mock ', '') + ' · Result', t.sub, COURSE.color, true);
  const r = TS.score(t, st), pct = Math.round(100 * r.ok / r.n), pass = pct >= 60;
  const secs = Object.keys(r.sec).map(Number).sort((a, b) => (a || 99) - (b || 99));
  const kind = (q, i) => st.ans[i] === undefined ? 'skip' : st.ans[i] === q.a ? 'ok' : 'bad';
  const F = { all: 'All', bad: 'Wrong', skip: 'Not answered', ok: 'Correct' };
  const count = k => k === 'all' ? r.n : r[k];
  const date = ms => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' + new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  v.innerHTML = `<div class="hero rhero"><div class="rscore">${r.ok}<span> / ${r.n}</span></div><div class="rpct">${pct}% · ${pass ? 'above' : 'below'} the CTET pass mark of 60%</div>
      <div class="rring"><i style="width:${pct}%"></i><em style="left:60%"></em></div></div>
    <div class="rstats"><div class="ok"><b>${r.ok}</b>correct</div><div class="bad"><b>${r.bad}</b>wrong</div><div class="skip"><b>${r.skip}</b>not answered</div></div>
    <h2>By chapter</h2><div class="rsec">${secs.map(k => { const s = r.sec[k], p = Math.round(100 * s.ok / s.n); return `<div class="rs"><div class="rsn">${esc(TS.chName(k))}</div><div class="rsb"><i style="width:${p}%;background:${p >= 60 ? '#2e7d4f' : p >= 40 ? '#d9902a' : '#c0392b'}"></i></div><div class="rsv">${s.ok}/${s.n}</div></div>`; }).join('')}</div>
    <div class="ract"><button class="quizbtn" id="retake">&#8634; Retake this test</button><a class="qbtn alt" href="#/tests">All tests</a></div>
    ${st.hist.length > 1 ? `<h2>Your attempts</h2><div class="rhist">${st.hist.map((h, k) => `<div><span>Attempt ${k + 1}</span><span>${date(h.at)}</span><b>${h.ok} / ${h.n}</b></div>`).reverse().join('')}</div>` : ''}
    <h2>Check your answers</h2>
    <div class="filt">${Object.entries(F).map(([k, l]) => `<a href="#/t/${t.id}/r/${k}" class="${k === filter ? 'cur' : ''}" onclick="event.preventDefault();App.keepY=1;location.replace(this.getAttribute('href'))">${l} <b>${count(k)}</b></a>`).join('')}</div>
    <div id="rlist">${t.qs.map((q, i) => ({ q, i, k: kind(q, i) })).filter(x => filter === 'all' || x.k === filter).map(({ q, i, k }) => `
      <div class="q rq ${k}"><div class="rqh"><span class="rqn">Q ${i + 1}</span><span class="tag${q.ch ? '' : ' ped'}">${esc(TS.chName(q.ch))}</span><span class="rk ${k}">${k === 'ok' ? '&#10003; Correct' : k === 'bad' ? '&#10007; Wrong' : 'Not answered'}</span></div>
      <div class="qt pre">${esc(q.q)}</div>${q.o.map((o, j) => `<div class="opt ro${j === q.a ? ' ok' : ''}${j === st.ans[i] && j !== q.a ? ' bad' : ''}"><b>${j + 1}</b><span>${esc(o)}${j === st.ans[i] ? ' <i>your answer</i>' : ''}</span></div>`).join('')}
      <div class="expl"><b>Answer: (${q.a + 1}).</b> ${esc(q.e)}</div></div>`).join('') || `<p class="empty">${filter === 'bad' ? 'No wrong answers.' : filter === 'skip' ? 'You answered every question.' : 'None here.'}</p>`}</div>`;
  if (App.keepY) { App.keepY = 0; const f = v.querySelector('.filt'); if (f) App.top(f.getBoundingClientRect().top + window.scrollY - 70); }
  document.getElementById('retake').onclick = () => App.sheet(`<b class="sh">Retake ${esc(t.title)}?</b><p class="slist">Your answers will be cleared so you can start fresh. Your past scores are kept.</p>`, () => {
    st.ans = {}; st.mark = {}; st.done = 0; TS.save(); location.replace('#/t/' + t.id + '/q/1');
  }, 'Start again');
};
