// Chapitre 2 : se repérer sur un plan quadrillé, suivre un déplacement, composer un trajet.
import { suivre, xy, realisable, SYMB, SENS } from '../fig/cases.js';
const P10 = { t: 'cases', cols: 8, rows: 10 }, art = (s) => `${SYMB[s][2]} ${SYMB[s][0]}`;
const pluriel = (n) => `${n} case${n > 1 ? 's' : ''}`;
/** Groupe les flèches identiques : [['>', 4], ['^', 5]] */
export const groupes = (f) => [...f].reduce((G, k) => { if (G.at(-1)?.[0] === k) G.at(-1)[1] += 1; else G.push([k, 1]); return G; }, []);
/** Le trajet le plus court d'une case à l'autre, en passant par « par ». Chaque tronçon : la colonne puis la ligne, ou l'inverse ; on garde le premier qui ne repasse par aucune case. */
export function court(dep, arr, par = []) {
  const E = [...par, arr], bout = (a, b, col) => { const [c, l] = xy(a), [C, L] = xy(b), h = (C > c ? '>' : '<').repeat(Math.abs(C - c)), v = (L > l ? '^' : 'v').repeat(Math.abs(L - l)); return col ? h + v : v + h; }, n = E.length, L = [];
  for (let m = 0; m < 1 << n; m++) { let f = '', a = dep; E.forEach((b, i) => { f += bout(a, b, !((m >> i) & 1)); a = b; }); L.push(f); }
  return L.find((f) => realisable(dep, f, { cols: 26, rows: 99 })) || L[0];
}

/** Écrire les coordonnées de symboles déjà placés. */
export function lireCoord(syms, plan = P10) {
  const S = { ...plan, syms };
  return { consigne: 'Écris les coordonnées des symboles.', figs: [S], indice: 'Je lis d’abord la lettre (la colonne), puis le nombre (la ligne).', champs: syms.map(([s, c]) => ({ id: s, type: 'coord', label: `:${s}:`, rep: c })),
    etapes: [{ titre: 'Je lis la colonne, puis la ligne', vues: [[{ ...S, marque: syms.map((x) => x[1]) }, ...syms.map(([s, c]) => `:${s}: colonne ${c[0]}, ligne ${c.slice(1)} : **${c}**`)]] }] };
}
/** Placer un symbole : cliquer sur la bonne case. */
export function placer(s, c, syms = [], plan = P10) {
  const S = { ...plan, syms };
  return { consigne: `Clique sur la case où placer ${art(s)} : ${c}.`, indice: 'Je suis la colonne de la lettre, puis la ligne du nombre.', champs: [{ id: 'c', type: 'cible', label: `:${s}: → ${c}`, fig: S, bons: [c], txt: c, nomme: (v) => v, familles: [[`^${c[0]}`, 'La colonne est bonne. Vérifie la ligne.'], [`^[A-Z]${c.slice(1)}$`, 'La ligne est bonne. Vérifie la colonne.']], msg: 'D’abord la lettre (la colonne), puis le nombre (la ligne).' }],
    etapes: [{ titre: 'Je cherche la case', vues: [[{ ...S, syms: [...syms, [s, c]], marque: [c] }, `Colonne ${c[0]}, ligne ${c.slice(1)}.`]] }] };
}
/** Suivre des flèches, puis écrire la case d'arrivée. */
export function suivreFleches(s, dep, f, plan = P10, arrivee = null) {
  const C = suivre(dep, f), arr = C.at(-1), S = { ...plan, syms: [[s, dep]] }, G = groupes(f); let k = 0;
  const lignes = G.map(([d, n]) => { const a = C[k]; k += n; return `${a} → ${C[k]} : ${pluriel(n)} ${SENS[d]}.`; });
  return { consigne: `À partir du point de départ ${dep}, effectue le déplacement. Quelle est la case d’arrivée ?`, figs: [S, { t: 'fleches', f }], indice: 'Une flèche, c’est une case. Je ne compte pas la case de départ.', champs: [{ id: 'arr', type: 'coord', label: 'Case d’arrivée', rep: arr }],
    etapes: [{ titre: 'Je pars de la bonne case', vues: [[{ ...S, marque: [dep] }, `Je pars de ${dep}.`]] }, { titre: 'Je suis le programme dans l’ordre', vues: [...G.slice(0, -1).map((g, i) => { const n = G.slice(0, i + 1).reduce((a, x) => a + x[1], 0); return [{ ...S, chemin: { dep, f: f.slice(0, n) } }, lignes[i]]; }), [{ ...S, chemin: { dep, f } }, lignes.at(-1)]], fin: [{ ...S, chemin: { dep, f } }, ...lignes] }, { titre: 'Je vérifie mon arrivée', vues: [[{ ...S, syms: [...S.syms, ...(arrivee ? [[arrivee, arr]] : [])], marque: [arr] }, { rep: `J’arrive en **${arr}**.` }]] }] };
}
/** Composer un trajet. syms : symboles placés ; [s1, dep] → [s2, arr], en passant par [s3, par]. */
export function trajet(s1, dep, s2, arr, par = null, plan = P10, autres = []) {
  const f = court(dep, arr, par ? [par[1]] : []), S = { ...plan, syms: [[s1, dep], [s2, arr], ...(par ? [par] : []), ...autres] }, G = groupes(f), C = suivre(dep, f); let k = 0;
  const lignes = G.map(([d, n]) => { const a = C[k]; k += n; return `${a} → ${C[k]} : ${pluriel(n)} ${SENS[d]}.`; });
  return { consigne: `Écris le déplacement pour aller de ${dep} à ${arr}${par ? ` en passant par ${par[1]}` : ''}.`, figs: [S], indice: `Je vais d’abord dans la bonne colonne, puis dans la bonne ligne.${par ? ` Je passe par ${par[1]} avant d’aller en ${arr}.` : ''}`, champs: [{ id: 't', type: 'trajet', label: `De :${s1}: à :${s2}:${par ? ` en passant par :${par[0]}:` : ''}`, plan: { cols: plan.cols, rows: plan.rows }, dep, arr, par: par ? [par[1]] : [], rep: f }],
    etapes: [{ titre: 'Je lis les coordonnées', vues: [[{ ...S, marque: [dep, arr, ...(par ? [par[1]] : [])] }, `Départ ${dep}, arrivée ${arr}${par ? `, passage par ${par[1]}` : ''}.`]] }, { titre: 'Je décris le déplacement', vues: G.map((g, i) => { const n = G.slice(0, i + 1).reduce((a, x) => a + x[1], 0); return [{ ...S, chemin: { dep, f: f.slice(0, n) } }, lignes[i]]; }), fin: [{ ...S, chemin: { dep, f } }, ...lignes] }, { titre: 'J’écris le code et je vérifie', vues: [[{ t: 'fleches', f }, G.map(([d, n]) => `:${d}: × ${n}`).join(' ; '), { rep: `J’arrive bien en **${arr}**.` }, 'Plusieurs trajets peuvent convenir.']] }] };
}
/** Reproduire un plan sur le cahier et y placer des symboles. */
export function reproduire(syms, plan) {
  const S = { ...plan, syms };
  return { consigne: `Trace un plan de ${plan.cols} colonnes (A à ${String.fromCharCode(64 + plan.cols)}) et ${plan.rows} lignes (1 à ${plan.rows}). Utilise les carreaux de ton cahier.`, texte: [`Place ${syms.map(([s, c]) => `:${s}: en ${c}`).join(' ; ')}.`], figs: [], champs: [], indice: 'Les lettres nomment les colonnes, les nombres nomment les lignes. Les nombres augmentent vers le haut.', etapes: [], trace: { juste: [S], controle: ['Les lettres sont en haut, les nombres à gauche.', 'Les nombres augmentent vers le haut.', 'Chaque symbole est dans la bonne case.'] } };
}
