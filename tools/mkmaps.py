"""Draw the India maps for the public site from Natural Earth (public domain, India point of view).
Frame: 844 x 900 units, x=(lon-66)*25.28, y=(38-lat)*27.27. Rendered at 1.5x."""
import json, sys, unicodedata, math
from PIL import Image, ImageDraw, ImageFont, ImageChops
ne, out = sys.argv[1], sys.argv[2]
S = 1.5
X = lambda lon: (lon - 66) * 25.28
Y = lambda lat: (38 - lat) * 27.27
P = lambda lon, lat: (X(lon) * S, Y(lat) * S)
WW, HH = int(844 * S), int(900 * S)
F = lambda sz, b=True: ImageFont.truetype('C:/Windows/Fonts/' + ('segoeuib.ttf' if b else 'segoeui.ttf'), int(sz * S))

def rings(geom):
    polys = [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates']
    return [poly[0] for poly in polys]

cty = json.load(open(ne + '/ne_10m_admin_0_countries_ind.geojson', encoding='utf-8'))['features']
st = json.load(open(ne + '/ne_50m_admin_1_states_provinces.geojson', encoding='utf-8'))['features']
COL = {'India': '#f0a35e', 'Pakistan': '#b9d98f', 'Afghanistan': '#9fc6b2', 'China': '#f6dcbc', 'Nepal': '#f2a6b8', 'Bhutan': '#8fd0c4',
       'Bangladesh': '#b39ddb', 'Myanmar': '#f6c66b', 'Sri Lanka': '#efd5a8', 'Maldives': '#efd5a8'}
SEA = '#bfe0f5'

def country_layer(d, india_fill=None, others=True):
    for f in cty:
        n = f['properties']['NAME']
        if n == 'India' and india_fill is None: continue
        if n != 'India' and not others: continue
        fill = india_fill if n == 'India' else COL.get(n, '#ebe4d2')
        for r in rings(f['geometry']):
            pts = [P(*q) for q in r]
            if max(p[0] for p in pts) < -50 or min(p[0] for p in pts) > WW + 50: continue
            d.polygon(pts, fill=fill, outline='#7a6a55')

def india_mask():
    m = Image.new('L', (WW, HH), 0); d = ImageDraw.Draw(m)
    for f in cty:
        if f['properties']['NAME'] == 'India':
            for r in rings(f['geometry']): d.polygon([P(*q) for q in r], fill=255)
    return m

def label(d, s, lon, lat, sz, col, b=True, anchor='mm', spacing=0):
    if spacing: s = (' ' * spacing).join(s)
    d.text(P(lon, lat), s, font=F(sz, b), fill=col, anchor=anchor)

# ---------- rivers (data for the animation + drawn on the physical map) ----------
riv = json.load(open(ne + '/ne_10m_rivers_lake_centerlines.geojson', encoding='utf-8'))['features']
def norm(s): return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
WANT = {'Ganga': ('ganges', (79.8, 30.9)), 'Brahmaputra': ('brahmaputra', (95.4, 28.0)), 'Narmada': ('narmada', (81.6, 22.8)), 'Tapi': ('tapi', (78.1, 21.7)),
        'Mahanadi': ('mahana nadi', (82.0, 21.0)), 'Godavari': ('godavari', (73.7, 20.0)), 'Krishna': ('krishna', (73.8, 18.0)), 'Kaveri': ('cauvery', (75.7, 12.3))}
def chain(parts, src):
    parts = [list(p) for p in parts]; d2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    best = min(range(len(parts)), key=lambda i: min(d2(parts[i][0], src), d2(parts[i][-1], src)))
    cur = parts.pop(best)
    if d2(cur[-1], src) < d2(cur[0], src): cur.reverse()
    while parts:
        e = cur[-1]; i = min(range(len(parts)), key=lambda i: min(d2(parts[i][0], e), d2(parts[i][-1], e)))
        p = parts[i]
        if min(d2(p[0], e), d2(p[-1], e)) > .3 ** 2: break
        parts.pop(i)
        if d2(p[-1], e) < d2(p[0], e): p.reverse()
        cur += p[1:]
    return cur
RIVERS = {}
for name, (key, src) in WANT.items():
    parts = []
    for f in riv:
        if f['geometry'] and norm(f['properties'].get('name')) == key:
            g = f['geometry']; parts += [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
    line = chain(parts, src); pts = []
    for lon, lat in line:
        q = (round(X(lon), 1), round(Y(lat), 1))
        if not pts or math.dist(pts[-1], q) >= 7: pts.append(q)
    if pts[-1] != (round(X(line[-1][0]), 1), round(Y(line[-1][1]), 1)): pts.append((round(X(line[-1][0]), 1), round(Y(line[-1][1]), 1)))
    RIVERS[name] = pts
    print(name, len(pts), 'from', line[0][:2], 'to', line[-1][:2])
open(out + '/map-rivers.js', 'w').write('/* River courses from Natural Earth (public domain), in map frame units (844 x 900). */\nconst MAP_RIVERS = ' + json.dumps(RIVERS, separators=(',', ':')) + ';\n')

# ---------- political map ----------
im = Image.new('RGB', (WW, HH), SEA); d = ImageDraw.Draw(im)
country_layer(d, india_fill=COL['India'])
for f in st:
    if f['properties'].get('admin') == 'India':
        for r in rings(f['geometry']): d.line([P(*q) for q in r] + [P(*r[0])], fill='#fbe3c9', width=int(1 * S))
country_layer(ImageDraw.Draw(im), india_fill=None)  # re-stroke neighbours over state lines
for n, lon, lat in [('PAKISTAN', 69.3, 29.2), ('AFGHANISTAN', 67.6, 35.2), ('CHINA', 86, 34.5), ('(TIBET)', 86, 32.6), ('NEPAL', 83.8, 28.4), ('BHUTAN', 90.5, 27.6),
                    ('BANGLADESH', 90.2, 24.0), ('MYANMAR', 96.5, 21.5), ('SRI LANKA', 80.7, 7.6)]:
    label(d, n, lon, lat, 13 if len(n) > 7 else 12, '#3a3326')
label(d, 'INDIA', 78.5, 21.5, 26, '#7a3d12', spacing=2)
for n, lon, lat in [('ARABIAN', 69.0, 15.5), ('SEA', 69.0, 14.4), ('BAY OF', 88.5, 16.0), ('BENGAL', 88.5, 14.9), ('INDIAN OCEAN', 83.0, 5.5)]:
    label(d, n, lon, lat, 16, '#2a5f8a')
label(d, 'Lakshadweep', 72.7, 13.0, 10, '#2a5f8a', b=False); label(d, 'Andaman & Nicobar', 92.8, 14.6, 10, '#2a5f8a', b=False)
label(d, 'Map drawn from Natural Earth data. Not to scale for boundaries.', 66.3, 5.3, 9, '#2a5f8a', b=False, anchor='lm')
im.save(out + '/map-political.png', optimize=True)

# ---------- physical map (schematic regions) ----------
mask = india_mask()
base = Image.new('RGB', (WW, HH), SEA); d = ImageDraw.Draw(base)
country_layer(d, india_fill='#e9e4d6')
for f in cty:
    if f['properties']['NAME'] != 'India':
        for r in rings(f['geometry']): d.polygon([P(*q) for q in r], fill='#ece7da', outline='#b5a98f')
reg = Image.new('RGB', (WW, HH), '#a8d58a'); r = ImageDraw.Draw(reg)
PLATEAU = [(72.9, 23.5), (73.3, 24.6), (75.0, 26.6), (77.0, 26.4), (79.0, 25.3), (82.0, 24.8), (84.5, 24.6), (87.4, 24.8), (87.3, 22.6), (86.5, 21.5), (85.0, 20.0), (83.4, 18.1), (81.5, 16.6),
           (80.3, 15.0), (79.8, 13.1), (79.4, 11.2), (78.8, 9.6), (77.6, 8.5), (77.1, 8.7), (76.6, 9.6), (76.0, 11.2), (75.3, 12.6), (74.6, 14.5), (73.9, 16.4), (73.4, 18.4), (73.1, 20.0), (73.4, 21.4), (73.4, 22.6)]
THAR = [(69.5, 27.8), (70.3, 25.2), (72.3, 24.8), (73.6, 26.2), (74.3, 28.3), (73.6, 29.9), (72.1, 29.9), (70.2, 28.6)]
HIM = [(73.6, 32.7), (75.5, 32.2), (77.2, 30.6), (78.5, 29.9), (80.1, 28.8), (83.0, 27.5), (85.0, 27.1), (88.0, 26.8), (89.8, 26.8), (92.0, 26.9), (94.0, 27.3), (95.6, 27.6), (97.6, 28.2),
       (97.6, 38.5), (72.0, 38.5), (72.0, 33.0)]
NEH = [(89.8, 25.9), (92.0, 25.9), (93.5, 26.3), (95.0, 26.9), (96.2, 27.3), (97.6, 27.3), (97.6, 21.0), (92.2, 21.5), (91.9, 23.5), (92.3, 24.6), (91.8, 25.1), (90.0, 25.1)]
r.polygon([P(*q) for q in PLATEAU], fill='#f2cf5b'); r.polygon([P(*q) for q in THAR], fill='#f3e1b0')
r.polygon([P(*q) for q in HIM], fill='#e89a4f'); r.polygon([P(*q) for q in NEH], fill='#e89a4f')
base.paste(reg, (0, 0), mask)
d = ImageDraw.Draw(base)
for f in cty:
    if f['properties']['NAME'] == 'India':
        for rg in rings(f['geometry']): d.line([P(*q) for q in rg] + [P(*rg[0])], fill='#6b5a45', width=int(1.2 * S))
RANGES = {'Aravali': [(72.7, 24.3), (73.7, 25.6), (74.8, 26.7), (76.0, 27.8)], 'Vindhya': [(74.5, 23.4), (77.0, 23.7), (79.5, 24.1), (81.5, 24.5)],
          'Satpura': [(74.5, 21.6), (76.5, 21.7), (78.5, 21.9), (80.5, 22.3)], 'Western Ghats': [(73.6, 21.0), (73.6, 18.5), (74.0, 16.0), (74.7, 14.0), (75.6, 12.0), (76.8, 10.0), (77.3, 8.6)],
          'Eastern Ghats': [(86.0, 21.0), (84.0, 19.0), (82.0, 17.2), (80.0, 15.0), (79.2, 13.0), (78.6, 11.8)]}
for n, pts in RANGES.items(): d.line([P(*q) for q in pts], fill='#8a4b22', width=int(3.2 * S), joint='curve')
for n, pts in RIVERS.items(): d.line([(x * S, y * S) for x, y in pts], fill='#3f86c6', width=int(1.6 * S), joint='curve')
label(d, 'H I M A L A Y A S', 80.5, 31.2, 15, '#6b3410'); label(d, 'NORTHERN PLAINS', 81.8, 26.4, 13, '#2e6b2a')
label(d, 'GREAT INDIAN', 71.4, 27.4, 11, '#7a5a1a'); label(d, 'DESERT', 71.4, 26.7, 11, '#7a5a1a')
label(d, 'DECCAN', 77.2, 17.4, 14, '#7a5a00'); label(d, 'PLATEAU', 77.2, 16.6, 14, '#7a5a00')
for n, lon, lat in [('Aravali', 75.4, 26.0), ('Vindhya', 77.6, 24.4), ('Satpura', 77.6, 21.2), ('Western Ghats', 72.2, 14.6), ('Eastern Ghats', 83.6, 16.6)]:
    label(d, n, lon, lat, 10.5, '#6b2f10')
for n, lon, lat in [('ARABIAN', 69.0, 15.5), ('SEA', 69.0, 14.4), ('BAY OF', 88.5, 16.0), ('BENGAL', 88.5, 14.9)]: label(d, n, lon, lat, 15, '#2a5f8a')
lx, ly = 8, 760
for i, (c, t) in enumerate([('#e89a4f', 'Mountains'), ('#f2cf5b', 'Plateau'), ('#a8d58a', 'Plains'), ('#f3e1b0', 'Desert')]):
    d.rectangle([lx * S, (ly + i * 26) * S, (lx + 22) * S, (ly + i * 26 + 16) * S], fill=c, outline='#6b5a45')
    d.text(((lx + 30) * S, (ly + i * 26 + 8) * S), t, font=F(12), fill='#14324a', anchor='lm')
label(d, 'Schematic regions; rivers from Natural Earth', 66.3, 5.3, 9, '#2a5f8a', b=False, anchor='lm')
base.save(out + '/map-physical.png', optimize=True)

# ---------- small IST map for Ch 2 ----------
x0, y0, x1, y1 = P(67, 37.5)[0], P(67, 37.5)[1], P(98.5, 6)[0], P(98.5, 6)[1]
ist = Image.new('RGB', (WW, HH), '#f6f1e4'); d = ImageDraw.Draw(ist)
for f in cty:
    if f['properties']['NAME'] == 'India':
        for rg in rings(f['geometry']): d.polygon([P(*q) for q in rg], fill='#f0a35e', outline='#7a3d12')
d.line([P(82.5, 37), P(82.5, 6.5)], fill='#14324a', width=int(3 * S))
d.text(P(83.2, 34.5), "82°30′ E", font=F(26), fill='#14324a', anchor='lm')
d.text(P(83.2, 32.6), 'Standard Meridian', font=F(20, False), fill='#14324a', anchor='lm')
ist.crop((int(x0), int(y0), int(x1), int(y1))).resize((420, 420)).save(out + '/map-ist.png', optimize=True)
print('done')
