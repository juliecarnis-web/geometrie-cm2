// Figures planes : un seul rendu pour les leçons, les exercices, les QCM, le TNI, les fiches et les BEX.
// fond: 'points' (points tous les centimètres) ; leve : graine d'un dessin à main levée (traits tremblés) ; sel : élément(s) choisi(s).
// Figure : { t: 'plan', box: [x0, y0, x1, y1], pts: { A: [x, y] }, els: [...], grille, muets: ['X'] (points sans nom), lab: { A: 'n' } (place imposée) }
//   unité : 1 = 1 cm (ou 1 carreau avec grille) ; y vers le haut ; un point est désigné par son nom ou par ses coordonnées.
// Éléments : seg, droite, demi, poly, cercle, arc, droit (angle droit), angle, eg (longueurs égales), txt, axe ; instruments : regle, equerre, compas, crayon.
//   id : élément que l'élève peut choisir (jeu) ; c : couleur ; w : épaisseur ; dash : pointillés.
import { add, sub, mul, unit, perp, dist, distSeg, milieu, direction, polaire, couperCadre, cross } from './geom.js';
import { instrument, encombrement, INSTR } from './instr.js';

export const K = 40; // pixels de dessin par unité
export const COUL = { trait: '#2b2b2b', point: '#2346c4', droit: '#d32f2f', axe: '#d32f2f', trace: '#3f7f1f', aide: '#8a8a8a', grille: '#bcd3ee', aigu: '#3f8f2c', obtus: '#d32f2f', ad: '#d9730d' };
const r = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function planSvg(F) {
  const pts = F.pts || {}, els = F.els || [], muets = F.muets || [], P = (p) => (typeof p === 'string' ? pts[p] : p);
  const box = F.box || cadreAuto(F), [x0, y0, x1, y1] = box, W = x1 - x0, H = y1 - y0, X = (x) => r((x - x0) * K), Y = (y) => r((y1 - y) * K);
  const fs = F.fs || Math.min(0.85, Math.max(0.5, W * 0.048)), ep = F.ep || Math.max(2, W * K * 0.0052); // texte et traits suivent la largeur : lisibles sur un téléphone
  const bas = [], traits = [], marques = [], haut = [], cibles = [], obst = [], rects = [];
  let g = (F.leve || 1) * 48271 % 2147483647; const alea = () => ((g = (g * 48271) % 2147483647) / 2147483647) - 0.5, estSel = (id) => (Array.isArray(F.sel) ? F.sel.includes(id) : F.sel === id);
  const ligne = (a, b, e = {}) => F.leve && !e.net ? tremble(a, b, e) : `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${e.c || COUL.trait}" stroke-width="${r(ep * (e.w || 1))}" stroke-linecap="round"${e.dash ? ` stroke-dasharray="${e.dash === true ? `${r(ep * 3.4)} ${r(ep * 2.6)}` : e.dash}"` : ''}/>`;
  const tremble = (a, b, e) => { const u = sub(b, a), l = Math.hypot(...u), v = [-u[1] / l, u[0] / l], d = Math.min(0.11, l * 0.035), p = (k, m) => [a[0] + u[0] * k + v[0] * m, a[1] + u[1] * k + v[1] * m], q = [p(0.28, alea() * d * 2.4), p(0.68, alea() * d * 2.4)], x = (c) => `${X(c[0])} ${Y(c[1])}`; return `<path d="M${x(p(-0.012, alea() * d))}C${x(q[0])} ${x(q[1])} ${x(p(1.012, alea() * d))}" fill="none" stroke="${e.c || COUL.trait}" stroke-width="${r(ep * (e.w || 1) * 1.1)}" stroke-linecap="round"/>`; };
  const cible = (id, lab, svg) => { if (F.jeu && id) cibles.push(`<g class="cib${estSel(id) ? ' sel' : ''}" data-cib="${esc(id)}" role="button" tabindex="0" aria-pressed="${estSel(id)}" aria-label="${esc(lab)}">${svg}</g>`); };
  const boite = (c, t, f = fs) => { const w = (String(t).length * 0.62 * f) / 2 + 0.04, h = f * 0.5; return [c[0] - w, c[1] - h, c[0] + w, c[1] + h]; };
  const texte = (c, t, { f = fs, coul = '#1c1c1c', cls = '' } = {}) => `<text x="${X(c[0])}" y="${r((y1 - c[1]) * K + f * K * 0.35)}" font-size="${r(f * K)}" fill="${coul}" text-anchor="middle" class="${cls}">${esc(t)}</text>`;
  if (F.grille) { const g = []; for (let x = Math.ceil(x0); x <= x1; x++) g.push(`M${X(x)} 0V${r(H * K)}`); for (let y = Math.ceil(y0); y <= y1; y++) g.push(`M0 ${Y(y)}H${r(W * K)}`); bas.push(`<path d="${g.join('')}" stroke="${COUL.grille}" stroke-width="${r(ep * 0.55)}" fill="none"/>`); }

  if (F.fond === 'points') for (let x = Math.ceil(x0); x <= x1; x++) for (let y = Math.ceil(y0); y <= y1; y++) bas.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r(ep * 0.62)}" fill="#b9bec8"/>`);
  const noms = []; // textes à placer une fois tous les traits connus
  for (const e of els) {
    if (INSTR.includes(e.k)) { haut.push(instrument(e, { P, X, Y, K, ep })); if (!e.libre) obst.push(...encombrement(e, P)); continue; }
    if (e.k === 'seg' || e.k === 'droite' || e.k === 'demi' || e.k === 'axe') {
      const a = P(e.a), b = P(e.b), m = 0.12, [p, q] = e.k === 'seg' ? [a, b] : couperCadre(a, b, [x0 + m, y0 + m, x1 - m, y1 - m], e.k === 'demi');
      const o = e.k === 'axe' ? { c: COUL.axe, dash: true, ...e } : e;
      traits.push(ligne(p, q, o)); obst.push([p, q]);
      cible(e.id, e.dit || '', `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke-width="${r(0.62 * K)}"/>`);
      if (e.nom) noms.push({ t: e.nom, p, q, bout: e.bout ?? 0.9, cote: e.cote, coul: e.c });
    } else if (e.k === 'poly') {
      const L = e.p.map(P); bas.push(e.fill ? `<polygon points="${L.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="${e.fill}"/>` : '');
      traits.push(`<polygon points="${L.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="${e.c || COUL.trait}" stroke-width="${r(ep * (e.w || 1))}" stroke-linejoin="round"/>`); L.forEach((p, i) => obst.push([p, L[(i + 1) % L.length]]));
    } else if (e.k === 'cercle' || e.k === 'arc') {
      const o = P(e.o), R = e.r ?? dist(o, P(e.par)), a0 = e.k === 'arc' ? e.a0 : 0, a1 = e.k === 'arc' ? e.a1 : 360, n = 36, L = Array.from({ length: n + 1 }, (_, i) => polaire(o, R, a0 + ((a1 - a0) * i) / n));
      if (e.k === 'cercle') traits.push(`<circle cx="${X(o[0])}" cy="${Y(o[1])}" r="${r(R * K)}" fill="${e.fill || 'none'}" stroke="${e.c || COUL.trait}" stroke-width="${r(ep * (e.w || 1))}"${e.dash ? ` stroke-dasharray="${r(ep * 3.4)} ${r(ep * 2.6)}"` : ''}/>`);
      else traits.push(`<path d="M${X(L[0][0])} ${Y(L[0][1])}A${r(R * K)} ${r(R * K)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${X(L[n][0])} ${Y(L[n][1])}" fill="none" stroke="${e.c || COUL.trait}" stroke-width="${r(ep * (e.w || 1))}" stroke-linecap="round"/>`);
      for (let i = 0; i < n; i++) obst.push([L[i], L[i + 1]]);
    } else if (e.k === 'droit') {
      const s = P(e.s), d = e.d || Math.max(0.34, fs * 0.62), u = mul(unit(sub(P(e.a), s)), d), v = mul(unit(sub(P(e.b), s)), d), a = add(s, u), b = add(s, v), c = add(a, v);
      marques.push(`<path d="M${X(a[0])} ${Y(a[1])}L${X(c[0])} ${Y(c[1])}L${X(b[0])} ${Y(b[1])}" fill="none" stroke="${e.c || COUL.droit}" stroke-width="${r(ep * 0.95)}" stroke-linejoin="round"/>`); obst.push([a, c], [c, b]);
    } else if (e.k === 'angle') {
      const s = P(e.s), R = e.r || Math.max(0.7, fs * 1.35); let a0 = direction(s, P(e.a)), a1 = direction(s, P(e.b)); let d = ((a1 - a0) % 360 + 360) % 360; if (d > 180) { a0 = a1; d = 360 - d; } a1 = a0 + d;
      const p = polaire(s, R, a0), q = polaire(s, R, a1), c = e.c || COUL.aigu;
      if (!e.cache) bas.push(`<path d="M${X(s[0])} ${Y(s[1])}L${X(p[0])} ${Y(p[1])}A${r(R * K)} ${r(R * K)} 0 0 0 ${X(q[0])} ${Y(q[1])}Z" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="${r(ep * 0.8)}"/>`); if (!e.cache) obst.push([p, q]);
      if (e.txt) { const m = polaire(s, e.td || R + fs * 0.95, a0 + d / 2); noms.push({ t: e.txt, fixe: m }); }
      cible(e.id, e.dit || '', `<path class="plein" d="M${X(s[0])} ${Y(s[1])}L${X(p[0])} ${Y(p[1])}A${r(R * K)} ${r(R * K)} 0 0 0 ${X(q[0])} ${Y(q[1])}Z"/>`);
    } else if (e.k === 'eg') {
      const a = P(e.a), b = P(e.b), u = unit(sub(b, a)), n = e.n || 1, h = fs * 0.34, v = add(mul(perp(u), h), mul(u, h * 0.45)), m = milieu(a, b);
      for (let i = 0; i < n; i++) { const c = add(m, mul(u, (i - (n - 1) / 2) * fs * 0.28)); marques.push(ligne(sub(c, v), add(c, v), { c: e.c || COUL.point, w: 0.9 })); }
      obst.push([sub(m, v), add(m, v)]);
    } else if (e.k === 'par') { // côtés parallèles : un ou deux chevrons dans le sens du trait
      const a = P(e.a), b = P(e.b), u = unit(sub(b, a)), v = perp(u), n = e.n || 1, h = fs * 0.3, m = add(milieu(a, b), mul(u, (e.d || 0) * dist(a, b)));
      for (let i = 0; i < n; i++) { const c = add(m, mul(u, (i - (n - 1) / 2) * fs * 0.34)); marques.push(`<path d="M${X(c[0] - u[0] * h + v[0] * h)} ${Y(c[1] - u[1] * h + v[1] * h)}L${X(c[0])} ${Y(c[1])}L${X(c[0] - u[0] * h - v[0] * h)} ${Y(c[1] - u[1] * h - v[1] * h)}" fill="none" stroke="${e.c || '#3f7f1f'}" stroke-width="${r(ep * 0.95)}" stroke-linecap="round" stroke-linejoin="round"/>`); } obst.push([sub(m, v), add(m, v)].map((x) => add(m, mul(sub(x, m), h))));
    } else if (e.k === 'txt') { const c = P(e.p); marques.push(texte(c, e.t, { f: (e.f || 1) * fs, coul: e.c })); rects.push(boite(c, e.t, (e.f || 1) * fs)); } else throw new Error(`élément inconnu : ${e.k}`);
  }
  // Noms : la place la plus libre autour du point ou de la droite (jamais sur un trait, ni hors du cadre).
  const cout = (c, t, f, sauf = null) => {
    const B = boite(c, t, f), hw = (B[2] - B[0]) / 2, hh = (B[3] - B[1]) / 2; let s = 0;
    for (const [a, b] of obst) if (a !== sauf) { const d = ecart(c, hw, hh, a, b); if (d < 0.03) s += 60; else if (d < 0.14) s += 8 * (0.14 - d) / 0.14; }
    for (const q of rects) if (B[0] < q[2] && B[2] > q[0] && B[1] < q[3] && B[3] > q[1]) s += 80;
    if (B[0] < x0 + 0.04 || B[2] > x1 - 0.04 || B[1] < y0 + 0.04 || B[3] > y1 - 0.04) s += 200; return s;
  };
  const DIR = { ne: [1, 1], n: [0, 1.25], no: [-1, 1], e: [1.25, 0], o: [-1.25, 0], se: [1, -1], s: [0, -1.25], so: [-1, -1] }, tp = fs * 0.2, conflits = [];
  const aff = Object.keys(pts).filter((n) => !muets.includes(n));
  for (const n of aff) { const p = pts[n]; rects.push([p[0] - tp, p[1] - tp, p[0] + tp, p[1] + tp]); }
  for (const n of aff) {
    const p = pts[n]; let best = null;
    for (const [d, v] of Object.entries(DIR)) { if (F.lab?.[n] && F.lab[n] !== d) continue; for (const k of [0.6, 0.78, 0.98]) { const c = add(p, mul(v, fs * k)), s = cout(c, n, fs) + (k - 0.6) * 6; if (!best || s < best.s - 1e-6) best = { s, c }; } }
    rects.push(boite(best.c, n)); if (best.s >= 60) conflits.push(n);
    const g = `M${X(p[0] - tp)} ${Y(p[1] - tp)}L${X(p[0] + tp)} ${Y(p[1] + tp)}M${X(p[0] - tp)} ${Y(p[1] + tp)}L${X(p[0] + tp)} ${Y(p[1] - tp)}`;
    haut.unshift(`<path d="${g}" stroke="${F.cpt?.[n] || COUL.point}" stroke-width="${r(ep * 1.05)}" stroke-linecap="round"/>${texte(best.c, n, { coul: F.cpt?.[n] || COUL.point, cls: 'nom' })}`);
    cible(`p:${n}`, `point ${n}`, `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${r(0.5 * K)}"/>`);
  }
  for (const m of noms) {
    if (m.fixe) { rects.push(boite(m.fixe, m.t)); if (cout(m.fixe, m.t, fs) >= 140) conflits.push(m.t); marques.push(texte(m.fixe, m.t)); continue; }
    let best = null; const u = unit(sub(m.q, m.p)), L = dist(m.p, m.q);
    for (const b of [m.bout, m.bout - 0.08, m.bout + 0.06, 1 - m.bout, 0.2, 0.75, 0.6]) for (const s of m.cote ? [m.cote] : [1, -1]) for (const h of [0.75, 0.95]) { const w = boite([0, 0], m.t), e = Math.abs(perp(u)[0]) * w[2] + Math.abs(perp(u)[1]) * w[3], c = add(add(m.p, mul(u, L * b)), mul(perp(u), s * (e + (h - 0.6) * fs))), q = cout(c, m.t, fs) + Math.abs(b - m.bout) * 5 + h; if (!best || q < best.q - 1e-6) best = { q, c }; }
    rects.push(boite(best.c, m.t)); if (best.q >= 60) conflits.push(m.t); marques.push(texte(best.c, m.t, { coul: m.coul || '#1c1c1c', cls: 'nom' }));
  }
  if (F.controle) F.controle(conflits);
  // Pour les instruments du TNI : repère de la figure (1 unité = 1 graduation), points et traits sur lesquels s'aimanter.
  const ap = { o: [r(-x0 * K), r(y1 * K)], k: K, g: F.grille || F.fond === 'points' ? 1 : 0, p: [], s: [], ...(F.grille ? { u: 'carreau' } : {}) }, q4 = (v) => Math.round(v * 1e4) / 1e4, ajP = (p) => { if (p && !ap.p.some((x) => Math.abs(x[0] - p[0]) + Math.abs(x[1] - p[1]) < 1e-6)) ap.p.push([q4(p[0]), q4(p[1])]); };
  Object.values(pts).forEach(ajP);
  for (const e of els) { if (['seg', 'droite', 'demi', 'axe'].includes(e.k)) { const a = P(e.a), b = P(e.b); ajP(a); ajP(b); ap.s.push([a, b].flat().map(q4)); } else if (e.k === 'poly') { const L = e.p.map(P); L.forEach(ajP); L.forEach((p, i) => ap.s.push([p, L[(i + 1) % L.length]].flat().map(q4))); } else if (e.k === 'cercle' || e.k === 'arc') ajP(P(e.o)); }
  return `<svg class="fsvg geo${F.jeu ? ' jeu' : ''}" data-ap='${JSON.stringify(ap)}' viewBox="0 0 ${r(W * K)} ${r(H * K)}" style="--u:${r(W)};--r:${r(H / W)}" role="img" aria-label="${esc(F.alt || 'Figure')}" xmlns="http://www.w3.org/2000/svg">${bas.join('')}${traits.join('')}${marques.join('')}${haut.join('')}${cibles.join('')}</svg>`;
}
/** Distance entre un rectangle (centre c, demi-largeur hw, demi-hauteur hh) et le segment [ab] ; 0 s'ils se touchent. */
function ecart(c, hw, hh, a, b) {
  const C = [[c[0] - hw, c[1] - hh], [c[0] + hw, c[1] - hh], [c[0] + hw, c[1] + hh], [c[0] - hw, c[1] + hh]], dans = (p) => Math.abs(p[0] - c[0]) <= hw && Math.abs(p[1] - c[1]) <= hh;
  if (dans(a) || dans(b)) return 0; let d = Infinity;
  for (let i = 0; i < 4; i++) { const p = C[i], q = C[(i + 1) % 4]; if (cross(sub(b, a), sub(p, a)) * cross(sub(b, a), sub(q, a)) < 0 && cross(sub(q, p), sub(a, p)) * cross(sub(q, p), sub(b, p)) < 0) return 0; d = Math.min(d, distSeg(p, a, b), distSeg(a, p, q), distSeg(b, p, q)); }
  return d;
}
/** Cadre par défaut : tous les points et tous les cercles, avec une marge pour les noms. */
export function cadreAuto(F, m = 0.9) {
  const P = (p) => (typeof p === 'string' ? F.pts[p] : p), L = [...Object.values(F.pts || {})];
  for (const e of F.els || []) { if (e.p && e.k === 'poly') L.push(...e.p.map(P)); if (e.k === 'cercle') { const o = P(e.o), R = e.r ?? dist(o, P(e.par)); L.push([o[0] - R, o[1] - R], [o[0] + R, o[1] + R]); } for (const k of ['a', 'b', 'p']) if (e[k] && e.k !== 'poly' && !INSTR.includes(e.k)) L.push(P(e[k])); }
  const x = L.map((p) => p[0]), y = L.map((p) => p[1]); return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m];
}
