/* Chapter 7 + 8 scenes. Maps are drawn by tools/mkmaps.py from Natural Earth data. */
(() => {
const F1 = D.img('img/map-political.png'), F3 = D.img('img/map-physical.png');
const K = 1 / 3, M = (x, y) => [x * K, y * K]; // map frame units (844 x 900) -> canvas
const G = (lon, lat) => M((lon - 66) * 25.28, (38 - lat) * 27.27); // longitude, latitude -> canvas
const map = (c, im) => { if (im.complete && im.naturalWidth) c.drawImage(im, 0, 0, 844 * K, 900 * K); };
const panel = (c, h) => D.rect(c, 286, 6, 110, h || 288, 'rgba(255,255,255,.97)', '#d7cfbb', 8);
const wrap = (c, text, x, y, max, size, col, lh, wt) => { let line = ''; text.split(' ').forEach(w => { if ((line + w).length > max) { D.txt(c, line, x, y, size, col, 'left', wt); y += lh; line = ''; } line += w + ' '; }); D.txt(c, line, x, y, size, col, 'left', wt); return y; };
const ring = (c, p, t, col) => { const r = 9 + 3 * Math.sin(t * 5); D.circ(c, p[0], p[1], r, null, col || '#b8452f', 2.5); };

/* ---------- Ch 7 ---------- */
const NB = [['Pakistan', 'North-west', 69.5, 27.6], ['Afghanistan', 'North-west', 67.6, 34.4], ['China', 'North', 86, 33.5], ['Nepal', 'North', 83.8, 28.0], ['Bhutan', 'North', 90.5, 27.4], ['Bangladesh', 'East', 90.2, 23.6], ['Myanmar', 'East', 96.3, 21.0], ['Sri Lanka', 'South, across the sea', 80.7, 7.8], ['Lakshadweep (India)', 'Arabian Sea', 72.7, 11.0], ['Andaman & Nicobar (India)', 'Bay of Bengal', 92.8, 11.8]];
const locate = {
  t: 'India and its neighbours', d: 'Political map, with the key lines',
  tog: [{ k: 'ln', label: ['Show Tropic and 82°30′ E', 'Lines on'], v: 1 }],
  why: '<p>India lies wholly in the <b>Northern Hemisphere</b>. The <b>Tropic of Cancer (23°30′ N)</b> passes almost through the <b>middle</b> of the country. Latitude: <b>8°4′ N to 37°6′ N</b>; longitude: <b>68°7′ E to 97°25′ E</b>.</p><p>North–south about <b>3,200 km</b>, east–west about <b>2,900 km</b>. Watch the tour of neighbours: Sri Lanka is across the <b>Palk Strait</b> and Gulf of Mannar.</p>',
  key: 'Neighbours: <b>NW</b> Pakistan, Afghanistan · <b>N</b> China, Nepal, Bhutan · <b>E</b> Myanmar, Bangladesh · <b>S</b> Sri Lanka. Islands: <b>Lakshadweep</b> (Arabian Sea), <b>Andaman & Nicobar</b> (Bay of Bengal).',
  draw(c, s, t) {
    D.clear(c, '#fff'); map(c, F1);
    if (s.ln) {
      const a = G(68, 23.5), b = G(92.5, 23.5); D.line(c, a[0], a[1], b[0], b[1], '#b8452f', 2, [6, 3]); D.label(c, 'Tropic of Cancer 23°30′ N', a[0] + 50, a[1] + 11, '#b8452f', '#fff', 9);
      const x = G(82.5, 0)[0]; D.line(c, x, G(0, 36)[1], x, G(0, 8)[1], '#14324a', 1.6, [4, 3]); D.label(c, '82°30′ E', x, G(0, 36)[1] - 6, '#14324a', '#fff', 9);
    }
    const i = Math.floor(t / 2.5) % NB.length, n = NB[i];
    ring(c, G(n[2], n[3]), t);
    panel(c);
    D.txt(c, 'Neighbour ' + (i + 1) + '/' + NB.length, 294, 20, 9, '#6a5a3a', 'left', 700);
    wrap(c, n[0], 294, 40, 16, 13, '#b8452f', 16, 800);
    D.txt(c, n[1], 294, 80, 10, '#14324a', 'left', 700);
    D.line(c, 294, 98, 388, 98, '#e3dccb', 1);
    D.txt(c, 'Lat 8°4′–37°6′ N', 294, 116, 9.5, '#14324a'); D.txt(c, 'Long 68°7′–97°25′ E', 294, 132, 9.5, '#14324a');
    D.txt(c, 'N–S ≈ 3,200 km', 294, 154, 9.5, '#14324a'); D.txt(c, 'E–W ≈ 2,900 km', 294, 170, 9.5, '#14324a');
    wrap(c, 'Tropic of Cancer cuts India almost in half.', 294, 194, 20, 9.5, '#b8452f', 13, 700);
    wrap(c, 'Capital: New Delhi', 294, 240, 20, 9.5, '#14324a', 13);
  }
};

const TOUR = [
  ['The Himalayas', 'Young fold mountains in the north: three parallel ranges.', 80.5, 31.2],
  ['Northern Plains', 'Made by the Indus, Ganga, Brahmaputra and tributaries. Fertile, thickly populated.', 81.8, 26.2],
  ['Great Indian Desert', 'In the west: dry, hot, sandy, very little vegetation.', 71.4, 27.0],
  ['Aravali', 'One of the oldest ranges of the world, on the NW edge of the plateau.', 74.5, 26.0],
  ['Vindhya and Satpura', 'Ranges of the plateau; the Narmada and Tapi flow between them.', 77.6, 22.8],
  ['Peninsular Plateau', 'Triangular, south of the plains. Rich in minerals like coal and iron ore.', 77.2, 17.0],
  ['Western Ghats', 'Also called Sahyadris: almost continuous, on the west.', 73.8, 16.5],
  ['Eastern Ghats', 'Broken and uneven, on the east.', 82.5, 17.4],
  ['Coastal Plains', 'Narrow strips along the Arabian Sea and the Bay of Bengal.', 80.1, 13.8],
  ['Lakshadweep', 'Coral islands in the Arabian Sea, off Kerala.', 72.7, 10.8],
  ['Andaman & Nicobar', 'Islands in the Bay of Bengal.', 92.8, 11.8]
];
const tour = {
  t: 'Physical divisions of India', d: 'A guided tour of the physical map',
  why: '<p>India has <b>mountains, plains, desert, plateau, coasts and islands</b>. The map colours follow the rule from Chapter 4: <b>brown/orange</b> mountains, <b>yellow</b> plateau, <b>green</b> plains.</p><p>The tour stops at each division every few seconds. Tap the map to jump to the next stop.</p>',
  key: 'Plateau colour = <b>yellow</b> (real CTET). Western Ghats continuous, Eastern Ghats broken. Aravali = one of the oldest ranges. Lakshadweep = coral; Andaman & Nicobar = Bay of Bengal.',
  draw(c, s, t) {
    D.clear(c, '#fff'); map(c, F3);
    const i = ((s.mem.j || 0) + Math.floor(t / 3.5)) % TOUR.length, n = TOUR[i];
    ring(c, G(n[2], n[3]), t, '#14324a');
    panel(c);
    D.txt(c, 'Stop ' + (i + 1) + '/' + TOUR.length, 294, 20, 9, '#6a5a3a', 'left', 700);
    const y = wrap(c, n[0], 294, 40, 15, 12.5, '#b8452f', 16, 800);
    wrap(c, n[1], 294, y + 22, 20, 10, '#14324a', 14);
    D.txt(c, 'Tap map: next', 294, 284, 9, '#6a5a3a');
  },
  tap(x, y, s) { s.mem.j = (s.mem.j || 0) + 1; }
};

const HIM = [['Northern Plains', 0, 70, '#7cc47a', 'Flat, fertile land made by river deposits.'], ['Shiwalik', 70, 150, '#b8894f', 'The southernmost, lowest range.'], ['Himachal', 150, 245, '#8d6236', 'Middle Himalayas: many popular hill stations.'], ['Himadri', 245, 400, '#6b4429', 'Great Himalaya, the northernmost: the world\'s highest peaks, always snow-covered.']];
const prof = x => x < 70 ? 250 : x < 150 ? 250 - 45 * Math.sin((x - 70) / 80 * Math.PI) - (x - 70) * .15 : x < 245 ? 238 - 95 * Math.sin((x - 150) / 95 * Math.PI) - (x - 150) * .3 : 210 - 175 * Math.sin((x - 245) / 155 * Math.PI * .95) - (x - 245) * .05;
const himalaya = {
  t: 'Three ranges of the Himalayas', d: 'Walk from the plains to the snow',
  why: '<p>The Himalayas are <b>three parallel ranges</b>. From south to north: <b>Shiwalik</b> (lowest), <b>Himachal</b> (middle: hill stations) and <b>Himadri</b> (the Great Himalaya: the highest peaks, snow-capped).</p><p>Watch the walker climb from the Northern Plains: each range is higher than the one before.</p>',
  key: 'North to south: <b>Himadri → Himachal → Shiwalik</b> ("<b>H</b>igh, <b>H</b>ill-stations, <b>S</b>mallest"). Highest peaks are in <b>Himadri</b>.',
  draw(c, s, t) {
    D.sky(c, '#8fbfe6', '#e3f0fa', 260);
    // far snow peaks behind
    c.beginPath(); c.moveTo(220, 260); [[240, 120], [270, 80], [300, 40], [326, 64], [350, 26], [380, 58], [400, 44]].forEach(p => c.lineTo(p[0], p[1])); c.lineTo(400, 260); c.closePath(); c.fillStyle = '#c7d7e6'; c.fill();
    const pts = []; for (let x = 0; x <= 400; x += 5) pts.push([x, prof(x)]);
    c.beginPath(); c.moveTo(0, 300); D.curve(c, pts); c.lineTo(400, 300); c.closePath(); c.save(); c.clip();
    HIM.forEach(([n, a, b, col]) => { c.fillStyle = D.grad(c, 0, 40, 0, 300, [[0, col], [1, '#4f6b3a']]); c.fillRect(a, 0, b - a + 1, 300); });
    c.fillStyle = '#fff'; c.fillRect(0, 0, 400, 92); c.fillStyle = D.grad(c, 0, 92, 0, 112, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); c.fillRect(245, 92, 155, 20);
    c.restore();
    c.beginPath(); D.curve(c, pts); c.strokeStyle = 'rgba(40,40,40,.35)'; c.lineWidth = 1; c.stroke();
    // fields on the plain, pine trees on Himachal, hill station
    for (let x = 6; x < 66; x += 14) D.rect(c, x, prof(x) + 6, 11, 5, x % 28 ? '#c8dc7a' : '#e3d47a');
    for (let x = 158; x < 240; x += 11) { const y = prof(x); if (y > 150) continue; D.poly(c, [[x, y - 14], [x - 5, y + 1], [x + 5, y + 1]], '#1f5a3a'); }
    for (let x = 80; x < 145; x += 13) { const y = prof(x); D.circ(c, x, y - 4, 5, '#3f8f4a'); }
    const hs = [196, prof(196)]; [[-8, 0], [2, -3], [11, 1]].forEach(([dx, dy]) => { const x = hs[0] + dx, y = hs[1] + dy - 4; D.rect(c, x - 4, y - 3, 8, 6, '#f4e2c4', '#8a6d3b', 0, .8); D.poly(c, [[x - 5, y - 3], [x, y - 8], [x + 5, y - 3]], '#b8452f'); });
    D.txt(c, 'Shimla, Mussoorie', hs[0], hs[1] - 20, 8.5, '#14324a', 'center', 700);
    D.txt(c, 'South', 6, 286, 10, '#14324a', 'left', 800); D.txt(c, 'North', 394, 286, 10, '#fff', 'right', 800);
    // walker goes up and comes back down (no jump back)
    const u = D.swing(t, 26, 2), wx = 12 + u * 370, wy = prof(wx), dir = (t % 26) < 13 ? 1 : -1, step = Math.sin(t * 9) * 2.5;
    c.save(); c.translate(wx, wy); c.scale(dir, 1);
    D.line(c, 0, -7, -2 + step, 0, '#14324a', 1.6); D.line(c, 0, -7, 2 - step, 0, '#14324a', 1.6); D.line(c, 0, -7, 0, -15, '#b8452f', 3); D.circ(c, 0, -18, 3, '#f0c8a0'); D.rect(c, -4, -15, 3, 7, '#7a4a1c');
    c.restore();
    const cur = HIM.find(h => wx <= h[2]) || HIM[3];
    HIM.forEach(([n, a, b]) => D.label(c, n, (a + b) / 2, 290, n === cur[0] ? '#b8452f' : 'rgba(0,0,0,.5)', '#fff', 9.5));
    D.rect(c, 8, 8, 230, 46, 'rgba(255,255,255,.96)', null, 8);
    D.txt(c, cur[0], 16, 22, 12, '#b8452f', 'left', 800); wrap(c, cur[4], 16, 40, 44, 9.5, '#14324a', 12);
  }
};

const RIV = [['Narmada', 1], ['Tapi', 1], ['Mahanadi', 0], ['Godavari', 0], ['Krishna', 0], ['Kaveri', 0], ['Ganga', 0], ['Brahmaputra', 0]].map(([n, w]) => [n, w, MAP_RIVERS[n]]); // real courses, source to mouth
const along = (p, u) => { const L = []; let tot = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); L.push(d); tot += d; } let r = u * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const f = r / L[i]; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; } r -= L[i]; } return p[p.length - 1]; };
const rivers = {
  t: 'Which way do rivers flow?', d: 'West into the Arabian Sea, east into the Bay',
  tog: [{ k: 'w', label: ['Only the west-flowing', 'West-flowing only'], v: 0 }],
  why: '<p>The <b>Narmada</b> and <b>Tapi</b> (red) flow <b>west</b> into the <b>Arabian Sea</b>. The <b>Mahanadi, Godavari, Krishna</b> and <b>Kaveri</b> (blue) flow <b>east</b> into the <b>Bay of Bengal</b> and form fertile <b>deltas</b> at their mouths.</p><p>The <b>Ganga</b> and <b>Brahmaputra</b> meet the Bay of Bengal in the <b>Sundarbans delta</b>.</p>',
  key: 'West: <b>N</b>armada, <b>T</b>api ("<b>N</b>o <b>T</b>urning east"). East + deltas: Mahanadi, Godavari, Krishna, Kaveri. Sundarbans: Ganga + Brahmaputra.',
  draw(c, s, t) {
    D.clear(c, '#fff'); map(c, F3);
    RIV.forEach(([n, west, p], ri) => {
      if (s.w && !west) return;
      const col = west ? '#d0342c' : '#1f5ed0', P = p.map(q => M(q[0], q[1]));
      c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
      for (let k = 0; k < 4; k++) { const q = along(P, (t * .25 + k / 4 + ri * .13) % 1); D.circ(c, q[0], q[1], 2.6, col, '#fff', 1); }
      const e = P[P.length - 1]; D.circ(c, e[0], e[1], 4, col);
    });
    const sd = G(89.0, 21.7); D.label(c, 'Sundarbans', sd[0] + 4, sd[1] + 12, '#2e7d4f', '#fff', 9);
    panel(c, 150);
    D.label(c, 'West ←', 330, 22, '#d0342c', '#fff', 10); D.txt(c, 'Narmada, Tapi', 294, 42, 10, '#14324a', 'left', 700); D.txt(c, 'into Arabian Sea', 294, 56, 9.5, '#4a4f58');
    D.label(c, 'East →', 330, 80, '#1f5ed0', '#fff', 10); D.txt(c, 'Mahanadi, Godavari,', 294, 100, 10, '#14324a', 'left', 700); D.txt(c, 'Krishna, Kaveri', 294, 114, 10, '#14324a', 'left', 700); D.txt(c, 'into Bay, deltas', 294, 130, 9.5, '#4a4f58');
  }
};

/* ---------- Ch 8 ---------- */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const season = m => m === 11 || m <= 1 ? 0 : m <= 4 ? 1 : m <= 8 ? 2 : 3;
const SEA = [['Cold weather season', 'Dec–Feb', 'Cool, dry winds blow from land to sea. Snow in the Himalayas.', '#4b84c0'], ['Hot weather season', 'Mar–May', 'Very hot. Hot, dry winds called the loo blow in the afternoon in north India.', '#d9532c'], ['South-west monsoon season', 'Jun–Sep', 'Winds blow from the Arabian Sea and the Bay of Bengal towards the land, bringing rain.', '#2e7d4f'], ['Season of retreating monsoon', 'Oct–Nov', 'Winds move back from the land to the Bay of Bengal. Rain in Tamil Nadu and Andhra Pradesh.', '#8a6d00']];
const wavy = (c, a, b, col, t) => { const n = 18, dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; c.beginPath(); for (let i = 0; i <= n; i++) { const w = Math.sin(i * .9 - t * 6) * 3; const x = a[0] + dx * i + nx * w, y = a[1] + dy * i + ny * w; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); D.arrow(c, b[0] - dx, b[1] - dy, b[0], b[1], col, 2.4, 7); };
const monsoon = {
  t: 'Seasons and the monsoon', d: 'Watch the winds change over the year',
  ctl: [{ k: 'm', label: 'Month', min: 0, max: 11.99, v: 6, auto: .45, fmt: v => MON[Math.floor(v) % 12] }],
  why: '<p>India has <b>four seasons</b>. In <b>June–September</b> the <b>south-west monsoon</b> winds blow from the sea to the land and bring most of our rain. In <b>October–November</b> they <b>retreat</b> from the land to the sea; on the way back they pick up moisture over the Bay of Bengal and give rain to <b>Tamil Nadu</b> and <b>Andhra Pradesh</b>.</p>',
  key: '"Monsoon" comes from the Arabic <b>mausim</b> = season. <b>Loo</b> = hot dry summer wind. <b>Mawsynram</b> (Meghalaya) gets the highest rainfall in the world. Real CTET: retreating monsoon rain = Tamil Nadu coast.',
  draw(c, s, t, dt) {
    D.clear(c, '#fff');
    map(c, F1);
    const mo = Math.floor(s.m) % 12, z = season(mo), P = G;
    if (s.mem.z !== z) { s.mem.z = z; s.mem.zt = t; } c.globalAlpha = D.clamp((t - s.mem.zt) / .6, 0, 1);
    if (z === 2) {
      wavy(c, P(67.5, 10), P(74, 17), '#1f5ed0', t); wavy(c, P(86, 12.5), P(90, 23.5), '#1f5ed0', t); wavy(c, P(68.5, 15.5), P(75, 22), '#1f5ed0', t + 1);
      for (let i = 0; i < 25; i++) { const x = P(74 + (i * 7) % 22, 0)[0], y = ((t * 60 + i * 37) % 160) + 40; D.line(c, x, y, x - 2, y + 6, 'rgba(31,94,208,.6)', 1.2); }
      const mw = P(91.6, 25.3); D.circ(c, mw[0], mw[1], 4, '#1f5ed0'); D.label(c, 'Mawsynram', mw[0] + 8, mw[1] - 12, '#1f5ed0', '#fff', 9);
    } else if (z === 3) {
      wavy(c, P(86, 26), P(87.5, 17), '#8a6d00', t); wavy(c, P(81, 25), P(84, 15.5), '#8a6d00', t + 1);
      const tn = P(79.6, 11.5); for (let i = 0; i < 10; i++) { const x = tn[0] - 12 + (i * 7) % 26, y = tn[1] - 30 + ((t * 50 + i * 19) % 40); D.line(c, x, y, x - 2, y + 6, 'rgba(31,94,208,.8)', 1.3); }
      D.label(c, 'Tamil Nadu, Andhra: rain', tn[0] - 10, tn[1] + 22, '#1f5ed0', '#fff', 9);
    } else if (z === 1) {
      const sun = P(82, 31.5), r = 14 + Math.sin(t * 3); D.circ(c, sun[0], sun[1], r, '#ffb703');
      wavy(c, P(71.5, 27), P(83, 26), '#d9532c', t); D.label(c, 'loo', P(77, 27.3)[0], P(77, 27.3)[1] - 12, '#d9532c', '#fff', 10);
    } else {
      for (let i = 0; i < 14; i++) { const x = P(74 + (i * 11) % 22, 0)[0], y = 20 + ((t * 18 + i * 13) % 50); D.txt(c, '*', x, y, 14, '#4b84c0', 'center', 800); }
      wavy(c, P(80, 26), P(85, 16), '#4b84c0', t);
    }
    c.globalAlpha = 1; const S = SEA[z]; panel(c);
    D.txt(c, MON[mo], 294, 24, 16, '#14324a', 'left', 800); D.txt(c, S[1], 340, 24, 10, '#6a5a3a', 'left', 700);
    const y = wrap(c, S[0], 294, 48, 17, 11.5, S[3], 15, 800);
    wrap(c, S[2], 294, y + 20, 20, 9.8, '#14324a', 13);
  }
};

const veg = {
  t: 'Rainfall decides the forest', d: 'Drag rainfall; try coast and mountains',
  ctl: [{ k: 'r', label: 'Rainfall', min: 0, max: 100, v: 85, auto: 7, bounce: true, hold: 4, fmt: v => v > 66 ? 'heavy' : v > 33 ? 'moderate' : 'scanty' }],
  tog: [{ k: 'sp', label: ['Special places', 'Mangrove + mountain'], v: 0 }],
  why: '<p><b>Heavy rain</b>: <b>tropical rain forests</b>, so dense that sunlight hardly reaches the ground; <b>evergreen</b> (leaves shed at different times). <b>Less rain</b>: <b>tropical deciduous</b> (monsoon) forests that <b>shed leaves</b> together in the dry season. <b>Very little rain</b>: <b>thorny bushes</b>, deep roots, thick waxy leaves.</p><p>Turn on <b>Special places</b>: <b>mangroves</b> grow in <b>salty</b> coastal water; on mountains the trees change with height to <b>conifers</b>.</p>',
  key: 'Rain forest: mahogany, ebony, rosewood (Andaman & Nicobar, NE, Western Ghats). Deciduous: <b>sal, teak, peepal, neem, shisham</b>. Thorny: cactus, khair, babool, keekar (Rajasthan). Mangrove: <b>sundari</b> tree, Sundarbans. Mountain: <b>pine, deodar</b>.',
  draw(c, s, t) {
    if (s.sp) {
      D.sky(c, '#cfe6f5', '#eef6fb', 220);
      c.fillStyle = D.grad(c, 0, 200, 0, 300, [[0, '#4d94d0'], [1, '#2f6fae']]); c.fillRect(0, 214, 200, 86);
      for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= 200; x += 4) c.lineTo(x, 226 + k * 18 + Math.sin(x / 14 + t * 2 + k) * 2); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); }
      c.beginPath(); c.moveTo(200, 300); [[200, 120], [232, 70], [262, 30], [300, 64], [336, 22], [372, 56], [400, 40]].forEach(p => c.lineTo(p[0], p[1])); c.lineTo(400, 300); c.closePath(); c.fillStyle = D.grad(c, 0, 20, 0, 300, [[0, '#8d6236'], [1, '#5d7a3a']]); c.fill();
      [[262, 30], [336, 22]].forEach(([x, y]) => D.poly(c, [[x - 18, y + 22], [x, y], [x + 18, y + 22], [x + 6, y + 16], [x, y + 24], [x - 6, y + 16]], '#fff'));
      for (let i = 0; i < 6; i++) { const x = 20 + i * 31, y = 196, sw = Math.sin(t * 1.5 + i) * 1.2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + k * 2, y - 6); c.quadraticCurveTo(x + k * 7, y + 12, x + k * 6.5, 234); c.strokeStyle = '#6b4a35'; c.lineWidth = 1.3; c.stroke(); } D.circ(c, x - 7 + sw, y - 14, 10, '#2e6b3a'); D.circ(c, x + 6 + sw, y - 16, 11, '#357a42'); D.circ(c, x + sw, y - 24, 10, '#3f8f4a'); }
      D.label(c, 'Mangroves: roots in salty water (Sundarbans)', 100, 282, '#14324a', '#fff', 9);
      for (let i = 0; i < 9; i++) { const x = 216 + i * 20, y = 258 - i * 16 + (i % 2) * 8; for (let k = 0; k < 3; k++) D.poly(c, [[x, y - 30 + k * 8], [x - 10 + k, y - 12 + k * 7], [x + 10 - k, y - 12 + k * 7]], ['#1f5a3a', '#24683f', '#2b7445'][k]); D.rect(c, x - 1.5, y + 2, 3, 6, '#5d4030'); }
      D.label(c, 'Conifers on slopes: pine, deodar', 316, 286, '#1f5a3a', '#fff', 9);
      return;
    }
    const r = s.r / 100, wr = D.clamp((r - .6) / .12, 0, 1), wt = D.clamp((.4 - r) / .12, 0, 1), wd = 1 - wr - wt;
    const mix = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',') + ')';
    const skyTop = r > .5 ? mix([207, 227, 242], [150, 176, 194], (r - .5) * 2) : mix([243, 222, 180], [207, 227, 242], r * 2);
    D.sky(c, skyTop, '#eef4f8', 230);
    c.fillStyle = r > .5 ? mix([111, 150, 70], [70, 112, 52], (r - .5) * 2) : mix([217, 183, 122], [111, 150, 70], r * 2); c.fillRect(0, 230, W, 70);
    if (wt > 0) { c.globalAlpha = wt; const sun = [340, 50]; D.circ(c, sun[0], sun[1], 20 + Math.sin(t * 2), '#ffcf5a'); c.globalAlpha = 1; }
    const drops = Math.round(r * 34); for (let i = 0; i < drops; i++) { const x = (i * 53 + t * 40) % 400, y = (t * 140 + i * 31) % 230; D.line(c, x, y, x - 2, y + 8, 'rgba(31,94,208,.45)', 1.2); }
    if (wr > 0) { c.globalAlpha = wr;
      for (let i = 0; i < 15; i++) { const x = 6 + i * 28, h = 120 + (i * 37) % 60, top = 230 - h, sw = Math.sin(t + i) * 1.5; D.rect(c, x - 3, top, 6, h, '#4a3322'); [[-14, 6, 18], [12, 4, 17], [0, -6, 20], [-6, 10, 15], [8, 12, 14]].forEach(([dx, dy, rr], k) => D.circ(c, x + dx + sw, top + dy, rr, ['#1f5a3a', '#24683f', '#2b7445', '#1b5233', '#2e6b3a'][(i + k) % 5])); }
      for (let i = 0; i < 20; i++) { const x = (i * 21) % 400; D.circ(c, x, 226, 9, '#2b7445'); }
      D.label(c, 'Tropical rain forest: dense, evergreen', 200, 20, '#1f5a3a', '#fff', 11); c.globalAlpha = 1; }
    if (wd > 0) { c.globalAlpha = wd;
      const dry = .5 + .5 * Math.sin(t * .7), leaf = mix([79, 138, 58], [196, 146, 58], dry);
      for (let i = 0; i < 9; i++) { const x = 25 + i * 45; c.beginPath(); c.moveTo(x, 230); c.lineTo(x, 160); c.moveTo(x, 182); c.lineTo(x - 12, 166); c.moveTo(x, 176); c.lineTo(x + 11, 162); c.strokeStyle = '#5d4030'; c.lineWidth = 4; c.stroke(); c.globalAlpha = wd * (1 - dry * .75); [[-12, 150, 15], [10, 148, 16], [0, 138, 17]].forEach(([dx, y, rr]) => D.circ(c, x + dx, y, rr, leaf)); c.globalAlpha = wd; }
      for (let i = 0; i < 26; i++) { const x = (i * 23 + Math.sin(t + i) * 8) % 400, y = 140 + ((t * 26 + i * 17) % 90); c.globalAlpha = wd * dry; D.ell(c, x, y, 2.4, 1.4, '#c98b3a', '#a86b2a', .5); } c.globalAlpha = wd;
      D.label(c, dry > .5 ? 'Dry season: monsoon trees shed leaves' : 'Tropical deciduous (monsoon) forest', 200, 20, '#5d4030', '#fff', 11); c.globalAlpha = 1; }
    if (wt > 0) { c.globalAlpha = wt;
      for (let i = 0; i < 6; i++) { const x = 34 + i * 66; D.rect(c, x - 5, 186, 10, 44, '#5f9a4a', null, 5); D.rect(c, x - 17, 196, 7, 18, '#5f9a4a', null, 3); D.rect(c, x - 17, 210, 12, 5, '#5f9a4a', null, 2); D.rect(c, x + 10, 192, 7, 16, '#5f9a4a', null, 3); D.rect(c, x + 5, 204, 12, 5, '#5f9a4a', null, 2); D.line(c, x, 232, x - 6, 290, '#8d6236', 1.4, [3, 2]); D.line(c, x, 232, x + 8, 286, '#8d6236', 1.4, [3, 2]); }
      for (let i = 0; i < 5; i++) { const x = 66 + i * 66; D.line(c, x, 230, x, 206, '#6b4a35', 2.5); D.ell(c, x, 202, 16, 5, '#7a9a4a', '#5f7a3a', .8); }
      D.label(c, 'Thorny bushes and cactus: long roots reach water', 200, 20, '#8a6d00', '#fff', 11); c.globalAlpha = 1; }
  }
};

const ANI = [['Asiatic lion', 'Gir forest, Gujarat', 70.8, 21.2, 14], ['One-horned rhinoceros', 'Assam', 93.3, 26.6], ['Wild ass', 'Rann of Kuchchh', 70.6, 23.7, -13], ['Camel', 'Great Indian desert', 71.6, 27.3], ['Snow leopard', 'Himalayan region', 77.5, 34.2], ['Elephant', 'Kerala and Karnataka', 76.6, 10.3]];
const wild = {
  t: 'Wildlife: who lives where?', d: 'Tap the right home on the map',
  why: '<p>Each animal suits its home: <b>lions</b> in the <b>Gir forest</b> (Gujarat), <b>one-horned rhinos</b> and elephants in <b>Assam</b>, <b>camels</b> in the <b>Great Indian desert</b>, <b>wild asses</b> in the <b>Rann of Kuchchh</b>, <b>snow leopards</b> and wild goats in the <b>Himalayas</b>, <b>elephants</b> also in <b>Kerala and Karnataka</b>.</p><p>Read the card and tap the matching dot.</p>',
  key: '<b>Tiger</b> = national animal. <b>Peacock</b> = national bird. Gir = lions; Rann of Kuchchh = wild ass; Assam = rhino. Forests and wildlife are protected in national parks, sanctuaries and biosphere reserves.',
  draw(c, s, t) {
    D.clear(c, '#fff'); map(c, F1);
    const i = s.mem.i || 0, A = ANI[i];
    ANI.forEach((a, k) => { const p = G(a[2], a[3]); D.circ(c, p[0], p[1], 7, s.mem.ok === k ? '#2e7d4f' : '#14324a', '#fff', 2); D.label(c, a[1], p[0] + (a[4] > 0 ? 22 : 0), p[1] + (a[4] || -13), 'rgba(255,255,255,.9)', '#14324a', 8); });
    panel(c, 130);
    D.txt(c, 'Who lives where?', 294, 20, 9, '#6a5a3a', 'left', 700);
    wrap(c, A[0], 294, 42, 14, 13, '#b8452f', 16, 800);
    D.txt(c, 'Score ' + (s.mem.sc || 0) + '/' + ANI.length, 294, 92, 10, '#14324a', 'left', 700);
    if (s.mem.msg && t - s.mem.mt < 1.6) D.label(c, s.mem.msg, 340, 116, s.mem.good ? '#2e7d4f' : '#c0392b', '#fff', 10);
    if (s.mem.done) D.label(c, 'All done! Tap to play again', 340, 160, '#2e7d4f', '#fff', 10);
  },
  tap(x, y, s) {
    if (s.mem.done) { s.mem = {}; return; }
    let b = -1, bd = 500; ANI.forEach((a, k) => { const p = G(a[2], a[3]), d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = k; } });
    if (b < 0) return;
    const i = s.mem.i || 0; s.mem.mt = s.t;
    if (b === i || (i === 5 && b === 1)) { s.mem.good = 1; s.mem.msg = 'Right!'; s.mem.ok = b; s.mem.sc = (s.mem.sc || 0) + 1; if (i + 1 >= ANI.length) s.mem.done = 1; else s.mem.i = i + 1; }
    else { s.mem.good = 0; s.mem.msg = 'No: ' + ANI[i][1]; }
  }
};

CH.push({ n: 7, title: 'Our Country: India', color: '#b8452f', blurb: 'Where India lies, its <b>neighbours</b>, its <b>physical divisions</b> and which way its <b>rivers</b> flow, on maps of India.', scenes: [locate, tour, himalaya, rivers], quiz: [] });
CH.push({ n: 8, title: 'India: Climate, Vegetation and Wildlife', color: '#1d7a4b', blurb: 'Four <b>seasons</b>, the <b>monsoon</b>, forests shaped by <b>rainfall</b>, and animals matched to their homes.', scenes: [monsoon, veg, wild], quiz: [] });
})();
