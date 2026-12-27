"""Construit le réseau piéton d'une ville pour la visite virtuelle (rues-<ville>.js).

python3 outils/rues.py valenciennes extrait1.osm extrait2.osm > rues-valenciennes.js
Les extraits viennent de https://api.openstreetmap.org/api/0.6/map?bbox=ouest,sud,est,nord (0,0125 x 0,009 degré au plus en centre-ville).
"""
import math, sys, xml.etree.ElementTree as ET

ville, fichiers = sys.argv[1], sys.argv[2:]
noeuds, voies, relations = {}, {}, {}
for f in fichiers:
    for e in ET.parse(f).getroot():
        if e.tag == 'node': noeuds[e.get('id')] = (float(e.get('lat')), float(e.get('lon')))
        elif e.tag == 'way': voies[e.get('id')] = ([n.get('ref') for n in e.iter('nd')], {t.get('k'): t.get('v') for t in e.iter('tag')})
        elif e.tag == 'relation': relations[e.get('id')] = ([(x.get('ref'), x.get('role')) for x in e.iter('member')], {t.get('k'): t.get('v') for t in e.iter('tag')})
SANS = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'construction', 'proposed', 'raceway', 'corridor', 'elevator', 'platform', 'bus_stop', 'abandoned', 'razed'}
def pieton(t):
    if t.get('highway') is None or t['highway'] in SANS or t.get('foot') in ('no', 'private') or t.get('indoor') == 'yes': return False
    if t.get('service') in ('driveway', 'parking_aisle'): return False
    return t.get('access') not in ('no', 'private') or t.get('foot') in ('yes', 'designated', 'permissive')
KX = 111195 * math.cos(math.radians(50.36)); m = lambda i: (noeuds[i][1] * KX, noeuds[i][0] * 111195)
d = lambda a, b: math.dist(m(a), m(b))
aretes = {}
def lie(a, b):
    if a != b: aretes.setdefault(a, {})[b] = aretes.setdefault(b, {})[a] = d(a, b)
for ns, t in voies.values():
    if pieton(t):
        ns = [n for n in ns if n in noeuds]
        for a, b in zip(ns, ns[1:]): lie(a, b)
# sur une place, on marche tout droit d'une entrée à l'autre, sans longer le bord ni traverser ce qui s'y trouve
def dedans(p, l):
    (x, y), r = p, False
    for (a, b), (c, e) in zip(l, l[1:] + l[:1]):
        if (b > y) != (e > y) and x < (c - a) * (y - b) / (e - b) + a: r = not r
    return r
places = [(ns, []) for ns, t in voies.values() if ns[0] == ns[-1] and (t.get('highway') in ('pedestrian', 'footway') and t.get('area') == 'yes' or t.get('place') == 'square')]
for membres, t in relations.values():
    if t.get('highway') == 'pedestrian' and t.get('type') == 'multipolygon':
        bords = {r: [voies[i][0] for i, role in membres if role == r and i in voies and voies[i][0][0] == voies[i][0][-1]] for r in ('outer', 'inner')}
        places += [(b, bords['inner']) for b in bords['outer']]
aires = []
for bord, trous in places:
    if not all(n in noeuds for l in [bord] + trous for n in l): continue
    contour, vides = [m(n) for n in bord[:-1]], [[m(n) for n in l[:-1]] for l in trous]
    entrees = [n for n in dict.fromkeys(bord) if any(v not in bord for v in aretes.get(n, ()))]
    aires.append((bord, entrees))
    for i, a in enumerate(entrees):
        for b in entrees[:i]:
            (ax, ay), (bx, by), n = m(a), m(b), max(4, int(d(a, b) / 2))
            if all(dedans(q, contour) and not any(dedans(q, v) for v in vides) for q in ((ax + (bx - ax) * j / n, ay + (by - ay) * j / n) for j in range(1, n))): lie(a, b)
# seule la plus grande partie d'un seul tenant est gardée
vus, grand = set(), set()
for x in aretes:
    if x in vus: continue
    part, pile = {x}, [x]
    while pile:
        for y in aretes[pile.pop()]:
            if y not in part: part.add(y); pile.append(y)
    vus |= part
    if len(part) > len(grand): grand = part
# les points presque alignés sont retirés (écart de moins de 2,5 m)
def ecart(p, a, b):
    (px, py), (ax, ay), (bx, by) = m(p), m(a), m(b); x, y = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * x + (py - ay) * y) / ((x * x + y * y) or 1))); return math.hypot(ax + t * x - px, ay + t * y - py)
def simple(l):
    if len(l) < 3: return l
    e, i = max((ecart(l[i], l[0], l[-1]), i) for i in range(1, len(l) - 1))
    return simple(l[:i + 1])[:-1] + simple(l[i:]) if e > 2.5 else [l[0], l[-1]]
croix = {x for x in grand if len(aretes[x]) != 2}
liens, faits = set(), set()
for x in croix:
    for y in aretes[x]:
        l = [x, y]
        while l[-1] not in croix: l.append(next(z for z in aretes[l[-1]] if z != l[-2]))
        if (l[-1], l[-2]) in faits: continue
        faits.add((x, y))
        s = simple(l) if l[0] != l[-1] else l
        # les impasses de moins de 15 m ne servent à rien
        if min(len(aretes[l[0]]), len(aretes[l[-1]])) == 1 and sum(d(a, b) for a, b in zip(l, l[1:])) < 15: continue
        liens |= {tuple(sorted(p)) for p in zip(s, s[1:])}
ordre = sorted({n for l in liens for n in l}, key=m); rang = {n: i for i, n in enumerate(ordre)}
la0, lo0 = min(noeuds[n][0] for n in ordre), min(noeuds[n][1] for n in ordre)
pts = [v for n in ordre for v in (round((noeuds[n][0] - la0) * 1e5), round((noeuds[n][1] - lo0) * 1e5))]
# places utiles à la page : contour simplifié, et rangs des entrées
def compact(l): h = len(l) // 2; return simple(l[:h + 1])[:-1] + simple(l[h:])[:-1]
def surface(l): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(map(m, l), map(m, l[1:])))) / 2
aires = [([v for n in compact(b) for v in (round((noeuds[n][0] - la0) * 1e5), round((noeuds[n][1] - lo0) * 1e5))], [rang[n] for n in e if n in rang]) for b, e in aires if surface(b) > 400]
aires = [a for a in aires if a[1]]
print(f'/* Rues et chemins à pied de {ville.capitalize()} © contributeurs OpenStreetMap (ODbL). Fichier produit par outils/rues.py.\n   o : origine (latitude, longitude) ; p : points, en cent-millièmes de degré depuis l\'origine ; l : liaisons, paires de rangs de points ;\n   a : places, contour et rangs de leurs entrées */')
print(f"globalThis.RUES={{...globalThis.RUES,{ville}:{{o:[{la0:.7f},{lo0:.7f}],p:{str(pts).replace(' ', '')},l:{str([v for a, b in sorted((rang[a], rang[b]) for a, b in liens) for v in (a, b)]).replace(' ', '')},a:{str([list(a) for a in aires]).replace(' ', '')}}}}};")
print(len(ordre), 'points', len(liens), 'liaisons', file=sys.stderr)
