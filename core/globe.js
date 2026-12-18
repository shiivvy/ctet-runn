/* Real-looking spheres from NASA maps (public domain). Draws Earth or Moon on a canvas, lit by the sun,
   with optional city lights on the night side. Same projection as the overlay helper Globe.xy(), so lines
   drawn with it (equator, tropics, a town) sit exactly on the picture.
   View: x right, y up, z towards the viewer. rot = longitude facing the viewer; tilt = how far the
   north pole leans towards the viewer (deg); roll = how far the axis leans sideways in the picture (deg, + = top leans right). */
const Globe = (() => {
  const base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const maps = {};
  const load = name => {
    if (maps[name]) return maps[name];
    const m = maps[name] = { ready: false };
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); m.w = im.width; m.h = im.height; m.px = x.getImageData(0, 0, im.width, im.height).data; m.ready = true; };
    im.src = base + 'tex/' + name;
    return m;
  };
  const RAD = Math.PI / 180;
  // world (lat, lon) -> view vector, given rot/tilt/roll
  const toView = (lat, lon, o) => {
    const la = lat * RAD, lo = (lon - (o.rot || 0)) * RAD;
    let x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
    const t = (o.tilt || 0) * RAD, y2 = y * Math.cos(t) - z * Math.sin(t), z2 = y * Math.sin(t) + z * Math.cos(t);
    const r = -(o.roll || 0) * RAD, x3 = x * Math.cos(r) - y2 * Math.sin(r), y3 = x * Math.sin(r) + y2 * Math.cos(r);
    return [x3, y3, z2];
  };
  const bufs = {};
  return {
    load,
    // screen position of a place: [x, y, visible]
    xy(lat, lon, cx, cy, R, o) { const v = toView(lat, lon, o || {}); return [cx + R * v[0], cy - R * v[1], v[2] > 0]; },
    // a line of latitude (or any path) drawn only on the visible half
    path(c, pts, cx, cy, R, o, col, lw, dash) {
      c.beginPath(); c.setLineDash(dash || []); let on = false;
      pts.forEach(([la, lo]) => { const p = Globe.xy(la, lo, cx, cy, R, o); if (p[2]) { on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } else on = false; });
      c.strokeStyle = col; c.lineWidth = lw || 1; c.stroke(); c.setLineDash([]);
    },
    parallel(c, lat, cx, cy, R, o, col, lw, dash) { const p = []; for (let lo = -180; lo <= 180; lo += 3) p.push([lat, lo]); Globe.path(c, p, cx, cy, R, o, col, lw, dash); },
    meridian(c, lon, cx, cy, R, o, col, lw, dash) { const p = []; for (let la = -90; la <= 90; la += 3) p.push([la, lon]); Globe.path(c, p, cx, cy, R, o, col, lw, dash); },
    /* o: { map:'earth'|'moon', rot, tilt, roll, sun:[x,y,z] (view space, towards the sun) or null for fully lit,
            lights: true for city lights at night, glow: true for a thin blue atmosphere, dark: night brightness 0..1 } */
    draw(c, cx, cy, R, o) {
      o = o || {};
      const day = load(o.map === 'moon' ? 'moon.jpg' : 'earth-day.jpg'), night = o.lights ? load('earth-night.jpg') : null;
      const tr = c.getTransform(), scale = Math.hypot(tr.a, tr.b) || 1;
      const N = Math.max(8, Math.min(520, Math.round(2 * R * scale * (o.res || 1)))); // res < 1: fewer pixels, for scenes whose tilt keeps changing
      if (!day.ready) { D.circ(c, cx, cy, R, o.map === 'moon' ? '#9a9a96' : '#2f6fae'); return; }
      let b = bufs[N]; if (!b) { const cv = document.createElement('canvas'); cv.width = cv.height = N; b = bufs[N] = { cv, x: cv.getContext('2d') }; b.img = b.x.createImageData(N, N); }
      const px = b.img.data, sun = o.sun, dk = o.dark === undefined ? .16 : o.dark;
      const W1 = day.w, H1 = day.h, dp = day.px, np = night && night.ready ? night.px : null;
      // The sphere geometry only changes with size, tilt and roll, so it is worked out once and reused.
      // Each frame then only shifts the map sideways (rot) and applies the sunlight: smooth on phones.
      const gk = (o.tilt || 0) + '/' + (o.roll || 0) + '/' + W1 + 'x' + H1;
      if (b.gk !== gk) {
        const t = (o.tilt || 0) * RAD, ct = Math.cos(t), st = Math.sin(t), r = (o.roll || 0) * RAD, cr = Math.cos(r), sr = Math.sin(r);
        const M = N * N; b.idx = new Int32Array(M); b.bu = new Float32Array(M); b.row = new Int32Array(M); b.vx = new Float32Array(M); b.vy = new Float32Array(M); b.vz = new Float32Array(M); b.al = new Uint8Array(M); b.sh = new Float32Array(M);
        let n = 0;
        for (let j = 0; j < N; j++) {
          const vy = 1 - (2 * j + 1) / N;
          for (let i = 0; i < N; i++) {
            const vx = (2 * i + 1) / N - 1, d2 = vx * vx + vy * vy;
            if (d2 > 1) continue;
            const vz = Math.sqrt(1 - d2), x1 = vx * cr - vy * sr, y1 = vx * sr + vy * cr, y0 = y1 * ct + vz * st, z0 = -y1 * st + vz * ct;
            const lat = Math.asin(Math.max(-1, Math.min(1, y0))), lon = ((Math.atan2(x1, z0) / RAD + 180) % 360 + 360) % 360;
            b.idx[n] = (j * N + i) * 4; b.bu[n] = lon / 360 * W1; b.row[n] = Math.min(H1 - 1, ((90 - lat / RAD) / 180 * H1) | 0) * W1;
            b.vx[n] = vx; b.vy[n] = vy; b.vz[n] = vz; b.sh[n] = .78 + .22 * vz; b.al[n] = d2 > .985 ? 255 * (1 - (d2 - .985) / .015) : 255; n++;
          }
        }
        b.n = n; b.gk = gk; px.fill(0);
      }
      const ru = ((((o.rot || 0) % 360) + 360) % 360) / 360 * W1, n = b.n, idx = b.idx, bu = b.bu, row = b.row, sh = b.sh, al = b.al, VX = b.vx, VY = b.vy, VZ = b.vz;
      const s0 = sun ? sun[0] : 0, s1 = sun ? sun[1] : 0, s2 = sun ? sun[2] : 0;
      for (let m = 0; m < n; m++) {
        let u = (bu[m] + ru) | 0; if (u >= W1) u -= W1;
        const q = (row[m] + u) * 4, k = idx[m];
        let lit = 1;
        if (sun) { const sd = VX[m] * s0 + VY[m] * s1 + VZ[m] * s2; lit = sd > .08 ? 1 : sd < -.08 ? 0 : (sd + .08) / .16; }
        const a = (lit + (1 - lit) * dk) * sh[m];
        let R1 = dp[q] * a, G1 = dp[q + 1] * a, B1 = dp[q + 2] * a;
        if (np && lit < 1) { const mm = (1 - lit) * 1.25; R1 += np[q] * mm; G1 += np[q + 1] * mm * .92; B1 += np[q + 2] * mm * .7; }
        px[k] = R1; px[k + 1] = G1; px[k + 2] = B1; px[k + 3] = al[m];
      }
      b.x.putImageData(b.img, 0, 0);
      c.save(); c.imageSmoothingEnabled = true; c.drawImage(b.cv, cx - R, cy - R, 2 * R, 2 * R); c.restore();
      if (o.glow !== false && o.map !== 'moon') { const g = c.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.12); g.addColorStop(0, 'rgba(120,180,255,.45)'); g.addColorStop(1, 'rgba(120,180,255,0)'); c.beginPath(); c.arc(cx, cy, R * 1.12, 0, 7); c.arc(cx, cy, R * .97, 0, 7, true); c.fillStyle = g; c.fill(); }
    }
  };
})();
