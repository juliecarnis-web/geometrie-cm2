// Chapitre 0 : fiche d'identité d'un solide et choix de ses patrons (énoncé, vérification, correction pas à pas). Sert aux leçons, puis aux générateurs.
import { NOMS, compte, projeter, POLYEDRES } from '../fig/solide.js';
import { deplier, cadreCommun, rectangles, cylindrePatron, conePatron } from '../fig/patron.js';

const ORDRE = ['cube', 'pave', 'prisme', 'pyramide', 'cylindre', 'cone', 'boule'], BASE = { 3: 'un triangle', 4: 'un carré', 5: 'un pentagone', 6: 'un hexagone' };
/** Phrases de comptage, avec les nombres calculés sur le solide lui-même. */
export function comptage(S) {
  const c = compte(S), n = S.base || 4;
  if (S.n === 'cube' || S.n === 'pave') return { ...c, f: `Dessus, dessous, devant, derrière, à gauche, à droite : **6 faces**${S.n === 'cube' ? ' carrées' : ''}.`, a: '4 en bas, 4 en haut et 4 debout : 4 + 4 + 4 = **12 arêtes**.', s: '4 en bas et 4 en haut : 4 + 4 = **8 sommets**.' };
  if (S.n === 'prisme') return { ...c, f: `Les bases comptent parmi les faces : 2 bases + ${n} faces latérales = **${c.faces} faces**.`, a: `${n} pour chaque base et ${n} entre les bases : ${n} + ${n} + ${n} = **${c.aretes} arêtes**.`, s: `${n} pour chaque base : ${n} + ${n} = **${c.sommets} sommets**.` };
  if (S.n === 'pyramide') return { ...c, f: `1 base + ${n} faces triangulaires = **${c.faces} faces**.`, a: `${n} autour de la base et ${n} qui montent : ${n} + ${n} = **${c.aretes} arêtes**.`, s: `${n} autour de la base et 1 en haut : ${n} + 1 = **${c.sommets} sommets**.` };
  return { ...c, ...{
    cylindre: { f: '**2 faces planes** (deux disques) et **1 surface courbe**.', a: 'Une arête est un segment. Ici, les bords sont des cercles : **aucune arête**.', s: 'Aucune arête ne se rencontre : **aucun sommet**.' },
    cone: { f: '**1 face plane** (un disque) et **1 surface courbe**.', a: 'Le bord du disque est un cercle, pas un segment : **aucune arête**.', s: 'La pointe du cône : **1 sommet**.' },
    boule: { f: '**Aucune face plane** et **1 surface courbe**.', a: '**Aucune arête**.', s: '**Aucun sommet**.' } }[S.n] };
}
const POURQUOI_NOM = { cube: 'Toutes ses faces sont des carrés.', pave: 'Toutes ses faces sont des rectangles.', prisme: 'Il a deux bases superposables et parallèles, reliées par des rectangles.', pyramide: 'Toutes les faces triangulaires se rejoignent en un seul sommet.', cylindre: 'Il a deux disques et une surface courbe.', cone: 'Il a un disque, une surface courbe et une pointe.', boule: 'Sa surface est entièrement courbe.' };

/** S : solide ; patrons : [{ formes, ok, pourquoi }] (une figure A, B, C… par patron). */
export function ficheSolide(S, patrons = [], { consigne = 'Rédige la fiche d’identité du solide, puis identifie son patron.' } = {}) {
  const c = comptage(S), poly = POLYEDRES.includes(S.n), G = projeter(S), vu = (L) => L.filter((x) => x.vue).length, rond = !poly;
  const pf = poly ? { [vu(G.faces)]: 'Compte aussi les faces cachées.' } : {}, pa = poly ? { [c.sommets]: 'Tu as compté les sommets. Une arête est un segment.', [vu(G.aretes)]: 'Compte aussi les arêtes en pointillés.' } : {}, ps = poly ? { [c.aretes]: 'Tu as compté les arêtes. Un sommet est un point.', [vu(G.sommets)]: 'Compte aussi le sommet caché.' } : {};
  if (poly && S.n === 'prisme') pf[S.base || 4] = 'Les bases comptent parmi les faces.'; if (S.n === 'pyramide') { pf[S.base || 4] = 'La base compte aussi parmi les faces.'; ps[S.base || 4] = 'N’oublie pas le sommet du haut.'; }
  for (const [p, v] of [[pf, c.faces], [pa, c.aretes], [ps, c.sommets]]) delete p[v];
  const rond2 = rond ? 'Un bord courbe n’est pas une arête : une arête est un segment.' : undefined, cadre = patrons.length > 1 ? cadreCommun(patrons.map((p) => p.formes).filter((f) => f.length)) : undefined, fs = patrons.map((p) => ({ t: 'patron', formes: p.formes, cadre, alt: p.texte || 'Patron proposé', ...(p.texte ? { texte: p.texte } : {}) }));
  const champs = [{ id: 'nom', type: 'choix', label: 'Nom', opts: ORDRE.map((n) => NOMS[n]), rep: ORDRE.indexOf(S.n), msg: `Observe la forme des faces${rond ? ' et la surface courbe' : ''}.`, msgs: S.n === 'pave' ? { 0: 'Dans un cube, toutes les faces sont des carrés.' } : S.n === 'prisme' ? { 3: 'Dans une pyramide, les faces latérales se rejoignent en un seul sommet.' } : S.n === 'pyramide' ? { 2: 'Un prisme a deux bases superposables. Ici, il n’y en a qu’une.' } : {} },
    { id: 'faces', type: 'entier', label: rond ? 'Nombre de faces planes' : 'Nombre de faces', rep: c.faces, pieges: rond ? { [c.faces + 1]: 'La surface courbe n’est pas une face plane.' } : pf },
    ...(rond ? [{ id: 'courbes', type: 'entier', label: 'Nombre de surfaces courbes', rep: c.courbes }] : []),
    { id: 'aretes', type: 'entier', label: 'Nombre d’arêtes', rep: c.aretes, pieges: pa, msg: rond2 }, { id: 'sommets', type: 'entier', label: 'Nombre de sommets', rep: c.sommets, pieges: ps, msg: S.n === 'cone' ? 'Regarde la pointe du cône.' : undefined }];
  const justes = patrons.map((p, i) => (p.ok ? i : -1)).filter((i) => i >= 0);
  if (patrons.length) champs.push({ id: 'patrons', type: 'figures', label: patrons.length > 1 ? 'Quel(s) patron(s) est (sont) correct(s) ?' : 'Patron', figs: fs, rep: justes, pourquoi: patrons.map((p) => p.pourquoi) });
  const cache = poly && G.faces.some((f) => !f.vue) ? ['Je compte aussi les éléments cachés (en pointillés), sans les compter deux fois.'] : [];
  return {
    consigne, figs: [S], champs, solide: S, indice: 'J’observe la forme des faces. Je compte aussi ce qui est caché, en pointillés.',
    etapes: [
      { titre: 'J’observe le solide', vues: [[S], [S, POURQUOI_NOM[S.n]]], fin: [S, POURQUOI_NOM[S.n]] },
      { titre: 'Je compte ses faces', vues: [[{ ...S, montre: poly ? { f: 'tout' } : { f: 'tout', c: true } }, ...cache, c.f]] },
      { titre: 'Je compte ses arêtes', vues: [[{ ...S, montre: poly ? { e: 'tout' } : {} }, c.a]] },
      { titre: 'Je compte ses sommets', vues: [[{ ...S, montre: { s: 'tout' } }, c.s]] },
      { titre: 'Je reconnais sa forme', vues: [[{ rep: `C’est ${S.n === 'pyramide' || S.n === 'boule' ? 'une' : 'un'} **${NOMS[S.n]}**${['prisme', 'pyramide'].includes(S.n) ? `. Sa base est ${BASE[S.base || 4]}.` : '.'}` }]] },
      ...(patrons.length ? [{ titre: 'Je vérifie le patron', vues: [[patrons.length > 1 ? { figs: fs.map((f, i) => ({ S: f, nom: `**${'ABCD'[i]}**` })) } : fs[0], 'Je vérifie la forme, le nombre et les dimensions des faces, puis j’imagine le pliage.'], [patrons.length > 1 ? { figs: fs.map((f, i) => ({ S: { ...f, fond: patrons[i].ok ? '#e2f1d6' : '#fff' }, nom: `**${'ABCD'[i]}** ${patrons[i].ok ? '✓' : '✗'}` })) } : { ...fs[0], fond: patrons[0].ok ? '#e2f1d6' : '#fff' }, ...patrons.map((p, i) => `${patrons.length > 1 ? `**${'ABCD'[i]}** : ` : ''}${p.pourquoi}`)]] }] : []),
    ],
  };
}
// ───── Patrons des leçons ─────
const CROIX = [[2, 1], [2, 0], [2, 3], [2, 5], [3, 4]];
export const croix = (S) => deplier(S, CROIX);
export const etoile = (S) => deplier(S, Array.from({ length: S.base || 4 }, (_, i) => [0, i + 1]));
export const eventail = (S) => deplier(S, [[0, 1], ...Array.from({ length: (S.base || 4) - 1 }, (_, i) => [i + 1, i + 2])]);
/** Prisme : les faces latérales en bande, une base de chaque côté de la deuxième. */
export const bande = (S) => deplier(S, [[2, 0], [2, 1], ...Array.from({ length: S.base - 1 }, (_, i) => [i + 2, i + 3])]);
/** Prisme triangulaire faux : les deux bases du même côté de la bande. */
export function basesMemeCote(S) { const [ray, h] = S.dim, a = ray * Math.sqrt(3), t = (x) => ({ P: [[x, 0], [x + a, 0], [x + a / 2, (a * Math.sqrt(3)) / 2]] }); return [...rectangles([[0, 0], [1, 0], [2, 0]], [a, a, a], [h]), t(0), t(2 * a)]; }
export { rectangles, cylindrePatron, conePatron };
/** Question « clique sur … » sur un solide. quoi : 'sommet', 'arete', 'face'. */
export function montrer(S, quoi) {
  const p = { sommet: 's', arete: 'e', face: 'f' }[quoi], G = projeter(S), L = { sommet: G.sommets, arete: G.aretes, face: G.faces }[quoi], art = { sommet: 'un sommet', arete: 'une arête', face: 'une face' }, def = { sommet: 'Un sommet est un point où se rencontrent plusieurs arêtes.', arete: 'Une arête est un segment à la rencontre de deux faces.', face: 'Une face est une surface plane du solide.' };
  const nomme = (v) => art[{ s: 'sommet', e: 'arete', f: 'face' }[v[0]]];
  return { consigne: `Clique sur ${art[quoi]} de ce solide.`, indice: def[quoi], champs: [{ id: 'c', type: 'cible', label: 'Ma réponse', fig: S, bons: L.map((x) => x.id), txt: `${art[quoi]} (en vert sur la correction)`, nomme, familles: ['s', 'e', 'f'].filter((x) => x !== p).map((x) => [`^${x}`, `Tu as montré ${nomme(x)}. ${def[quoi]}`]) }],
    etapes: [{ titre: `Je me rappelle : ${art[quoi]}`, vues: [[def[quoi]]] }, { titre: 'Je montre sur la figure', vues: [[{ ...S, montre: { [p]: 'tout' } }, `En vert : ${quoi === 'arete' ? `les ${L.length} arêtes` : `les ${L.length} ${quoi}s`}${quoi === 'face' ? ' (les faces cachées sont en orange)' : ''}.`]] }] };
}
