// Instruments au TNI (En classe, et plus tard la projection du manuel) : règle graduée, équerre, compas, crayon, gomme, annuler, tout effacer.
// Barre discrète, cachée au départ : bouton « Instruments » ou touche O. Elle se place à gauche de la zone des exercices, qui se resserre :
// la barre ne recouvre ni la figure ni la consigne.
// Tout est mesuré dans le repère de la figure (data-ap de chaque SVG : 1 unité = 1 graduation de la règle) : la règle est à l'échelle (6 cm = 6),
// et les tracés restent à leur place quand la carte s'agrandit, se resserre ou passe à la correction.
// Règle, équerre : poignée ✥ pour déplacer, poignée ↻ pour tourner ; le crayon posé contre un bord trace le long de ce bord.
// Compas : pointe (déplace le compas en gardant l'écartement), mine (règle l'écartement, ou le reporte d'un point à un autre), tête (tourne et trace un arc) ; bouton « cercle ».
// Aimant léger (désactivable) : points de la figure, nœuds du quadrillage, directions des droites, graduations.
// Souris, doigt, stylet : événements « pointer », grosses poignées, tout se fait d'une seule main.
import { regleSvg, equerreSvg, instrument } from '../fig/instr.js';
import { add, sub, mul, dot, dist, unit, polaire, direction, distSeg } from '../fig/geom.js';

const NS = 'http://www.w3.org/2000/svg', COUL = '#1b3fa0', r2 = (v) => Math.round(v * 100) / 100, mod = (a, m) => ((a % m) + m) % m, ecartA = (a, b, m = 360) => { const d = mod(a - b, m); return Math.min(d, m - d); };
const fmt = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const ICO = {
  regle: '<svg viewBox="0 0 40 40"><rect x="3" y="14" width="34" height="12" rx="2" fill="#dbeaf8" stroke="#33475b" stroke-width="2"/><path d="M8 14v5M13 14v3M18 14v5M23 14v3M28 14v5M33 14v3" stroke="#33475b" stroke-width="2"/></svg>',
  equerre: '<svg viewBox="0 0 40 40"><path d="M6 6v28h28Z" fill="#cfe6f5" stroke="#33475b" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 28h6v6" fill="none" stroke="#d32f2f" stroke-width="2"/></svg>',
  compas: '<svg viewBox="0 0 40 40"><circle cx="20" cy="7" r="4" fill="#3f7f1f"/><path d="M20 10 10 34M20 10l10 24" stroke="#33475b" stroke-width="3" stroke-linecap="round"/></svg>',
  cercle: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#1b3fa0" stroke-width="3"/><circle cx="20" cy="20" r="2.5" fill="#33475b"/></svg>',
  crayon: '<svg viewBox="0 0 40 40"><path d="M8 32l3-9 17-17 6 6-17 17z" fill="#f2b632" stroke="#5b4a2f" stroke-width="2" stroke-linejoin="round"/><path d="M8 32l3-9 6 6z" fill="#f3d9b1"/><path d="M8 32l1.5-4.5 3 3z" fill="#222"/></svg>',
  gomme: '<svg viewBox="0 0 40 40"><path d="M6 26 22 10l12 12-10 10H14z" fill="#f4a9b8" stroke="#7a3446" stroke-width="2" stroke-linejoin="round"/><path d="M14 18l12 12" stroke="#7a3446" stroke-width="2"/><path d="M14 33h20" stroke="#7a3446" stroke-width="2"/></svg>',
  annuler: '<svg viewBox="0 0 40 40"><path d="M14 10 6 18l8 8" fill="none" stroke="#33475b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 18h16a9 9 0 0 1 0 18h-5" fill="none" stroke="#33475b" stroke-width="3.2" stroke-linecap="round"/></svg>',
  effacer: '<svg viewBox="0 0 40 40"><path d="M10 12h20l-2 23H12z" fill="#eee" stroke="#33475b" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 12h26M16 12V7h8v5" fill="none" stroke="#33475b" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  aimant: '<svg viewBox="0 0 40 40"><path d="M10 8v13a10 10 0 0 0 20 0V8h-6v13a4 4 0 0 1-8 0V8z" fill="#d32f2f" stroke="#7a1d1d" stroke-width="2" stroke-linejoin="round"/><path d="M10 8h6v5h-6zM24 8h6v5h-6z" fill="#e0e0e0" stroke="#7a1d1d" stroke-width="2"/></svg>',
  cacher: '<svg viewBox="0 0 40 40"><path d="M4 20s6-10 16-10 16 10 16 10-6 10-16 10S4 20 4 20z" fill="none" stroke="#33475b" stroke-width="2.6"/><circle cx="20" cy="20" r="5" fill="#33475b"/></svg>',
  fermer: '<svg viewBox="0 0 40 40"><path d="M11 11l18 18M29 11 11 29" stroke="#33475b" stroke-width="3.4" stroke-linecap="round"/></svg>',
};
const BOUTONS = [['regle', 'Règle'], ['equerre', 'Équerre'], ['compas', 'Compas'], ['cercle', 'Tracer le cercle entier'], ['crayon', 'Crayon'], ['gomme', 'Gomme'], ['annuler', 'Annuler le dernier tracé'], ['effacer', 'Tout effacer'], ['aimant', 'Aimant (points, droites, nœuds)'], ['cacher', 'Masquer mes tracés'], ['fermer', 'Ranger les instruments (O)']];

/** Boutons du TNI : au doigt ou au stylet, le bouton agit dès qu'on le relâche (après un tracé, le navigateur n'envoie pas toujours le « click ») ; souris et clavier : le « click ». */
export function appui(zone, f, sel) {
  let bas = null, fait = 0; const bt = (e) => e.target.closest(sel);
  zone.addEventListener('pointerdown', (e) => { bas = e.pointerType !== 'mouse' ? bt(e) : null; });
  zone.addEventListener('pointerup', (e) => { const x = bt(e); if (x && x === bas && !x.disabled) { fait = Date.now(); f(x); } bas = null; });
  zone.addEventListener('click', (e) => { const x = bt(e); if (x && !x.disabled && Date.now() - fait > 700) f(x); });
}
/** pcol(k) : la carte k ; actif() : la carte où agissent les instruments ; nb() : nombre de cartes. */
export function creerOutils({ pcol, actif, nb }) {
  const E = { ouvert: false, mode: null, aimant: true, T: [] };
  const neuf = () => ({ traits: [], hist: [], cache: false, sig: null, regle: null, equerre: null, compas: null, R: null });
  const t = (k) => (E.T[k] ??= neuf());
  let drag = null;

  /* ───────── Repère : figure de référence de la carte, unités ↔ pixels de la carte ───────── */
  function repere(k) {
    const col = pcol(k), C = col.getBoundingClientRect(), T = t(k), F = [...col.querySelectorAll('.tbox .fsvg')].filter((f) => f.getBoundingClientRect().width > 30), aire = (f) => { const b = f.getBoundingClientRect(); return b.width * b.height; };
    const f = F.find((x) => x.dataset.ap && x.dataset.ap === T.sig) || F.filter((x) => x.dataset.ap).sort((a, b) => aire(b) - aire(a))[0] || F.sort((a, b) => aire(b) - aire(a))[0];
    if (!f) { const kp = Math.max(24, C.width / 22); return { ox: C.width / 2, oy: C.height / 2, kp, ap: { p: [], s: [], g: 0 }, w: C.width, h: C.height }; }
    const b = f.getBoundingClientRect(), vb = f.viewBox.baseVal, s = Math.min(b.width / vb.width, b.height / vb.height), dx = (b.width - vb.width * s) / 2, dy = (b.height - vb.height * s) / 2;
    const ap = f.dataset.ap ? JSON.parse(f.dataset.ap) : { o: [0, vb.height], k: vb.width / 12, g: 0, p: [], s: [] }; if (!T.sig && f.dataset.ap) T.sig = f.dataset.ap;
    return { ox: b.left - C.left + dx + ap.o[0] * s, oy: b.top - C.top + dy + ap.o[1] * s, kp: ap.k * s, ap, w: C.width, h: C.height };
  }
  const px = (R, p) => [R.ox + p[0] * R.kp, R.oy - p[1] * R.kp], un = (R, q) => [(q[0] - R.ox) / R.kp, (R.oy - q[1]) / R.kp];
  const poignee = (R) => Math.max(22, Math.min(R.w, R.h) * 0.032), tol = (R) => Math.max(18, Math.min(R.w, R.h) * 0.025);
  const unite = (R) => (R.ap.u === 'carreau' ? 'carreaux' : 'cm');

  /* ───────── Aimant ───────── */
  const points = (k, R) => { const T = t(k), L = [...R.ap.p]; for (const s of T.traits) { if (s.t === 'seg') L.push(s.a, s.b); if (s.t === 'arc') L.push(s.o); } return L; };
  const directions = (k, R) => [...R.ap.s.map((s) => direction([s[0], s[1]], [s[2], s[3]])), ...t(k).traits.filter((s) => s.t === 'seg').map((s) => direction(s.a, s.b))];
  function aimante(k, R, q, sauf = null) {
    if (!E.aimant) return { q, ok: false }; const d = tol(R) / R.kp; let best = null;
    for (const p of points(k, R)) { if (sauf && dist(p, sauf) < 1e-6) continue; const e = dist(p, q); if (e < d && (!best || e < best.e)) best = { p, e }; }
    if (best) return { q: [...best.p], ok: true };
    if (R.ap.g) { const n = [Math.round(q[0]), Math.round(q[1])]; if (dist(n, q) < d * 0.8) return { q: n, ok: true }; }
    return { q, ok: false };
  }
  /** Angle d'un instrument tourné autour de o : passe par un point, suit une droite, l'autre instrument, ou un multiple de 15°. m : 180 (règle) ou 90 (équerre). */
  function aimanteAngle(k, R, o, a, m, pointeur, autre) {
    if (!E.aimant) return a;
    for (const p of points(k, R)) { const L = dist(o, p); if (L * R.kp < 40) continue; const b = direction(o, p); if (ecartA(a, b) * (Math.PI / 180) * L * R.kp < tol(R) && dist(pointeur, p) < L * 1.4) return b; }
    const C = [...directions(k, R), ...autre.map((x) => x.a)], s = 3.5; let best = null;
    for (const c of C) { const e = ecartA(a, c, m); if (e < s && (!best || e < best.e)) best = { e, v: a + (mod(c - a + m / 2, m) - m / 2) }; }
    if (best) return best.v; const q = Math.round(a / 15) * 15; return ecartA(a, q) < 2 ? q : a;
  }

  /* ───────── Bords sur lesquels le crayon glisse ───────── */
  function bords(T) {
    const B = []; if (T.regle) { const g = T.regle; B.push({ o: g.o, u: polaire([0, 0], 1, g.a), L: g.L, grad: true }); }
    if (T.equerre) { const g = T.equerre; B.push({ o: g.o, u: polaire([0, 0], 1, g.a), L: g.l1 }, { o: g.o, u: polaire([0, 0], 1, g.a - 90), L: g.l2 }); } return B;
  }
  function surBord(k, R, q) { let best = null; for (const b of bords(t(k))) { const d = distSeg(q, px(R, b.o), px(R, add(b.o, mul(b.u, b.L)))); if (d < Math.max(30, poignee(R) * 1.2) && (!best || d < best.d)) best = { d, b }; } return best?.b; }
  function lePos(k, R, b, q) {
    const u = un(R, q); let s = Math.max(0, Math.min(b.L, dot(sub(u, b.o), b.u)));
    if (E.aimant) { let pris = false; for (const p of points(k, R)) { const v = sub(p, b.o), l = dot(v, b.u); if (l < -1e-6 || l > b.L + 1e-6 || Math.abs(dot(v, [-b.u[1], b.u[0]])) > 0.04) continue; if (Math.abs(l - s) * R.kp < tol(R)) { s = l; pris = true; break; } } if (!pris) s = Math.round(s * 10) / 10; }
    return s;
  }

  /* ───────── Dessin ───────── */
  const svgTrait = (R, s, w, extra = '') => {
    if (s.t === 'seg') { const a = px(R, s.a), b = px(R, s.b); return `<line x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}" stroke="${COUL}" stroke-width="${w}" stroke-linecap="round"${extra}/>`; }
    if (s.t === 'path') return `<polyline points="${s.p.map((p) => px(R, p).map(r2).join(',')).join(' ')}" fill="none" stroke="${COUL}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
    const o = px(R, s.o), rr = s.r * R.kp, D = s.d1 - s.d0; if (Math.abs(D) >= 359.99) return `<circle cx="${r2(o[0])}" cy="${r2(o[1])}" r="${r2(rr)}" fill="none" stroke="${COUL}" stroke-width="${w}"${extra}/>`;
    const n = Math.max(2, Math.ceil(Math.abs(D) / 4)); return `<polyline points="${Array.from({ length: n + 1 }, (_, i) => px(R, polaire(s.o, s.r, s.d0 + (D * i) / n)).map(r2).join(',')).join(' ')}" fill="none" stroke="${COUL}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
  };
  const rond = (q, rr, h, txt, titre) => `<g class="ohd" data-h="${h}"><title>${titre}</title><circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="${r2(rr)}" fill="#fff" fill-opacity=".78" stroke="#1d5c2a" stroke-width="2.5"/><text x="${r2(q[0])}" y="${r2(q[1] + rr * 0.36)}" text-anchor="middle" font-size="${r2(rr * 1.05)}" fill="#1d5c2a">${txt}</text></g>`;
  /** Poignée de rotation : le plus loin possible du centre de rotation, mais toujours à l'écran (une règle peut dépasser de la carte). */
  function visible(R, hr, f, de, a) { for (let x = de; x >= a; x -= 0.2) { const q = f(x); if (q[0] > hr && q[0] < R.w - hr && q[1] > hr && q[1] < R.h - hr) return q; } return f(a); }
  /** Tête du compas : au-dessus du milieu des branches, du côté le plus haut, perpendiculaire à l'écartement. */
  function teteCompas(c) { const m = polaire(c.p, c.r, c.d), M = [(c.p[0] + m[0]) / 2, (c.p[1] + m[1]) / 2], hh = Math.max(2.2, Math.min(5, c.r * 0.75)), n = polaire([0, 0], 1, c.d + 90), s = n[1] < -1e-9 || (Math.abs(n[1]) <= 1e-9 && n[0] < 0) ? -1 : 1; return { m, h: Math.sqrt(hh * hh + (c.r * c.r) / 4), t: add(M, mul(n, s * hh)) }; }
  function rendreCarte(k) {
    const col = pcol(k); if (!col) return; let o = col.querySelector(':scope > .ovl');
    if (!o) { o = document.createElementNS(NS, 'svg'); o.setAttribute('class', 'ovl'); o.setAttribute('aria-hidden', 'true'); col.append(o); brancher(o, k); }
    const T = t(k), R = (T.R = repere(k)), on = E.ouvert && k === actif(), w = Math.max(3, Math.min(7, R.kp * 0.07)), hr = poignee(R);
    o.setAttribute('viewBox', `0 0 ${r2(R.w)} ${r2(R.h)}`); o.classList.toggle('dessin', on && !!E.mode); o.classList.toggle('gomme', on && E.mode === 'gomme');
    let h = `<rect class="ofond" data-h="fond" x="0" y="0" width="${r2(R.w)}" height="${r2(R.h)}" fill="transparent"/>`;
    if (!T.cache) h += `<g class="otraits">${T.traits.map((s) => svgTrait(R, s, w)).join('')}</g>`;
    if (on) {
      if (T.regle) { const g = T.regle, q = px(R, g.o), u = polaire([0, 0], 1, g.a), v = polaire([0, 0], 1, g.a - 90); h += `<g class="oins" data-h="r-corps" transform="translate(${r2(q[0])} ${r2(q[1])}) rotate(${r2(-g.a)})">${regleSvg(g.L, R.kp)}</g>${rond(px(R, add(add(g.o, mul(u, g.L / 2)), mul(v, 0.48))), hr, 'r-dep', '✥', 'Déplacer la règle')}${rond(visible(R, hr, (x) => px(R, add(add(g.o, mul(u, x)), mul(v, 0.48))), g.L - 0.4, g.L / 2 + 1.2), hr, 'r-rot', '↻', 'Tourner la règle')}`; }
      if (T.equerre) { const g = T.equerre, q = px(R, g.o), u = polaire([0, 0], 1, g.a), v = polaire([0, 0], 1, g.a - 90); h += `<g class="oins" data-h="e-corps" transform="translate(${r2(q[0])} ${r2(q[1])}) rotate(${r2(-g.a)})">${equerreSvg(g.l1, g.l2, R.kp)}</g>${rond(px(R, add(add(g.o, mul(u, g.l1 * 0.27)), mul(v, g.l2 * 0.27))), hr, 'e-dep', '✥', 'Déplacer l’équerre')}${rond(visible(R, hr, (x) => px(R, add(add(g.o, mul(u, x)), mul(v, Math.min(0.55, g.l2 * 0.12)))), g.l1 * 0.78, g.l1 * 0.45), hr, 'e-rot', '↻', 'Tourner l’équerre')}`; }
      if (T.compas) { const c = T.compas, z = teteCompas(c), X = (x) => r2(R.ox + x * R.kp), Y = (y) => r2(R.oy - y * R.kp), tq = px(R, z.t), m = px(R, z.m), p = px(R, c.p), tt = [Math.max(hr, Math.min(R.w - hr, tq[0])), Math.max(hr, Math.min(R.h - hr, tq[1]))];
        h += `<g class="oins ocomp">${instrument({ k: 'compas', p: c.p, m: z.m, h: z.h, t: z.t }, { P: (x) => x, X, Y, K: R.kp })}</g><text class="oouv" x="${r2(m[0] + hr * 1.1)}" y="${r2(m[1] + hr * 1.6)}" font-size="${r2(Math.max(18, hr * 0.85))}">${fmt(c.r)} ${unite(R)}</text>${rond(p, hr, 'c-p', '•', 'Pointe du compas : déplacer')}${rond(m, hr, 'c-m', '↔', 'Mine : écartement')}${rond(tt, hr, 'c-t', '↻', 'Tourner et tracer')}`; }
    }
    o.innerHTML = h;
  }
  const rendre = () => { for (let k = 0; k < nb(); k++) rendreCarte(k); };

  /* ───────── Gestes ───────── */
  function brancher(o, k) {
    o.addEventListener('pointerdown', (e) => {
      if (!E.ouvert || k !== actif() || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const T = t(k), R = T.R, B = o.getBoundingClientRect(), Q = (ev) => [ev.clientX - B.left, ev.clientY - B.top], q = Q(e), h = e.target.closest('[data-h]')?.dataset.h; if (!h) return;
      const manip = /-(dep|rot)$|^c-/.test(h); if (h === 'fond' && !E.mode) return;
      e.preventDefault(); e.stopPropagation(); o.setPointerCapture(e.pointerId);
      if (!manip && E.mode === 'gomme') { T.hist.push(T.traits.slice()); drag = { k: 'gomme', av: T.traits.length }; gommer(k, R, q); }
      else if (!manip && E.mode === 'crayon') { const b = surBord(k, R, q); T.hist.push(T.traits.slice()); if (b) { const s0 = lePos(k, R, b, q); drag = { k: 'bord', b, s0, tr: null }; } else drag = { k: 'main', tr: { t: 'path', p: [un(R, q)] }, last: q }; if (drag.tr) T.traits.push(drag.tr); }
      else if (h === 'r-corps' || h === 'r-dep') drag = { k: 'r-dep', u0: un(R, q), o0: T.regle.o };
      else if (h === 'e-corps' || h === 'e-dep') drag = { k: 'e-dep', u0: un(R, q), o0: T.equerre.o };
      else if (h === 'r-rot' || h === 'e-rot') { const g = h === 'r-rot' ? T.regle : T.equerre; drag = { k: h, off: direction(g.o, un(R, q)) - g.a }; }
      else if (h === 'c-p') drag = { k: 'c-p', u0: un(R, q), p0: T.compas.p };
      else if (h === 'c-m') drag = { k: 'c-m' };
      else if (h === 'c-t') { const c = T.compas; T.hist.push(T.traits.slice()); drag = { k: 'c-t', prev: direction(c.p, un(R, q)), cum: 0, d0: c.d, tr: null }; }
      else return;
      o.classList.add('actif');
    });
    o.addEventListener('pointermove', (e) => {
      if (!drag || k !== actif()) return; const T = t(k), R = T.R, B = o.getBoundingClientRect(), q = [e.clientX - B.left, e.clientY - B.top], u = un(R, q); e.preventDefault();
      if (drag.k === 'gomme') gommer(k, R, q);
      else if (drag.k === 'main') { if (dist(q, drag.last) > 2.5) { drag.tr.p.push(u); drag.last = q; } }
      else if (drag.k === 'bord') { const s1 = lePos(k, R, drag.b, q); if (Math.abs(s1 - drag.s0) > 0.05) { const a = add(drag.b.o, mul(drag.b.u, drag.s0)), b = add(drag.b.o, mul(drag.b.u, s1)); if (!drag.tr) { drag.tr = { t: 'seg', a, b }; T.traits.push(drag.tr); } else drag.tr.b = b; } }
      else if (drag.k === 'r-dep') T.regle.o = aimante(k, R, add(drag.o0, sub(u, drag.u0))).q;
      else if (drag.k === 'e-dep') { let n = add(drag.o0, sub(u, drag.u0)); const s = aimante(k, R, n); n = s.q; if (!s.ok && E.aimant && T.regle) { const g = T.regle, v = polaire([0, 0], 1, g.a), w = sub(n, g.o), l = dot(w, v), d = Math.abs(dot(w, [-v[1], v[0]])); if (d * R.kp < tol(R) && ecartA(T.equerre.a, g.a, 90) < 0.5) n = add(g.o, mul(v, l)); } T.equerre.o = n; }
      else if (drag.k === 'r-rot') T.regle.a = aimanteAngle(k, R, T.regle.o, direction(T.regle.o, u) - drag.off, 180, u, T.equerre ? [T.equerre] : []);
      else if (drag.k === 'e-rot') T.equerre.a = aimanteAngle(k, R, T.equerre.o, direction(T.equerre.o, u) - drag.off, 90, u, T.regle ? [T.regle] : []);
      else if (drag.k === 'c-p') T.compas.p = aimante(k, R, add(drag.p0, sub(u, drag.u0))).q;
      else if (drag.k === 'c-m') { const c = T.compas, s = aimante(k, R, u, c.p); let rr = dist(c.p, s.q); if (!s.ok && E.aimant) rr = Math.round(rr * 10) / 10; if (rr > 0.2) { c.r = rr; c.d = direction(c.p, s.q); } }
      else if (drag.k === 'c-t') { const c = T.compas, a = direction(c.p, u); let d = mod(a - drag.prev + 180, 360) - 180; drag.prev = a; drag.cum = Math.max(-360, Math.min(360, drag.cum + d)); c.d = drag.d0 + drag.cum; if (Math.abs(drag.cum) > 1) { if (!drag.tr) { drag.tr = { t: 'arc', o: [...c.p], r: c.r, d0: drag.d0, d1: c.d }; T.traits.push(drag.tr); } else drag.tr.d1 = c.d; } }
      rendreCarte(k);
    });
    const fin = () => {
      if (!drag) return; const T = t(k);
      if (drag.k === 'main' && drag.tr.p.length < 2) T.traits.pop();
      if (['main', 'bord', 'c-t'].includes(drag.k) && !drag.tr) T.hist.pop(); if (drag.k === 'gomme' && T.traits.length === drag.av) T.hist.pop();
      if (drag.k === 'c-t' && drag.tr && Math.abs(drag.tr.d1 - drag.tr.d0) < 3) { T.traits.splice(T.traits.indexOf(drag.tr), 1); T.hist.pop(); }
      drag = null; o.classList.remove('actif'); rendreCarte(k); maj();
    };
    o.addEventListener('pointerup', fin); o.addEventListener('pointercancel', fin); o.addEventListener('lostpointercapture', fin);
  }
  function gommer(k, R, q) {
    const T = t(k), d = Math.max(16, tol(R)), loin = (s) => {
      if (s.t === 'seg') return distSeg(q, px(R, s.a), px(R, s.b)); if (s.t === 'path') return Math.min(...s.p.map((p, i) => (i ? distSeg(q, px(R, s.p[i - 1]), px(R, p)) : dist(q, px(R, p)))));
      const o = px(R, s.o), e = Math.abs(dist(q, o) - s.r * R.kp); if (Math.abs(s.d1 - s.d0) >= 359.99) return e; const a = direction(s.o, un(R, q)), lo = Math.min(s.d0, s.d1), hi = Math.max(s.d0, s.d1); return mod(a - lo, 360) <= hi - lo ? e : Infinity;
    };
    const L = T.traits.filter((s) => loin(s) > d); if (L.length !== T.traits.length) { T.traits = L; rendreCarte(k); }
  }

  /* ───────── Barre ───────── */
  const barre = () => `<nav class="obar" aria-label="Instruments" hidden>${BOUTONS.map(([a, n]) => `<button type="button" class="obt" data-o="${a}" title="${n}" aria-label="${n}"${['regle', 'equerre', 'compas', 'crayon', 'gomme', 'aimant', 'cacher'].includes(a) ? ' aria-pressed="false"' : ''}>${ICO[a]}</button>`).join('')}</nav>`;
  function placer(T, nom, R) {
    const c = un(R, [R.w / 2, R.h / 2]), L = Math.max(5, Math.min(20, Math.floor((R.w * 0.62) / R.kp)));
    if (nom === 'regle') T.regle = { o: [c[0] - L / 2, c[1] - 1.2], a: 0, L };
    if (nom === 'equerre') { const l1 = Math.max(4, Math.min(10, Math.round((R.w * 0.3) / R.kp))), l2 = Math.max(3, Math.round(l1 * 0.62)); T.equerre = { o: [c[0] - l1 / 2, c[1] + l2 / 2], a: 0, l1, l2 }; }
    if (nom === 'compas') { const p = R.ap.p[0] || c; T.compas = { p: [...p], r: Math.max(1, Math.min(3, Math.round((R.h * 0.25) / R.kp))), d: 0 }; }
  }
  function maj() {
    const b = document.querySelector('.obar'); if (!b) return; const T = t(actif());
    const P = { regle: !!T.regle, equerre: !!T.equerre, compas: !!T.compas, crayon: E.mode === 'crayon', gomme: E.mode === 'gomme', aimant: E.aimant, cacher: T.cache };
    b.querySelectorAll('[data-o]').forEach((x) => { const a = x.dataset.o; if (a in P) x.setAttribute('aria-pressed', String(P[a])); if (a === 'cercle') x.hidden = !T.compas; if (a === 'annuler') x.disabled = !T.hist.length; if (a === 'effacer') x.disabled = !T.traits.length; });
    document.querySelector('[data-a="outils"]')?.setAttribute('aria-pressed', String(E.ouvert));
  }
  function agir(a) {
    const k = actif(), T = t(k), R = T.R || repere(k);
    if (a === 'fermer') return ouvrir(false);
    if (['regle', 'equerre', 'compas'].includes(a)) { if (T[a]) T[a] = null; else placer(T, a, R); }
    else if (a === 'crayon' || a === 'gomme') E.mode = E.mode === a ? null : a;
    else if (a === 'aimant') E.aimant = !E.aimant; else if (a === 'cacher') T.cache = !T.cache;
    else if (a === 'annuler') { if (T.hist.length) T.traits = T.hist.pop(); }
    else if (a === 'effacer') { if (T.traits.length) { T.hist.push(T.traits.slice()); T.traits = []; } }
    else if (a === 'cercle') { if (T.compas) { T.hist.push(T.traits.slice()); T.traits.push({ t: 'arc', o: [...T.compas.p], r: T.compas.r, d0: 0, d1: 360 }); } }
    rendreCarte(k); maj();
  }
  let surChange = () => {};
  function ouvrir(v = !E.ouvert) {
    E.ouvert = v; const b = document.querySelector('.obar'), f = document.querySelector('.ctni'); if (!b) return;
    b.hidden = !v; f.classList.toggle('outils', v); if (!v) E.mode = null; poser(); maj(); surChange();
  }
  /** La barre occupe la hauteur de la zone des exercices, à gauche ; la zone se resserre d'autant. */
  function poser() {
    const b = document.querySelector('.obar'), z = document.querySelector('.ctni .pcols'), f = document.querySelector('.ctni'); if (!b || !z || b.hidden) { f?.style.removeProperty('--obw'); return; }
    f.style.removeProperty('--obw'); const r = z.getBoundingClientRect(), F = f.getBoundingClientRect(); b.style.top = `${r.top - F.top}px`; b.style.height = `${r.height}px`; f.style.setProperty('--obw', `${b.getBoundingClientRect().width}px`);
  }
  return {
    E, t, barre, rendre, agir, ouvrir, poser, maj, repere,
    brancherBarre(root, cb = () => {}) {
      surChange = cb; const bar = root.querySelector('.obar'); if (!bar) return;
      appui(bar, (x) => agir(x.dataset.o), '[data-o]'); if (E.ouvert) { root.querySelector('.obar').hidden = false; root.querySelector('.ctni')?.classList.add('outils'); } maj(); },
    /** Écran suivant : tracés effacés, instruments rangés à leur place de départ. */
    reinit() { E.T = []; drag = null; },
    versPx: (k, p) => px(t(k).R, p), versU: (k, q) => un(t(k).R, q),
  };
}
