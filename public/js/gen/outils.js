// Outils communs aux générateurs : aléatoire à graine (même graine = même exercice), contrôles des figures, empreintes.
import { planSvg } from '../fig/plan.js';
import { dist, distSeg, alignes } from '../fig/geom.js';
export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, A) => A[Math.floor(r() * A.length)];
export function melange(r, A) { const L = [...A]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
/** Répète f jusqu'à une figure valide (f renvoie null quand un contrôle échoue). */
export function jusqua(f, n = 600) { for (let i = 0; i < n; i++) { const x = f(i); if (x) return x; } return null; }
/** Figure proposée en petit parmi plusieurs : noms plus gros. */
export const petite = (S) => ({ ...S, fs: Math.max(0.5, Math.max(S.box[2] - S.box[0], S.box[3] - S.box[1]) * 0.09) });
/** Noms lisibles : aucun texte sur un trait, sur un autre texte ou hors du cadre. */
export function lisible(F) { let c = []; planSvg({ ...F, controle: (x) => { c = x; } }); return !c.length; }
/** Empreinte d'une figure : identique si on la tourne, la retourne, l'agrandit ou la recolorie. Deux figures de même empreinte sont la même situation. */
export function forme(P) { const D = []; let m = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = dist(P[i], P[j]); D.push(d); m = Math.max(m, d); } return D.map((d) => Math.round((d / m) * 50)).sort((a, b) => a - b).join('.'); }
/** Points nettement distincts ; trois points sont exactement alignés ou nettement non alignés. */
export function net(P, dmin = 0.9, h = 0.35) { for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { if (dist(P[i], P[j]) < dmin) return false; for (let k = j + 1; k < P.length; k++) { const [a, b, c] = [P[i], P[j], P[k]]; if (!alignes(a, b, c) && Math.min(distLigne(a, b, c), distLigne(b, a, c), distLigne(c, a, b)) < h) return false; } } return true; }
export const distLigne = (p, a, b) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / dist(a, b);
/** Polygone : côtés [a, b] successifs. */
export const cotes = (P) => P.map((p, i) => [p, P[(i + 1) % P.length]]);
const croise = (a, b, c, d) => { const s = (p, q, x) => Math.sign((q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0])); return s(a, b, c) * s(a, b, d) <= 0 && s(c, d, a) * s(c, d, b) <= 0; };
export const angleEn = (a, s, b) => { const u = [a[0] - s[0], a[1] - s[1]], v = [b[0] - s[0], b[1] - s[1]]; return (Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180) / Math.PI; };
/** Polygone simple et net : pas de côté qui se croise, ni trop court, ni d'angle plat ou trop fermé, ni de sommet collé à un autre côté. */
export function polygoneNet(P, { cote = 1.4, aMin = 28, aMax = 158, ecart = 0.8 } = {}) {
  const n = P.length, C = cotes(P); if (C.some(([a, b]) => dist(a, b) < cote)) return false;
  for (let i = 0; i < n; i++) { const a = angleEn(P[(i + n - 1) % n], P[i], P[(i + 1) % n]); if (a < aMin || a > aMax) return false; for (let j = 0; j < n; j++) { if (j !== i && (j + 1) % n !== i && distSeg(P[i], ...C[j]) < ecart) return false; if (j > i + 1 && !(i === 0 && j === n - 1) && croise(...C[i], ...C[j])) return false; } }
  return true;
}
export const centre = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
export const tourner = (P, d, [ox, oy] = [0, 0]) => { const c = Math.cos((d * Math.PI) / 180), s = Math.sin((d * Math.PI) / 180); return P.map(([x, y]) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]); };
export const boite = (P, m = 0) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]); return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m]; };
export const LETTRES = [...'ABCDEFGHJKLMNPRST'];
/** Exercice « trace sur ton cahier ». */
export const tracer = (o) => ({ figs: [], champs: [], etapes: [], ...o, trace: { juste: o.juste, controle: o.controle } });
/** Choix d'une seule figure parmi plusieurs : bonnes et mauvaises mélangées. L : [{ S, ok, pourquoi }] */
export function choisirFigure(r, L, { consigne, indice, figs = [], texte, justification, titre = 'Je compare les figures' }) {
  const M = melange(r, L), k = M.findIndex((x) => x.ok);
  return { consigne, indice, figs, texte, champs: [{ id: 'f', type: 'figures', seul: true, label: 'Ma réponse', figs: M.map((x) => x.S), rep: [k], pourquoi: M.map((x) => x.pourquoi) }], etapes: [{ titre: 'Je me rappelle', vues: [[indice]] }, { titre, vues: [[{ figs: M.map((x, i) => ({ S: x.S, nom: `**${'ABCD'[i]}** ${x.ok ? '✓' : '✗'}` })) }, ...M.map((x, i) => `**${'ABCD'[i]}** : ${x.pourquoi}`), ...(justification ? [justification] : [])]] }] };
}
/** Question à choix unique ; L : [texte juste, …textes faux] avec, si besoin, un message par texte faux. */
export function unSeul(r, juste, faux, o) { const M = melange(r, [{ t: juste, ok: true }, ...faux.map((x) => (Array.isArray(x) ? { t: x[0], m: x[1] } : { t: x }))]); return { id: o.id || 'c', type: 'choix', label: o.label, opts: M.map((x) => x.t), rep: M.findIndex((x) => x.ok), msgs: Object.fromEntries(M.map((x, i) => [i, x.m]).filter((x) => x[1])), msg: o.msg, long: o.long }; }
