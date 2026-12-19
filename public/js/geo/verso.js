// Verso des BEX : la correction telle que l'élève l'écrit dans son cahier (même principe que Numération CM2). Titre rouge souligné
// « Géométrie : {leçon} ({n°}) », figures, puis les réponses en cursive bleue, posées sur les lignes du Seyès. Tout est en SVG (mm).
// Figures : à ×1, en taille réelle (1 cm = 10 mm ; 1 carreau = 8 mm, un carreau du cahier) ; constructions aux instruments
// (chapitres 4, 6, 8) sur un papier blanc collé dans le cahier (cas 35). On garde le plus grand agrandissement (×4 … ×1) qui tient.
import { SEY, ZOOMS, margeOf, seyesLines, mesure, r3 } from './seyes.js';
import { fig } from '../fig/index.js';
import { CHAMPS } from './champs.js';

const BLUE = '#1d3fa6', RED = '#c62828', FS = 0.5, POSE = 0.2;
const SYM = { etoile: '★', rond: '●', triangle: '▲', losange: '◆', carre: '■', coeur: '♥', soleil: '☀', pentagone: '⬟', hexagone: '⬢', drapeau: '⚑', depart: 'départ', pion: 'départ' };
const FL = { '>': '→', '<': '←', '^': '↑', v: '↓' };
/** Texte du cahier : sans balises ; flèches et symboles en caractères ; ^ABC^ (nom d'angle) gardé pour le chapeau. */
export const net = (t) => String(t).replace(/ /g, ' ').replace(/\*\*|==/g, '').replace(/:(>|<|\^|v):/g, (m, f) => FL[f]).replace(/:([a-z]+):/g, (m, s) => SYM[s] || m).replace(/<[^>]+>/g, '');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PAPIER = new Set([4, 6, 8]);
const FLECHE = { '→': 0, '↓': 90, '←': 180, '↑': -90 }; // les flèches sont dessinées (la cursive n'en a pas)

// ───── Ce que l'élève écrit ─────
const texte = (c) => (c.type === 'libre' ? c.rep : c.type === 'figures' ? (c.rep.length ? c.rep.map((i) => (c.num ? i + 1 : 'ABC'[i])).join(' et ') : 'aucun') : c.type === 'choix' ? c.opts[c.rep] : c.type === 'entier' ? String(c.rep) : CHAMPS[c.type]?.texte(c) ?? '');
const court = (l) => l.replace(/^e\) Quel\(s\) patron\(s\) est \(sont\) correct\(s\) \?/, 'e) Patron(s) correct(s)');
/** { lignes, figs: [{ S, papier }] } pour un exercice du manuel ; ch : numéro du chapitre. */
export function cahier(ex, ch) {
  const it = ex.items, L = (x) => (x.lettre ? `${x.lettre}) ` : '');
  const juste = (P) => P.trace.juste.filter((x) => x?.t), mots = (P) => P.trace.juste.filter((x) => !x?.t).map((x) => (typeof x === 'string' ? x : x.rep));
  switch (ch) {
    case 0: return { figs: [], lignes: it[0].P.champs.map((c) => `${court(c.label)} : ${texte(c)}`) };
    case 1: return { figs: [], lignes: it[0].P.champs.map((c) => `${c.label.slice(0, 3)}${texte(c)}`) };
    // Chapitre 2 : les élèves répondent sur un plan imprimé (à droite, sur fond blanc) ; le cahier ne reçoit que ce qui s'écrit (cas 70, demande du 19 décembre).
    case 2: return { cote: true, figs: [{ S: juste(it[2].P)[0], papier: true }], lignes: ['a) et c) : sur le plan.', `b) ${mots(it[1].P)[0]}`, `c) ${mots(it[2].P)[0]}`] };
    case 3: return { figs: it.map((x) => ({ S: juste(x.P)[0], lab: `${x.lettre})`, seyes: true })), lignes: [`b) ${mots(it[1].P)[0]}`] };
    case 4: case 6: return { figs: [{ S: juste(it[0].P)[0], papier: true }], lignes: mots(it[0].P) };
    // Chapitres 5 et 7 : le tableau du manuel, tel que l'élève le remplit dans son cahier (demande du 19 décembre).
    case 5: { const R = it.map((x) => Object.fromEntries(x.P.champs.map((c) => [c.id, c.rep]))), court2 = (v) => (v === 'aucun' || v === 'aucune' ? '0' : v.replace(/ : .*/, ''));
      return { figs: [...it.map((x) => ({ S: x.P.corrFig, lab: `${x.lettre})` })), { tab: { cols: ['Figure', 'Famille', 'Côtés', 'Sommets', 'Angles droits', 'Côtés parallèles', 'Nom'], rows: R.map((r, k) => [it[k].lettre, r.famille, r.cotes, r.sommets.replace(/ : .*/, ''), court2(r.droits), court2(r.par), r.nom.replace(/ \(.*\)$/, '')]) } }], lignes: [] }; }
    case 7: { const P = it[0].P, A = P.champs.filter((c) => c.id[0] === 'a').map((c) => c.rep.match(/^(\^[A-Z]{3}\^) : (\w+), ([\d,]+°), moitié ([\d,]+°)$/).slice(1)), b = P.champs.find((c) => c.id === 'b').rep, c7 = P.champs.find((c) => c.id === 'c').rep;
      return { figs: [{ tab: { cols: ['Angles', 'Nature', 'Mesure', 'Moitié'], rows: [...A, ['Somme des angles', '', `${b.split(' = ').at(-1)}`, '']] } }], lignes: [`b) ${b}`, `c) ${c7}`] }; }
    case 8: { const pr = it[0].P.programme; return { figs: [{ S: juste(it[1].P)[0], papier: true, lab: 'b)' }], lignes: [`a) 1. ${pr[0]}`, ...pr.slice(1).map((l, k) => `§${k + 2}. ${l}`)] }; }
    default: throw new Error(`verso : chapitre ${ch}`);
  }
}

// ───── Dessin ─────
const txt = (x, y, t, fs, c = BLUE, a = 'start', cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${r3(x)}" y="${r3(y)}" font-size="${r3(fs)}" fill="${c}" text-anchor="${a}">${esc(t)}</text>`;
const trait = (x1, y1, x2, y2, w, c) => `<line x1="${r3(x1)}" y1="${r3(y1)}" x2="${r3(x2)}" y2="${r3(y2)}" stroke="${c}" stroke-width="${r3(w)}" stroke-linecap="round"/>`;
/** Tableau tracé sur les carreaux : titres en rouge, réponses en bleu, chaque texte posé sur la ligne du bas de sa case. */
function tableau({ cols, rows }) {
  const W = cols.map((c, k) => Math.ceil(Math.max(mesure(c, FS * 0.8), ...rows.map((r) => mesure(net(String(r[k])).replace(/\^/g, ''), FS))) + 0.5)), w = W.reduce((a, b) => a + b, 0), h = rows.length + 1;
  return { w, h, souple: false, dessine(x, y, car, t) {
    let s = '', cx = x; const X = [x]; W.forEach((v) => { cx += v * car; X.push(cx); });
    for (const xx of X) s += trait(xx, y, xx, y + h * car, 0.3 * t, '#4a4a4a');
    for (let r = 0; r <= h; r++) s += trait(x, y + r * car, X.at(-1), y + r * car, (r < 2 || r === h ? 0.4 : 0.25) * t, '#4a4a4a');
    cols.forEach((c, k) => { s += txt(X[k] + car * 0.25, y + car - POSE, c, car * FS * 0.8, RED, 'start', 'bt'); });
    rows.forEach((r, i) => r.forEach((v, k) => { if (v === '') return; const l = couper(String(v), 99); s += ecrire(l[0], X[k] + car * 0.2, y + (i + 2) * car, car, t); }));
    return s;
  } };
}
/** Figure : largeur et hauteur en carreaux à ×1 (taille réelle), dessin calé sur les carreaux. */
function figure(f) {
  if (f.tab) return tableau(f.tab);
  const S = f.seyes ? { ...f.S, grille: false } : f.S, svg = fig(S), [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  let ap = null; try { ap = JSON.parse((svg.match(/data-ap='([^']+)'/) || [])[1] || 'null'); } catch { /* rien */ }
  const mm = ap?.k ? (vw / ap.k) * (f.S.grille || ap.u === 'carreau' ? 8 : 10) : 50, w = mm / 8, h = (w * vh) / vw, e = f.lab ? (f.seyes ? 1 : 1.2) : 0, p = f.papier ? 0.5 : 0;
  return { w: w + e + 2 * p, h: Math.ceil(h + 2 * p), souple: !f.seyes, dessine(x, y, car, t, k = 1) {
    const W = w * car * k, H = h * car * k, X = x + (e + p) * car, Y = y + p * car;
    const fond = f.papier ? `<rect x="${r3(X - p * car * 0.8)}" y="${r3(Y - p * car * 0.8)}" width="${r3(W + p * car * 1.6)}" height="${r3(H + p * car * 1.6)}" fill="#ffffff" stroke="#b8b8b8" stroke-width="${r3(0.25 * t)}"/>` : '';
    return `${f.lab ? txt(x + car * 0.1, y + car - POSE, f.lab, car * FS, BLUE, 'start', 'bl') : ''}${fond}${svg.replace(/<svg class="([^"]*)"[^>]*?viewBox/, `<svg class="bschema" x="${r3(X)}" y="${r3(Y)}" width="${r3(W)}" height="${r3(H)}" preserveAspectRatio="xMidYMin meet" viewBox`)}`;
  } };
}
/** Une ligne → lignes d'écriture qui tiennent en largeur. Les noms d'angles ^ABC^ portent un chapeau. */
function couper(t0, largeur) {
  let t = net(t0).replace(/([→←↑↓]) × (\d+)/g, '$1\u00a0×\u00a0$2'); const suite = t.startsWith('§'); t = suite ? t.slice(1) : t;
  const mots = t.split(' ').filter(Boolean).map((m) => ({ p: m.split(/(\^[A-Z]{3}\^|[→←↑↓])/).filter(Boolean).map((x) => { const a = x.match(/^\^([A-Z]{3})\^$/); return a ? { t: a[1], hat: true, w: mesure(a[1], FS) } : FLECHE[x] !== undefined ? { fl: FLECHE[x], w: 0.62 } : { t: x, w: mesure(x, FS) }; }) }));
  const esp = mesure(' ', FS) || 0.14, out = [{ p: [], x: suite ? 0.9 : 0 }]; let w = out[0].x;
  for (const m of mots) { const mw = m.p.reduce((a, q) => a + q.w, 0), e = out.at(-1).p.length ? esp : 0; if (out.at(-1).p.length && w + e + mw > largeur) { out.push({ p: [], x: 0.9 }); w = 0.9; } else if (e) { out.at(-1).p.push({ t: '\u00a0', w: e }); w += e; } /* espace insécable : SVG garderait sinon l'espace qui suit un nom d'angle */ out.at(-1).p.push(...m.p); w += mw; if (w > largeur) return null; }
  return out;
}
function ecrire(l, x0, yb, car, t) {
  let x = x0 + l.x * car, s = '', cur = '', cx = x; const vide = () => { if (cur.trim()) s += txt(cx, yb - POSE, cur, car * FS, BLUE, 'start', 'bl'); cur = ''; };
  for (const q of l.p) {
    if (q.fl !== undefined) { vide(); const cx2 = x + (q.w * car) / 2, cy = yb - car * 0.32, L = car * 0.24; s += `<path d="M${r3(-L)} 0H${r3(L)}M${r3(L * 0.35)} ${r3(-L * 0.55)}L${r3(L)} 0L${r3(L * 0.35)} ${r3(L * 0.55)}" transform="translate(${r3(cx2)} ${r3(cy)}) rotate(${q.fl})" fill="none" stroke="${BLUE}" stroke-width="${r3(0.3 * t)}" stroke-linecap="round" stroke-linejoin="round"/>`; x += q.w * car; cx = x; continue; }
    if (q.hat) { vide(); s += txt(x, yb - POSE, q.t, car * FS, BLUE, 'start', 'bl'); const a = x + car * 0.05, b = x + (q.w - 0.05) * car, h = yb - car * 0.62; s += `<path d="M${r3(a)} ${r3(h + car * 0.08)}Q${r3((a + b) / 2)} ${r3(h - car * 0.1)} ${r3(b)} ${r3(h + car * 0.08)}" fill="none" stroke="${BLUE}" stroke-width="${r3(0.25 * t)}"/>`; x += q.w * car; cx = x; }
    else { if (!cur) cx = x; cur += q.t; x += q.w * car; }
  }
  vide(); return s;
}
function placer(C, titre, z, { top, gap, cote }) {
  const car = SEY.big * z, x0 = margeOf(z), t = Math.min(z, 2.5), cols = Math.floor((SEY.w - x0 - car * 0.3) / car);
  const tl = couper(titre, cols - 0.4); if (!tl || tl.length > 2) return null;
  let body = `<g font-family="'Playwrite FR Moderne', cursive" font-weight="300">`;
  tl.forEach((l, k) => { const yb = (k + 1) * car, s = l.p.map((q) => q.t).join(''), len = l.p.reduce((a, q) => a + q.w, 0) * car, x = x0 + car * 0.2; body += txt(x, yb - POSE, s, car * FS, RED, 'start', 'bt') + trait(x, yb + car * 0.12, x + len, yb + car * 0.12, 0.3 * t, RED); });
  const y0 = tl.length + top - 1, figs = C.figs.map(figure), fw = figs.length ? Math.max(...figs.map((f) => f.w)) : 0; let k = 1;
  const dispo = cote ? Math.floor(Math.min(fw, cols * 0.55)) : cols - 0.2;
  if (fw > dispo) { if (!figs.every((f) => f.souple)) return null; k = dispo / fw; if (k < 0.5) return null; }
  const R = []; for (const f of figs) { const w = f.w * k, r = R.at(-1); if (r && !cote && r.w + 1 + w <= cols) { r.it.push({ f, x: Math.ceil(r.w + 1) }); r.w = Math.ceil(r.w + 1) + w; r.h = Math.max(r.h, Math.ceil(f.h * k)); } else R.push({ w, h: Math.ceil(f.h * k), it: [{ f, x: 0 }] }); }
  const hf = R.reduce((a, r) => a + r.h, 0) + Math.max(0, R.length - 1) * gap, xf = cote ? x0 + (cols - dispo) * car : x0, larg = cote && figs.length ? cols - dispo - 1 : cols - 0.4; if (larg < 8) return null;
  let y = y0; for (const r of R) { for (const { f, x } of r.it) body += f.dessine(xf + x * car, y * car, car, t, k); y += r.h + gap; }
  const bas = y0 + hf; let ly = cote || !figs.length ? y0 : bas + gap, der = ly;
  for (const ligne of C.lignes) { const c = couper(ligne, larg); if (!c) return null; for (const l of c) { der = ly + 1; body += ecrire(l, x0 + car * 0.2, (ly + 1) * car, car, t); ly += 1; } }
  if (Math.max(bas, der + 0.2) * car > SEY.h) return null;
  return { body: `${body}</g>` };
}
const ESSAIS = [false, true].map((cote) => ({ top: 2, gap: 1, cote })), SERRE = [false, true].map((cote) => ({ top: 1, gap: 0, cote }));
/** Verso complet : { svg, z, over }. */
export function verso(ex, ch, titre) {
  const C = cahier(ex, ch), page = (z, b) => `<svg class="bsvg" viewBox="0 0 ${SEY.w} ${SEY.h}" width="${SEY.w}mm" height="${SEY.h}mm" xmlns="http://www.w3.org/2000/svg">${seyesLines(z)}${b}</svg>`;
  for (const z of ZOOMS) for (const e of (z === 1 ? [...ESSAIS, ...SERRE] : ESSAIS).filter((e2) => !C.cote || e2.cote)) { const p = placer(C, titre, z, e); if (p) return { svg: page(z, p.body), z, over: false }; }
  return { svg: page(1, ''), z: 1, over: true };
}
export { PAPIER };
