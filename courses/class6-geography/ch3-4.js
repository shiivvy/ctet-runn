/* Chapter 3 + 4 scenes */
(() => {
const TAU = Math.PI * 2, RAD = Math.PI / 180;

/* ---------- Ch 3 ---------- */
const rotation = {
  t: 'Rotation: day and night', d: 'One spin in about 24 hours',
  tog: [{ k: 'stop', label: ['What if it stopped?', 'Rotation stopped'], v: 0 }],
  why: '<p><b>Rotation</b> = the earth spinning on its <b>axis</b>. Only the half facing the sun gets light: that half has <b>day</b>, the other half <b>night</b>. The line between them is the <b>circle of illumination</b>; it does not follow the axis.</p><p>Watch Assam ride across: night (city lights), sunrise, day, sunset. Press <b>What if it stopped?</b>: one side would bake, the other freeze, and <b>life would not be possible</b>.</p>',
  key: 'One rotation ≈ 24 hours = an <b>earthday</b> (daily motion). The axis makes <b>66½°</b> with the orbital plane. Aryabhata: the earth is round and rotates on its axis.',
  draw(c, s, t, dt) {
    D.clear(c, '#08101f'); D.stars(c, 8, 50, t);
    for (let y = 60; y < 250; y += 26) D.arrow(c, 396, y, 336, y, 'rgba(255,210,122,.55)', 1.2, 6);
    D.txt(c, 'Sunlight', 394, 44, 10, '#ffd27a', 'right');
    const cx = 180, cy = 150, R = 108, o = { roll: 23.5, tilt: 12, sun: [1, 0, 0], lights: true, dark: .12 };
    if (!s.stop) { s.mem.l = (s.mem.l || 0) + dt * 30; s.mem.f = Math.max(0, (s.mem.f || 0) - dt); } else s.mem.f = Math.min(1, (s.mem.f || 0) + dt * .5);
    o.rot = 150 - (s.mem.l || 0);
    Globe.draw(c, cx, cy, R, o);
    const f = s.mem.f || 0;
    if (f > 0) { c.save(); c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2); c.fillStyle = 'rgba(255,80,30,' + .45 * f + ')'; c.fill(); c.beginPath(); c.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5); c.fillStyle = 'rgba(150,210,255,' + .45 * f + ')'; c.fill(); c.restore();
      D.label(c, 'always day: too hot', cx + 52, cy + 64, 'rgba(160,40,10,.9)', '#fff', 10); D.label(c, 'always night: frozen', cx - 52, cy - 64, 'rgba(20,70,130,.9)', '#fff', 10); }
    D.line(c, cx, cy - R - 8, cx, cy + R + 8, 'rgba(255,255,255,.55)', 1, [4, 3]); D.txt(c, 'circle of illumination', cx + 4, cy + R + 14, 9, 'rgba(255,255,255,.7)');
    Globe.parallel(c, 0, cx, cy, R, o, 'rgba(255,140,100,.55)', 1);
    const n = Globe.xy(90, 0, cx, cy, R, o), sP = Globe.xy(-90, 0, cx, cy, R, o), ux = (n[0] - sP[0]) / 2, uy = (n[1] - sP[1]) / 2, L = Math.hypot(ux, uy), ex = ux / L, ey = uy / L;
    D.line(c, cx + ex * (R + 22), cy + ey * (R + 22), n[0], n[1], '#ffd23a', 2); D.line(c, sP[0], sP[1], cx - ex * (R + 22), cy - ey * (R + 22), '#ffd23a', 2);
    D.txt(c, 'N', cx + ex * (R + 31), cy + ey * (R + 31), 11, '#ffd23a', 'center', 800);
    D.arrow(c, 12, 22, 84, 22, '#fff', 1.6, 6); D.txt(c, 'spins west → east', 12, 36, 9.5, '#fff', 'left', 700);
    const p = Globe.xy(26, 90, cx, cy, R, o), v = p[0] - cx, day = v > 0, prev = s.mem.day;
    if (p[2]) { s.mem.day = day; if (prev !== undefined && prev !== day) s.mem.ev = { txt: day ? 'Sunrise in Assam' : 'Sunset in Assam', t }; }
    if (p[2]) { const pu = 6 + 2 * Math.sin(t * 5); D.circ(c, p[0], p[1], pu + 3, 'rgba(255,60,60,.3)'); D.circ(c, p[0], p[1], 4, day ? '#ffd23a' : '#ff6b6b', '#fff', 1.5); D.label(c, 'Assam', p[0], p[1] - 15, 'rgba(255,255,255,.92)', '#b8452f', 10); }
    D.rect(c, 300, 238, 94, 46, 'rgba(255,255,255,.95)', null, 8);
    D.txt(c, s.stop ? 'Stopped' : 'Hours passed', 308, 252, 9.5, '#4a4f58'); D.txt(c, s.stop ? 'no more days' : Math.floor((s.mem.l || 0) / 15) + ' h', 308, 270, 13, '#14324a', 'left', 800);
    D.txt(c, 'Night side: city lights', 10, 236, 9, 'rgba(255,220,150,.75)'); D.txt(c, 'Day side', 394, 226, 9, 'rgba(255,255,255,.7)', 'right');
    if (s.mem.ev && t - s.mem.ev.t < 1.8) D.label(c, s.mem.ev.txt, 70, 284, 'rgba(255,210,58,.95)', '#3a2600', 11);
    else if (!s.stop && p[2]) D.label(c, day ? 'Day in Assam' : 'Night in Assam', 70, 284, 'rgba(0,0,0,.55)', '#fff', 11);
  }
};

const fmtDate = d => { const x = new Date(Date.UTC(2026, 5, 21) + Math.round(d) * 864e5); return x.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]; };
const KEYD = [[0, 'Summer Solstice', 'Summer', 'Winter', 'Tropic of Cancer'], [94, 'Equinox', 'Autumn', 'Spring', 'Equator'], [184, 'Winter Solstice', 'Winter', 'Summer', 'Tropic of Capricorn'], [273, 'Equinox', 'Spring', 'Autumn', 'Equator']];
const seasons = {
  t: 'Revolution and the seasons', d: '21 June, 23 Sep, 22 Dec, 21 Mar',
  ctl: [{ k: 'd', label: 'Date', min: 0, max: 364.9, v: 0, auto: 22, fmt: fmtDate }],
  why: '<p><b>Revolution</b> = the earth going round the sun in an <b>elliptical orbit</b> in <b>365¼ days</b>. Its axis stays tilted <b>in the same direction</b> all the way round (yellow line).</p><p>So on <b>21 June</b> the north leans towards the sun (sun overhead on the <b>Tropic of Cancer</b>), on <b>22 December</b> the south does (<b>Tropic of Capricorn</b>), and on <b>21 March</b> and <b>23 September</b> neither does: rays fall on the <b>equator</b> and day = night everywhere (<b>equinox</b>). Drag the date to stop anywhere.</p>',
  key: 'Day and night come from <b>rotation</b>; seasons come from <b>revolution + the fixed tilt</b>. Seasons are opposite in the two hemispheres: Christmas is in summer in Australia.',
  draw(c, s, t, dt) {
    D.clear(c, '#0a1426'); D.stars(c, 13, 50);
    const cx = 200, cy = 82, rx = 150, ry = 48, th = Math.PI - TAU * s.d / 365;
    D.ell(c, cx, cy, rx, ry, 'rgba(255,255,255,.25)', 1, [3, 4]);
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, 22); g.addColorStop(0, '#fff7c0'); g.addColorStop(.5, '#ffc23a'); g.addColorStop(1, 'rgba(255,140,0,0)'); D.circ(c, cx, cy, 22, g);
    KEYD.forEach(([d]) => { const a = Math.PI - TAU * d / 365, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); D.circ(c, x, y, 2.5, 'rgba(255,255,255,.5)'); D.txt(c, fmtDate(d), x + (Math.cos(a) > .5 ? -4 : Math.cos(a) < -.5 ? 4 : 0), y + (Math.sin(a) > .5 ? 12 : Math.sin(a) < -.5 ? -11 : -18), 9, 'rgba(255,255,255,.65)', Math.cos(a) > .5 ? 'right' : Math.cos(a) < -.5 ? 'left' : 'center'); });
    const ex = cx + rx * Math.cos(th), ey = cy + ry * Math.sin(th), er = 13, toSun = Math.atan2(cy - ey, cx - ex);
    Globe.draw(c, ex, ey, er, { rot: t * 90, roll: 20, sun: [Math.cos(toSun), -Math.sin(toSun), .15], dark: .25, glow: false });
    D.line(c, ex - 7, ey + 19, ex + 7, ey - 19, '#ffd23a', 2); D.txt(c, 'N', ex + 10, ey - 23, 9, '#ffd23a', 'center', 800);
    const ol = 23.5 * Math.cos(TAU * s.d / 365), px = 74, py = 228, R = 50, Y = l => py - R * Math.sin(l * RAD);
    D.rect(c, 4, 160, 392, 136, 'rgba(255,255,255,.96)', null, 10);
    D.circ(c, px, py, R, '#cfe6f7', '#14324a', 1);
    c.save(); c.beginPath(); c.arc(px, py, R, -Math.PI / 2, Math.PI / 2); c.fillStyle = 'rgba(20,40,80,.35)'; c.fill(); c.restore();
    [[23.5], [0], [-23.5]].forEach(([l]) => { const hw = R * Math.cos(l * RAD); D.line(c, px - hw, Y(l), px + hw, Y(l), l ? '#6a7a8c' : '#b8452f', 1, l ? [3, 2] : []); });
    const sr = ol * RAD, ox = px - R * Math.cos(sr), oy = Y(ol), dx = -Math.cos(sr), dy = Math.sin(sr);
    for (let k = -2; k <= 2; k++) { const nx = -dy * k * 15, ny = dx * k * 15; D.arrow(c, ox + nx + dx * 26, oy + ny + dy * 26, ox + nx + dx * 3, oy + ny + dy * 3, k ? 'rgba(230,150,0,.5)' : '#e69500', k ? 1 : 2, 5); }
    D.circ(c, ox, oy, 4, '#e69500'); D.txt(c, 'sun', 8, 168, 8.5, '#9a6a00');
    const near = KEYD.reduce((b, k) => { const dd = Math.min(Math.abs(s.d - k[0]), 365 - Math.abs(s.d - k[0])); return dd < b[0] ? [dd, k] : b; }, [999, null]), kd = near[1], exact = near[0] < 6;
    D.txt(c, fmtDate(s.d), 140, 178, 15, '#14324a', 'left', 800); if (exact) D.label(c, kd[1], 262, 178, '#b8452f', '#fff', 10);
    D.txt(c, 'Sun overhead at ' + Math.abs(ol).toFixed(1) + '° ' + (ol > .3 ? 'N' : ol < -.3 ? 'S' : ''), 140, 198, 11, '#4a4f58', 'left', 600);
    D.txt(c, exact ? 'Direct rays on the ' + kd[4] : 'Direct rays between the Tropics', 140, 216, 11, '#b8452f', 'left', 700);
    D.txt(c, 'North: ' + kd[2] + '   ·   South: ' + kd[3], 140, 240, 11.5, '#14324a', 'left', 700);
    D.txt(c, 'In the north: ' + (Math.abs(ol) < 1.5 ? 'equal day and night' : ol > 0 ? 'longer days, shorter nights' : 'shorter days, longer nights'), 140, 260, 10.5, '#4a4f58');
    if (exact && kd[0] === 0) D.txt(c, 'Beyond the Arctic Circle: daylight round the clock', 140, 280, 10, '#1d7a4b', 'left', 700);
    if (exact && kd[0] === 184) D.txt(c, 'Australia: summer, Christmas in the heat', 140, 280, 10, '#1d7a4b', 'left', 700);
  }
};

const leap = {
  t: 'The leap year', d: 'Where 29 February comes from',
  why: '<p>One revolution takes <b>365¼ days</b>. We count only 365 and keep the extra <b>6 hours</b> aside each year.</p><p>After <b>4 years</b>: 4 × 6 hours = <b>24 hours = 1 day</b>. That day is added to <b>February</b>, which gets <b>29 days</b>. A year with <b>366 days</b> is a <b>leap year</b>.</p>',
  key: 'Leap year = 366 days, every fourth year, February has 29 days.',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    const p = t % 12, yrs = D.clamp(Math.floor(p / 1.6), 0, 4), fade = p > 11.3 ? (12 - p) / .7 : p < .3 ? p / .3 : 1;
    c.globalAlpha = fade;
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 92, on = i < yrs, pop = on ? D.ease((p - 1.6 * (i + 1)) / .35) : 0;
      D.rect(c, x, 22, 80, 70, on ? '#fff' : '#efe9da', on ? '#b8452f' : '#d7cfbb', 10, on ? 1.5 : 1);
      D.txt(c, 'Year ' + (i + 1), x + 40, 40, 12, '#14324a', 'center', 800); D.txt(c, '365 days', x + 40, 58, 10, '#4a4f58', 'center');
      if (on) D.txt(c, '+ 6 hours', x + 40, 76 + (1 - pop) * 8, 11, 'rgba(184,69,47,' + pop + ')', 'center', 800);
    }
    const cx = 200, cy = 175, r = 46;
    D.circ(c, cx, cy, r, '#fff', '#d7cfbb', 1.5);
    for (let q = 0; q < 4; q++) { const fill = D.ease((p - 1.6 * (q + 1)) / .5); if (fill <= 0) continue; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -Math.PI / 2 + q * Math.PI / 2, -Math.PI / 2 + (q + fill) * Math.PI / 2); c.closePath(); c.fillStyle = ['#f2a07b', '#f6c56b', '#9fd3a8', '#8fc3e8'][q]; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    D.txt(c, yrs * 6 + ' hours', cx, cy, 14, '#14324a', 'center', 800); D.txt(c, 'saved', cx, cy + 62, 10, '#4a4f58', 'center');
    if (yrs >= 4) { c.globalAlpha = fade * D.ease((p - 6.6) / .6);
      D.arrow(c, cx + 56, cy, cx + 92, cy, '#14324a', 2);
      D.rect(c, 300, 128, 90, 96, '#fff', '#b8452f', 10, 2); D.rect(c, 300, 128, 90, 22, '#b8452f', null, 0);
      D.txt(c, 'FEBRUARY', 345, 139, 10, '#fff', 'center', 800); D.txt(c, '29', 345, 182, 34, '#b8452f', 'center', 800); D.txt(c, 'leap day', 345, 210, 10, '#4a4f58', 'center');
      D.label(c, 'Year 4 = 366 days = leap year', 200, 268, '#14324a', '#fff', 12);
    } else D.label(c, '365¼ days per revolution', 200, 268, 'rgba(0,0,0,.6)', '#fff', 12);
    c.globalAlpha = 1;
  }
};

/* ---------- Ch 4 ---------- */
const towns = [[0, 0, 'Sunderpur'], [-14, -8, 'Dumri'], [12, -11, 'Rampur'], [-9, 12, 'Kalan'], [16, 9, 'Bela'], [3, 15, 'Nagla']];
/* Ch 4: a real map of home, lower Assam. Town positions from OpenStreetMap; Brahmaputra from Natural Earth.
   Hala Pakuri is not on OpenStreetMap: village records put it about 3 km from Howly, so its dot is approximate. */
const AS_RIVER = [[92.076,26.38],[92.063,26.359],[92.069,26.326],[92.057,26.303],[92.022,26.292],[91.997,26.287],[91.971,26.272],[91.934,26.27],[91.912,26.259],[91.898,26.242],[91.878,26.235],[91.846,26.239],[91.77,26.205],[91.692,26.172],[91.665,26.166],[91.607,26.171],[91.542,26.145],[91.498,26.14],[91.391,26.17],[91.36,26.172],[91.316,26.162],[91.275,26.17],[91.25,26.183],[91.198,26.203],[91.136,26.214],[91.12,26.212],[91.062,26.187],[91.03,26.18],[90.964,26.174],[90.933,26.163],[90.903,26.143],[90.869,26.131],[90.84,26.132],[90.814,26.149],[90.794,26.158],[90.752,26.16],[90.706,26.18],[90.682,26.19]];
const AS_TOWN = [ // name, lat, lon, size: 2 city, 1 town, 0 village; near: shown only when zoomed in
  ['Guwahati', 26.181, 91.754, 2], ['Barpeta Road', 26.505, 90.967, 1], ['Barpeta', 26.326, 91.008, 1], ['Pathsala', 26.505, 91.178, 1],
  ['Nalbari', 26.445, 91.44, 1], ['Rangiya', 26.447, 91.607, 1], ['Sorbhog', 26.491, 90.889, 1, 1], ['Howly', 26.425, 90.971, 1, 1], ['Hala Pakuri', 26.45, 90.975, 0, 1]];
const AS_RAIL = [[26.495, 90.86], [26.494, 90.889], [26.502, 90.965], [26.497, 91.178], [26.447, 91.607], [26.30, 91.69], [26.182, 91.751]];
const kmBetween = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const dir8 = (a, b) => { const ang = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI; return ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((ang + 360) % 360) / 45) % 8]; };
const homemap = {
  t: 'A real map of home: Barpeta Road to Guwahati', d: 'Scale, direction and symbols on our own map',
  ctl: [{ k: 'z', label: 'Zoom', min: 0, max: 100, v: 0, auto: 12, bounce: true, hold: 4, fmt: v => v < 35 ? 'small scale: lower Assam' : v < 70 ? 'zooming in' : 'large scale: around Barpeta Road' }],
  tog: [{ k: 'key', label: ['Show map key', 'Hide map key'], v: 0 }],
  why: '<p>This is a real map of lower Assam. Read it with the <b>three components of a map</b>:</p><p><b>Distance:</b> use the <b>scale bar</b>. Barpeta Road to Guwahati is about <b>86 km in a straight line</b>; the road and the railway bend, so the journey is longer. Zoomed in, Barpeta Road to Howly is about 9 km, towards the south. <b>Direction:</b> north is at the top. Guwahati lies to the <b>south-east</b> of Barpeta Road, and the <b>Brahmaputra</b> flows from east to west across the map. <b>Symbols:</b> blue for the river, a black-and-white line for the railway, dots for towns.</p><p>Watch the zoom. Zoomed out, the map is <b>small-scale</b>: a big area, little detail, so even Howly and Hala Pakuri disappear. Zoomed in, it is <b>large-scale</b>: a small area with more detail, so the villages appear.</p>',
  key: 'Small-scale map = big area, less detail (map of Assam). Large-scale map = small area, more detail (map of Barpeta Road and nearby villages). North is at the top of a map.',
  draw(c, s, t) {
    const z = D.ease(s.z / 100), lat0 = 26.4, k = Math.cos(lat0 * Math.PI / 180);
    const span = Math.exp(D.lerp(Math.log(1.32), Math.log(0.17), z)); // degrees of longitude across the canvas
    const cLon = D.lerp(91.32, 90.95, z), cLat = D.lerp(26.37, 26.465, z), ppd = W / span;
    const Q = (la, lo) => [W / 2 + (lo - cLon) * ppd, H / 2 - (la - cLat) * ppd / k];
    // land, with fields that show only on the large scale
    D.clear(c, '#eef1dc');
    if (z > .45) { c.globalAlpha = D.clamp((z - .45) * 2, 0, 1); for (let i = 0; i < 70; i++) { const la = 26.40 + ((i * 37) % 70) / 70 * .14, lo = 90.86 + ((i * 53) % 61) / 61 * .2, p = Q(la, lo), w = 10 + (i % 3) * 5; D.rect(c, p[0], p[1], w * 1.6, w, i % 4 ? '#d7e8b4' : '#e8e3b0', 'rgba(120,150,80,.35)', 2, .6); } c.globalAlpha = 1; }
    // Brahmaputra
    c.beginPath(); D.curve(c, AS_RIVER.map(p => Q(p[1], p[0]))); c.strokeStyle = '#7fb8e0'; c.lineWidth = D.lerp(7, 30, z); c.lineJoin = 'round'; c.stroke();
    c.beginPath(); D.curve(c, AS_RIVER.map(p => Q(p[1], p[0]))); c.strokeStyle = '#4a95cf'; c.lineWidth = D.lerp(2.5, 9, z); c.stroke();
    const rl = Q(26.2, 91.25); if (rl[0] > 0 && rl[0] < W) D.txt(c, 'Brahmaputra', rl[0], rl[1] + D.lerp(14, 30, z), 10, '#1f5f93', 'center', 800);
    // railway: black line with white dashes
    const rail = AS_RAIL.map(p => Q(p[0], p[1]));
    c.beginPath(); rail.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = '#2b2b2b'; c.lineWidth = 3.4; c.stroke();
    c.beginPath(); rail.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.setLineDash([6, 6]); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
    // a train running Barpeta Road -> Guwahati (small scale only)
    if (z < .5) {
      const seg = []; let tot = 0; for (let i = 2; i < AS_RAIL.length - 1; i++) { const d = kmBetween(AS_RAIL[i], AS_RAIL[i + 1]); seg.push(d); tot += d; }
      let u = ((t / 9) % 1) * tot, i = 2; while (i < AS_RAIL.length - 2 && u > seg[i - 2]) { u -= seg[i - 2]; i++; }
      const a = Q(AS_RAIL[i][0], AS_RAIL[i][1]), b = Q(AS_RAIL[i + 1][0], AS_RAIL[i + 1][1]), f = Math.min(1, u / seg[i - 2]);
      c.globalAlpha = 1 - z * 2; D.rect(c, D.lerp(a[0], b[0], f) - 7, D.lerp(a[1], b[1], f) - 4, 14, 8, '#c0392b', '#fff', 3, 1.2); c.globalAlpha = 1;
    }
    // towns
    const near = D.clamp((z - .4) * 2.5, 0, 1);
    AS_TOWN.forEach(([n, la, lo, sz, nearOnly]) => {
      const a = nearOnly ? near : 1; if (a <= 0) return; const p = Q(la, lo); if (p[0] < -40 || p[0] > W + 40 || p[1] < -20 || p[1] > H + 20) return;
      c.globalAlpha = a;
      if (sz === 0) { for (let h = 0; h < 5; h++) { const hx = p[0] - 12 + (h % 3) * 11, hy = p[1] - 6 + Math.floor(h / 3) * 10; D.poly(c, [[hx - 4, hy], [hx, hy - 4], [hx + 4, hy], [hx + 4, hy + 4], [hx - 4, hy + 4]], '#b8452f'); } const pu = 6 + 3 * Math.sin(t * 4); D.circ(c, p[0], p[1], pu + 8, null, 'rgba(184,69,47,.6)', 2); }
      else D.circ(c, p[0], p[1], sz === 2 ? 6.5 : 4.2, sz === 2 ? '#14324a' : '#fff', '#14324a', 2);
      D.label(c, n + (n === 'Hala Pakuri' ? ' (approx.)' : ''), p[0], p[1] - (sz === 0 ? 22 : 14), n === 'Hala Pakuri' ? 'rgba(184,69,47,.95)' : 'rgba(255,255,255,.92)', n === 'Hala Pakuri' ? '#fff' : '#14324a', sz === 2 ? 11 : 10);
      c.globalAlpha = 1;
    });
    // measuring tape: Barpeta Road -> Guwahati on the small scale, Barpeta Road -> Howly on the large
    const from = AS_TOWN[1], to = z < .5 ? AS_TOWN[0] : AS_TOWN[7];
    const A = Q(from[1], from[2]), B = Q(to[1], to[2]), km = kmBetween([from[1], from[2]], [to[1], to[2]]);
    const grow = D.build(t, 2, 5.5), ex = D.lerp(A[0], B[0], grow), ey = D.lerp(A[1], B[1], grow), mA = Math.abs(z - .5) > .12 ? 1 : 0;
    if (mA) { D.line(c, A[0], A[1], ex, ey, '#b8452f', 2.2, [5, 4]); D.circ(c, ex, ey, 3, '#b8452f'); if (grow > .95) D.label(c, Math.round(km) + ' km, ' + dir8([from[1], from[2]], [to[1], to[2]]), (A[0] + B[0]) / 2 + (z < .5 ? 0 : 46), D.lerp(A[1], B[1], z < .5 ? .5 : .28) + (z < .5 ? 16 : 0), '#b8452f', '#fff', 10); }
    // compass
    D.circ(c, 30, 34, 20, 'rgba(255,255,255,.92)', '#14324a', 1.2); D.poly(c, [[30, 17], [25, 34], [35, 34]], '#b8452f'); D.poly(c, [[30, 51], [25, 34], [35, 34]], '#14324a');
    D.txt(c, 'N', 30, 9, 11, '#b8452f', 'center', 800);
    // scale bar
    const kmPx = ppd / (111.32 * k); const bar = [50, 20, 10, 5, 2, 1].find(b => b * kmPx <= 96) || 1;
    D.rect(c, W - 128, 8, 120, 48, 'rgba(255,255,255,.94)', null, 7);
    D.txt(c, z < .35 ? 'Small-scale map' : z > .7 ? 'Large-scale map' : 'Zooming in...', W - 120, 20, 10.5, '#14324a', 'left', 800);
    D.rect(c, W - 120, 32, bar * kmPx / 2, 6, '#14324a'); D.rect(c, W - 120 + bar * kmPx / 2, 32, bar * kmPx / 2, 6, '#fff', '#14324a', 0, 1);
    D.txt(c, '0', W - 120, 46, 8.5, '#4a4f58', 'center', 700); D.txt(c, bar + ' km', W - 120 + bar * kmPx, 46, 8.5, '#4a4f58', 'center', 700);
    // key
    if (s.key) {
      D.rect(c, 8, H - 96, 118, 88, 'rgba(255,255,255,.95)', '#d7cfbb', 7); D.txt(c, 'Key', 16, H - 86, 10, '#14324a', 'left', 800);
      D.line(c, 16, H - 70, 36, H - 70, '#4a95cf', 5); D.txt(c, 'river', 42, H - 70, 9.5, '#333');
      D.line(c, 16, H - 54, 36, H - 54, '#2b2b2b', 3.4); D.line(c, 16, H - 54, 36, H - 54, '#fff', 1.4, [4, 4]); D.txt(c, 'railway', 42, H - 54, 9.5, '#333');
      D.circ(c, 26, H - 38, 4, '#fff', '#14324a', 2); D.txt(c, 'town', 42, H - 38, 9.5, '#333');
      D.poly(c, [[22, H - 22], [26, H - 26], [30, H - 22], [30, H - 18], [22, H - 18]], '#b8452f'); D.txt(c, 'village houses', 42, H - 21, 9.5, '#333');
    }
  }
};

const scale = {
  t: 'Scale: small-scale vs large-scale', d: 'Zoom and watch the detail change',
  ctl: [{ k: 'z', label: 'Zoom', min: 0, max: 100, v: 15, auto: 9, bounce: true, hold: 2.5, fmt: v => v < 40 ? 'small scale' : v < 70 ? 'medium' : 'large scale' }],
  why: '<p>A map shrinks the ground to fit on paper. <b>Scale</b> = ratio between the <b>distance on the ground</b> and the <b>distance on the map</b>.</p><p>Drag the slider. A <b>small-scale</b> map (e.g. 1 cm = 5 km) covers a <b>large area</b> with little detail: villages are dots. A <b>large-scale</b> map (e.g. 1 cm = 50 m) covers a <b>small area</b> with <b>lots of detail</b>: houses, well, school.</p>',
  key: 'Large scale → Little area → Lots of detail. Real distance = map distance × scale. A sketch has no scale; a plan is a small area on a large scale.',
  draw(c, s) {
    D.clear(c, '#eef3e2');
    const zoom = Math.pow(2, s.z / 15), ppk = 38 * zoom / 5, cx = 200, cy = 140, P = (x, y) => [cx + x * ppk, cy + y * ppk];
    const rd = (pts, col, w) => { c.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    c.beginPath(); for (let i = 0; i <= 60; i++) { const y = -30 + i, x = -20 + 4 * Math.sin(i / 6); const q = P(x, y); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.strokeStyle = '#5aa9e6'; c.lineWidth = 3; c.stroke();
    rd([[-14, -8], [0, 0], [12, -11]], '#c28a3a', 2); rd([[0, 0], [16, 9]], '#c28a3a', 2); rd([[0, 0], [-9, 12]], '#c28a3a', 2); rd([[0, 0], [3, 15]], '#c28a3a', 2);
    const det = D.clamp((zoom - 12) / 20, 0, 1);
    if (det > 0) {
      c.globalAlpha = det;
      rd([[-.3, .02], [.3, .02]], '#9a7b52', Math.max(2, .02 * ppk));
      [[-.2, -.06], [-.14, -.06], [-.08, -.07], [.06, -.08], [.12, -.06], [-.18, .1], [-.1, .11], [.08, .1]].forEach(([x, y]) => { const q = P(x, y), w = .035 * ppk; D.rect(c, q[0] - w / 2, q[1] - w / 2, w, w * .8, '#b8452f'); });
      [[.2, .1], [.24, -.12], [-.26, -.14]].forEach(([x, y]) => { const q = P(x, y); D.circ(c, q[0], q[1], .02 * ppk, '#3f8f4a'); });
      const w0 = P(.02, .12); D.circ(c, w0[0], w0[1], .012 * ppk, '#5aa9e6', '#2a5f8a', 1.5); D.txt(c, 'well', w0[0], w0[1] + .03 * ppk, 9, '#2a5f8a', 'center');
      const sc = P(.16, -.15); D.rect(c, sc[0] - .04 * ppk, sc[1] - .02 * ppk, .08 * ppk, .04 * ppk, '#f2c94c', '#8a6d00'); D.txt(c, 'School', sc[0], sc[1], 9, '#3a2600', 'center', 700);
      const h = P(-.2, -.06); D.line(c, h[0], h[1], sc[0], sc[1], '#14324a', 1.5, [4, 3]);
      const mapcm = Math.hypot(.36, .09) * ppk / 38, real = Math.hypot(.36, .09) * 1000;
      D.label(c, 'house → school: ' + mapcm.toFixed(1) + ' cm on map = ' + Math.round(real) + ' m', 200, 278, 'rgba(20,50,74,.92)', '#fff', 10.5);
      c.globalAlpha = 1;
    }
    towns.forEach(([x, y, n], i) => { const q = P(x, y); if (i === 0 && det > .6) return; D.circ(c, q[0], q[1], 4, '#14324a'); D.txt(c, n, q[0] + 7, q[1] - 6, 10, '#14324a', 'left', 700); });
    const km = 5 / zoom, lab = km >= 1 ? (+km.toFixed(1)) + ' km' : Math.round(km * 1000) + ' m';
    D.rect(c, 8, 8, 150, 40, 'rgba(255,255,255,.95)', '#d7cfbb', 8);
    D.line(c, 18, 36, 56, 36, '#14324a', 3); D.line(c, 18, 31, 18, 40, '#14324a', 2); D.line(c, 56, 31, 56, 40, '#14324a', 2);
    D.txt(c, '1 cm = ' + lab, 64, 36, 11, '#14324a', 'left', 800); D.txt(c, 'Scale bar', 18, 19, 9, '#4a4f58');
    D.label(c, zoom < 5 ? 'Small scale: big area, little detail' : zoom > 25 ? 'Large scale: small area, lots of detail' : 'Zoom in for more detail', 280, 24, zoom > 25 ? '#1d7a4b' : '#6a5a3a', '#fff', 10);
    D.arrow(c, 380, 70, 380, 46, '#14324a', 2, 6); D.txt(c, 'N', 380, 80, 11, '#14324a', 'center', 800);
  }
};

const DIRS = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
const PLC = { Shop: [270, 190], School: [340, 110], Temple: [215, 115], Well: [265, 255], 'Post Office': [350, 245], Tree: [205, 255] };
const QS = [['School', 'Shop'], ['Temple', 'Shop'], ['Well', 'Shop'], ['Post Office', 'Temple'], ['Tree', 'School']];
const dirOf = (a, b) => { const dx = PLC[a][0] - PLC[b][0], dy = PLC[b][1] - PLC[a][1]; let ang = Math.atan2(dx, dy) / RAD; if (ang < 0) ang += 360; return DIRS[Math.round(ang / 45) % 8][0]; };
const LONG = { N: 'North', NE: 'North-East', E: 'East', SE: 'South-East', S: 'South', SW: 'South-West', W: 'West', NW: 'North-West' };
const compass = {
  t: 'Directions and the compass', d: '4 cardinal + 4 intermediate',
  why: '<p>Most maps have an arrow marked <b>N</b> at the top right: the <b>north line</b>. The four main directions <b>N, S, E, W</b> are the <b>cardinal points</b>; <b>NE, SE, SW, NW</b> are intermediate and help locate places more exactly.</p><p>A <b>compass</b> finds directions: its <b>magnetic needle always points north–south</b>. The village on the right asks one direction question every few seconds.</p>',
  key: 'Three components of every map: <b>distance (scale), direction, symbols</b>. Reading "X from Y": stand at Y, look towards X.',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    const cx = 92, cy = 150, R = 74;
    D.circ(c, cx, cy, R + 6, '#14324a'); D.circ(c, cx, cy, R, '#fffdf6');
    DIRS.forEach(([n, a], i) => { const r = a * RAD, big = i % 2 === 0; D.line(c, cx + (R - 10) * Math.sin(r), cy - (R - 10) * Math.cos(r), cx + R * Math.sin(r), cy - R * Math.cos(r), '#14324a', big ? 2 : 1); D.txt(c, n, cx + (R - 22) * Math.sin(r), cy - (R - 22) * Math.cos(r), big ? 13 : 10, big ? '#b8452f' : '#4a4f58', 'center', 800); });
    const tw = t % 8, wob = Math.exp(-tw * .7) * Math.sin(tw * 9) * 50 * RAD;
    c.save(); c.translate(cx, cy); c.rotate(wob); D.poly(c, [[0, -44], [7, 0], [-7, 0]], '#c0392b'); D.poly(c, [[0, 44], [7, 0], [-7, 0]], '#9aa4b5'); c.restore(); D.circ(c, cx, cy, 4, '#14324a');
    D.txt(c, 'needle settles north–south', cx, 284, 9.5, '#4a4f58', 'center');
    D.rect(c, 184, 70, 208, 210, '#eef3e2', '#d7cfbb', 10);
    D.arrow(c, 378, 100, 378, 78, '#14324a', 2, 6); D.txt(c, 'N', 378, 108, 10, '#14324a', 'center', 800);
    Object.entries(PLC).forEach(([n, [x, y]]) => { D.rect(c, x - 22, y - 9, 44, 18, '#fff', '#c8bfa9', 5); D.txt(c, n === 'Post Office' ? 'P.O.' : n, x, y, 9.5, '#14324a', 'center', 700); });
    const qi = Math.floor(t / 5) % QS.length, [a, b] = QS[qi], ph = (t % 5) / 5;
    D.arrow(c, PLC[b][0], PLC[b][1], PLC[b][0] + (PLC[a][0] - PLC[b][0]) * D.ease(ph * 1.6), PLC[b][1] + (PLC[a][1] - PLC[b][1]) * D.ease(ph * 1.6), '#b8452f', 2.5, 8);
    D.txt(c, 'Where is the ' + a + ' from the ' + b + '?', 288, 26, 11.5, '#14324a', 'center', 800);
    if (ph > .55) { c.globalAlpha = D.ease((ph - .55) / .1) * (ph > .94 ? (1 - ph) / .06 : 1); D.label(c, LONG[dirOf(a, b)], 288, 50, '#b8452f', '#fff', 12); c.globalAlpha = 1; }
  }
};

const symbols = {
  t: 'Colours and symbols on maps', d: 'Blue, green, yellow, brown',
  why: '<p>Real features cannot be drawn to size, so maps use <b>symbols</b>: letters, shades, colours, pictures and lines. Symbols fixed by <b>international agreement</b> are <b>conventional symbols</b>, so anyone can read a map without knowing the local language.</p><p>Colours on physical maps rise with the land: <b>blue</b> water, <b>green</b> plains, <b>yellow</b> plateaus, <b>brown</b> mountains.</p>',
  key: 'Real CTET (Jul 2024): the Deccan Plateau on a physical map of India is shown in <b>yellow</b>. Physical (relief) maps = natural features; political = boundaries, cities; thematic = one theme (roads, rainfall, forests).',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    const ph = D.build(t, 5, 4);
    const prof = x => x < 70 ? 150 : x < 170 ? 138 - (x - 70) * .04 : x < 190 ? 134 - (x - 170) * 2.6 : x < 280 ? 82 : x < 300 ? 82 - (x - 280) * 1.2 : x < 345 ? 58 - Math.sin((x - 300) / 45 * Math.PI) * 50 : 58;
    const col = x => x < 70 ? '#5aa9e6' : x < 180 ? '#7cc47a' : x < 290 ? '#f2d16b' : '#a0683a';
    for (let x = 10; x < 390; x += 2) { if ((x - 10) / 380 > ph) break; D.rect(c, x, prof(x), 2.2, 178 - prof(x), col(x)); }
    D.line(c, 10, 178, 390, 178, '#14324a', 1);
    D.txt(c, 'Side view (cross-section)', 12, 16, 10, '#4a4f58', 'left', 700);
    [['Sea', 40, '#2a6f97'], ['Plain', 125, '#2e7d4f'], ['Plateau', 235, '#8a6d00'], ['Mountain', 330, '#6b3f1d']].forEach(([n, x, cl], i) => { if (ph > (x - 10) / 380) D.label(c, n, x, 42 + (i % 2) * 18, cl, '#fff', 10); });
    const sy = 196; D.txt(c, 'Conventional symbols', 12, sy, 10, '#4a4f58', 'left', 700);
    const box = (x, lab, fn) => { D.rect(c, x, sy + 10, 90, 72, '#fff', '#d7cfbb', 8); fn(x + 45, sy + 36); D.txt(c, lab, x + 45, sy + 70, 9.5, '#14324a', 'center', 700); };
    box(10, 'Railway line', (x, y) => { D.line(c, x - 34, y, x + 34, y, '#222', 3); for (let k = -32; k <= 32; k += 8) D.line(c, x + k, y - 5, x + k, y + 5, '#222', 1.4); });
    box(105, 'Metalled road', (x, y) => { D.line(c, x - 34, y - 4, x + 34, y - 4, '#b8452f', 2); D.line(c, x - 34, y + 4, x + 34, y + 4, '#b8452f', 2); });
    box(200, 'Well · Tank', (x, y) => { D.circ(c, x - 16, y, 6, '#5aa9e6', '#2a5f8a', 1.5); D.rect(c, x + 6, y - 8, 22, 16, '#5aa9e6', '#2a5f8a', 3); });
    box(295, 'Post office · Police', (x, y) => { D.txt(c, 'PO', x - 16, y, 13, '#b8452f', 'center', 800); D.txt(c, 'PS', x + 16, y, 13, '#b8452f', 'center', 800); });
  }
};

CH.push({ n: 3, title: 'Motions of the Earth', color: '#7a4a1c', blurb: '<b>Rotation</b> gives day and night. <b>Revolution</b> with a <b>fixed tilt</b> gives the seasons. Four dates to own: 21 June, 23 September, 22 December, 21 March.', scenes: [rotation, seasons, leap], quiz: [] });
CH.push({ n: 4, title: 'Maps', color: '#2e7d4f', blurb: 'A map = the earth on <b>flat paper</b>, drawn to a <b>scale</b>. Three components: <b>distance, direction, symbols</b>.', scenes: [scale, compass, symbols, homemap], quiz: [] });
})();
