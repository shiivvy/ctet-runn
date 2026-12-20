/* "My results": every question answered so far (chapter practice + mock tests), right or wrong, with the
   explanation for wrong ones. Progress lives only on the learner's device, so the page can pack the answers
   into a link (one digit per question) to send on WhatsApp; opening that link shows the same results anywhere.
   Pages: #/report (own answers), #/report/<code> (answers from a shared link; nothing is saved). */
const Report = {
  // the fixed order of every question: practice first, then each mock test
  items() {
    const out = [];
    CH.forEach(ch => ch.quiz.forEach((q, i) => out.push({ kind: 'p', ch, i, q })));
    (typeof TESTS !== 'undefined' ? TESTS : []).forEach(t => t.qs.forEach((q, i) => out.push({ kind: 't', t, i, q })));
    return out;
  },
  own(it) {
    if (it.kind === 'p') return Store.ans(it.ch.n, it.i);
    const st = TS.get(it.t.id); return st.ans[it.i];
  },
  encode() { return 'r1' + Report.items().map(it => { const a = Report.own(it); return a === undefined ? '0' : String(a + 1); }).join('').replace(/0+$/, ''); },
  decode(code) {
    if (!/^r1[0-4]*$/.test(code || '')) return null;
    const d = code.slice(2); return Report.items().map((_, k) => { const c = d[k]; return !c || c === '0' ? undefined : +c - 1; });
  }
};

App.routes = App.routes || {};
App.routes.report = (v, p) => {
  const code = p[1] && /^r1/.test(p[1]) ? p[1] : null, shared = code ? Report.decode(code) : null;
  if (code && !shared) { v.innerHTML = '<div class="err"><b>This results link is broken.</b>Ask for the link to be sent again.</div>'; return App.head('Results', COURSE.sub, COURSE.color, true); }
  const filter = (code ? p[2] : p[1]) || 'all';
  const items = Report.items(), ans = shared || items.map(Report.own);
  App.head(shared ? 'Shared results' : 'My results', COURSE.sub, COURSE.color, true);
  const done = items.map((it, k) => ({ it, a: ans[k] })).filter(x => x.a !== undefined);
  const ok = x => x.a === x.it.q.a;
  const right = done.filter(ok).length, wrong = done.length - right;
  // per-section summary
  const groups = [];
  CH.forEach(ch => { const g = done.filter(x => x.it.kind === 'p' && x.it.ch === ch); groups.push({ name: 'Ch ' + ch.n + ' · ' + ch.title, n: ch.quiz.length, d: g.length, r: g.filter(ok).length }); });
  (typeof TESTS !== 'undefined' ? TESTS : []).forEach(t => { const g = done.filter(x => x.it.kind === 't' && x.it.t === t); groups.push({ name: t.title + ' (' + t.sub + ')', n: t.qs.length, d: g.length, r: g.filter(ok).length, test: 1 }); });
  const base = code ? '#/report/' + code + '/' : '#/report/';
  const F = { all: ['All done', done.length], bad: ['Wrong', wrong], ok: ['Right', right] };
  const list = done.filter(x => filter === 'bad' ? !ok(x) : filter === 'ok' ? ok(x) : true);
  const where = it => it.kind === 'p' ? 'Ch ' + it.ch.n + ' practice · Q ' + (it.i + 1) : it.t.title + ' · Q ' + (it.i + 1) + ' · ' + (it.q.ch ? 'Ch ' + it.q.ch : 'Pedagogy');
  const expl = it => it.kind === 'p' ? (it.q.e || '') : esc(it.q.e || ''); // practice explanations carry their own <b> tags
  v.innerHTML = `${shared ? '<p class="note">These answers came from a shared link. They are only shown here, not saved on this phone.</p>' : ''}
    <div class="hero rhero"><div class="rscore">${right}<span> / ${done.length}</span></div><div class="rpct">${done.length ? Math.round(100 * right / done.length) + '% right of the questions done so far' : 'No questions answered yet'}</div></div>
    <div class="rstats"><div><b>${done.length}</b>done</div><div class="ok"><b>${right}</b>right</div><div class="bad"><b>${wrong}</b>wrong</div></div>
    ${shared ? '' : `<div class="ract"><a class="qbtn" id="wa" target="_blank" rel="noopener">Send these results on WhatsApp</a><button class="qbtn alt" id="cp">Copy results link</button></div>`}
    <h2>By chapter and test</h2><div class="rsec">${groups.map(g => { const pc = g.d ? Math.round(100 * g.r / g.d) : 0; return `<div class="rs"><div class="rsn">${esc(g.name)}<small>${g.d} of ${g.n} done</small></div><div class="rsb"><i style="width:${pc}%;background:${!g.d ? '#ccc' : pc >= 60 ? '#2e7d4f' : pc >= 40 ? '#d9902a' : '#c0392b'}"></i></div><div class="rsv">${g.d ? g.r + '/' + g.d : '-'}</div></div>`; }).join('')}</div>
    <h2>Every question done</h2>
    <div class="filt">${Object.entries(F).map(([k, [l, c]]) => `<a href="${base}${k}" class="${k === filter ? 'cur' : ''}" onclick="event.preventDefault();App.keepY=1;location.replace(this.getAttribute('href'))">${l} <b>${c}</b></a>`).join('')}</div>
    ${list.map(x => { const q = x.it.q, good = ok(x); return `<div class="q rq ${good ? 'ok' : 'bad'}"><div class="rqh"><span class="rqn">${esc(where(x.it))}</span><span class="rk ${good ? 'ok' : 'bad'}">${good ? '&#10003; Right' : '&#10007; Wrong'}</span></div>
      <div class="qt pre">${esc(q.q)}</div>${q.o.map((o, j) => j === q.a || j === x.a ? `<div class="opt ro${j === q.a ? ' ok' : ' bad'}"><b>${j + 1}</b><span>${esc(o)}${j === x.a ? ' <i>' + (shared ? 'her' : 'your') + ' answer</i>' : ''}${j === q.a && !good ? ' <i>correct answer</i>' : ''}</span></div>` : '').join('')}
      ${good ? '' : `<div class="expl"><b>Why (${q.a + 1}) is right:</b> ${expl(x.it)}</div>`}</div>`; }).join('') || `<p class="empty">${filter === 'bad' ? 'No wrong answers.' : 'Nothing here yet.'}</p>`}`;
  if (App.keepY) { App.keepY = 0; const f = v.querySelector('.filt'); if (f) App.top(f.getBoundingClientRect().top + window.scrollY - 70); }
  if (!shared) {
    const url = location.href.split('#')[0] + '#/report/' + Report.encode();
    const msg = 'My CTET practice results: ' + right + ' right out of ' + done.length + ' done. Open to see every question: ' + url;
    document.getElementById('wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    document.getElementById('cp').onclick = () => {
      const b = document.getElementById('cp'), okd = () => { b.textContent = 'Link copied'; setTimeout(() => b.textContent = 'Copy results link', 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(okd, () => prompt('Copy this link:', url)); else prompt('Copy this link:', url);
    };
  }
};
