// Dépliage d'un solide, de la forme fermée (t = 0) au patron à plat (t = 1). Chaque face tourne autour de son arête commune avec la face voisine, comme une vraie feuille pliée.
// Cylindre et cône : même calcul, la surface courbe est faite de COTES bandes étroites (leurs traits ne sont pas dessinés).
import { construire } from './solide.js';
export const COTES = 48;
const V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], A = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], k = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u = (a) => k(a, 1 / Math.hypot(...a));
/** Rotation du point p autour de l'axe (o, d), d'angle a. */
const tourne = (p, o, d, a) => { const v = V(p, o), c = Math.cos(a), s = Math.sin(a); return A(o, A(A(k(v, c), k(X(d, v), s)), k(d, dot(d, v) * (1 - c)))); };

/** Solide à déplier : { S, F, base (face posée sur la table), courbe, arbres } */
export function preparer(S) {
  const rond = S.n === 'cylindre' || S.n === 'cone', G = rond ? construire({ n: S.n === 'cylindre' ? 'prisme' : 'pyramide', base: COTES, dim: S.dim }) : construire(S), n = rond ? COTES : S.base || 4;
  return { ...G, rond, n, genre: S.n, noms: (i) => (S.n === 'pyramide' || S.n === 'cone' ? (i === 0 ? 'base' : 'cote') : S.n === 'cube' || S.n === 'pave' ? ['a', 'a', 'b', 'c', 'b', 'c'][i] : i < 2 ? 'base' : 'cote') };
}
/** Premier patron proposé, puis d'autres au hasard (arbre quelconque des faces voisines), toujours sans superposition. Arbre : [[face posée, face dépliée], …] depuis la face 0. */
export function arbreDepart(G) {
  const n = G.n, mi = Math.floor(n / 2), bande = (f) => { const L = []; for (let i = 1; i <= mi; i++) L.push([f + ((i - 1) % n), f + (i % n)]); for (let i = 1; i < n - mi; i++) L.push([f + ((n - i + 1) % n), f + (n - i)]); return L; };
  if (G.genre === 'cone') return [[0, 1], ...bande(1)]; if (G.genre === 'pyramide') return Array.from({ length: n }, (_, i) => [0, i + 1]);
  if (G.genre === 'cube' || G.genre === 'pave') return [[0, 2], [0, 4], [0, 3], [0, 5], [2, 1]];
  return [[0, 2], ...bande(2), [2, 1]];
}
export function autreArbre(G, hasard = Math.random) {
  if (G.rond) return null; const vois = (a, b) => G.F[a].filter((i) => G.F[b].includes(i)).length === 2;
  for (let e = 0; e < 60; e++) { const pris = [0], reste = G.F.map((_, i) => i).slice(1), T = []; while (reste.length) { const C = []; for (const a of pris) for (const b of reste) if (vois(a, b)) C.push([a, b]); const c = C[Math.floor(hasard() * C.length)]; T.push(c); pris.push(c[1]); reste.splice(reste.indexOf(c[1]), 1); } if (!chevauche(deplie(G, T, 1).map((f) => f.map((p) => [p[0], p[2]])))) return T; }
  return arbreDepart(G);
}
/** Positions des faces dans l'espace à l'instant t : une liste de points par face. La face 0 reste posée sur la table. */
export function deplie(G, arbre, t) {
  const { S: s, F } = G, M = { 0: [] }, ap = (p, L) => { for (let i = L.length - 1; i >= 0; i--) p = tourne(p, ...L[i]); return p; };
  for (const [a, b] of arbre) {
    const [i, j] = F[b].filter((x) => F[a].includes(x)), o = s[i], d = u(V(s[j], o)), dir = (f) => { const c = f.filter((x) => x !== i && x !== j).reduce((m, x) => A(m, V(s[x], o)), [0, 0, 0]); return u(V(c, k(d, dot(c, d)))); };
    const w = dir(F[b]), z = k(dir(F[a]), -1), ang = Math.atan2(dot(X(w, z), d), dot(w, z)); // angle qui couche la face b dans le plan de a, de l'autre côté de l'arête
    M[b] = [...M[a], [o, d, ang * t]];
  }
  return F.map((f, i) => f.map((x) => ap(s[x], M[i])));
}
/** Deux polygones convexes du patron se recouvrent-ils ? (axes séparateurs) */
export function chevauche(L) {
  const sep = (P, Q) => P.some((p, i) => { const q = P[(i + 1) % P.length], n = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(...n), pr = (T) => T.map((x) => (x[0] * n[0] + x[1] * n[1]) / l), a = pr(P), b = pr(Q); return Math.max(...a) <= Math.min(...b) + 1e-6 || Math.max(...b) <= Math.min(...a) + 1e-6; });
  return L.some((P, i) => L.some((Q, j) => j > i && !sep(P, Q) && !sep(Q, P)));
}
const TEINTE = { base: '#8fc46b', cote: '#e8f2df', a: '#8fc46b', b: '#cfe6bf', c: '#f3f8ee' };
/** Dessin à l'instant t, vu de l'angle az (on tourne autour) et de la hauteur el (90 = vu de dessus). cadre : demi-largeur de la vue. */
export function depliageSvg(G, arbre, t, { az = 24, el = 20, alt = 'Solide' } = {}) {
  const P = deplie(G, arbre, t), T = P.flat(), mn = [0, 1, 2].map((i) => Math.min(...T.map((p) => p[i]))), mx = [0, 1, 2].map((i) => Math.max(...T.map((p) => p[i]))), c = mn.map((x, i) => (x + mx[i]) / 2), a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  const pr = (p) => { const [x, y, z] = V(p, c), X1 = x * Math.cos(a) + z * Math.sin(a), Z1 = -x * Math.sin(a) + z * Math.cos(a); return [X1, y * Math.cos(e) + Z1 * Math.sin(e), -y * Math.sin(e) + Z1 * Math.cos(e)]; };
  const Q = P.map((f) => f.map(pr)), L = Q.flat(), w = Math.max(...L.map((p) => Math.abs(p[0]))), h = Math.max(...L.map((p) => Math.abs(p[1]))), W = 640, H = 440, K = Math.min((W / 2 - 14) / w, (H / 2 - 14) / h, 92), r = (v) => Math.round(v * 10) / 10, pt = (p) => `${r(W / 2 + p[0] * K)},${r(H / 2 - p[1] * K)}`;
  const ordre = Q.map((f, i) => ({ i, z: f.reduce((m, p) => m + p[2], 0) / f.length })).sort((p, q) => q.z - p.z), o = [];
  for (const { i } of ordre) {
    const f = G.F[i], N = f.length, cote = G.rond && G.noms(i) === 'cote'; o.push(`<polygon points="${Q[i].map(pt).join(' ')}" fill="${TEINTE[G.noms(i)]}" fill-opacity=".86"${cote ? ` stroke="${TEINTE.cote}" stroke-width="1.2" stroke-opacity=".86"` : ' stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"'}/>`);
    if (cote) f.forEach((x, m) => { const y = f[(m + 1) % N], fente = !arbre.some(([p, q]) => (p === i || q === i) && G.F[p === i ? q : p].includes(x) && G.F[p === i ? q : p].includes(y)), bord = G.F[0].includes(x) === G.F[0].includes(y) && (G.genre === 'cone' ? G.F[0].includes(x) : true); if (bord || (fente && t > 0.001)) o.push(`<path d="M${pt(Q[i][m])}L${pt(Q[i][(m + 1) % N])}" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>`); });
  }
  if (G.rond) { // contour : là où la surface courbe tourne et disparaît
    const sg = Q.map((f) => Math.sign(f.reduce((m, q, i) => { const n = f[(i + 1) % f.length]; return m + q[0] * n[1] - q[1] * n[0]; }, 0))), m0 = G.genre === 'cone' ? 1 : 2;
    for (const [p1, p2] of arbre.filter(([x, y]) => x >= m0 && y >= m0).concat([[m0, m0 + G.n - 1]])) { const com = G.F[p1].filter((x) => G.F[p2].includes(x)); if (sg[p1] !== sg[p2] && (arbre.some(([x, y]) => x === p1 && y === p2) || t < 0.001)) o.push(`<path d="M${pt(Q[p1][G.F[p1].indexOf(com[0])])}L${pt(Q[p1][G.F[p1].indexOf(com[1])])}" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>`); }
  }
  return `<svg class="fsvg depli" viewBox="0 0 ${W} ${H}" style="--u:16;--r:${r((H / W) * 100) / 100}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
}
/** Angle de vue qui présente le patron bien droit : l'arête entre la base et la première face dépliée est horizontale. */
export function angleDroitVue(G, arbre) { const [a, b] = arbre[0], [i, j] = G.F[b].filter((x) => G.F[a].includes(x)), d = V(G.S[j], G.S[i]); let az = (Math.atan2(d[2], d[0]) * 180) / Math.PI; while (az > 90) az -= 180; while (az <= -90) az += 180; return az; }
