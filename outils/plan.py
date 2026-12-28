"""Dessine le plan d'une ville (m/<clé>.jpg, 1351 x 892) à partir des données OpenStreetMap, sans télécharger de tuiles.

python3 outils/plan.py 50.3149 3.5205 17 extrait.osm > plan.svg
puis ouvrir plan.svg dans un navigateur en 1351 x 892 et enregistrer la capture en JPEG.
Latitude, longitude et zoom sont ceux de la clé du plan dans MP. Les extraits viennent de
https://api.openstreetmap.org/api/0.6/map?bbox=ouest,sud,est,nord
"""
import math, sys, xml.etree.ElementTree as ET
from html import escape

la0, lo0, zoom = map(float, sys.argv[1:4])
L, H, ECH = 1351, 892, 256 * 2 ** zoom * .9
merc = lambda la: math.log(math.tan(math.pi / 4 + la * math.pi / 360))
px = lambda la, lo: (675.5 + (lo - lo0) / 360 * ECH, 446 - (merc(la) - merc(la0)) / (2 * math.pi) * ECH)
noeuds, voies, relations, points = {}, {}, [], []
for f in sys.argv[4:]:
    for e in ET.parse(f).getroot():
        t = {x.get('k'): x.get('v') for x in e.iter('tag')}
        if e.tag == 'node':
            noeuds[e.get('id')] = px(float(e.get('lat')), float(e.get('lon')))
            if t: points.append((e.get('id'), t))
        elif e.tag == 'way': voies[e.get('id')] = ([n.get('ref') for n in e.iter('nd')], t)
        elif e.tag == 'relation' and t.get('type') == 'multipolygon': relations.append(([m.get('ref') for m in e.iter('member')], t))
trace = lambda ids: [noeuds[i] for i in ids if i in noeuds]
visible = lambda p: len(p) > 1 and max(x for x, _ in p) > 0 and min(x for x, _ in p) < L and max(y for _, y in p) > 0 and min(y for _, y in p) < H
d = lambda p: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p)

SOLS = {'residential': '#e2e0df', 'farmland': '#eef0d5', 'meadow': '#cdebb0', 'grass': '#cdebb0', 'forest': '#add19e', 'orchard': '#aedfa3',
        'cemetery': '#aacbaf', 'commercial': '#f2dad9', 'construction': '#d8d6c4', 'scrub': '#c8d7ab', 'water': '#aad3df', 'wood': '#add19e',
        'pitch': '#88e0be', 'park': '#c8facc', 'sports_centre': '#dffce2', 'garden': '#cdebb0', 'parking': '#eeeeee', 'school': '#ffffe5', 'university': '#ffffe5'}
RUES = {'secondary': (17, '#f7fabf'), 'tertiary': (15, '#fff'), 'residential': (12, '#fff'), 'unclassified': (12, '#fff'), 'living_street': (11, '#ededed'),
        'secondary_link': (12, '#f7fabf'), 'service': (6, '#fff'), 'pedestrian': (9, '#dddde8')}
CHEMINS = {'footway': '#fa8072', 'path': '#fa8072', 'steps': '#fa8072', 'track': '#a87c32', 'cycleway': '#6666ff'}
sols, eau, batis, bords, rues, chemins, noms, textes = [], [], [], [], [], [], [], []
sol = lambda t: next((SOLS[t[k]] for k in ('natural', 'leisure', 'landuse', 'amenity') if t.get(k) in SOLS), None)
def aire(p): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2
for membres, t in relations:
    p = [trace(voies[i][0]) for i in membres if i in voies]
    if sol(t) and p and all(q[0] == q[-1] for q in p if q): sols.append((sum(map(aire, p)), f'<path d="{"".join(d(q) + "Z" for q in p if len(q) > 1)}" fill="{sol(t)}" fill-rule="evenodd"/>'))
longueurs = {}
for ids, t in voies.values():
    p = trace(ids)
    if not visible(p): continue
    h = t.get('highway')
    if 'building' in t: batis.append(f'<path d="{d(p)}Z"/>')
    elif t.get('waterway') in ('river', 'stream'): eau.append(f'<path d="{d(p)}" stroke-width="{9 if t["waterway"] == "river" else 3}"/>')
    elif h in RUES and t.get('area') != 'yes':
        e, c = RUES[h]
        bords.append(f'<path d="{d(p)}" stroke-width="{e + 2}"/>'); rues.append((e, f'<path d="{d(p)}" stroke="{c}" stroke-width="{e}"/>'))
        if t.get('name') and e > 6: longueurs.setdefault(t['name'], []).append(p)
    elif h in CHEMINS: chemins.append(f'<path d="{d(p)}" stroke="{CHEMINS[h]}"/>')
    elif ids[0] == ids[-1] and sol(t): sols.append((aire(p), f'<path d="{d(p)}Z" fill="{sol(t)}"/>'))
# un nom par rue, sur son tronçon le plus long, puis un autre tous les 450 pixels environ
n = 0
for nom, l in longueurs.items():
    for p in sorted(l, key=lambda p: -sum(map(math.dist, p, p[1:]))):
        lg, taille = sum(map(math.dist, p, p[1:])), 6.6 * len(nom)
        if lg < taille + 10: break
        if math.dist(p[0], p[-1]) < lg / 2: continue
        if p[0][0] > p[-1][0]: p = p[::-1]
        for k in range(max(1, int(lg / 450))):
            n += 1; part = (k + .5) / max(1, int(lg / 450))
            noms.append(f'<path id="r{n}" d="{d(p)}" fill="none"/><text dy="4"><textPath href="#r{n}" startOffset="{100 * part:.0f}%">{escape(nom)}</textPath></text>')
# noms de lieux, sauf ceux qui en recouvriraient un autre
places = []
def lieu(t): return t.get('name') and (t.get('amenity') in ('place_of_worship', 'townhall', 'school', 'pharmacy', 'cafe', 'library') or t.get('historic') or t.get('leisure') in ('park', 'garden'))
for p, t in sorted([([noeuds[i]], t) for i, t in points] + [(trace(ids), t) for ids, t in voies.values()], key=lambda x: x[1].get('amenity') not in ('place_of_worship', 'townhall')):
    if not p or not lieu(t): continue
    x, y = (min(q[0] for q in p) + max(q[0] for q in p)) / 2, (min(q[1] for q in p) + max(q[1] for q in p)) / 2
    if 0 < x < L and 0 < y < H:
        mots, lignes = t['name'].split(), ['']
        for m in mots: lignes = lignes[:-1] + [(lignes[-1] + ' ' + m).strip()] if len(lignes[-1] + m) < 17 else lignes + [m]
        l, h = 3.4 * max(map(len, lignes)), 6 * len(lignes)
        if any(abs(x - a) < l + b and abs(y - c) < h + e for a, b, c, e in places): continue
        places.append((x, l, y, h))
        textes.append(f'<text x="{x:.0f}" y="{y - 6 * len(lignes) + 12:.0f}">' + ''.join(f'<tspan x="{x:.0f}" dy="{0 if i == 0 else 12}">{escape(m)}</tspan>' for i, m in enumerate(lignes)) + '</text>')
print(f'''<svg xmlns="http://www.w3.org/2000/svg" width="{L}" height="{H}" viewBox="0 0 {L} {H}"><rect width="{L}" height="{H}" fill="#f2efe9"/>
{"".join(s for _, s in sorted(sols, key=lambda s: -s[0]))}
<g fill="none" stroke="#aad3df" stroke-linecap="round" stroke-linejoin="round">{"".join(eau)}</g>
<g fill="#d9d0c9" stroke="#c4b8ad" stroke-width=".8">{"".join(batis)}</g>
<g fill="none" stroke-width="1.6" stroke-dasharray="5 3">{"".join(chemins)}</g>
<g fill="none" stroke="#bbb" stroke-linecap="round" stroke-linejoin="round">{"".join(bords)}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">{"".join(s for _, s in sorted(rues, key=lambda s: s[0]))}</g>
<g font-family="Noto Sans,DejaVu Sans,sans-serif" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"><g font-size="12" fill="#222">{"".join(noms)}</g><g font-size="11" fill="#734a08">{"".join(textes)}</g></g></svg>''')
