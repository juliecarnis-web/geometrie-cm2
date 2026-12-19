// Chapitre 0 — Les solides et leurs patrons.
// N1 : solides usuels debout ; un patron juste, les autres viennent d'un autre solide ou n'ont pas le bon nombre de faces.
// N2 : solides couchés ou penchés ; patrons faux du même solide (faces superposées) ; 1 ou 2 patrons justes.
// N3 : bases à 5 ou 6 côtés, arêtes cachées non dessinées, patrons en escalier, 0 à 3 patrons justes, « pourquoi ce patron est-il faux ? ».
import { ri, pick, melange, jusqua, forme, tracer, unSeul } from './outils.js';
import { ficheSolide, montrer, basesMemeCote } from '../geo/solides.js';
import { NOMS, POLYEDRES } from '../fig/solide.js';
import { deplier, rectangles, cubePatron, cylindrePatron, conePatron, hexaminos, seReplie, tourner, contour, cadreCommun } from '../fig/patron.js';
import { preparer, autreArbre, arbreDepart, chevauche } from '../fig/depliage.js';

const D = { cube: [[2.2, 2.2, 2.2]], pave: [[3.2, 1.4, 1.2], [1.6, 2.8, 1.2], [2.8, 1, 2], [3, 2, 1], [2.4, 1.6, 2.4], [1.2, 3.4, 1.2]], prisme: [[1.4, 2.4], [1.5, 1.4], [1.1, 3]], pyramide: [[1.5, 2.6], [1.7, 1.6], [1.2, 3]], cylindre: [[0.8, 2.2], [1.1, 1.2], [0.6, 2.8]], cone: [[0.9, 2.5], [1.2, 1.8], [0.7, 2.8]], boule: [[1.4, 0]] };
const tous = (c) => [...new Map(c.flatMap((f) => contour(f)).map((p) => [`${p[0].toFixed(2)},${p[1].toFixed(2)}`, p])).values()];
export const formePatron = (formes) => `${formes.length}:${forme(formes.every((f) => f.P) ? tous(formes) : formes.flatMap((f) => (f.P ? f.P : [f.o, [f.o[0] + f.r, f.o[1]]])))}`;
export const solideAu = (r, niv) => {
  const n = pick(r, niv === 1 ? ['cube', 'pave', 'prisme', 'pyramide', 'cylindre', 'cone', 'boule', 'pave', 'prisme', 'pyramide'] : niv === 2 ? ['cube', 'pave', 'prisme', 'pyramide', 'pyramide', 'prisme', 'cylindre', 'cone', 'cube', 'pave'] : ['cube', 'pave', 'prisme', 'pyramide', 'prisme', 'pyramide', 'cube', 'pave', 'cylindre', 'cone']);
  const base = n === 'prisme' ? pick(r, niv === 3 ? [5, 6, 3] : [3]) : n === 'pyramide' ? pick(r, niv === 1 ? [4] : niv === 2 ? [4, 3] : [5, 6, 3]) : undefined, S = { t: 'solide', n, dim: pick(r, D[n]), ...(base ? { base } : {}) };
  if (niv > 1 && n !== 'boule') S.pose = pick(r, n === 'cube' || n === 'pave' ? ['couche', 'penche', 'debout'] : ['couche', 'penche']); if (niv === 3 && POLYEDRES.includes(n) && r() < 0.4 && (n === 'cube' || n === 'pave')) { S.cache = false; S.pose = 'couche'; } return S;
};
const cle = (S) => `${S.n}${S.base || ''}/${S.dim.join(',')}`, quart = (r, f) => tourner(f, 90 * ri(r, 0, 3));
/** Un patron juste, au hasard. */
export function patronJuste(r, S, simple = false) {
  if (S.n === 'cube') return quart(r, cubePatron(pick(r, hexaminos().justes), S.dim[0]));
  if (S.n === 'cylindre') return quart(r, cylindrePatron(S.dim[0], S.dim[1])); if (S.n === 'cone') return quart(r, conePatron(S.dim[0], Math.hypot(...S.dim)));
  const G = preparer(S), A = r() < (simple ? 1 : 0.4) ? arbreDepart(G) : autreArbre(G, r); return quart(r, redresser(deplier(S, A)));
}
/** Pose un côté à l'horizontale. */
function redresser(f) { const [a, b] = f.find((x) => x.P.length === 4)?.P || f[0].P; return tourner(f, (-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI); }
const egal = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4;
const voisins = (P) => P.map((p, i) => P.map((q, j) => (j !== i && p.filter((a) => q.some((b) => egal(a, b))).length >= 2 ? j : -1)).filter((j) => j >= 0));
/** Un patron faux du même solide. code : 'manque', 'trop', 'superpose', 'bouts', 'meme', 'deux', 'seul'. */
export function patronFaux(r, S, code) {
  const nb = { manque: 'il manque une face.', trop: 'il a une face en trop.', superpose: 'deux faces se superposent au pliage, et le solide reste ouvert.' };
  if (S.n === 'cylindre') return { formes: quart(r, code === 'seul' ? cylindrePatron(...S.dim).slice(0, 2) : cylindrePatron(S.dim[0], S.dim[1], code)), ok: false, code, pourquoi: { bouts: 'les disques sont sur les petits côtés : ils ne ferment pas le cylindre.', meme: 'les deux disques sont du même côté.', seul: 'il manque un disque.' }[code] };
  if (S.n === 'cone') { const g = Math.hypot(...S.dim); return { formes: quart(r, code === 'deux' ? conePatron(S.dim[0], g, 2) : conePatron(S.dim[0], g).slice(0, 1)), ok: false, code, pourquoi: code === 'deux' ? 'il a un disque en trop.' : 'il manque le disque.' }; }
  if (S.n === 'cube' && code === 'superpose') return { formes: quart(r, cubePatron(pick(r, hexaminos().faux), S.dim[0])), ok: false, code, pourquoi: nb.superpose };
  if (S.n === 'prisme' && S.base === 3 && code === 'superpose' && r() < 0.35) return { formes: quart(r, basesMemeCote(S)), ok: false, code, pourquoi: 'les deux triangles sont du même côté : ils se superposent.' };
  return jusqua(() => {
    const F = patronJuste(r, S), P = F.map((f) => f.P), N = voisins(P), f = pick(r, P.map((_, i) => i).filter((i) => N[i].length === 1)); if (f === undefined) return null;
    if (code === 'manque') return { formes: F.filter((_, i) => i !== f), ok: false, code, pourquoi: nb.manque };
    // la face f est déplacée (ou copiée) sur un autre bord libre de même longueur
    const g = N[f][0], com = P[f].filter((a) => P[g].some((b) => egal(a, b))), L = Math.hypot(com[0][0] - com[1][0], com[0][1] - com[1][1]), bords = []; P.forEach((p, i) => { if (i !== f || code === 'trop') p.forEach((a, k) => { const b = p[(k + 1) % p.length]; if (Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - L) < 1e-3 && !P.some((q, j) => j !== i && q.some((x) => egal(x, a)) && q.some((x) => egal(x, b)))) bords.push([i, a, b]); }); }); if (!bords.length) return null;
    const [i, a, b] = pick(r, bords), u = [(com[1][0] - com[0][0]) / L, (com[1][1] - com[0][1]) / L], v = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], loc = P[f].map((p) => [(p[0] - com[0][0]) * u[0] + (p[1] - com[0][1]) * u[1], Math.abs(-(p[0] - com[0][0]) * u[1] + (p[1] - com[0][1]) * u[0])]), c = P[i].reduce((m, p) => [m[0] + p[0] / P[i].length, m[1] + p[1] / P[i].length], [0, 0]); let w = [-v[1], v[0]]; if ((c[0] - a[0]) * w[0] + (c[1] - a[1]) * w[1] > 0) w = [-w[0], -w[1]];
    const n = { P: loc.map(([x, y]) => [a[0] + v[0] * x + w[0] * y, a[1] + v[1] * x + w[1] * y]) }, Q = [...F.filter((_, k) => code === 'trop' || k !== f), n]; if (chevauche(Q.map((x) => x.P))) return null; if (code === 'superpose' && seReplie(Q, S)) return null;
    return { formes: Q, ok: false, code, pourquoi: nb[code] };
  }, 80);
}
const codes = (S, niv) => (S.n === 'cylindre' ? ['bouts', 'meme', 'seul'] : S.n === 'cone' ? ['deux', 'seul'] : niv === 1 ? ['manque', 'trop'] : ['superpose', 'superpose', 'manque', 'trop']);
const autreSolide = (r, S) => { const n = pick(r, ['cube', 'pave', 'prisme', 'pyramide', 'cylindre', 'cone'].filter((x) => x !== S.n && !(S.n === 'cube' && x === 'pave') && !(S.n === 'pave' && x === 'cube'))), T = { t: 'solide', n, dim: pick(r, D[n]), ...(n === 'prisme' ? { base: 3 } : n === 'pyramide' ? { base: 4 } : {}) }; return { formes: patronJuste(r, T, true), ok: false, code: 'autre', pourquoi: `c’est un patron ${n === 'pyramide' ? 'de pyramide' : `de ${NOMS[n]}`}.` }; };
/** Lot de patrons : nj justes et nf faux, tous différents. */
function lot(r, S, niv, nj, nf) {
  return jusqua(() => {
    const L = []; for (let i = 0; i < nj; i++) L.push({ formes: patronJuste(r, S, niv === 1 && r() < 0.6), ok: true, pourquoi: 'correct : les bonnes faces, bien placées.' });
    for (let i = 0; i < nf; i++) L.push(niv === 1 && r() < 0.6 ? autreSolide(r, S) : patronFaux(r, S, pick(r, codes(S, niv)))); if (L.some((x) => !x)) return null;
    const E = L.map((x) => formePatron(x.formes)); return new Set(E).size === E.length && L.every((x) => { const [w, h] = cadreCommun([x.formes]); return Math.max(w, h) / Math.min(w, h) < 5; }) ? { L: melange(r, L), E: E.sort().join('|') } : null;
  }, 60);
}
const incorrect = (L) => L.map((x) => (x.ok ? x : { ...x, pourquoi: x.pourquoi.startsWith('c’est') ? x.pourquoi : `incorrect : ${x.pourquoi}` }));
export function gen0(r, niv, type = null) {
  const t = type || pick(r, niv === 1 ? ['fiche', 'fiche', 'patrons', 'montrer', 'trace'] : niv === 2 ? ['fiche', 'patrons', 'patrons', 'faux', 'trace'] : ['fiche', 'patrons', 'patrons', 'faux', 'trace']);
  if (t === 'trace') { const pav = niv > 1 || r() < 0.8, d = pav ? jusqua(() => { const x = [ri(r, 2, niv + 2), ri(r, 1, niv + 1), ri(r, 1, niv + 1)]; return new Set(x).size > (niv === 1 ? 1 : 2) || (niv < 3 && new Set(x).size === 2) ? x : null; }) : [2, 2, 2], S = { t: 'solide', n: pav ? 'pave' : 'cube', dim: d }; const P = deplier(S, [[2, 1], [2, 0], [2, 3], [2, 5], [3, 4]]);
    return tracer({ type: t, sig: `trace/${[...d].sort().join(',')}`, solide: S, consigne: `Trace sur les carreaux de ton cahier un patron de ce ${NOMS[S.n]}.`, texte: [pav ? `Longueur : ${d[0]} carreaux ; hauteur : ${d[1]} carreau${d[1] > 1 ? 'x' : ''} ; profondeur : ${d[2]} carreau${d[2] > 1 ? 'x' : ''}.` : 'Chaque arête mesure 2 carreaux.'], figs: [S], indice: 'Commence par une bande de 4 faces, puis ajoute une face de chaque côté.', juste: [{ t: 'patron', formes: P, quadrille: true, alt: 'Un patron juste' }], controle: ['J’ai tracé 6 faces.', 'Deux faces opposées ont les mêmes dimensions.', 'Les côtés qui se touchent ont la même longueur.', 'Un autre patron peut être juste.'] }); }
  return jusqua(() => {
    const S = solideAu(r, niv);
    if (t === 'montrer') { if (!POLYEDRES.includes(S.n)) return null; const q = pick(r, ['sommet', 'arete', 'face']); return { ...montrer(S, q), type: t, solide: S, sig: `montrer/${q}/${cle(S)}` }; }
    if (S.n === 'boule') return t === 'fiche' ? { ...ficheSolide(S, [], { consigne: 'Rédige la fiche d’identité du solide.' }), type: t, sig: 'fiche/boule' } : null;
    if (t === 'fiche') { const l = lot(r, S, niv, niv === 3 ? ri(r, 0, 2) || 1 : niv === 2 ? ri(r, 1, 2) : 1, niv === 1 ? 2 : 1); return l ? { ...ficheSolide(S, incorrect(l.L)), type: t, sig: `fiche/${cle(S)}/${l.E}` } : null; }
    if (t === 'patrons') { const nj = niv === 1 ? 1 : niv === 2 ? ri(r, 1, 2) : ri(r, 1, 3), l = lot(r, S, niv, nj, 4 - nj); if (!l) return null; const P = ficheSolide(S, incorrect(l.L)), c = P.champs.at(-1); return { ...P, consigne: `Quels patrons permettent de fabriquer ce solide ? C’est ${S.n === 'pyramide' ? 'une' : 'un'} ${NOMS[S.n]}.`, champs: [{ ...c, label: 'Choisis tous les patrons justes.' }], etapes: [P.etapes[0], P.etapes.at(-1)], indice: 'Je vérifie la forme, le nombre et les dimensions des faces, puis j’imagine le pliage.', type: t, sig: `patrons/${cle(S)}/${l.E}` }; }
    const k = pick(r, codes(S, niv).filter((x) => x !== 'bouts' && x !== 'meme' && x !== 'deux')), f = patronFaux(r, S, k); if (!f) return null;
    const rond = S.n === 'cylindre' || S.n === 'cone', M = { manque: 'Il manque une face.', trop: 'Il a une face en trop.', superpose: 'Il a le bon nombre de faces, mais deux faces se superposent.', seul: 'Il manque un disque.' }, c = unSeul(r, M[k], rond ? [['Il a un disque en trop.', 'Compte les disques du patron et ceux du solide.'], ['Il manque la surface courbe.', 'La surface courbe, mise à plat, est bien là.']] : [['Il a le bon nombre de faces, mais deux faces se superposent.', 'Compte d’abord les faces du patron.'], ['Il manque une face.', 'Compte les faces du patron et celles du solide.'], ['Il a une face en trop.', 'Compte les faces du patron et celles du solide.']].filter((x) => x[0] !== M[k]), { label: 'Pourquoi ?', long: true }), nd = f.formes.filter((x) => !x.P && !x.g).length;
    return { type: t, sig: `faux/${cle(S)}/${formePatron(f.formes)}`, solide: S, consigne: `Ce n’est pas un patron de ${S.n === 'pyramide' ? 'cette' : 'ce'} ${NOMS[S.n]}. Pourquoi ?`, figs: [S, { t: 'patron', formes: f.formes, alt: 'Patron faux' }], champs: [c], indice: `${S.n === 'pyramide' ? 'Une pyramide' : `Un ${NOMS[S.n]}`} : ${rond ? 'je cherche ses disques' : 'je compte ses faces'}, puis ${rond ? 'ceux' : 'celles'} du patron.`, etapes: [{ titre: 'Je compte les faces', vues: [[ficheSolide(S).etapes[1].vues[0].at(-1), rond ? (nd ? `Le patron n’a que ${nd} disque.` : 'Le patron n’a aucun disque.') : `Le patron a ${f.formes.length} faces.`]] }, { titre: 'Je conclus', vues: [[{ rep: M[k] }]] }] };
  });
}
