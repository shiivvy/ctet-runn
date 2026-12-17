"""Cut real coastlines (Natural Earth 1:10m, public domain) for small 400x300 scenes."""
import json, sys, math
from shapely.geometry import shape, box as sbox
g = json.load(open(sys.argv[1], encoding='utf-8'))
geoms = [shape(f['geometry']) for f in g['features']]
def build(b, W=400, H=300, tol=.5):
    x0, y0, x1, y1 = b; B = sbox(*b); out = []
    for gm in geoms:
        if not gm.intersects(B): continue
        cut = gm.intersection(B)
        for p in getattr(cut, 'geoms', [cut]):
            if p.geom_type != 'Polygon' or p.area <= 0: continue
            ring = [(round((x - x0) * W / (x1 - x0), 1), round((y1 - y) * H / (y1 - y0), 1)) for x, y in p.exterior.coords]
            from shapely.geometry import Polygon
            q = Polygon(ring).simplify(tol)
            if q.area > 4: out.append([list(c) for c in q.exterior.coords[:-1]])
    return out
pan = build((-83.6, 5.55, -76.6, 10.8)); gib = build((-6.6, 35.55, -4.6, 37.05))
print(len(pan), sum(map(len, pan)), len(gib), sum(map(len, gib)))
open(sys.argv[2], 'w', encoding='utf-8').write('/* Coastlines from Natural Earth 1:10m (public domain), fitted to the 400x300 canvas. Made by tools/mkcoasts.py */\nconst COASTS = ' + json.dumps({'panama': pan, 'gibraltar': gib}, separators=(',', ':')) + ';\n')
