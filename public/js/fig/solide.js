// Solides en perspective. Les sommets sont calculés dans l'espace ; une arête est en pointillés quand les deux faces qu'elle borde sont cachées.
// Fiche : { t: 'solide', n: nature, base (nombre de côtés), dim: [largeur, hauteur, profondeur] ou [rayon, hauteur], pose: 'debout' | 'couche' | 'penche' | 'pointe',
//           az, el (vue), cache: false (arêtes cachées non dessinées), montre: { f: [], e: [], s: [] } (éléments colorés), jeu, sel }
import { distSeg } from './geom.js';
const R = (d) => (d * Math.PI) / 180, r = (v) => Math.round(v * 100) / 100;
const V = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const POLYEDRES = ['cube', 'pave', 'prisme', 'pyramide'];
export const NOMS = { cube: 'cube', pave: 'pavé droit', prisme: 'prisme droit', pyramide: 'pyramide', cylindre: 'cylindre', cone: 'cône', boule: 'boule' };
const DIM = { cube: [2.4, 2.4, 2.4], pave: [4, 2, 1.8], prisme: [1.5, 2.6], pyramide: [1.7, 2.8], cylindre: [1.1, 2.6], cone: [1.2, 2.8], boule: [1.5, 0] };

/** Sommets (dans l'espace, y vers le haut) et faces (listes de sommets, dans l'ordre du contour). Les bases sont les premières faces. */
export function construire({ n, base = 4, dim }) {
  const d = dim || DIM[n];
  if (n === 'cube' || n === 'pave') {
    const [l, h, p] = d, S = []; for (const y of [0, h]) for (const [x, z] of [[0, 0], [l, 0], [l, p], [0, p]]) S.push([x - l / 2, y - h / 2, z - p / 2]);
    return { S, F: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] };
  }
  const [ray, h] = d, tour = Array.from({ length: base }, (_, i) => { const a = R(90 + (360 * (i + 0.5)) / base); return [ray * Math.cos(a), ray * Math.sin(a)]; });
  if (n === 'prisme') { const S = [...tour.map(([x, z]) => [x, -h / 2, z]), ...tour.map(([x, z]) => [x, h / 2, z])]; return { S, F: [tour.map((_, i) => i), tour.map((_, i) => i + base), ...tour.map((_, i) => [i, (i + 1) % base, ((i + 1) % base) + base, i + base])] }; }
  if (n === 'pyramide') { const S = [...tour.map(([x, z]) => [x, -h / 2, z]), [0, h / 2, 0]]; return { S, F: [tour.map((_, i) => i), ...tour.map((_, i) => [i, (i + 1) % base, base])] }; }
  throw new Error(`pas un polyèdre : ${n}`);
}
export function aretes(F) { const M = new Map(); F.forEach((f, k) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], c = a < b ? `${a}-${b}` : `${b}-${a}`; if (!M.has(c)) M.set(c, { a: Math.min(a, b), b: Math.max(a, b), f: [] }); M.get(c).f.push(k); })); return [...M.values()]; }
/** Nombres de faces planes, surfaces courbes, arêtes, sommets. */
export function compte(S) {
  if (POLYEDRES.includes(S.n)) { const { S: s, F } = construire(S); return { faces: F.length, courbes: 0, aretes: aretes(F).length, sommets: s.length }; }
  return { cylindre: { faces: 2, courbes: 1, aretes: 0, sommets: 0 }, cone: { faces: 1, courbes: 1, aretes: 0, sommets: 1 }, boule: { faces: 0, courbes: 1, aretes: 0, sommets: 0 } }[S.n];
}
const tourne = (p, axe, d) => { const c = Math.cos(R(d)), s = Math.sin(R(d)), [x, y, z] = p; return axe === 'x' ? [x, y * c - z * s, y * s + z * c] : axe === 'y' ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z]; };
const POSES = { debout: (p) => p, couche: (p) => tourne(p, 'z', 90), penche: (p) => tourne(p, 'z', 38), pointe: (p) => tourne(p, 'z', 180) };
/** Projection : cavalière (cube et pavé debout, comme dans les fiches), sinon vue orthogonale (az : on tourne autour, el : on regarde d'un peu plus haut). */
function vue(S) {
  const pose = POSES[S.pose || 'debout'];
  if ((S.n === 'cube' || S.n === 'pave') && (S.pose || 'debout') === 'debout' && S.az === undefined) { const k = 0.52, c = Math.cos(R(42)) * k, s = Math.sin(R(42)) * k; return { p: ([x, y, z]) => [x + z * c, y + z * s], vers: [c, s, -1], pose }; }
  const el = S.el ?? 18, az = S.az ?? (POLYEDRES.includes(S.n) ? meilleurAngle(S, pose, el) : (S.pose || 'debout') === 'debout' ? 0 : 35), T = (p) => tourne(tourne(p, 'y', az), 'x', -el);
  return { p: (p) => { const q = T(p); return [q[0], q[1]]; }, vers: tourne(tourne([0, 0, -1], 'x', el), 'y', -az), pose };
}
/** Angle de vue le plus lisible : aucun sommet sur un autre sommet ni sur une arête qui ne le touche pas. */
const ANGLES = new Map();
export function lisibilite(S, pose, az, el) {
  const { S: s, F } = construire(S), P = s.map(pose).map((v) => { const q = tourne(tourne(v, 'y', az), 'x', -el); return [q[0], q[1]]; }), E = aretes(F); let m = Infinity;
  P.forEach((a, i) => { P.forEach((b, j) => { if (j > i) m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1])); }); for (const e of E) if (e.a !== i && e.b !== i) m = Math.min(m, 1.6 * distSeg(a, P[e.a], P[e.b])); });
  return m;
}
function meilleurAngle(S, pose, el) {
  const cle = JSON.stringify([S.n, S.base, S.dim, S.pose, el]); if (ANGLES.has(cle)) return ANGLES.get(cle);
  const cou = S.n === 'pyramide' && S.pose && S.pose !== 'debout'; // pyramide couchée : on ne la regarde pas par sa base
  let best = [0, -9]; for (let az = cou ? -70 : 8; az <= (cou ? -14 : 82); az += 2) { const m = lisibilite(S, pose, az, el) - Math.abs(Math.abs(az) - 24) * 0.001; if (m > best[1] + 1e-9) best = [az, m]; } ANGLES.set(cle, best[0]); return best[0];
}
const coque = (P) => { const L = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), demi = (Q) => { const H = []; for (const p of Q) { while (H.length > 1 && (H.at(-1)[0] - H.at(-2)[0]) * (p[1] - H.at(-2)[1]) - (H.at(-1)[1] - H.at(-2)[1]) * (p[0] - H.at(-2)[0]) <= 0) H.pop(); H.push(p); } return H.slice(0, -1); }; return [...demi(L), ...demi(L.reverse())]; };

/** Dessin plat : { faces: [{ id, P, vue }], aretes: [{ id, P: [p, q], vue }], sommets: [{ id, p, vue }], courbes: [{ P, vue }], fond } */
export function projeter(S) {
  const { p, vers, pose } = vue(S);
  if (POLYEDRES.includes(S.n)) {
    const { S: s0, F } = construire(S), s = s0.map(pose), c = [0, 1, 2].map((k) => s.reduce((a, v) => a + v[k], 0) / s.length), P = s.map(p);
    const vis = F.map((f) => { let nrm = vec(V(s[f[1]], s[f[0]]), V(s[f[2]], s[f[0]])); if (dot(nrm, V(s[f[0]], c)) < 0) nrm = nrm.map((x) => -x); return dot(nrm, vers) > 1e-9; });
    const E = aretes(F).map((e) => ({ id: `e${e.a}-${e.b}`, P: [P[e.a], P[e.b]], vue: e.f.some((k) => vis[k]) }));
    return { faces: F.map((f, k) => ({ id: `f${k}`, P: f.map((i) => P[i]), vue: vis[k] })), aretes: E, sommets: P.map((q, i) => ({ id: `s${i}`, p: q, vue: F.some((f, k) => vis[k] && f.includes(i)) })), courbes: [] };
  }
  const N = 120, [ray, h] = S.dim || DIM[S.n], q = (v) => p(pose(v)), nv = (v) => dot(pose(v), vers), cer = (y, ra = ray) => Array.from({ length: N + 1 }, (_, i) => { const a = (2 * Math.PI * i) / N; return { v: [ra * Math.cos(a), y, ra * Math.sin(a)], n: [Math.cos(a), 0, Math.sin(a)] }; });
  const morceaux = (C, f) => { const out = []; let cur = null; C.forEach((c, i) => { if (!i) return; const v = f(C[i - 1], c); if (!cur || cur.vue !== v) { cur = { vue: v, P: [q(C[i - 1].v)] }; out.push(cur); } cur.P.push(q(c.v)); }); return out; };
  if (S.n === 'boule') { const e = { vue: true, P: Array.from({ length: N + 1 }, (_, i) => [ray * Math.cos((2 * Math.PI * i) / N), ray * Math.sin((2 * Math.PI * i) / N)]) }; return { faces: [], aretes: [], sommets: [], fond: e.P, courbes: [e, ...morceaux(cer(0), (a, b) => nv(a.v) + nv(b.v) > 0)] }; }
  const haut = cer(h / 2), bas = cer(-h / 2), capH = nv([0, 1, 0]) > 1e-9, capB = !capH;
  if (S.n === 'cylindre') {
    const t = []; for (let i = 1; i <= N; i++) if (nv(bas[i - 1].n) * nv(bas[i].n) <= 0 && nv(bas[i].n) !== 0) t.push(i);
    return { faces: [{ id: 'f0', P: bas.map((c) => q(c.v)), vue: capB }, { id: 'f1', P: haut.map((c) => q(c.v)), vue: capH }], aretes: [], sommets: [], fond: coque([...haut, ...bas].map((c) => q(c.v))),
      courbes: [...morceaux(bas, (a, b) => capB || nv(a.n) + nv(b.n) > 0), ...morceaux(haut, (a, b) => capH || nv(a.n) + nv(b.n) > 0), ...t.slice(0, 2).map((i) => ({ vue: true, P: [q(bas[i].v), q(haut[i].v)] }))] };
  }
  const som = [0, h / 2, 0], ns = (c) => [c.n[0] * h, ray, c.n[2] * h], t = []; for (let i = 1; i <= N; i++) if (nv(ns(bas[i - 1])) * nv(ns(bas[i])) <= 0 && nv(ns(bas[i])) !== 0) t.push(i);
  const capV = nv([0, -1, 0]) > 1e-9;
  return { faces: [{ id: 'f0', P: bas.map((c) => q(c.v)), vue: capV }], aretes: [], sommets: [{ id: 's0', p: q(som), vue: true }], fond: coque([...bas.map((c) => q(c.v)), q(som)]), courbes: [...morceaux(bas, (a, b) => capV || nv(ns(a)) + nv(ns(b)) > 0), ...t.slice(0, 2).map((i) => ({ vue: true, P: [q(bas[i].v), q(som)] }))] };
}
export function solideSvg(S) {
  const G = projeter(S), K = 60, m = S.jeu ? 0.42 : 0.2, T = [...G.faces.flatMap((f) => f.P), ...(G.fond || []), ...G.sommets.map((s) => s.p)], x = T.map((q) => q[0]), y = T.map((q) => q[1]), x0 = Math.min(...x) - m, y1 = Math.max(...y) + m, W = Math.max(...x) + m - x0, H = y1 - Math.min(...y) + m;
  const X = (q) => `${r((q[0] - x0) * K)},${r((y1 - q[1]) * K)}`, L = (P) => P.map(X).join(' '), M = S.montre || {}, on = (k, id) => M[k] === 'tout' || M[k]?.includes?.(id), ep = Math.max(2.2, W * K * 0.0085), o = [], tr = `stroke-linecap="round" stroke-linejoin="round"`;
  if (G.fond) o.push(`<polygon points="${L(G.fond)}" fill="${M.c ? '#cfe6bf' : '#f4f8ef'}"/>`);
  for (const f of G.faces.filter((f) => !f.vue && on('f', f.id))) o.push(`<polygon points="${L(f.P)}" fill="#f5c977" fill-opacity=".55"/>`);
  for (const f of G.faces.filter((f) => f.vue)) o.push(`<polygon points="${L(f.P)}" fill="${on('f', f.id) ? '#a9d18e' : '#f4f8ef'}" fill-opacity="${M.f ? 0.72 : G.fond ? 1 : 0.8}"/>`);
  const trait = (e, c = '#2b2b2b', w = ep) => `<polyline points="${L(e.P)}" fill="none" stroke="${c}" stroke-width="${r(w)}" ${tr}${e.vue ? '' : ` stroke-dasharray="${r(ep * 2.6)} ${r(ep * 2.4)}"`}/>`;
  for (const e of [...G.aretes, ...G.courbes].sort((a, b) => a.vue - b.vue)) if (e.vue || S.cache !== false || on('e', e.id)) o.push(on('e', e.id) ? trait(e, '#3f7f1f', ep * 2) : trait(e));
  for (const s of G.sommets) if (on('s', s.id) && (s.vue || S.cache !== false)) o.push(`<circle cx="${X(s.p).split(',')[0]}" cy="${X(s.p).split(',')[1]}" r="${r(ep * 2.6)}" fill="${s.vue ? '#3f7f1f' : '#fff'}" stroke="#3f7f1f" stroke-width="${r(ep * 0.9)}"/>`);
  if (S.jeu) { // zones à choisir : les faces visibles, puis les arêtes, puis les sommets (les plus petits au-dessus)
    const g = (id, lab, svg) => o.push(`<g class="cib${S.sel === id ? ' sel' : ''}" data-cib="${id}" role="button" tabindex="0" aria-pressed="${S.sel === id}" aria-label="${lab}">${svg}</g>`), ici = { face: 0, arête: 0, sommet: 0 }, nom = (k) => `${k} ${(ici[k] += 1)}`;
    for (const f of G.faces.filter((f) => f.vue)) g(f.id, nom('face'), `<polygon class="plein" points="${L(f.P)}"/>`);
    for (const e of G.aretes.filter((e) => e.vue || S.cache !== false)) g(e.id, nom('arête'), `<polyline points="${L(e.P)}" stroke-width="${r(0.3 * K)}" fill="none"/>`);
    for (const s of G.sommets.filter((e) => e.vue || S.cache !== false)) { const [cx, cy] = X(s.p).split(','); g(s.id, nom('sommet'), `<circle cx="${cx}" cy="${cy}" r="${r(0.27 * K)}"/>`); }
  }
  return `<svg class="fsvg sol3${S.jeu ? ' jeu' : ''}" viewBox="0 0 ${r(W * K)} ${r(H * K)}" style="--u:${r(W * 1.35)};--r:${r(H / W)}" role="img" aria-label="${S.alt || NOMS[S.n]}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
}
