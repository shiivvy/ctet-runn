/* Chapter 1 + 2 scenes */
(() => {
const TAU = Math.PI * 2;

/* ---------- Ch 1 ---------- */
const PL = [
  ['Mercury', 28, 88, '#b9a58c', 3.2, 0, 'Nearest to the sun. One orbit: 88 days.'],
  ['Venus', 40, 225, '#e8c27a', 4.6, 0, '"Earth\'s twin" (size and shape). Spins east to west.'],
  ['Earth', 53, 365, '#4f9be0', 4.8, 0, '3rd from the sun, 5th largest, a geoid. Only planet with life.'],
  ['Mars', 66, 687, '#d0623f', 3.8, 0, 'Last of the rocky inner planets. 2 moons (NCERT table).'],
  ['Jupiter', 98, 4330, '#d9a978', 9, 1, 'About 12 years per orbit. Has rings. 16 moons (NCERT).'],
  ['Saturn', 122, 10759, '#e3cf8f', 8, 1, 'Famous rings. 29 years 5 months per orbit.'],
  ['Uranus', 150, 30687, '#8fd3dc', 6.2, 1, 'Has rings. Spins east to west. 84 years per orbit.'],
  ['Neptune', 178, 60190, '#4a6fe0', 6, 0, 'Farthest planet. 164 years per orbit.']
];
const solar = {
  t: 'The solar family', d: 'Planets race round the sun',
  ctl: [{ k: 'sp', label: 'Speed', min: 1, max: 10, v: 3 }],
  tog: [{ k: 'lab', label: ['Show names', 'Names on'], v: 1 }],
  why: '<p>The <b>sun</b> sits at the centre and its pull holds the family together: <b>8 planets</b>, their moons, the <b>asteroids</b> (between Mars and Jupiter) and meteoroids.</p><p>Watch the speeds: the <b>nearer</b> the planet, the <b>shorter</b> its orbit. Mercury laps everyone; Neptune barely moves. <b>Tap a planet</b> for its fact.</p>',
  key: 'Order: <b>My Very Efficient Mother Just Served Us Nuts</b>. Rings on Jupiter, Saturn, Uranus. Venus and Uranus spin east to west. Pluto became a dwarf planet in 2006.',
  draw(c, s, t, dt) {
    D.clear(c, '#08101f'); D.stars(c, 3, 90);
    const cx = 200, cy = 150, k = .42;
    if (!s.mem.a) s.mem.a = PL.map((p, i) => i * 1.7);
    PL.forEach((p, i) => { s.mem.a[i] += dt * s.sp * .35 * TAU / Math.sqrt(p[2]); D.ell(c, cx, cy, p[1], p[1] * k, 'rgba(255,255,255,.13)', 1); });
    for (let i = 0; i < 160; i++) { const a = i * 2.39996, r = 76 + (i * 37 % 9); D.circ(c, cx + r * Math.cos(a + t * .02), cy + r * k * Math.sin(a + t * .02), .7, 'rgba(200,190,170,.55)'); }
    const pos = PL.map((p, i) => [cx + p[1] * Math.cos(s.mem.a[i]), cy + p[1] * k * Math.sin(s.mem.a[i])]);
    s.mem.pos = pos;
    const drawP = i => {
      const p = PL[i], [x, y] = pos[i];
      if (p[5]) D.ell(c, x, y, p[4] * 1.9, p[4] * .55, 'rgba(240,225,180,.8)', 1.2);
      D.circ(c, x, y, p[4], p[3]); D.circ(c, x + p[4] * .3, y, p[4] * .75, 'rgba(0,0,0,.25)');
      if (s.lab || s.sel === i) D.txt(c, p[0], x, y - p[4] - 7, 9, s.sel === i ? '#ffd27a' : '#cfd8e3', 'center', 600);
    };
    PL.forEach((p, i) => { if (Math.sin(s.mem.a[i]) < 0) drawP(i); });
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, 26); g.addColorStop(0, '#fff7c0'); g.addColorStop(.45, '#ffc23a'); g.addColorStop(1, 'rgba(255,140,0,0)');
    D.circ(c, cx, cy, 26, g); D.txt(c, 'Sun', cx, cy, 10, '#5a3500', 'center', 800);
    PL.forEach((p, i) => { if (Math.sin(s.mem.a[i]) >= 0) drawP(i); });
    D.txt(c, 'Asteroid belt', 200, 112, 8, 'rgba(220,210,190,.7)', 'center');
    if (s.sel !== undefined) { D.rect(c, 10, 262, 380, 30, 'rgba(255,255,255,.95)', null, 8); D.txt(c, PL[s.sel][0] + ': ' + PL[s.sel][6], 20, 277, 11, '#14324a', 'left', 700); }
    else D.txt(c, 'Tap any planet', 200, 284, 11, 'rgba(255,255,255,.6)', 'center');
  },
  tap(x, y, s) { if (!s.mem.pos) return; let b = -1, bd = 700; s.mem.pos.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); if (b >= 0) s.sel = b; }
};

const DIP = [[100, 0], [130, 6], [136, 36], [108, 32], [96, 62], [92, 92], [100, 122]];
const pole = {
  t: 'Finding the Pole Star', d: 'Saptarishi points the way north',
  tog: [{ k: 'tr', label: ['Show star paths', 'Paths on'], v: 1 }],
  ctl: [{ k: 'sp', label: 'How fast the night passes', min: 1, max: 8, v: 3 }],
  why: '<p>Through the night the whole sky seems to turn. <b>Saptarishi</b> (7 stars, part of <b>Ursa Major</b>, the Big Bear) swings round, but one star stays put: the <b>Pole Star</b>.</p><p>Join the two <b>pointer stars</b> at the end of Saptarishi and extend the line: it always lands on the Pole Star, which shows <b>north</b>.</p>',
  key: 'Pole Star = North Star, stays in the same place. Saptarishi: <i>sapta</i> = seven, <i>rishi</i> = sages. Stars and constellations are <b>not</b> part of the solar family.',
  draw(c, s, t, dt) {
    D.clear(c, '#0a1630'); D.stars(c, 11, 110);
    s.mem.r = (s.mem.r || 0) + dt * s.sp * .06;
    const px = 200, py = 140, k = .82, a = s.mem.r - 2.2;
    const P = DIP.map(([x, y]) => { const X = x * k, Y = y * k; return [px + X * Math.cos(a) - Y * Math.sin(a), py + X * Math.sin(a) + Y * Math.cos(a)]; });
    if (s.tr) DIP.forEach(([x, y]) => D.circ(c, px, py, Math.hypot(x, y) * k, null, 'rgba(140,170,255,.12)', 1));
    for (let i = 0; i < 6; i++) D.line(c, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 'rgba(170,200,255,.55)', 1.2);
    D.line(c, P[3][0], P[3][1], P[0][0], P[0][1], 'rgba(170,200,255,.55)', 1.2);
    const pulse = .5 + .5 * Math.sin(t * 3);
    D.line(c, P[1][0], P[1][1], px, py, 'rgba(255,210,122,' + (.4 + .5 * pulse) + ')', 1.6, [5, 4]);
    P.forEach((p, i) => D.circ(c, p[0], p[1], i < 2 ? 3.4 : 2.6, i < 2 ? '#ffd27a' : '#fff'));
    D.circ(c, px, py, 9 + pulse * 5, 'rgba(255,255,255,.08)'); D.circ(c, px, py, 4.2, '#fff');
    D.label(c, 'Pole Star (North)', px, py - 20, 'rgba(255,210,122,.95)', '#3a2600');
    const m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; D.label(c, 'pointer stars', m[0], m[1] + 16, 'rgba(0,0,0,.5)', '#ffd27a', 10);
    D.label(c, 'Saptarishi', P[5][0], P[5][1] + 16, 'rgba(0,0,0,.5)', '#cfe0ff', 10);
    D.rect(c, 0, 262, W, 38, '#06101f'); D.txt(c, 'N', 200, 281, 14, '#ffd27a', 'center', 800); D.arrow(c, 200, 272, 200, 262, '#ffd27a', 2);
    D.txt(c, 'Horizon', 12, 281, 10, 'rgba(255,255,255,.5)');
  }
};

const moon = {
  t: 'Why we see one face of the moon', d: 'Orbit and spin take the same 27 days',
  tog: [{ k: 'spin', label: ['What if no spin?', 'Moon spins (real)'], v: 1 }],
  why: '<p>The moon goes round the earth in <b>about 27 days</b> and takes <b>about the same time</b> to spin once. Follow the orange mark: it keeps facing the earth, so we always see <b>the same side</b>.</p><p>Switch the spin off: now the mark turns away and we would see every side. That never happens.</p>',
  key: 'Moon: only satellite of the earth, diameter about <b>one-quarter</b> of the earth, <b>3,84,400 km</b> away. No air, no water. Neil Armstrong stepped on it on 21 July 1969.',
  draw(c, s, t, dt) {
    D.clear(c, '#08101f'); D.stars(c, 5, 60);
    for (let y = 40; y < 280; y += 30) D.arrow(c, 4, y, 40, y, 'rgba(255,210,122,.45)', 1.2, 5);
    D.txt(c, 'Sunlight', 6, 22, 10, '#ffd27a');
    const cx = 210, cy = 150, R = 100;
    s.mem.a = (s.mem.a || 0) + dt * .45; const a = s.mem.a;
    D.ell(c, cx, cy, R, R, 'rgba(255,255,255,.15)', 1, [3, 4]);
    D.circ(c, cx, cy, 26, '#3c7fd0'); c.save(); c.beginPath(); c.arc(cx, cy, 26, Math.PI / 2, Math.PI * 1.5, true); c.fillStyle = 'rgba(0,0,20,.5)'; c.fill(); c.restore();
    D.txt(c, 'Earth', cx, cy, 10, '#fff', 'center', 700);
    const mx = cx + R * Math.cos(a), my = cy + R * Math.sin(a), mr = 14;
    D.circ(c, mx, my, mr, '#d8d8d0'); c.save(); c.beginPath(); c.arc(mx, my, mr, Math.PI / 2, Math.PI * 1.5, true); c.fillStyle = 'rgba(0,0,20,.55)'; c.fill(); c.restore();
    const f = s.spin ? a + Math.PI : Math.PI;
    D.circ(c, mx + 8 * Math.cos(f), my + 8 * Math.sin(f), 4, '#ff8a3d');
    D.line(c, mx, my, cx, cy, 'rgba(255,138,61,.25)', 1, [2, 3]);
    // what a person on the earth sees: real moon map, lit by the sun from the left
    const ix = 352, iy = 236, ir = 30, sun = [-Math.sin(a), 0, Math.cos(a)];
    D.rect(c, ix - 44, iy - 50, 88, 98, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.25)', 8);
    D.txt(c, 'Seen from earth', ix, iy - 40, 9, '#cfd8e3', 'center', 700);
    Globe.draw(c, ix, iy + 2, ir, { map: 'moon', rot: s.spin ? 0 : (a * 180 / Math.PI) % 360, sun, dark: .07 });
    if (!s.spin) D.txt(c, 'face keeps changing', ix, iy + 40, 8.5, '#ffb0a0', 'center', 700);
    const days = (a / TAU * 27) % 27;
    D.label(c, 'Day ' + Math.floor(days) + ' of 27', 340, 24, 'rgba(255,255,255,.9)', '#14324a', 11);
    const sees = Math.cos(f - (a + Math.PI)) > .7;
    D.label(c, sees ? 'Earth sees the orange side' : 'Earth sees a different side!', 170, 284, sees ? 'rgba(46,125,79,.9)' : 'rgba(192,57,43,.9)', '#fff', 11);
  }
};

const meteor = {
  t: 'Asteroids, meteoroids and meteors', d: 'Why a "shooting star" glows',
  why: '<p><b>Asteroids</b>: tiny bodies moving round the sun, found <b>between Mars and Jupiter</b> (maybe pieces of an exploded planet).</p><p><b>Meteoroids</b>: small rocks moving round the sun. When one comes near the earth it is pulled in, <b>rubs against the air</b>, heats up and <b>burns</b>: a flash of light called a meteor.</p>',
  key: 'Meteors glow only because they burn in our air; they have no light of their own. Our galaxy is the <b>Milky Way</b> (Akash Ganga); millions of galaxies make the <b>universe</b>.',
  draw(c, s, t, dt) {
    D.clear(c, '#07101e'); D.stars(c, 9, 80);
    const g = c.createLinearGradient(0, 170, 0, 300); g.addColorStop(0, 'rgba(80,150,255,0)'); g.addColorStop(1, 'rgba(80,150,255,.45)');
    c.fillStyle = g; c.fillRect(0, 170, W, 130);
    D.circ(c, 200, 1150, 900, '#2b5d3a'); D.txt(c, 'Air (atmosphere)', 12, 190, 10, '#9cc4ff');
    D.txt(c, 'Space', 12, 20, 10, '#9aa4b5');
    s.mem.m = s.mem.m || []; s.mem.n = (s.mem.n || 0) + dt;
    if (s.mem.n > .9) { s.mem.n = 0; s.mem.m.push({ x: 260 + Math.random() * 160, y: -10, v: 70 + Math.random() * 40, z: 3 + Math.random() * 2 }); }
    s.mem.m = s.mem.m.filter(m => m.z > .2 && m.y < 300);
    s.mem.m.forEach(m => {
      m.x -= m.v * dt * .8; m.y += m.v * dt;
      const inAir = m.y > 170;
      if (inAir) { m.z -= dt * 3; for (let k = 1; k < 9; k++) D.circ(c, m.x + k * 3.2, m.y - k * 4, m.z * (1 - k / 10) * 1.3, 'rgba(255,' + (180 - k * 12) + ',60,' + (.6 - k * .06) + ')'); }
      D.circ(c, m.x, m.y, m.z, inAir ? '#fff2b0' : '#8d8478');
    });
    D.label(c, 'meteoroid: cold rock in space', 300, 60, 'rgba(0,0,0,.5)', '#d6d0c4', 10);
    D.label(c, 'meteor: burning in the air', 300, 230, 'rgba(0,0,0,.5)', '#ffd27a', 10);
  }
};

/* ---------- Ch 2 ---------- */
const LINES = [[66.5, 'Arctic Circle'], [23.5, 'Tropic of Cancer'], [0, 'Equator'], [-23.5, 'Tropic of Capricorn'], [-66.5, 'Antarctic Circle']];
const zoneOf = l => { const a = Math.abs(l); return a <= 23.5 ? 'Torrid Zone' : a <= 66.5 ? (l > 0 ? 'North' : 'South') + ' Temperate Zone' : (l > 0 ? 'North' : 'South') + ' Frigid Zone'; };
const heat = {
  t: 'Latitudes and heat zones', d: 'Where the mid-day sun can be overhead',
  ctl: [{ k: 'lat', label: 'Move the marker', min: -90, max: 90, v: 40, fmt: v => Math.abs(v) + '°' + (v > 0 ? ' N' : v < 0 ? ' S' : '') }],
  why: '<p>Over a year the point where the <b>mid-day sun is exactly overhead</b> slides between the <b>Tropic of Cancer (23½° N)</b> and the <b>Tropic of Capricorn (23½° S)</b>. That belt gets the most heat: the <b>Torrid Zone</b>.</p><p>Beyond the Tropics the sun is never overhead (<b>Temperate</b>, moderate). Near the poles the rays are always slanting (<b>Frigid</b>, very cold). Drag the marker: parallels also get <b>shorter</b> towards the poles.</p>',
  key: 'Equator 0°, Tropics 23½°, Arctic/Antarctic Circles 66½°, Poles 90°. Your latitude = angle of the Pole Star from your place.',
  draw(c, s, t) {
    D.clear(c, '#0d1a2c');
    const cx = 140, cy = 150, R = 118, Y = l => cy - R * Math.sin(l * Math.PI / 180);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    const band = (a, b, col) => { c.fillStyle = col; c.fillRect(0, Y(b), W, Y(a) - Y(b)); };
    band(-23.5, 23.5, '#f2a07b'); band(23.5, 66.5, '#9fd3a8'); band(-66.5, -23.5, '#9fd3a8'); band(66.5, 90, '#d9ecf7'); band(-90, -66.5, '#d9ecf7');
    c.restore(); D.circ(c, cx, cy, R, null, '#fff', 1.5);
    LINES.forEach(([l, n]) => { const y = Y(l), hw = R * Math.cos(l * Math.PI / 180); D.line(c, cx - hw, y, cx + hw, y, l === 0 ? '#b8452f' : '#3b4a5c', l === 0 ? 1.6 : 1, l === 0 ? [] : [4, 3]); });
    D.txt(c, 'Torrid', cx - 40, cy + 18, 10, '#7a2a10', 'center', 800); D.txt(c, 'Temperate', cx - 30, Y(45), 10, '#1d5b2d', 'center', 800); D.txt(c, 'Temperate', cx - 30, Y(-45), 10, '#1d5b2d', 'center', 800);
    D.txt(c, 'Frigid', cx, Y(76), 9, '#335', 'center', 800); D.txt(c, 'Frigid', cx, Y(-76), 9, '#335', 'center', 800);
    const ph = (t / 12) % 1, sl = 23.5 * Math.sin(ph * TAU), sr = sl * Math.PI / 180;
    for (let k = -3; k <= 3; k++) {
      const ox = cx + R * Math.cos(sr), oy = Y(sl), dx = Math.cos(sr), dy = -Math.sin(sr), nx = -dy, ny = dx;
      const px = ox + nx * k * 22, py = oy + ny * k * 22;
      D.arrow(c, px + dx * 150, py + dy * 150, px + dx * 4, py + dy * 4, 'rgba(255,214,102,' + (k ? .45 : .95) + ')', k ? 1 : 2, 6);
    }
    D.circ(c, cx + R * Math.cos(sr), Y(sl), 5, '#ffd23a', '#7a4a00', 1.5);
    const months = ['21 Mar', 'Apr', 'May', '21 Jun', 'Jul', 'Aug', '23 Sep', 'Oct', 'Nov', '22 Dec', 'Jan', 'Feb'];
    D.rect(c, 268, 12, 126, 64, 'rgba(255,255,255,.95)', null, 8);
    D.txt(c, 'Sun overhead at', 276, 26, 10, '#4a4f58'); D.txt(c, Math.abs(sl).toFixed(1) + '° ' + (sl >= 0 ? 'N' : 'S'), 276, 44, 16, '#b8452f', 'left', 800);
    D.txt(c, 'around ' + months[Math.floor(ph * 12)], 276, 63, 10, '#4a4f58');
    const ml = s.lat, my = Y(ml), mw = R * Math.cos(ml * Math.PI / 180);
    D.line(c, cx - mw, my, cx + mw, my, '#14324a', 2.5); D.circ(c, cx - mw, my, 4, '#14324a'); D.circ(c, cx + mw, my, 4, '#14324a');
    D.rect(c, 268, 196, 126, 92, 'rgba(255,255,255,.95)', null, 8);
    D.txt(c, Math.abs(ml) + '° ' + (ml > 0 ? 'N' : ml < 0 ? 'S' : ''), 276, 212, 14, '#14324a', 'left', 800);
    D.txt(c, zoneOf(ml), 276, 232, 11, '#b8452f', 'left', 700);
    D.txt(c, 'Length of this parallel', 276, 252, 9.5, '#4a4f58'); D.rect(c, 276, 262, 108, 9, '#e8e2d2', null, 4); D.rect(c, 276, 262, 108 * Math.cos(ml * Math.PI / 180), 9, '#14324a', null, 4);
    D.txt(c, Math.round(100 * Math.cos(ml * Math.PI / 180)) + '% of the equator', 276, 281, 9.5, '#4a4f58');
  }
};

// Sun's yearly path between the Tropics: real Earth seen from the side, sun on the left.
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MNAME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateOf = d => { d = ((Math.floor(d) % 365) + 365) % 365; let m = 0; while (d >= DAYS[m]) { d -= DAYS[m]; m++; } return (d + 1) + ' ' + MNAME[m]; };
const sunpath = {
  t: 'The sun stays between the Tropics', d: 'Watch it move north and south over a year',
  ctl: [{ k: 'day', label: 'Date', min: 0, max: 364.99, v: 79, auto: 22, fmt: v => dateOf(v) }],
  tog: [{ k: 'flat', label: ['What if the axis had no tilt?', 'No tilt: back to real earth'], v: 0 }],
  why: '<p>The earth\'s axis is <b>tilted 23½°</b> and always points the same way in space. As the earth goes round the sun, first the <b>north end</b> leans towards the sun, then the <b>south end</b>.</p><p>So the place where the mid-day sun is <b>exactly overhead</b> (the bright ray) moves: <b>21 March</b> on the Equator, up to the <b>Tropic of Cancer on 21 June</b>, back to the Equator on <b>23 September</b>, down to the <b>Tropic of Capricorn on 22 December</b>, and back again. It can never go past 23½°, because the tilt is only 23½°. Press the button to see a world with no tilt: the sun would stay over the Equator all year.</p>',
  key: 'Overhead sun: 21 Jun Tropic of Cancer (23½° N), 22 Dec Tropic of Capricorn (23½° S), 21 Mar and 23 Sep Equator. Beyond the Tropics the mid-day sun is never overhead.',
  draw(c, s, t) {
    const R = 76, cx = 150, cy = 150, eps = s.flat ? 0 : 23.44, e = eps * Math.PI / 180;
    s.mem.e = s.mem.e === undefined ? e : s.mem.e + (e - s.mem.e) * .08; // smooth switch when the toggle changes
    const E = s.mem.e, ph = (s.day - 171) / 365 * TAU, dec = Math.asin(Math.sin(E) * Math.cos(ph)) * 180 / Math.PI;
    // axis in view space: leans towards the sun (left) in June, away in December
    // seen from a little above the orbit (15°) so the Tropics show as rings, not flat lines
    const bx = -Math.sin(E) * Math.cos(ph), bz = Math.sin(E) * Math.sin(ph), by = Math.sqrt(Math.max(0, 1 - bx * bx - bz * bz)), el = 15 * Math.PI / 180;
    const ax = bx, ay = by * Math.cos(el) - bz * Math.sin(el), az = by * Math.sin(el) + bz * Math.cos(el);
    const q = v => Math.round(v * 2) / 2; // half-degree steps keep the globe fast
    const o = { rot: (t * 25) % 360, tilt: q(Math.asin(az) * 180 / Math.PI), roll: q(Math.atan2(ax, ay) * 180 / Math.PI), sun: [-1, 0, 0], lights: true, res: .7 };
    D.clear(c, '#050b18'); D.stars(c, 33, 80, t);
    // sun
    const g = c.createRadialGradient(-30, cy, 10, -30, cy, 95); g.addColorStop(0, '#fff7d0'); g.addColorStop(.55, '#ffd45a'); g.addColorStop(.75, 'rgba(255,170,40,.55)'); g.addColorStop(1, 'rgba(255,140,30,0)');
    D.circ(c, -30, cy, 95, g); D.txt(c, 'Sun', 14, 34, 12, '#ffe39a', 'left', 800);
    // parallel rays; the middle one hits where the sun is overhead
    for (let k = -3; k <= 3; k++) { if (!k) continue; const y = cy + k * 24, x2 = cx - Math.sqrt(Math.max(0, R * R - (k * 24) ** 2)) - 3; if (Math.abs(k * 24) < R) D.arrow(c, 52, y, x2, y, 'rgba(255,214,102,.35)', 1, 5); }
    Globe.draw(c, cx, cy, R, o);
    Globe.parallel(c, 0, cx, cy, R, o, 'rgba(255,255,255,.75)', 1.2);
    [23.5, -23.5].forEach(l => Globe.parallel(c, l, cx, cy, R, o, '#ff8a65', 1.4, [5, 3]));
    Globe.parallel(c, dec, cx, cy, R, o, '#ffe14d', 2.4);
    // axis through the poles
    const n = Globe.xy(90, 0, cx, cy, R, o), sp = Globe.xy(-90, 0, cx, cy, R, o), dx = (n[0] - sp[0]) / 2, dy = (n[1] - sp[1]) / 2;
    D.line(c, cx - dx * 1.32, cy - dy * 1.32, cx + dx * 1.32, cy + dy * 1.32, 'rgba(255,255,255,.85)', 1.5, [4, 3]);
    D.txt(c, 'N', cx + dx * 1.42, cy + dy * 1.42, 12, '#fff', 'center', 800);
    // overhead ray
    const pulse = .75 + .25 * Math.sin(t * 4);
    D.arrow(c, 52, cy, cx - R - 2, cy, 'rgba(255,225,77,' + pulse + ')', 3, 9);
    D.circ(c, cx - R, cy, 4.5, '#ffe14d', '#7a4a00', 1.5);
    D.label(c, 'Sun overhead here', 92, cy - 13, 'rgba(255,225,77,.95)', '#3a2600', 10);
    // labels for the lines, on the right edge of the globe
    const tag = (l, txt, col) => { let best = null; for (let lo = -180; lo <= 180; lo += 4) { const p = Globe.xy(l, lo, cx, cy, R, o); if (p[2] && (!best || p[0] > best[0])) best = p; } if (best) D.txt(c, txt, best[0] + 5, best[1], 9, col, 'left', 700); };
    tag(23.5, 'Cancer', '#ffab91'); tag(0, 'Equator', '#fff'); tag(-23.5, 'Capricorn', '#ffab91');
    // year chart: overhead latitude through the year
    const X0 = 286, X1 = 392, Y0 = 70, Y1 = 196, yy = l => (Y0 + Y1) / 2 - l / 30 * (Y1 - Y0) / 2, xx = d => X0 + d / 365 * (X1 - X0);
    D.rect(c, X0 - 8, 20, X1 - X0 + 14, 214, 'rgba(255,255,255,.94)', null, 8);
    D.txt(c, 'Where the sun is', X0 - 2, 32, 9.5, '#4a4f58', 'left', 700); D.txt(c, 'overhead', X0 - 2, 44, 9.5, '#4a4f58', 'left', 700);
    D.txt(c, Math.abs(dec).toFixed(1) + '° ' + (Math.abs(dec) < .05 ? '' : dec > 0 ? 'N' : 'S'), X0 - 2, 58, 13, '#b8452f', 'left', 800);
    D.rect(c, X0, yy(23.5), X1 - X0, yy(-23.5) - yy(23.5), '#fdeee6');
    D.line(c, X0, yy(23.5), X1, yy(23.5), '#d9603b', 1, [3, 2]); D.line(c, X0, yy(-23.5), X1, yy(-23.5), '#d9603b', 1, [3, 2]); D.line(c, X0, yy(0), X1, yy(0), '#8a8f98', 1);
    D.txt(c, 'Cancer', X0 + 1, yy(23.5) - 6, 8, '#b8452f', 'left', 700); D.txt(c, 'Equator', X1, yy(0) - 6, 8, '#6b6f78', 'right', 700); D.txt(c, 'Capricorn', X0 + 1, yy(-23.5) + 7, 8, '#b8452f', 'left', 700);
    c.beginPath(); for (let d = 0; d <= 365; d += 3) { const l = Math.asin(Math.sin(E) * Math.cos((d - 171) / 365 * TAU)) * 180 / Math.PI; d ? c.lineTo(xx(d), yy(l)) : c.moveTo(xx(d), yy(l)); } c.strokeStyle = '#14324a'; c.lineWidth = 1.6; c.stroke();
    D.circ(c, xx(s.day), yy(dec), 4.5, '#ffd23a', '#7a4a00', 1.5);
    ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].forEach((m, i) => D.txt(c, m, xx(i * 30.4 + 15), Y1 + 10, 7.5, '#6b6f78', 'center', 700));
    // what is happening now
    const near = (d0, w) => Math.abs(((s.day - d0 + 547.5) % 365) - 182.5) < (w || 8);
    const msg = s.flat ? 'No tilt: overhead sun stays on the Equator' : near(171) ? '21 June: on the Tropic of Cancer. It turns back.' : near(355) ? '22 Dec: on the Tropic of Capricorn. It turns back.' : near(79) || near(265) ? (near(79) ? '21 March' : '23 Sept') + ': over the Equator. Day = night' : Math.cos(ph - Math.PI / 2) > 0 ? 'Moving south' : 'Moving north';
    D.rect(c, 10, 262, 380, 28, 'rgba(255,255,255,.94)', null, 8);
    D.txt(c, dateOf(s.day), 20, 276, 13, '#14324a', 'left', 800); D.txt(c, msg, 80, 276, 11, '#b8452f', 'left', 700);
  }
};

const proj = (lat, lon, rot, cx, cy, R, tilt) => {
  const la = lat * Math.PI / 180, lo = (lon - rot) * Math.PI / 180;
  let x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
  const tl = (tilt || 0) * Math.PI / 180, y2 = y * Math.cos(tl) - z * Math.sin(tl), z2 = y * Math.sin(tl) + z * Math.cos(tl);
  return [cx + R * x, cy - R * y2, z2];
};
const curve = (c, pts, col, lw, dash) => { c.beginPath(); c.setLineDash(dash || []); let on = false; pts.forEach(p => { if (p[2] > 0) { on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } else on = false; }); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.setLineDash([]); };
const grid = {
  t: 'Meridians and the grid', d: 'Locate any place: Dhubri 26° N, 90° E',
  ctl: [{ k: 'sp', label: 'Turn speed', min: 0, max: 10, v: 3 }],
  tog: [{ k: 'imp', label: ['Show Tropics and Circles', 'Tropics and Circles on'], v: 0 }],
  why: '<p><b>Meridians</b> (longitudes) run pole to pole. Each is a <b>half-circle</b>, all are the <b>same length</b>, and they <b>meet at the poles</b>. The <b>Prime Meridian (0°)</b> passes through <b>Greenwich</b>; count 180° east and 180° west (180° E and 180° W are the same line).</p><p><b>Parallels</b> run east–west and get smaller towards the poles. Together they make a <b>grid</b>: Dhubri in Assam sits where 26° N meets 90° E.</p>',
  key: 'Latitude alone is not enough: Tonga and Mauritius are both on 20° S but far apart. Prime Meridian + 180° divide the earth into Eastern and Western Hemispheres.',
  draw(c, s, t, dt) {
    D.clear(c, '#0b1628'); D.stars(c, 21, 50);
    s.mem.r = (s.mem.r === undefined ? 60 : s.mem.r) + dt * s.sp * 6;
    const cx = 200, cy = 152, R = 125, rot = ((s.mem.r + 180) % 360 + 360) % 360 - 180, tilt = 18;
    Globe.draw(c, cx, cy, R, { rot, tilt });
    for (let lon = -180; lon < 180; lon += 15) { const pts = []; for (let la = -90; la <= 90; la += 3) pts.push(proj(la, lon, rot, cx, cy, R, tilt)); curve(c, pts, lon === 0 ? '#ffd23a' : 'rgba(255,255,255,.32)', lon === 0 ? 2.4 : .7); }
    for (let la = -75; la <= 75; la += 15) { const pts = []; for (let lo = -180; lo <= 180; lo += 3) pts.push(proj(la, lo, rot, cx, cy, R, tilt)); curve(c, pts, la === 0 ? '#ff7a59' : 'rgba(255,255,255,.32)', la === 0 ? 2.4 : .7); }
    if (s.imp) [23.5, -23.5, 66.5, -66.5].forEach(la => { const pts = []; for (let lo = -180; lo <= 180; lo += 3) pts.push(proj(la, lo, rot, cx, cy, R, tilt)); curve(c, pts, '#b6ff8a', 1.6, [4, 3]); });
    const np = proj(90, 0, rot, cx, cy, R, tilt); D.circ(c, np[0], np[1], 3, '#fff'); D.txt(c, 'N Pole', np[0] + 6, np[1] - 6, 9, '#fff');
    const d = proj(26, 90, rot, cx, cy, R, tilt);
    if (d[2] > 0) { const p = 4 + 2 * Math.sin(t * 5); D.circ(c, d[0], d[1], p + 4, 'rgba(255,60,60,.35)'); D.circ(c, d[0], d[1], 3.5, '#ff3b3b'); D.label(c, 'Dhubri 26° N, 90° E', d[0], d[1] - 16, 'rgba(255,255,255,.95)', '#b8452f'); }
    const pm = proj(10, 0, rot, cx, cy, R, tilt); if (pm[2] > .15) D.label(c, 'Prime Meridian 0°', pm[0], pm[1], 'rgba(255,210,58,.95)', '#3a2600', 10);
    const eq = proj(0, rot + 50, rot, cx, cy, R, tilt); D.label(c, 'Equator 0°', eq[0], eq[1] + 12, 'rgba(255,122,89,.95)', '#fff', 10);
  }
};

const time = {
  t: 'Longitude and time', d: '15° = 1 hour, 1° = 4 minutes',
  ctl: [{ k: 'lon', label: 'Second place', min: -180, max: 180, step: 15, v: 90, fmt: v => v === 0 ? '0° (Greenwich)' : Math.abs(v) + '° ' + (v > 0 ? 'E' : 'W') }],
  why: '<p>Seen from above the North Pole, the earth turns <b>west to east</b> (anticlockwise). When a meridian faces the sun it is <b>noon</b> there.</p><p>Places <b>east</b> of Greenwich meet the sun <b>earlier</b>, so their clocks are <b>ahead</b>; places west are <b>behind</b>. 360° in 24 hours = <b>15° per hour</b> = <b>4 minutes per degree</b>.</p>',
  key: 'Method: difference in degrees × 4 min. East: add. West: subtract. Greenwich 12 noon → 90° E is 6 p.m. (real CTET Feb 2026). 24 time zones of 15° each.',
  draw(c, s, t, dt) {
    D.clear(c, '#0b1628'); D.stars(c, 4, 40);
    const cx = 140, cy = 150, R = 112;
    s.mem.r = (s.mem.r === undefined ? -60 : s.mem.r) + dt * 15; const rot = s.mem.r;
    for (let y = 160; y < 290; y += 26) D.arrow(c, 395, y, 300, y, 'rgba(255,210,122,.55)', 1.2, 6);
    D.txt(c, 'Sun this way', 395, 148, 10, '#ffd27a', 'right');
    D.circ(c, cx, cy, R, '#2f78b8'); c.save(); c.beginPath(); c.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5); c.fillStyle = 'rgba(0,0,25,.55)'; c.fill(); c.restore();
    D.txt(c, 'Night', cx - 70, cy, 11, 'rgba(255,255,255,.6)', 'center'); D.txt(c, 'Day', cx + 70, cy + 40, 11, 'rgba(255,255,255,.75)', 'center');
    const ang = l => -(rot + l) * Math.PI / 180;
    for (let l = 0; l < 360; l += 15) { const a = ang(l); D.line(c, cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a), 'rgba(255,255,255,.22)', .8); }
    const mark = (l, col, name) => { const a = ang(l); D.line(c, cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a), col, 2.6); D.circ(c, cx + R * Math.cos(a), cy + R * Math.sin(a), 5, col); D.label(c, name, cx + (R + 18) * Math.cos(a), cy + (R + 18) * Math.sin(a), col, '#111', 10); };
    mark(0, '#ffd23a', 'Greenwich'); mark(s.lon, '#7ef0b0', s.lon === 0 ? 'same' : Math.abs(s.lon) + '° ' + (s.lon > 0 ? 'E' : 'W'));
    D.circ(c, cx, cy, 5, '#fff'); D.arrow(c, cx + 40, cy - 70, cx + 10, cy - 82, '#fff', 1.4, 5); D.txt(c, 'turns west → east', cx + 8, cy - 94, 9, '#fff', 'center');
    const gm = 720 + rot * 4, lm = gm + s.lon * 4;
    D.rect(c, 276, 8, 118, 128, 'rgba(255,255,255,.96)', null, 8);
    D.txt(c, 'Greenwich', 284, 24, 10, '#7a5a00', 'left', 700); D.txt(c, D.hhmm(gm), 284, 42, 15, '#14324a', 'left', 800);
    D.txt(c, s.lon === 0 ? 'Same meridian' : (Math.abs(s.lon) + '° ' + (s.lon > 0 ? 'E' : 'W')), 284, 64, 10, '#1d7a4b', 'left', 700); D.txt(c, D.hhmm(lm), 284, 82, 15, '#14324a', 'left', 800);
    const h = Math.abs(s.lon) / 15; D.txt(c, (s.lon >= 0 ? '+ ' : '− ') + Math.abs(s.lon) + ' × 4 min', 284, 104, 10, '#4a4f58');
    D.txt(c, '= ' + h + ' h ' + (s.lon > 0 ? 'ahead' : s.lon < 0 ? 'behind' : ''), 284, 120, 10, '#b8452f', 'left', 700);
  }
};

const PLACES = [[68 + 7 / 60, 'West end (Gujarat)'], [77.5, 'Bengaluru'], [80, 'Chennai'], [82.5, 'IST meridian'], [91.25, 'Agartala'], [92.75, 'Itanagar'], [97 + 25 / 60, 'East end (Arunachal)']];
const dms = v => { const d = Math.floor(v), m = Math.round((v - d) * 60); return d + '°' + (m ? String(m).padStart(2, '0') + '′' : '') + ' E'; };
const fig29 = D.img('img/map-ist.png');
const ist = {
  t: 'IST and local time in India', d: 'Why India uses 82°30′ E',
  ctl: [{ k: 'lon', label: 'Longitude of the town', min: 68, max: 97.5, step: .25, v: 77.5, fmt: v => dms(v) }, { k: 'ist', label: 'Time shown by IST clocks', min: 360, max: 1080, step: 15, v: 540, fmt: v => D.hhmm(v) }],
  why: '<p>India stretches about <b>29°</b> of longitude, so local times differ by about <b>2 hours</b>: the sun rises in Arunachal Pradesh about 2 hours before Gujarat. One clock for the whole country uses the local time of <b>82°30′ E</b> = <b>Indian Standard Time</b>, which is <b>5 h 30 min ahead of GMT</b>.</p><p>Drag the town. Every degree away from 82°30′ changes local time by 4 minutes.</p>',
  key: 'Real CTET: offices open 9:00 a.m. IST → Bengaluru (77°30′ E) 8:40, Chennai (80° E) 8:50, Agartala (91°15′ E) 9:35, Itanagar (92°45′ E) 9:41. A 2 p.m. London match starts 7:30 p.m. in India.',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    if (fig29.complete && fig29.naturalWidth) { const h = 150, w = h * fig29.naturalWidth / fig29.naturalHeight; c.drawImage(fig29, 10, 8, w, h); }
    const x0 = 24, x1 = 376, X = l => x0 + (l - 67) / (99 - 67) * (x1 - x0), y = 196;
    const sweep = 99 - ((t * 4) % 40); c.fillStyle = 'rgba(255,200,60,.18)'; c.fillRect(X(Math.max(67, sweep)), y - 22, x1 - X(Math.max(67, sweep)), 44);
    D.txt(c, 'sunrise moves east → west', 376, y - 30, 9, '#9a6a00', 'right');
    D.line(c, x0, y, x1, y, '#14324a', 2);
    for (let l = 68; l <= 98; l += 2) { D.line(c, X(l), y - 4, X(l), y + 4, '#14324a', 1); if (l % 6 === 2) D.txt(c, l + '°', X(l), y + 13, 8.5, '#4a4f58', 'center'); }
    PLACES.forEach(([l, n], i) => { D.circ(c, X(l), y, l === 82.5 ? 5 : 3, l === 82.5 ? '#b8452f' : '#5a6372'); });
    D.label(c, 'IST 82°30′ E', X(82.5), y - 14, '#b8452f', '#fff', 9);
    D.circ(c, X(s.lon), y, 7, '#1d7a4b'); D.arrow(c, X(s.lon), y + 30, X(s.lon), y + 10, '#1d7a4b', 2, 6);
    const near = PLACES.find(p => Math.abs(p[0] - s.lon) < .2), diff = (s.lon - 82.5) * 4, lt = s.ist + diff;
    D.rect(c, 200, 10, 192, 140, '#fff', '#e3dccb', 10);
    D.txt(c, near ? near[1] : 'Your town', 210, 28, 12, '#1d7a4b', 'left', 800); D.txt(c, dms(s.lon), 210, 46, 11, '#4a4f58');
    D.txt(c, 'Difference from 82°30′:', 210, 68, 10, '#4a4f58'); D.txt(c, (s.lon - 82.5 >= 0 ? '+' : '−') + Math.abs(s.lon - 82.5).toFixed(2).replace(/\.00$/, '').replace(/0$/, '') + '° × 4 = ' + (diff >= 0 ? '+' : '−') + Math.abs(Math.round(diff)) + ' min', 210, 84, 11, '#14324a', 'left', 700);
    D.txt(c, 'IST clock', 210, 108, 10, '#4a4f58'); D.txt(c, D.hhmm(s.ist), 210, 124, 14, '#14324a', 'left', 800);
    D.txt(c, 'Local sun time', 300, 108, 10, '#4a4f58'); D.txt(c, D.hhmm(lt), 300, 124, 14, '#b8452f', 'left', 800);
    D.txt(c, s.lon > 82.5 ? 'East of 82°30′ → ahead' : s.lon < 82.5 ? 'West of 82°30′ → behind' : 'On the standard meridian', 210, 142, 10, '#6a5a3a', 'left', 700);
    D.txt(c, 'Extent 68°7′ E to 97°25′ E ≈ 29° ≈ 2 hours', 200, 270, 10.5, '#14324a', 'center', 700);
  }
};

CH.push({ n: 1, title: 'The Earth in the Solar System', color: '#1f3b73', blurb: '<b>Stars</b> have their own light; planets, moons and meteors do not. The sun leads a family of 8 planets; the earth is 3rd and the only one with life.', scenes: [solar, pole, moon, meteor], quiz: [] });
CH.push({ n: 2, title: 'Globe: Latitudes and Longitudes', color: '#2a6f97', blurb: 'The <b>most asked</b> Class 6 chapter (15 real CTET questions). Latitudes give <b>heat zones</b>; longitudes give <b>time</b>.', scenes: [heat, sunpath, grid, time, ist], quiz: [] });
})();
