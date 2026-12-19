// Patrons. Un patron juste est obtenu en dépliant vraiment le solide (déplier) ; un patron faux est décrit face par face.
// Fiche : { t: 'patron', formes: [{ P: [[x, y], …] } | { o, r } | { o, r, a0, a1 } (secteur)], alt }
import { sub, add, mul, unit, perp, dot, polaire, rad } from './geom.js';
import { construire } from './solide.js';
const r = (v) => Math.round(v * 100) / 100, V = (a, b) => a.map((x, i) => x - b[i]), dot3 = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), n3 = (a) => Math.sqrt(dot3(a, a));
/** Déplie un polyèdre. arbre : [[face posée, face dépliée], …] à partir de la face 0 (ou de la première face citée). */
export function deplier(S, arbre) {
  const { S: s, F } = construire(S), plat = {}, d0 = arbre[0][0];
  const local = (f, a, b) => { const A = s[a], u = V(s[b], A), l = n3(u), e = u.map((x) => x / l); let w = null; for (const i of f) { const v = V(s[i], A), h = dot3(v, e), q = v.map((x, k) => x - h * e[k]); if (n3(q) > 1e-9) { w = q.map((x) => x / n3(q)); break; } } return Object.fromEntries(f.map((i) => { const v = V(s[i], A); return [i, [dot3(v, e), dot3(v, w)]]; })); };
  plat[d0] = local(F[d0], F[d0][0], F[d0][1]);
  for (const [p, c] of arbre) {
    const com = F[c].filter((i) => F[p].includes(i)); if (com.length !== 2) throw new Error(`faces ${p} et ${c} non voisines`);
    const [a, b] = com, L = local(F[c], a, b), A = plat[p][a], u = unit(sub(plat[p][b], A)); let w = perp(u); const autre = F[p].find((i) => !com.includes(i)); if (dot(sub(plat[p][autre], A), w) > 0) w = mul(w, -1); // de l'autre côté de l'arête commune
    plat[c] = Object.fromEntries(Object.entries(L).map(([i, [x, y]]) => [i, add(A, add(mul(u, x), mul(w, y)))]));
  }
  return F.map((f, k) => ({ P: f.map((i) => plat[k][i]) }));
}
/** Assemblage de rectangles : cases [colonne, ligne] ; largeurs des colonnes et hauteurs des lignes. */
export function rectangles(cases, lc, hl) { const x = (c) => lc.slice(0, c).reduce((a, b) => a + b, 0), y = (l) => -hl.slice(0, l).reduce((a, b) => a + b, 0); return cases.map(([c, l]) => ({ P: [[x(c), y(l)], [x(c + 1), y(l)], [x(c + 1), y(l + 1)], [x(c), y(l + 1)]] })); }
export const cubePatron = (cases, a = 1) => rectangles(cases, Array(6).fill(a), Array(6).fill(a));
/** Six carrés : est-ce un patron du cube ? On fait rouler le cube sur l'assemblage : chaque face doit être touchée une seule fois. */
export function estPatronCube(cases) {
  const T = new Set(cases.map(String)), neg = (v) => v.map((x) => -x), vu = new Map([[String(cases[0]), [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]]), file = [cases[0]];
  while (file.length) { const c = file.pop(), [n, x, y] = vu.get(String(c)); for (const [dx, dy, m] of [[1, 0, [x, neg(n), y]], [-1, 0, [neg(x), n, y]], [0, 1, [y, x, neg(n)]], [0, -1, [neg(y), x, n]]]) { const q = [c[0] + dx, c[1] + dy]; if (T.has(String(q)) && !vu.has(String(q))) { vu.set(String(q), m); file.push(q); } } }
  return cases.length === 6 && vu.size === 6 && new Set([...vu.values()].map((m) => String(m[0].map((v) => v + 0)))).size === 6;
}
/** Cylindre : le rectangle a pour longueur le tour du disque. ou : 'justes' (disques sur les deux longs côtés), 'meme' (du même côté), 'bouts' (sur les petits côtés). */
export function cylindrePatron(ray, h, ou = 'justes') {
  const L = 2 * Math.PI * ray, R = { P: [[0, 0], [L, 0], [L, h], [0, h]] };
  if (ou === 'bouts') return [R, { o: [-ray, h / 2], r: ray }, { o: [L + ray, h / 2], r: ray }];
  return [R, { o: [L * 0.3, h + ray], r: ray }, { o: [L * (ou === 'meme' ? 0.75 : 0.45), ou === 'meme' ? h + ray : -ray], r: ray }];
}
/** Cône : le secteur a pour arc le tour du disque. g : longueur du sommet au bord. */
export function conePatron(ray, g, disques = 1) { const a = (360 * ray) / g, S = { o: [0, 0], r: g, a0: -a / 2, a1: a / 2 }; return disques === 1 ? [S, { o: [g + ray, 0], r: ray }] : [S, { o: [g + ray, 0], r: ray }, { o: [-ray, 0], r: ray }]; }
export const contour = (f) => (f.P ? f.P : f.a0 === undefined ? Array.from({ length: 48 }, (_, i) => polaire(f.o, f.r, i * 7.5)) : [f.o, ...Array.from({ length: 41 }, (_, i) => polaire(f.o, f.r, f.a0 + ((f.a1 - f.a0) * i) / 40))]);
export function tourner(formes, d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)), t = ([x, y]) => [x * c - y * s, x * s + y * c]; return formes.map((f) => (f.P ? { P: f.P.map(t) } : { ...f, o: t(f.o), ...(f.a0 === undefined ? {} : { a0: f.a0 + d, a1: f.a1 + d }) })); }
const etendue = (formes) => { const T = formes.map(contour).flat(), x = T.map((p) => p[0]), y = T.map((p) => p[1]); return [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; };
/** Cadre commun à plusieurs patrons : ils sont tous dessinés à la même échelle. */
export const cadreCommun = (L) => L.map(etendue).reduce((a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1])]);
export function patronSvg(S) {
  if (!S.formes.length) { const [cw, ch] = S.cadre || [2, 2], K = 260 / Math.max(cw, ch), W = cw * K + 12, H = ch * K + 12; return `<svg class="fsvg pat" viewBox="0 0 ${r(W)} ${r(H)}" style="--u:${r(S.u || 5.2 * Math.min(1, W / H))};--r:${r(H / W)}" role="img" aria-label="${S.texte || 'Patron'}" xmlns="http://www.w3.org/2000/svg"><text x="${r(W / 2)}" y="${r(H / 2 + 14)}" font-size="40" font-weight="700" text-anchor="middle" fill="#1c1c1c">${S.texte || ''}</text></svg>`; } // « n’a pas de patron »
  const C = S.formes.map(contour), T = C.flat(), x0 = Math.min(...T.map((p) => p[0])), y1 = Math.max(...T.map((p) => p[1])), [w, h] = etendue(S.formes), [cw, ch] = S.cadre || [w, h], K = 260 / Math.max(cw, ch), W = cw * K + 12, H = ch * K + 12, dx = 6 + ((cw - w) * K) / 2, dy = 6 + ((ch - h) * K) / 2;
  const ap = S.quadrille ? ` data-ap='${JSON.stringify({ o: [r(dx - x0 * K), r(dy + y1 * K)], k: r(K), g: 1, p: [], s: [], u: 'carreau' })}'` : '';
  return `<svg class="fsvg pat"${ap} viewBox="0 0 ${r(W)} ${r(H)}" style="--u:${r(S.u || 5.2 * Math.min(1, W / H))};--r:${r(H / W)}" role="img" aria-label="${S.alt || 'Patron'}" xmlns="http://www.w3.org/2000/svg">${S.quadrille ? `<path d="${Array.from({ length: Math.round(cw) + 1 }, (_, i) => `M${r(6 + i * K)} 0V${r(H)}`).join('')}${Array.from({ length: Math.round(ch) + 1 }, (_, i) => `M0 ${r(6 + i * K)}H${r(W)}`).join('')}" stroke="#bcd3ee" stroke-width="1.6"/>` : ''}${C.map((P) => `<polygon points="${P.map((p) => `${r((p[0] - x0) * K + dx)},${r((y1 - p[1]) * K + dy)}`).join(' ')}" fill="${S.fond || '#fff'}" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>`).join('')}</svg>`;
}
/** Un assemblage de faces se replie-t-il exactement en ce solide ? On pose une face sur le solide, puis chaque voisine doit tomber sur la face voisine, sans en recouvrir une déjà prise. */
export function seReplie(formes, S) {
  const { S: s, F } = construire(S), P = formes.map((f) => f.P), e = 1e-4, eq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < e, d3 = (i, j) => n3(V(s[i], s[j])); if (P.some((p) => !p) || P.length !== F.length) return false;
  const va = (p, f) => p.length === f.length && p.every((a, i) => p.every((b, j) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - d3(f[i], f[j])) < 1e-3));
  for (const f0 of F) for (const sens of [1, -1]) for (let k = 0; k < f0.length; k++) {
    const m0 = f0.map((_, i) => f0[(k + sens * i + f0.length * 2) % f0.length]); if (!va(P[0], m0)) continue;
    const M = { 0: m0 }, pris = new Set([F.indexOf(f0)]), file = [0]; let ok = true;
    while (file.length && ok) { const i = file.pop(), p = P[i]; for (let a = 0; a < p.length && ok; a++) { const b = (a + 1) % p.length; for (let j = 0; j < P.length; j++) { if (j === i) continue; const q = P[j], u = q.findIndex((x) => eq(x, p[a])), v = q.findIndex((x) => eq(x, p[b])); if (u < 0 || v < 0) continue; const A = M[i][a], B = M[i][b], g = F.findIndex((f) => f.includes(A) && f.includes(B) && !(f.length === M[i].length && f.every((x) => M[i].includes(x)))), f = F[g]; if (M[j]) { if (M[j][u] !== A || M[j][v] !== B) ok = false; continue; } if (!f || pris.has(g) || f.length !== q.length) { ok = false; break; } const n = f.length, iA = f.indexOf(A), dir = f[(iA + 1) % n] === B ? 1 : -1, dq = (u + 1) % n === v ? 1 : -1, m = []; for (let t = 0; t < n; t++) m[(u + dq * t + n * 2) % n] = f[(iA + dir * t + n * 2) % n]; if (!va(q, m)) { ok = false; break; } M[j] = m; pris.add(g); file.push(j); } } }
    if (ok && pris.size === F.length) return true;
  }
  return false;
}
/** Les 35 assemblages de 6 carrés (à une rotation ou un retournement près) : 11 patrons du cube, 24 faux. */
let HEXA = null;
export function hexaminos() {
  if (HEXA) return HEXA; const canon = (c) => { const B = []; for (let f = 0; f < 8; f++) { let p = c.map(([x, y]) => (f & 4 ? [-x, y] : [x, y])); for (let k = 0; k < (f & 3); k++) p = p.map(([x, y]) => [-y, x]); const mx = Math.min(...p.map((q) => q[0])), my = Math.min(...p.map((q) => q[1])); B.push(JSON.stringify(p.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]))); } return B.sort()[0]; };
  let L = new Set(['[[0,0]]']); for (let k = 0; k < 5; k++) { const M = new Set(); for (const s of L) { const c = JSON.parse(s), T = new Set(c.map(String)); for (const [x, y] of c) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!T.has(String([x + a, y + b]))) M.add(canon([...c, [x + a, y + b]])); } L = M; }
  const A = [...L].sort().map((s) => JSON.parse(s)); HEXA = { justes: A.filter(estPatronCube), faux: A.filter((c) => !estPatronCube(c)) }; return HEXA;
}
