// Moteur de figures : solides, patrons, plans, repérage. Chaque résultat est recalculé ici par une autre méthode que celle de l'application.
import { construire, aretes, compte, projeter } from '../public/js/fig/solide.js';
import { cylindrePatron, conePatron, estPatronCube, cubePatron, contour } from '../public/js/fig/patron.js';
import { croix, etoile, eventail, bande, basesMemeCote } from '../public/js/geo/solides.js';
import { suivre } from '../public/js/fig/cases.js';
import { court } from '../public/js/geo/plans.js';
import { angle, symetrique, intersection, dist, alignes } from '../public/js/fig/geom.js';
import { planSvg } from '../public/js/fig/plan.js';
let nb = 0; const ko = [], ok = (n, c) => { nb++; if (!c) ko.push(n); }, pres = (a, b, e = 1e-6) => Math.abs(a - b) < e, d3 = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
// 1. Comptages : valeurs apprises en classe, relation d'Euler
const V = { cube: [6, 12, 8], pave: [6, 12, 8] };
for (let n = 3; n <= 8; n++) { V[`prisme${n}`] = [n + 2, 3 * n, 2 * n]; V[`pyramide${n}`] = [n + 1, 2 * n, n + 1]; }
for (const [k, [f, a, s]] of Object.entries(V)) { const n = k.replace(/\d/, ''), base = Number(k.match(/\d/)?.[0] || 4), c = compte({ n, base }); ok(`compte ${k}`, c.faces === f && c.aretes === a && c.sommets === s); ok(`Euler ${k}`, c.faces + c.sommets === c.aretes + 2); }
// 2. Arêtes cachées : une arête est cachée si et seulement si son milieu est derrière une face (lancer de rayon, sans utiliser les normales de l'application)
const R = (d) => (d * Math.PI) / 180, tx = ([x, y, z], d) => [x, y * Math.cos(R(d)) - z * Math.sin(R(d)), y * Math.sin(R(d)) + z * Math.cos(R(d))], ty = ([x, y, z], d) => [x * Math.cos(R(d)) + z * Math.sin(R(d)), y, -x * Math.sin(R(d)) + z * Math.cos(R(d))], tz = ([x, y, z], d) => [x * Math.cos(R(d)) - y * Math.sin(R(d)), x * Math.sin(R(d)) + y * Math.cos(R(d)), z];
const dans = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < ((P[j][0] - P[i][0]) * (p[1] - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const prof = (p, T) => { const [a, b, c] = T, D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < 1e-7) return null; const u = ((p[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (p[1] - a[1])) / D, v = ((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) / D; return a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]); };
for (const n of ['cube', 'pave', 'prisme', 'pyramide']) for (const base of n === 'prisme' || n === 'pyramide' ? [3, 4, 5, 6] : [4]) for (const pose of ['debout', 'couche', 'penche']) for (const az of [13, 27, 41, 58, 73]) {
  const S = { n, base, pose, az, el: 19 }, G = projeter(S), { S: s, F } = construire(S), rot = { debout: 0, couche: 90, penche: 38 }[pose], Q = s.map((p) => tx(ty(tz(p, rot), az), -19));
  ok(`projection ${n}${base} ${pose} ${az}`, G.sommets.every((g, i) => pres(g.p[0], Q[i][0]) && pres(g.p[1], Q[i][1])));
  for (const e of aretes(F)) { const A = Q[e.a], B = Q[e.b]; let cache = false, flou = false;
    for (const t of [0.31, 0.5, 0.69]) { const m = A.map((x, i) => x + t * (B[i] - x)); F.forEach((f, k) => { if (e.f.includes(k)) return; const P = f.map((i) => Q[i]), z = prof(m, P); if (z === null) return; if (dans(m, P) && z < m[2] - 1e-3) cache = true; }); }
    // une arête du fond est aussi cachée par ses propres faces : on regarde juste à côté, vers l'intérieur
    if (!cache) { const c = [0, 1, 2].map((i) => Q.reduce((a, p) => a + p[i], 0) / Q.length), m = A.map((x, i) => (x + B[i]) / 2), q = m.map((x, i) => x + 1e-4 * (c[i] - x)); F.forEach((f, k) => { const P = f.map((i) => Q[i]), z = prof(q, P); if (z !== null && Math.abs(z - q[2]) < 1e-9) flou = true; if (z !== null && !e.f.includes(k) && dans(q, P) && z < q[2] - 1e-3) cache = true; }); }
    const g = G.aretes.find((x) => x.id === `e${e.a}-${e.b}`); if (!flou) ok(`arête cachée ${n}${base} ${pose} az${az} ${g.id}`, g.vue === !cache); }
}
// 3. Angle de vue choisi par l'application : aucun sommet confondu
for (const n of ['prisme', 'pyramide']) for (const base of [3, 4, 5, 6]) for (const pose of ['debout', 'couche']) { const P = projeter({ n, base, pose }).sommets.map((x) => x.p); let m = 9; P.forEach((a, i) => P.forEach((b, j) => { if (j > i) m = Math.min(m, dist(a, b)); })); ok(`lisible ${n}${base} ${pose} (${m.toFixed(2)})`, m > 0.25); }
// 4. Patrons dépliés : mêmes faces que le solide (toutes les distances entre sommets), aucune superposition, d'un seul tenant
const coins = (P) => P.flatMap((p, i) => P.slice(i + 1).map((q) => dist(p, q))).sort((a, b) => a - b);
const dedans = (p, P) => { let m = 1e9; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; m = Math.min(m, Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / dist(a, b)); }); return dans(p, P) && m > 1e-6; };
function superpose(L) { for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) if (i !== j) { const A = L[i], x = A.map((p) => p[0]), y = A.map((p) => p[1]); for (let u = 0.05; u < 1; u += 0.1) for (let v = 0.05; v < 1; v += 0.1) { const p = [Math.min(...x) + u * (Math.max(...x) - Math.min(...x)), Math.min(...y) + v * (Math.max(...y) - Math.min(...y))]; if (dedans(p, A) && dedans(p, L[j])) return true; } } return false; }
for (const [nom, S, f] of [['cube', { n: 'cube' }, croix], ['pavé', { n: 'pave', dim: [3, 1.2, 1] }, croix], ['prisme 3', { n: 'prisme', base: 3, dim: [1.5, 2.4] }, bande], ['prisme 6', { n: 'prisme', base: 6, dim: [1.5, 2.4] }, bande], ...[3, 4, 5].flatMap((b) => [[`pyramide ${b}`, { n: 'pyramide', base: b, dim: [1.6, 2.6] }, etoile], [`pyramide ${b} éventail`, { n: 'pyramide', base: b, dim: [1.6, 2.6] }, eventail]])]) {
  const { S: s, F } = construire(S), P = f(S).map((x) => x.P); ok(`${nom} : nombre de faces`, P.length === F.length);
  F.forEach((g, k) => { const a = g.flatMap((i, u) => g.slice(u + 1).map((j) => d3(s[i], s[j]))).sort((x, y) => x - y), b = coins(P[k]); ok(`${nom} face ${k} exacte`, a.every((x, i) => pres(x, b[i]))); });
  ok(`${nom} : rien ne se superpose`, !superpose(P));
}
ok('patron faux du prisme : deux triangles du même côté', (() => { const L = basesMemeCote({ dim: [1.5, 2.4] }).map((x) => x.P).filter((p) => p.length === 3); return L.length === 2 && L.every((t) => t[2][1] > t[0][1]); })());
for (const [r, h] of [[0.8, 2.2], [1, 2.6]]) { const [q, d] = cylindrePatron(r, h); ok('cylindre : longueur du rectangle = tour du disque', pres(dist(q.P[0], q.P[1]), 2 * Math.PI * d.r)); const [s, o] = conePatron(r, h); ok('cône : arc = tour du disque', pres(((s.a1 - s.a0) * Math.PI * s.r) / 180, 2 * Math.PI * o.r)); ok('cône : le disque touche l’arc', pres(dist(s.o, o.o), s.r + o.r)); }
// 5. Les 35 assemblages de 6 carrés : 11 patrons du cube (nombre connu), et la méthode des arêtes opposées donne le même résultat
const canon = (c) => { const B = []; for (let f = 0; f < 8; f++) { let p = c.map(([x, y]) => (f & 4 ? [-x, y] : [x, y])); for (let k = 0; k < (f & 3); k++) p = p.map(([x, y]) => [-y, x]); const mx = Math.min(...p.map((q) => q[0])), my = Math.min(...p.map((q) => q[1])); B.push(JSON.stringify(p.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]))); } return B.sort()[0]; };
let L = new Set(['[[0,0]]']); for (let k = 0; k < 5; k++) { const M = new Set(); for (const s of L) { const c = JSON.parse(s), T = new Set(c.map(String)); for (const [x, y] of c) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!T.has(String([x + a, y + b]))) M.add(canon([...c, [x + a, y + b]])); } L = M; }
ok('35 assemblages de 6 carrés', L.size === 35); ok('11 patrons du cube', [...L].filter((s) => estPatronCube(JSON.parse(s))).length === 11); ok('6 carrés dessinés', cubePatron(JSON.parse([...L][0])).length === 6);
// 6. Déplacements : somme des flèches ; trajet le plus court = nombre de cases d'écart
for (let i = 0; i < 400; i++) { const c = () => `${String.fromCharCode(65 + Math.floor(Math.random() * 12))}${1 + Math.floor(Math.random() * 10)}`, a = c(), b = c(), p = c(), f = court(a, b, [p]), C = suivre(a, f), e = (x, y) => Math.abs(x.charCodeAt(0) - y.charCodeAt(0)) + Math.abs(x.slice(1) - y.slice(1)); ok('trajet : arrivée', C.at(-1) === b); ok('trajet : passage', C.includes(p)); ok('trajet : le plus court', f.length === e(a, p) + e(p, b)); ok('trajet : cases voisines', C.every((x, k) => !k || e(x, C[k - 1]) === 1)); }
// 7. Géométrie : propriétés vérifiées autrement
for (let i = 0; i < 2000; i++) { const p = () => [Math.random() * 20 - 10, Math.random() * 20 - 10], a = p(), b = p(), c = p(), s = symetrique(c, a, b); if (dist(a, b) < 0.1) continue; ok('symétrie : mêmes distances aux points de l’axe', pres(dist(a, c), dist(a, s)) && pres(dist(b, c), dist(b, s))); const x = dist(a, b), y = dist(b, c), z = dist(a, c); if (x > 0.1 && y > 0.1) ok('angle : loi des cosinus', pres(angle(a, b, c), (Math.acos(Math.max(-1, Math.min(1, (x * x + y * y - z * z) / (2 * x * y)))) * 180) / Math.PI, 1e-3)); const d = p(), I = intersection(a, b, c, d); if (I && Math.abs(I[0]) < 1e3) ok('intersection : sur les deux droites', alignes(a, b, I, 1e-6) && alignes(c, d, I, 1e-6)); }
// 8. Règle : 1 graduation = 1 unité de la figure
for (const [Lr, c] of [[8, 1], [6, -1]]) { const svg = planSvg({ box: [0, 0, 12, 6], els: [{ k: 'regle', zero: [1, 3], vers: [9, 3], L: Lr, cote: c }, { k: 'seg', a: [1, 3], b: [7, 3] }] }), T = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>(\d+)<\/text>/g)].map((m) => [Number(m[1]), Number(m[2])]), seg = svg.match(/<line x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/); const u = T[1][0] - T[0][0]; ok('règle : graduations régulières', T.length === Lr + 1 && T.every(([x, n]) => pres(x, n * u))); ok('règle : un segment de 6 mesure 6', pres((seg[2] - seg[1]) / u, 6)); }
console.log(ko.length ? `✗ ${ko.length} échec(s) sur ${nb}\n${[...new Set(ko)].slice(0, 20).join('\n')}` : `✓ Figures : ${nb} vérifications réussies`); process.exit(ko.length ? 1 : 0);
