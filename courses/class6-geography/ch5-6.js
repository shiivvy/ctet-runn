/* Chapter 5 + 6 scenes */
(() => {
const TAU = Math.PI * 2;
const wrap = (c, text, x, y, max, size, col, lh) => { let line = ''; text.split(' ').forEach(w => { if ((line + w).length > max) { D.txt(c, line, x, y, size, col); y += lh; line = ''; } line += w + ' '; }); D.txt(c, line, x, y, size, col); return y; };

/* ---------- Ch 5 ---------- */
const DOM = [
  ['Lithosphere', '#a0683a', 'Solid crust: rocks and soil. Landforms like mountains, plateaus and plains, and the ocean floor.'],
  ['Hydrosphere', '#2f78b8', 'All water: oceans, rivers, lakes, ice, underground water, water vapour. About 71% of the earth is water.'],
  ['Atmosphere', '#4b9ad6', 'The blanket of air round the earth, held by gravity. It shields us from the harmful rays of the sun.'],
  ['Biosphere', '#2e7d4f', 'The narrow zone where land, water and air meet and interact: the only zone with life.']
];
const domains = {
  t: 'The four domains', d: 'Land, water, air, and where they meet',
  why: '<p>The earth has three main parts: the <b>lithosphere</b> (land), the <b>hydrosphere</b> (water) and the <b>atmosphere</b> (air). Where all three <b>meet and interact</b> is the narrow <b>biosphere</b>, the zone of life.</p><p>Tap each circle to read what it covers.</p>',
  key: 'Seen from space the earth looks <b>blue</b> (about 71% water): the <b>blue planet</b>. Biosphere = where lithosphere, hydrosphere and atmosphere interact.',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    const p = .5 + .5 * Math.sin(t * 2), C = [[150, 160], [250, 160], [200, 88]], col = ['#c98b4f', '#5aa9e6', '#a9d6f5'];
    [0, 1, 2].forEach(i => { c.globalAlpha = .55; D.circ(c, C[i][0], C[i][1], 76, col[i]); c.globalAlpha = 1; });
    D.circ(c, 200, 136, 15 + p * 4, 'rgba(46,125,79,.92)', '#fff', 2);
    D.txt(c, 'Lithosphere', 120, 190, 11, '#3d230d', 'center', 800); D.txt(c, 'Hydrosphere', 282, 190, 11, '#0d2c4d', 'center', 800); D.txt(c, 'Atmosphere', 200, 40, 11, '#0d2c4d', 'center', 800); D.txt(c, 'Bio', 200, 136, 10, '#fff', 'center', 800);
    const sel = s.sel === undefined ? 3 : s.sel;
    D.rect(c, 8, 244, 384, 52, 'rgba(255,255,255,.97)', '#d7cfbb', 8);
    D.txt(c, DOM[sel][0], 18, 257, 11.5, DOM[sel][1], 'left', 800);
    wrap(c, DOM[sel][2], 18, 273, 66, 10, '#14324a', 14);
    D.txt(c, 'Tap a circle', 392, 12, 9.5, '#6a5a3a', 'right');
  },
  tap(x, y, s) { const C = [[118, 190], [282, 190], [200, 45], [200, 136]]; let b = 3, bd = 1e9; C.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 - (i === 3 ? 900 : 0); if (d < bd) { bd = d; b = i; } }); s.sel = b; }
};

const LAY = [['Troposphere', 0, 13, '#bfe3fb', 'All weather happens here: rain, snow, clouds. Average height about 13 km.'], ['Stratosphere', 13, 50, '#9fd0f2', 'Almost free of clouds, so ideal for flying aeroplanes. Has the ozone layer.'], ['Mesosphere', 50, 80, '#78b2df', 'Meteorites burn up here on entering from space.'], ['Thermosphere', 80, 400, '#4b84c0', 'Temperature rises very fast with height. The ionosphere here reflects radio waves.'], ['Exosphere', 400, 600, '#28507e', 'Uppermost layer, very thin air. Light gases like helium and hydrogen float into space.']];
const ZK = [0, 13, 50, 80, 400, 600], ZY = [282, 222, 160, 110, 50, 8];
const hY = h => { for (let i = 0; i < 5; i++) if (h <= ZK[i + 1]) return ZY[i] + (ZY[i + 1] - ZY[i]) * (h - ZK[i]) / (ZK[i + 1] - ZK[i]); return 8; };
const yH = y => { for (let i = 0; i < 5; i++) if (y >= ZY[i + 1]) return ZK[i] + (ZK[i + 1] - ZK[i]) * (ZY[i] - y) / (ZY[i] - ZY[i + 1]); return 600; };
const air = {
  t: 'Layers of the atmosphere', d: 'Ride a balloon up 600 km',
  ctl: [{ k: 'h', label: 'Height', min: 0, max: 600, v: 5, fmt: v => Math.round(v) + ' km' }],
  tog: [{ k: 'mix', label: ['Show what air is made of', 'Air mix on'], v: 0 }],
  why: '<p>From the ground up: <b>Troposphere</b> (weather), <b>Stratosphere</b> (aeroplanes, ozone), <b>Mesosphere</b> (meteorites burn), <b>Thermosphere</b> (ionosphere, radio waves), <b>Exosphere</b> (thinnest).</p><p>Drag the height: the white dots show how <b>air thins out</b> as you rise, which is why mountaineers carry oxygen.</p>',
  key: 'Order: <b>T S M T E</b> ("The Sun Makes Tea Easily"). Air = <b>Nitrogen 78%</b>, <b>Oxygen 21%</b>, others about 1% (carbon dioxide, argon...). Real CTET: the uppermost layer is the <b>exosphere</b>.',
  draw(c, s, t, dt) {
    if (s.play && s.drag !== 'h' && !s.manual.h) { s.mem.u = (s.mem.u || 0) + dt; const u = D.swing(s.mem.u, 16, 1.5); s.h = Math.round(u * u * 6000) / 10; }
    D.clear(c, '#0b1a33');
    LAY.forEach(([n, a, b, col]) => { const y1 = hY(b), y0 = hY(a); D.rect(c, 0, y1, 240, y0 - y1, col); D.line(c, 0, y1, 240, y1, 'rgba(255,255,255,.4)', 1); D.txt(c, n, 8, (y0 + y1) / 2, 10.5, a > 70 ? '#fff' : '#14324a', 'left', 800); D.txt(c, b + ' km', 236, y1 + 8, 8, a > 70 ? '#dfe9ff' : '#335', 'right'); });
    D.rect(c, 0, 282, 240, 18, '#4f8a3a');
    for (let i = 0; i < 140; i++) { const x = 100 + ((i * 53) % 130), y = 10 + ((i * 97) % 272), h = yH(y); if ((i * 7919 % 100) / 100 < Math.exp(-h / 12)) D.circ(c, x, y, 1.6, 'rgba(255,255,255,.85)'); }
    const by = Math.max(18, hY(s.h) - 14), bob = Math.sin(t * 2) * 2;
    D.line(c, 200, by + 14 + bob, 200, by + 24 + bob, '#fff', 1); D.ell(c, 200, by + bob, 10, 13, '#e8543a', '#fff', 1); D.rect(c, 195, by + 23 + bob, 10, 6, '#7a4a1c');
    const L = LAY.find(l => s.h <= l[2]) || LAY[4];
    D.rect(c, 248, 8, 146, s.mix ? 286 : 118, 'rgba(255,255,255,.97)', null, 10);
    D.txt(c, Math.round(s.h) + ' km', 258, 26, 15, '#14324a', 'left', 800); D.txt(c, L[0], 258, 46, 12, '#b8452f', 'left', 800);
    wrap(c, L[4], 258, 64, 25, 9.5, '#14324a', 13);
    if (s.mix) {
      const cx = 321, cy = 196, r = 44; let a0 = -Math.PI / 2;
      [[78, '#3c86c9'], [21, '#e8543a'], [1, '#f2c94c']].forEach(([v, col]) => { const a1 = a0 + TAU * v / 100; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a1); c.closePath(); c.fillStyle = col; c.fill(); a0 = a1; });
      D.circ(c, cx, cy, 20, '#fff'); D.txt(c, 'Air', cx, cy, 10, '#14324a', 'center', 800);
      D.label(c, 'Nitrogen 78%', 288, 258, '#3c86c9', '#fff', 9.5); D.label(c, 'Oxygen 21%', 356, 258, '#e8543a', '#fff', 9.5); D.txt(c, 'others about 1%', 321, 280, 9, '#4a4f58', 'center');
    }
  }
};

const CONT = [['Asia', 44.6, '#e07a5f'], ['Africa', 30.3, '#e9b949'], ['North America', 24.7, '#81b29a'], ['South America', 17.8, '#3d9970'], ['Antarctica', 14.2, '#9cc9e6'], ['Europe', 10.2, '#9b8bd1'], ['Australia', 8.6, '#d4a373']];
const OCE = [['Pacific', 165, '#1f5e99'], ['Atlantic', 106, '#2f78b8'], ['Indian', 70.6, '#4d94d0'], ['Southern', 21.9, '#6aa8dc'], ['Arctic', 14, '#8cc0e8']];
const conts = {
  t: 'Continents and oceans', d: 'Biggest to smallest',
  tog: [{ k: 'oc', label: ['Show oceans', 'Showing oceans'], v: 0 }],
  why: '<p><b>7 continents</b>, largest to smallest: <b>Asia, Africa, North America, South America, Antarctica, Europe, Australia</b>. <b>5 oceans</b>: <b>Pacific, Atlantic, Indian, Southern, Arctic</b>.</p><p>Asia covers about <b>one-third</b> of all land. The Pacific is bigger than all the land put together.</p>',
  key: 'Asia and Europe are split by the <b>Ural mountains</b> (together: Eurasia). Africa: crossed by the Equator and both Tropics; Sahara (largest hot desert), Nile (longest river). Australia = <b>island continent</b>. Antarctica: Indian research stations <b>Maitri</b> and <b>Dakshin Gangotri</b>. Pacific: roughly circular, <b>Mariana Trench</b>. Atlantic: <b>S-shaped</b>. Indian Ocean: only ocean named after a country.',
  draw(c, s, t) {
    D.clear(c, '#f6f1e4');
    const L = s.oc ? OCE : CONT, max = L[0][1], ph = D.build(t, 3, 6), gap = s.oc ? 46 : 35, bh = s.oc ? 28 : 22;
    D.txt(c, s.oc ? 'Oceans: area, million sq km (approx.)' : 'Continents: area, million sq km (approx.)', 12, 14, 11, '#14324a', 'left', 800);
    L.forEach(([n, a, col], i) => {
      const y = 30 + i * gap, w = 250 * a / max * D.ease(D.clamp(ph * 1.4 - i * .08, 0, 1));
      D.txt(c, (i + 1) + '. ' + n, 10, y + bh / 2, 11, '#14324a', 'left', 700);
      D.rect(c, 124, y, Math.max(1, w), bh, col, null, 4);
      if (w > 40) D.txt(c, String(a), 124 + w - 6, y + bh / 2, 10, '#fff', 'right', 800);
    });
    D.label(c, s.oc ? 'Pacific alone > all the land' : 'Asia ≈ one-third of all land', 270, 288, '#b8452f', '#fff', 10.5);
  }
};

const shape = (c, rings, fill, stroke) => { c.beginPath(); rings.forEach(r => D.curve(c, r, true)); c.fillStyle = fill; c.fill('evenodd'); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
const isth = {
  t: 'Isthmus vs strait', d: 'Panama joins land; Gibraltar joins water',
  tog: [{ k: 'w', label: ['Show a strait', 'Showing a strait'], v: 0 }],
  why: '<p><b>Isthmus</b>: a <b>narrow strip of land</b> joining two <b>large landmasses</b>. The <b>Isthmus of Panama</b> joins North and South America (the Panama Canal cuts through it). The Isthmus of Suez joins Africa and Asia.</p><p><b>Strait</b>: a <b>narrow channel of water</b> joining two <b>large water bodies</b>. The <b>Strait of Gibraltar</b> joins the Atlantic Ocean and the Mediterranean Sea; <b>Palk Strait</b> lies between India and Sri Lanka. Both maps show the real coastlines.</p>',
  key: 'Isthmus = <b>land bridge</b>. Strait = <b>water corridor</b>. They are exact opposites, so swap the words and you get the other one.',
  draw(c, s, t, dt) {
    s.mem.m = s.mem.m === undefined ? +s.w : s.mem.m + D.clamp((+s.w - s.mem.m) * dt * 5, -1, 1);
    const m = s.mem.m, pulse = .5 + .5 * Math.sin(t * 2.4), sea = '#7fbbe6', land = '#d9c08a', edge = '#8a6d3b';
    const ring = (x, y, rx, ry, rot, a) => { c.save(); c.globalAlpha = a * (.3 + .4 * pulse); c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.strokeStyle = '#d9401f'; c.lineWidth = 3; c.setLineDash([6, 4]); c.stroke(); c.restore(); };
    if (m < .999) {
      c.globalAlpha = 1 - m;
      D.clear(c, sea); shape(c, COASTS.panama, land, edge);
      ring(222, 104, 50, 30, .35, 1 - m);
      D.line(c, 214, 84, 230, 112, 'rgba(30,80,140,.9)', 2.2); D.txt(c, 'Panama Canal', 236, 98, 9, '#1f4f7a', 'left', 700);
      const u = (t * .08) % 1; D.circ(c, D.lerp(214, 230, u), D.lerp(84, 112, u), 2.6, '#fff', '#14324a', 1);
      D.label(c, 'North America', 62, 44, '#7a4a1c', '#fff', 10); D.label(c, 'South America', 340, 236, '#7a4a1c', '#fff', 10);
      D.txt(c, 'Caribbean Sea', 300, 34, 11, '#1f5e99', 'center', 700); D.txt(c, 'Pacific Ocean', 110, 250, 11, '#1f5e99', 'center', 700);
      D.label(c, 'ISTHMUS: a strip of land joins two landmasses', 200, 286, '#b8452f', '#fff', 10.5);
    }
    if (m > .001) {
      c.globalAlpha = m;
      D.clear(c, sea); shape(c, COASTS.gibraltar, land, edge);
      for (let i = 0; i < 7; i++) { const u = (t * .12 + i / 7) % 1, x = 20 + u * 360, y = 205 - Math.sin(u * Math.PI) * 14 + (i % 3 - 1) * 6, a = Math.sin(u * Math.PI); D.arrow(c, x - 12, y, x + 4, y, 'rgba(255,255,255,' + (.9 * a).toFixed(2) + ')', 1.6, 5); }
      ring(205, 212, 26, 46, 0, m);
      D.label(c, 'Spain (Europe)', 220, 60, '#7a4a1c', '#fff', 10); D.label(c, 'Morocco (Africa)', 120, 268, '#7a4a1c', '#fff', 10);
      D.txt(c, 'Atlantic Ocean', 52, 150, 11, '#1f5e99', 'center', 700); D.txt(c, 'Mediterranean Sea', 336, 150, 11, '#1f5e99', 'center', 700);
      D.circ(c, 250, 183, 3, '#14324a'); D.txt(c, 'Rock of Gibraltar', 256, 176, 8.5, '#14324a', 'left', 700);
      D.label(c, 'STRAIT: a channel of water joins two seas', 200, 288, '#1f5e99', '#fff', 10.5);
    }
    c.globalAlpha = 1;
  }
};

/* ---------- Ch 6 ---------- */
const fold = {
  t: 'Fold mountains', d: 'Squeeze the rock layers',
  ctl: [{ k: 'p', label: 'Squeeze', min: 0, max: 100, v: 0, auto: 22, bounce: true, hold: 2, fmt: v => Math.round(v) + '%' }],
  why: '<p>Movements inside the earth push the crust from the sides. The rock layers <b>bend into folds</b>, like a tablecloth pushed across a table. High, rugged peaks rise: <b>fold mountains</b>.</p><p>Drag the slider, or just watch.</p>',
  key: '<b>Himalayas</b> and <b>Alps</b>: young fold mountains, rugged, high, conical peaks. <b>Aravali</b> (India): one of the <b>oldest</b> fold mountain systems, now worn down. <b>Appalachians</b> (N. America) and <b>Urals</b> (Russia): very old, rounded, low.',
  draw(c, s, t, dt) {
    D.sky(c, '#bcdcf5', '#eef6fc', 300);
    const p = s.p / 100, sq = 70 * p, cols = ['#8c5a34', '#d7a26a', '#a86b3c', '#e2b06b', '#c98b4f'];
    for (let L = 0; L < 5; L++) {
      c.beginPath();
      for (let x = 0; x <= 400; x += 4) { const u = (x - 200) / (200 - sq * .6), y = 200 + L * 16 - p * 110 * Math.cos(u * Math.PI * 1.5) * Math.exp(-u * u * .8) - p * 20; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.lineTo(400, 300); c.lineTo(0, 300); c.closePath(); c.fillStyle = cols[L]; c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke();
    }
    if (p > .55) { const top = x => { const u = (x - 200) / (200 - sq * .6); return 200 - p * 110 * Math.cos(u * Math.PI * 1.5) * Math.exp(-u * u * .8) - p * 20; }; c.save(); c.globalAlpha = D.clamp((p - .55) / .25, 0, 1); const px = 200, y = top(px); D.poly(c, [[px - 16, y + 14], [px - 7, y + 4], [px, y], [px + 7, y + 4], [px + 16, y + 14], [px + 6, y + 10], [px, y + 15], [px - 6, y + 10]], '#fff'); c.restore(); }
    D.arrow(c, 4, 262, 34 + sq * .6, 262, '#b8452f', 3, 9); D.arrow(c, 396, 262, 366 - sq * .6, 262, '#b8452f', 3, 9);
    D.label(c, p > .7 ? 'Fold mountains: Himalayas, Alps' : 'Push from both sides', 200, 22, '#14324a', '#fff', 11);
  }
};

const block = {
  t: 'Block mountains', d: 'Cracks: one block rises, one sinks',
  ctl: [{ k: 'p', label: 'Movement', min: 0, max: 100, v: 0, auto: 22, bounce: true, hold: 2, fmt: v => Math.round(v) + '%' }],
  why: '<p>Sometimes large parts of the crust <b>break</b> along cracks and are <b>displaced vertically</b>. The uplifted blocks are <b>block mountains</b> (horsts); the sunken block is a <b>graben</b>, a rift valley.</p>',
  key: 'Examples: the <b>Rhine valley</b> and the <b>Vosges</b> mountains in Europe. Real CTET Dec 2019 answer: Vosges = block mountain.',
  draw(c, s, t, dt) {
    D.sky(c, '#bcdcf5', '#eef6fc', 300);
    const p = s.p / 100, up = p * 55, dn = p * 40, cols = ['#c98b4f', '#e2b06b', '#a86b3c', '#d7a26a', '#8c5a34'];
    const blk = (x0, x1, dy) => { D.rect(c, x0, 134 + dy, x1 - x0, 7, '#6fae5a'); for (let L = 0; L < 5; L++) D.rect(c, x0, 140 + L * 32 + dy, x1 - x0, 32, cols[L], 'rgba(0,0,0,.12)'); };
    blk(0, 140, -up); blk(140, 260, dn); blk(260, 400, -up);
    D.line(c, 140, 0, 140, 300, 'rgba(184,69,47,.8)', 2, [6, 4]); D.line(c, 260, 0, 260, 300, 'rgba(184,69,47,.8)', 2, [6, 4]);
    if (p > .3) { D.arrow(c, 70, 170 - up, 70, 145 - up, '#14324a', 2.5); D.arrow(c, 200, 150 + dn, 200, 175 + dn, '#14324a', 2.5); D.arrow(c, 330, 170 - up, 330, 145 - up, '#14324a', 2.5); }
    if (p > .5) { D.label(c, 'Block mountain', 70, 112 - up, '#14324a', '#fff', 10); D.label(c, 'Rift valley (graben)', 200, 118 + dn, '#b8452f', '#fff', 10); D.label(c, 'Block mountain', 330, 112 - up, '#14324a', '#fff', 10); }
    D.txt(c, 'cracks (faults)', 146, 14, 9.5, '#b8452f', 'left', 700);
  }
};

const volc = {
  t: 'Volcanic mountains', d: 'Molten rock builds a cone',
  why: '<p>A <b>volcano</b> is a vent (opening) in the crust through which <b>molten material erupts</b>. Layer upon layer of lava cools and piles up into a <b>volcanic mountain</b>.</p>',
  key: '<b>Mt. Kilimanjaro</b> (Africa) and <b>Mt. Fujiyama</b> (Japan) are volcanic mountains. Three kinds of mountains: <b>fold, block, volcanic</b>.',
  draw(c, s, t) {
    const pt = t % 15, g = D.ease(pt / 10), h = 40 + g * 120, base = 160 + g * 60, fade = pt > 14 ? 15 - pt : pt < .5 ? pt / .5 : 1;
    D.sky(c, '#a9cbe6', '#e7f1f8', 250); c.globalAlpha = fade;
    D.rect(c, 0, 250, W, 50, '#8a6a4a');
    for (let k = 0; k < 6; k++) { const f = Math.min(1, g * 6 - k); if (f <= 0) break; const hh = h * (6 - k) / 6, bb = base * (6 - k) / 6 * Math.min(1, f + .3); D.poly(c, [[200 - bb, 250], [191, 250 - hh], [209, 250 - hh], [200 + bb, 250]], ['#5a3d2b', '#6b4a35', '#7a5440', '#5d4030', '#80604a', '#6b4a35'][k]); }
    D.rect(c, 196, 250, 8, 40, '#e8543a'); D.ell(c, 200, 290, 60, 10, '#e8543a', '#c0392b', 1);
    const er = D.clamp((10.8 - pt) / .8, 0, 1); if (er > 0) for (let i = 0; i < 16; i++) { c.globalAlpha = fade * er; const a = (t * 1.5 + i * .37) % 1.6, x = 200 + Math.sin(i * 7) * a * 50, y = 250 - h - a * 70 + a * a * 32; D.circ(c, x, y, 3.5 - a * 1.5, i % 3 ? '#ff8a3d' : '#ffd23a'); } c.globalAlpha = fade;
    for (let i = 0; i < 5; i++) { const a = (t * .4 + i * .2) % 1; D.circ(c, 200 + a * 40 * Math.sin(i), 250 - h - 30 - a * 90, 10 + a * 18, 'rgba(90,90,90,' + (.45 - a * .4) + ')'); }
    D.label(c, 'molten rock below', 200, 280, '#b8452f', '#fff', 9.5);
    D.label(c, 'the cone grows with each eruption', 200, 18, '#14324a', '#fff', 11);
    c.globalAlpha = 1;
  }
};

const river = {
  t: 'Plateaus, plains and rivers', d: 'Erosion upstream, deposition downstream',
  why: '<p>A river <b>erodes</b> rock in the mountains and carries stones, sand and silt down. In the lowlands it slows and <b>deposits</b> them: layer by layer this builds <b>plains</b>. Plains are very fertile, so they are thickly populated.</p><p>A <b>plateau</b> is a raised flat-topped tableland, often rich in minerals, with waterfalls at its edge.</p>',
  key: 'Plains: <b>Ganga–Brahmaputra</b>. Plateaus: <b>Deccan</b> (India), <b>Tibet</b> (highest, 4,000–6,000 m), <b>East African</b> (gold, diamonds), <b>Western plateau of Australia</b>. <b>Chhotanagpur</b>: iron, coal, manganese; <b>Hundru falls</b> on the Subarnarekha. <b>Jog falls</b>: Karnataka.',
  draw(c, s, t) {
    D.sky(c, '#9fcbef', '#e8f3fb', 200);
    const MT = [[0, 120], [30, 52], [58, 88], [92, 30], [128, 82], [158, 60], [196, 128], [210, 150]];
    c.beginPath(); c.moveTo(0, 170); MT.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(230, 170); c.closePath(); c.fillStyle = D.grad(c, 0, 30, 0, 170, [[0, '#7d6a5a'], [1, '#5f7a4a']]); c.fill();
    [[30, 52], [92, 30], [158, 60]].forEach(([x, y]) => D.poly(c, [[x - 14, y + 16], [x, y], [x + 14, y + 16], [x + 6, y + 12], [x, y + 18], [x - 6, y + 12]], '#fff'));
    D.poly(c, [[262, 150], [276, 66], [400, 62], [400, 170]], '#c99a55'); D.poly(c, [[276, 66], [400, 62], [400, 72], [279, 76]], '#b38343');
    D.txt(c, 'Plateau: flat top, steep sides', 338, 50, 9.5, '#6b4a1c', 'center', 800);
    c.beginPath(); c.moveTo(0, 165); c.bezierCurveTo(120, 150, 260, 150, 400, 165); c.lineTo(400, 300); c.lineTo(0, 300); c.closePath(); c.fillStyle = D.grad(c, 0, 150, 0, 300, [[0, '#9fd08a'], [1, '#6fb35e']]); c.fill();
    [[30, 200, '#c8dc7a'], [74, 236, '#e3d47a'], [20, 262, '#a7d07a'], [300, 196, '#e3d47a'], [336, 226, '#c8dc7a']].forEach(([x, y, col]) => D.poly(c, [[x, y], [x + 46, y - 6], [x + 58, y + 18], [x + 10, y + 24]], col, 'rgba(90,120,50,.35)'));
    const RV = [[96, 62], [110, 110], [150, 150], [190, 168], [178, 196], [216, 214], [256, 226], [240, 250], [290, 270], [330, 290], [360, 300]];
    const dep = D.build(t, 7, 4);
    c.globalAlpha = .55 * dep; c.beginPath(); D.curve(c, RV.slice(4)); c.strokeStyle = '#d8bd7a'; c.lineWidth = 24; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1;
    c.beginPath(); D.curve(c, RV); c.strokeStyle = '#3c86c9'; c.lineWidth = 6; c.stroke();
    c.beginPath(); D.curve(c, RV); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.4; c.setLineDash([5, 12]); c.lineDashOffset = -t * 26; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(273, 92); c.bezierCurveTo(268, 120, 262, 140, 256, 152); c.strokeStyle = '#5aa9e6'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.moveTo(273, 92); c.bezierCurveTo(268, 120, 262, 140, 256, 152); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.lineDashOffset = -t * 60; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    D.ell(c, 256, 154, 10, 3, 'rgba(255,255,255,.8)', 'rgba(255,255,255,.4)', 1);
    for (let i = 0; i < 12; i++) { const u = (t * .07 + i / 12) % 1, k = u * (RV.length - 1), j = Math.floor(k), f = k - j, a = RV[j], b = RV[Math.min(j + 1, RV.length - 1)]; D.circ(c, D.lerp(a[0], b[0], f) + Math.sin(i * 3) * 1.5, D.lerp(a[1], b[1], f), u < .35 ? 2.4 : 1.5, u < .35 ? '#6b4a35' : '#c9a66b'); }
    [[120, 250], [136, 244], [150, 256], [60, 212]].forEach(([x, y]) => { D.rect(c, x - 6, y - 5, 12, 9, '#f4e2c4', '#8a6d3b'); D.poly(c, [[x - 8, y - 5], [x, y - 12], [x + 8, y - 5]], '#b8452f'); });
    [[180, 272], [98, 272], [212, 184], [290, 186]].forEach(([x, y]) => { D.rect(c, x - 1, y - 2, 2, 8, '#6b4a35'); D.circ(c, x, y - 6, 6, '#3f8f4a'); });
    D.label(c, 'Mountains: river erodes rock', 100, 16, '#6b4a35', '#fff', 10);
    D.label(c, 'Plain: river lays down silt (fertile)', 120, 288, '#2e7d4f', '#fff', 10);
    D.label(c, 'waterfall', 236, 118, '#1f5e99', '#fff', 9);
  }
};

CH.push({ n: 5, title: 'Major Domains of the Earth', color: '#2a6f97', blurb: 'Land, water and air: <b>lithosphere, hydrosphere, atmosphere</b>, and where they meet, the <b>biosphere</b>. 11 real CTET questions.', scenes: [domains, air, conts, isth], quiz: [] });
CH.push({ n: 6, title: 'Major Landforms of the Earth', color: '#8a5a2b', blurb: 'Forces inside lift the land; rivers, wind and ice wear it down. Three landforms: <b>mountains, plateaus, plains</b>.', scenes: [fold, block, volc, river], quiz: [] });
})();
