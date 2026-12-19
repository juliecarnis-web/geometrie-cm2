// Instruments dessinés à l'échelle de la figure (1 graduation = 1 unité = 1 cm). Les mêmes dessins servent à l'exemple guidé et aux instruments du TNI.
//   regle : { zero, vers, L, cote } · equerre : { s (sommet de l'angle droit), vers, cote, l1, l2 } · compas : { p (pointe), m (mine), h } · crayon : { p, dir }
import { add, sub, mul, unit, dist, milieu, direction } from './geom.js';
export const INSTR = ['regle', 'equerre', 'compas', 'crayon'];
const r = (v) => Math.round(v * 100) / 100;
/** Règle, zéro à l'origine, bord gradué vers le haut du dessin (y = 0), en pixels de dessin. */
export function regleSvg(L, K) {
  const h = 0.95 * K, g = 0.35 * K; let s = `<rect x="${-g}" y="0" width="${L * K + 2 * g}" height="${h}" rx="4" fill="#dbeaf8" fill-opacity=".82" stroke="#4a6b8c" stroke-width="1.6"/>`, d = '';
  for (let i = 0; i <= L * 10; i++) d += `M${r((i * K) / 10)} 0v${i % 10 ? (i % 5 ? 5 : 8) : 12}`;
  s += `<path d="${d}" stroke="#33475b" stroke-width="1"/>`; for (let i = 0; i <= L; i++) s += `<text x="${i * K}" y="${0.66 * K}" font-size="${0.32 * K}" text-anchor="middle" fill="#22303d">${i}</text>`;
  return s;
}
/** Équerre, sommet de l'angle droit à l'origine, côtés vers la droite (l1) et vers le bas du dessin (l2). */
export function equerreSvg(l1, l2, K) {
  const a = l1 * K, b = l2 * K, e = 0.62 * K, n = Math.hypot(a, b), m = 1 - e / b - (e * n) / (a * b), bx = a * m, by = b * (1 - e / a - (e * n) / (a * b)), ix = e, iy = e;
  return `<path fill-rule="evenodd" d="M0 0H${r(a)}L0 ${r(b)}Z${bx > ix + 4 && by > iy + 4 ? `M${ix} ${iy}V${r(by)}L${r(bx)} ${iy}Z` : ''}" fill="#cfe6f5" fill-opacity=".82" stroke="#3b6a8f" stroke-width="1.8" stroke-linejoin="round"/>`;
}
/** Lignes à éviter pour les noms des points, là où l'instrument est posé. */
export function encombrement(e, P) {
  if (e.k === 'compas') { const p = P(e.p), m = P(e.m), d = dist(p, m), h = e.h || Math.max(3.1, d * 1.15), M = milieu(p, m), t = [M[0], M[1] + Math.sqrt(Math.max(1, h * h - (d * d) / 4))]; return [[p, t], [m, t]]; }
  if (e.k === 'crayon') { const p = P(e.p), a = ((90 - (e.dir ?? 35)) * Math.PI) / 180; return [[p, [p[0] + 2 * Math.cos(a), p[1] + 2 * Math.sin(a)]]]; }
  const o = P(e.k === 'regle' ? e.zero : e.s), u = unit(sub(P(e.vers), o)), c = e.cote || 1, v = [u[1] * c, -u[0] * c], au = (x, y) => add(o, add(mul(u, x), mul(v, y)));
  if (e.k === 'regle') return [0.12, 0.4, 0.7, 0.9].map((y) => [au(-0.3, y), au((e.L || 8) + 0.3, y)]);
  const a = e.l1 || 4, b = e.l2 || 3; return [0.05, 0.3, 0.6].map((k) => [au(0, k * b), au(a * (1 - k), k * b)]).concat([[au(0.3, 0), au(0.3, b * 0.85)]]);
}
export function instrument(e, { P, X, Y, K }) {
  if (e.k === 'regle' || e.k === 'equerre') {
    const o = P(e.k === 'regle' ? e.zero : e.s), v = P(e.vers), a = -direction(o, v), c = e.cote || 1; // cote 1 : le corps est à droite en allant de o vers v ; −1 : à gauche
    return `<g class="instr" transform="translate(${X(o[0])} ${Y(o[1])}) rotate(${r(a)})${c < 0 ? (e.k === 'regle' ? ` translate(0 ${r(-0.95 * K)})` : ' scale(1 -1)') : ''}">${e.k === 'regle' ? (c < 0 ? regleDessus(e.L || 8, K) : regleSvg(e.L || 8, K)) : equerreSvg(e.l1 || 4, e.l2 || 3, K)}</g>`;
  }
  if (e.k === 'compas') {
    const p = P(e.p), m = P(e.m), d = dist(p, m), h = e.h || Math.max(3.1, d * 1.15), M = milieu(p, m), t = e.t || [M[0], M[1] + Math.sqrt(Math.max(1, h * h - (d * d) / 4))], s = (a, b, w, c) => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const v = add(m, mul(unit(sub(t, m)), 0.75)), q = add(p, mul(unit(sub(t, p)), 0.45));
    return `<g class="instr">${s(p, t, 2.2, '#555')}${s(q, t, 7, '#5f7f9c')}${s(v, t, 7, '#5f7f9c')}${s(m, v, 4.5, '#3f7f1f')}<path d="M${X(m[0])} ${Y(m[1])}l-2.5 -7h5z" fill="#222"/>${s(t, [t[0], t[1] + 0.55], 7, '#33475b')}<circle cx="${X(t[0])}" cy="${Y(t[1])}" r="9" fill="#3f7f1f" stroke="#23480f" stroke-width="1.5"/></g>`;
  }
  const p = P(e.p), a = e.dir ?? 35; // crayon
  return `<g class="instr" transform="translate(${X(p[0])} ${Y(p[1])}) rotate(${a})"><path d="M0 0L-6 -16H6Z" fill="#f3d9b1" stroke="#5b4a2f" stroke-width="1"/><path d="M0 0L-2.4 -6.5H2.4Z" fill="#222"/><rect x="-6" y="-78" width="12" height="62" fill="#f2b632" stroke="#8a6410" stroke-width="1"/><rect x="-6" y="-88" width="12" height="10" rx="3" fill="#e57373" stroke="#8c3b3b" stroke-width="1"/></g>`;
}
/** Règle posée au-dessus du trait : graduations sur le bord du bas. */
function regleDessus(L, K) {
  const h = 0.95 * K, g = 0.35 * K; let d = '', s = `<rect x="${-g}" y="0" width="${L * K + 2 * g}" height="${h}" rx="4" fill="#dbeaf8" fill-opacity=".82" stroke="#4a6b8c" stroke-width="1.6"/>`;
  for (let i = 0; i <= L * 10; i++) d += `M${r((i * K) / 10)} ${h}v${-(i % 10 ? (i % 5 ? 5 : 8) : 12)}`;
  s += `<path d="${d}" stroke="#33475b" stroke-width="1"/>`; for (let i = 0; i <= L; i++) s += `<text x="${i * K}" y="${0.5 * K}" font-size="${0.32 * K}" text-anchor="middle" fill="#22303d">${i}</text>`; return s;
}

