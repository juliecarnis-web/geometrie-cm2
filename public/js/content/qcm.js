// Banque de QCM : 40 questions par chapitre (Réviser et En classe · QCM), dans l'ordre vocabulaire → propriétés → méthode → lecture de figures.
//   • vocabulaire, propriétés et méthode : 20 questions rédigées (qcm-textes.js) ;
//   • lecture de figures : 20 questions tirées des générateurs d'exercices (gen/), déjà vérifiés : la figure change à chaque QCM.
//     Une réponse du générateur devient la bonne proposition ; les trois autres sont des erreurs fréquentes, et chacune est refusée par la correction de l'exercice (testé).
// Question : { kind, q, texte?, choix: [bonne, 3 distracteurs], why, fig?, sol? } (texte : programme de construction, déplacement écrit…) ; une proposition est un texte ou une figure { t, … }.
//   fig : figure de l'énoncé ; sol : figure montrée avec « À retenir » ; P, c, vals : l'exercice d'origine, son champ et les valeurs que les tests recorrigent.
import { TEXTES, MOTS_CLES } from './qcm-textes.js';
import { generate } from '../gen/index.js';
import { rng, melange } from '../gen/outils.js';

export { MOTS_CLES };
export const KIND_LABEL = { vocab: 'Vocabulaire', proprietes: 'Propriétés', methode: 'Méthode', figures: 'Lecture de figures' };
const nb = (v) => String(v).replace('.', ',');
const mesTxt = (v, u) => `${nb(v)}${u === '°' ? '' : ' '}${u || 'cm'}`;
const ABC = (i) => String.fromCharCode(65 + i);

/** La bonne réponse, puis les 3 premiers distracteurs différents ; null si on n'en trouve pas trois. */
function quatre(bonne, L, cle = (x) => String(x)) {
  const vus = new Set([cle(bonne)]), out = [bonne];
  for (const x of L) { if (x === null || x === undefined) continue; const k = cle(x); if (!vus.has(k)) { vus.add(k); out.push(x); } if (out.length === 4) return out; }
  return null;
}

// ───── Un champ d'exercice → quatre propositions ─────
// Renvoie { choix, vals } (vals : ce que l'on donne à CHAMPS[c.type].verifier pour chaque proposition) ou null.
const CONV = {
  choix(P, c, r, o) {
    const ix = quatre(c.rep, melange(r, c.opts.map((_, i) => i).filter((i) => i !== c.rep)));
    if (ix) return { choix: ix.map((i) => c.opts[i]), vals: ix };
    const plus = (o.plus || []).filter((x) => !c.opts.includes(x)); if (c.opts.length + plus.length < 4) return null;
    const autres = [...c.opts.map((_, i) => i).filter((i) => i !== c.rep), ...plus.map((_, j) => -1 - j)].slice(0, 3);
    return { choix: [c.opts[c.rep], ...autres.map((i) => (i >= 0 ? c.opts[i] : plus[-1 - i]))], vals: [c.rep, ...autres.map((i) => (i >= 0 ? i : 99))] };
  },
  figures(P, c, r) {
    if (c.rep.length !== 1 || c.figs.length < 4) return null;
    const ix = [c.rep[0], ...melange(r, c.figs.map((_, i) => i).filter((i) => i !== c.rep[0])).slice(0, 3)];
    return { choix: ix.map((i) => c.figs[i]), vals: ix.map((i) => [i]), figs: true };
  },
  entier(P, c, r) {
    const v = c.rep, L = [...Object.keys(c.pieges || {}).map(Number), ...melange(r, [v + 1, v - 1, v + 2]), v - 2, v + 3, v + 4].filter((x) => x >= 0);
    const ch = quatre(v, L); return ch && { choix: ch.map(String), vals: ch.map(String) };
  },
  mesure(P, c, r) {
    const v = c.rep, deg = c.u === '°', ent = Number.isInteger(v);
    const voisins = deg ? [v + 10, v - 10, v * 2, v / 2, v + 20, v - 5] : [v + 1, v - 1, ent ? v * 2 : v + 0.5, ent ? v / 2 : v - 0.5, v + 2];
    const L = [...(c.pieges || []).map((p) => p[0]), ...melange(r, voisins)].filter((x) => x > 0 && (deg ? x < 360 && Number.isInteger(x) : Math.round(x * 10) === x * 10));
    const ch = quatre(v, L, (x) => String(Math.round(x * 100))); return ch && { choix: ch.map((x) => mesTxt(x, c.u)), vals: ch.map(nb) };
  },
  coord(P, c, r) {
    const l = c.rep.charCodeAt(0), n = Number(c.rep.slice(1)), S = (a, b) => (a >= 65 && b >= 1 ? `${String.fromCharCode(a)}${b}` : null);
    const ch = quatre(c.rep, melange(r, [S(l + 1, n), S(l - 1, n), S(l, n + 1), S(l, n - 1), S(l + 1, n + 1), S(l - 1, n - 1)]));
    return ch && { choix: ch, vals: ch };
  },
  nomangle(P, c, r) {
    const [a, s, b] = c.rep, L = [[s, a, b], [a, b, s], [b, a, s], [s, b, a]].map((x) => x.join('')).filter((x) => !c.bons.includes(x));
    const ch = quatre(c.rep, melange(r, L)); return ch && { choix: ch.map((x) => `^${x}^`), vals: ch };
  },
  nom(P, c, r) {
    if (c.objet === 'point') return null;
    const X = c.rep.replace(/[^A-Z]/g, ''), L = [`(${X})`, `[${X}]`, `[${X})`, `(${X}]`, X].filter((x) => !c.bons.includes(x));
    const ch = quatre(c.rep, melange(r, L)); return ch && { choix: ch, vals: ch };
  },
  alignes(P, c, r) {
    const pts = P.figs[0].pts, N = Object.keys(pts).filter((k) => /^[A-Z]$/.test(k)), g = c.groupes[0], T = [];
    const aire = (p, q, s) => Math.abs((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]));
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) for (let k = j + 1; k < N.length; k++) {
      const t = [N[i], N[j], N[k]]; if (c.groupes.some((G) => t.every((x) => G.includes(x)))) continue;
      const [p, q, s] = t.map((x) => pts[x]), m = Math.max(Math.hypot(q[0] - p[0], q[1] - p[1]), Math.hypot(s[0] - p[0], s[1] - p[1]), Math.hypot(s[0] - q[0], s[1] - q[1]));
      if (aire(p, q, s) / m > 1.2) T.push(t); // nettement pas alignés
    }
    const f = (t) => `${t[0]}, ${t[1]} et ${t[2]}`, ch = quatre(g, melange(r, T), (t) => [...t].sort().join(''));
    return ch && { choix: ch.map(f), vals: ch.map((t) => t.join(' ')) };
  },
};

const RESTE = (s) => s.replace(/^[^?]*\?\s*/, '');
// ───── Les 20 questions de lecture de figures de chaque chapitre ─────
// [type d'exercice, champ (id ou #rang), niveau, question (texte ou fonction), options]
const Q0 = {
  nom: 'Comment s’appelle ce solide ?', faces: 'Combien de faces a ce solide ?', aretes: 'Combien d’arêtes a ce solide ?', sommets: 'Combien de sommets a ce solide ?',
  patron: (P) => `Quel patron permet de fabriquer ce solide ? ${RESTE(P.consigne)}`.trim(),
};
const Q5 = { fam: 'À quelle famille appartient cette figure ?', co: 'Combien de côtés a cette figure ?', so: 'Combien de sommets a cette figure ?', ad: 'Combien d’angles droits a cette figure ?', nom: 'Quel est le nom le plus précis de cette figure ?' };
const alig = 'Observe la figure. Quels points sont alignés ?', nomme = (P, c) => `Observe la figure. ${c.label.replace(/^Nomme (\S+) /, 'Quelle écriture nomme $1 ').replace(/\.$/, '')} ?`;
const coo = (P, c) => `Quelles sont les coordonnées de ${c.label} ?`, plat = { plus: ['plat'] };
const O1 = {
  alig: { why: (P, c) => `Des points alignés sont sur une même droite : je vérifie avec la règle. ${c.groupes[0].join(', ').replace(/, (\w)$/, ' et $1')} sont alignés.` },
  nom: { why: (P, c) => `Parenthèses pour une droite, crochets pour un segment, un seul crochet du côté de l’origine pour une demi-droite : **${c.rep}**.` },
};
const O2 = { why: (P, c) => `${P.indice} ${c.label} : colonne ${c.rep[0]}, ligne ${c.rep.slice(1)}, donc **${c.rep}**.` };
const PLAN = {
  0: [['fiche', 'nom', 1, Q0.nom], ['fiche', 'faces', 1, Q0.faces], ['fiche', 'sommets', 1, Q0.sommets], ['patrons', 'patrons', 1, Q0.patron], ['fiche', 'aretes', 1, Q0.aretes], ['fiche', 'nom', 2, Q0.nom], ['fiche', 'faces', 2, Q0.faces], ['patrons', 'patrons', 2, Q0.patron], ['fiche', 'aretes', 2, Q0.aretes], ['fiche', 'sommets', 2, Q0.sommets],
    ['fiche', 'nom', 3, Q0.nom], ['patrons', 'patrons', 3, Q0.patron], ['fiche', 'faces', 3, Q0.faces], ['fiche', 'aretes', 3, Q0.aretes], ['fiche', 'sommets', 3, Q0.sommets], ['patrons', 'patrons', 2, Q0.patron], ['fiche', 'nom', 2, Q0.nom], ['fiche', 'faces', 3, Q0.faces], ['patrons', 'patrons', 3, Q0.patron], ['fiche', 'aretes', 3, Q0.aretes]],
  1: [['mesurer', 'm', 1], ['phrase', 'c', 1], ['nommer', '@nom', 1, nomme, O1.nom], ['nommer', '@alignes', 1, alig, O1.alig], ['mesurer', 'm', 2], ['phrase', 'c', 2], ['nommer', '@nom', 2, nomme, O1.nom], ['mesurer', 'm', 1], ['phrase', 'c', 1], ['nommer', '@alignes', 2, alig, O1.alig],
    ['mesurer', 'm', 3], ['phrase', 'c', 3], ['nommer', '@nom', 3, nomme, O1.nom], ['mesurer', 'm', 2], ['phrase', 'c', 2], ['nommer', '@alignes', 3, alig, O1.alig], ['mesurer', 'm', 3], ['phrase', 'c', 3], ['mesurer', 'm', 2], ['phrase', 'c', 3]],
  2: [['coord', '#0', 1, coo, O2], ['suivre', 'arr', 1], ['programme', 'c', 1], ['coord', '#1', 1, coo, O2], ['suivre', 'arr', 2], ['programme', 'c', 2], ['erreur', 'c', 2], ['coord', '#2', 1, coo, O2], ['depart', 'dep', 3], ['suivre', 'arr', 2],
    ['programme', 'c', 2], ['erreur', 'c', 3], ['suivre', 'arr', 3], ['depart', 'dep', 3], ['programme', 'c', 3], ['erreur', 'c', 2], ['suivre', 'arr', 3], ['programme', 'c', 3], ['depart', 'dep', 3], ['erreur', 'c', 3]],
  3: [['compter', 'n', 1], ['choisir', 'f', 1], ['compter', 'n', 1], ['choisir', 'f', 1], ['compter', 'n', 2], ['choisir', 'f', 2], ['compter', 'n', 2], ['choisir', 'f', 2], ['compter', 'n', 2], ['choisir', 'f', 2],
    ['compter', 'n', 3], ['choisir', 'f', 3], ['compter', 'n', 3], ['choisir', 'f', 3], ['compter', 'n', 3], ['choisir', 'f', 3], ['compter', 'n', 1], ['choisir', 'f', 1], ['compter', 'n', 3], ['choisir', 'f', 3]],
  4: [['nommer', 'c', 1], ['vrai', 'c', 1], ['nommer', 'c', 1], ['vrai', 'c', 1], ['nommer', 'c', 2], ['vrai', 'c', 2], ['nommer', 'c', 2], ['vrai', 'c', 2], ['nommer', 'c', 2], ['vrai', 'c', 2],
    ['nommer', 'c', 3], ['vrai', 'c', 3], ['nommer', 'c', 3], ['vrai', 'c', 3], ['nommer', 'c', 3], ['vrai', 'c', 3], ['nommer', 'c', 1], ['vrai', 'c', 1], ['nommer', 'c', 3], ['vrai', 'c', 3]],
  5: [['nom', 'n', 1], ['fiche', 'co', 1, Q5.co], ['devine', 'f', 1], ['fiche', 'ad', 1, Q5.ad], ['fiche', 'fam', 1, Q5.fam], ['nom', 'n', 2], ['devine', 'f', 2], ['fiche', 'so', 2, Q5.so], ['fiche', 'nom', 2, Q5.nom], ['fiche', 'ad', 2, Q5.ad],
    ['nom', 'n', 2], ['devine', 'f', 2], ['fiche', 'fam', 2, Q5.fam], ['fiche', 'co', 3, Q5.co], ['nom', 'n', 3], ['devine', 'f', 3], ['fiche', 'ad', 3, Q5.ad], ['fiche', 'so', 3, Q5.so], ['fiche', 'fam', 3, Q5.fam], ['fiche', 'nom', 3, Q5.nom]],
  6: [['nature', 'n', 3], ['calcul', 'm', 1], ['figure', 'f', 1], ['erreur', 'c', 2], ['nature', 'n', 3], ['calcul', 'm', 1], ['figure', 'f', 1], ['erreur', 'c', 2], ['calcul', 'm', 2], ['figure', 'f', 2],
    ['nature', 'n', 3], ['erreur', 'c', 2], ['calcul', 'm', 2], ['figure', 'f', 2], ['erreur', 'c', 3], ['calcul', 'm', 3], ['figure', 'f', 3], ['nature', 'n', 3], ['erreur', 'c', 3], ['erreur', 'c', 3]],
  7: [['nature', 'n', 1, null, plat], ['somme', 's', 1], ['nommer', 'n', 1], ['moitie', 'm', 1], ['nature', 'n', 1, null, plat], ['somme', 's', 2], ['nommer', 'n', 2], ['moitie', 'm', 2], ['tableau', 'na', 2, (P, c) => `Observe la figure. ${c.label.replace(/ :$/, '…')}`, plat], ['somme', 's', 2],
    ['nature', 'n', 1, null, plat], ['tableau', 'so', 2, 'Quelle est la somme des angles de cette figure ?'], ['moitie', 'm', 1], ['nommer', 'n', 2], ['tableau', 'mo', 3, 'Quelle est la moitié du plus grand angle de cette figure ?'], ['partage', 'm', 3], ['manquant', 'm', 3], ['somme', 's', 3], ['partage', 'm', 3], ['manquant', 'm', 3]],
  8: [['figure', 'f', 1], ['manquante', 'c', 1], ['figure', 'f', 1], ['manquante', 'c', 1], ['figure', 'f', 2], ['manquante', 'c', 2], ['erreur', 'c', 2], ['figure', 'f', 2], ['manquante', 'c', 2], ['erreur', 'c', 2],
    ['figure', 'f', 3], ['manquante', 'c', 3], ['erreur', 'c', 3], ['figure', 'f', 3], ['manquante', 'c', 3], ['erreur', 'c', 3], ['figure', 'f', 1], ['manquante', 'c', 2], ['erreur', 'c', 3], ['figure', 'f', 2]],
};

/** Les 40 questions d'un chapitre : { n: '3.21', ch, kind, … } ; celles de lecture de figures viennent d'un générateur. */
export const QCM = Object.fromEntries(Object.keys(TEXTES).map((ch) => [ch, [...TEXTES[ch], ...PLAN[ch].map(([type, champ, niv, q, o]) => ({ kind: 'figures', gen: { type, champ, niv, q, o: o || {} } }))].map((x, k) => ({ ...x, ch: Number(ch), n: `${ch}.${String(k + 1).padStart(2, '0')}` }))]));

/** Dernière figure de la correction pas à pas (montrée avec « À retenir »). */
function solution(P) {
  let s = null; const voir = (v) => { if (v && typeof v === 'object' && v.t) s = v; };
  for (const e of P.etapes || []) { for (const vue of e.vues || []) vue.forEach(voir); (e.fin || []).forEach(voir); }
  return s;
}
/** « À retenir » : l'indice de méthode, puis la phrase de la correction quand elle est courte. */
function retenir(P) {
  const e = P.etapes?.at(-1), vue = e && (e.fin || e.vues?.at(-1)) || [];
  const T = vue.map((x) => (typeof x === 'string' ? x : x?.rep && typeof x.rep === 'string' ? x.rep : null)).filter(Boolean).join(' ');
  return T && T.length <= 170 && !T.includes('\n') ? `${P.indice} ${T}` : P.indice;
}
/** Champ choisi : son id, « #rang » ou « @type » (le premier champ de ce type). */
const champDe = (P, id) => (id[0] === '#' ? P.champs[Number(id.slice(1))] : id[0] === '@' ? P.champs.find((c) => c.type === id.slice(1)) : P.champs.find((c) => c.id === id));
const repTxt = (c) => (c.type === 'choix' ? c.opts[c.rep] : c.type === 'mesure' ? mesTxt(c.rep, c.u) : c.type === 'entier' ? String(c.rep) : null);
/** Exercice à plusieurs réponses (fiche d'identité, tableau) : « À retenir » rappelle toute la fiche. */
function fiche(P) {
  const L = P.champs.map((c) => repTxt(c) !== null && `${c.label.replace(/ ?:$/, '')} : **${repTxt(c)}**`).filter(Boolean);
  return `${P.indice} ${L.join(' ; ')}.`;
}

/** Question prête à afficher. graine : la même figure pour la même graine. */
export function buildQ(it, graine = 1) {
  if (!it.gen) return it;
  const { type, champ, niv, q, o } = it.gen, k0 = Math.imul(graine, 6007) + it.ch * 99991 + Number(it.n.split('.')[1]) * 1009;
  for (let k = 0; k < 600; k++) {
    const seed = (k0 + k * 7919) >>> 0, P = generate(it.ch, niv, seed, type); if (P.type !== type || P.trace) continue;
    const c = champDe(P, champ); if (!c || !CONV[c.type]) continue;
    const R = CONV[c.type](P, c, rng(seed ^ 0x5bd1e995), o); if (!R) continue;
    const figs = P.figs?.length ? P.figs : null, texte = typeof q === 'function' ? q(P, c) : q || P.consigne;
    const why = o.why ? o.why(P, c) : R.figs ? P.indice : P.champs.length > 1 ? fiche(P) : retenir(P); // figures proposées : la correction de l'exercice les nomme A, B, C… dans un autre ordre
    const fig = figs && (figs.length === 1 ? figs[0] : { figs }), sol = R.figs ? null : solution(P), meme = sol && (figs || []).some((f) => JSON.stringify(f) === JSON.stringify(sol));
    return { ...it, q: texte, texte: P.texte?.length ? P.texte : null, choix: R.choix, why, fig, sol: meme ? null : sol, P, c, vals: R.vals };
  }
  throw new Error(`QCM ${it.n} : aucun exercice « ${type} » utilisable`);
}
export const lettre = ABC;
