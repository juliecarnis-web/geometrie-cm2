// Leçons « Apprendre », chapitres 3 à 8 : textes recopiés des fiches mémo LECONS_GEOM (pages 4 à 9) ; titres des étapes : diapositives SLIDE_GEOM
// (chapitres 3 et 4 ; les chapitres 5 à 8 n'en ont pas). Coquilles et erreurs des fiches corrigées d'après les cas 45 à 48 du README.
// Exemple guidé : celui de la fiche, refait pas à pas ; d'autres exemples et « À toi de jouer » : exercices des générateurs (vérifiés) et « Je m'entraîne » de la fiche.
import { generate } from '../gen/index.js';
import { tracer } from '../gen/outils.js';

const G = (ch, niv, type, seed = 3) => { const P = generate(ch, niv, seed, type); if (P.type !== type) throw new Error(`leçon ${ch} : pas de ${type}`); return P; };
const pl = (box, pts, els, o = {}) => ({ t: 'plan', box, pts, els, fs: 0.55, ...o });
const ROUGE = '#d32f2f', VERT = '#3f7f1f', ORANGE = '#e07b00', AXE = { k: 'axe', c: ROUGE };

// ───── Chapitre 3 : la symétrie axiale ─────
const ax = (P, d = 0) => P.map(([x, y]) => [x, 2 * d - y]); // symétrique par rapport à la droite horizontale y = d
const DEMI = [[2, 4], [2, 6], [4, 6], [4, 4], [9, 4], [9, 6], [11, 6], [11, 4]], q3 = (els, o = {}) => ({ t: 'plan', grille: true, box: [0, -7, 13, 7], pts: {}, els, ...o });
const axe3 = { k: 'seg', a: [0.2, 0], b: [12.8, 0], c: ROUGE, dash: true, w: 1.2 }, segs = (P, c) => P.slice(1).map((q, i) => ({ k: 'seg', a: P[i], b: q, ...(c ? { c, w: 1.4 } : {}) }));
const SYM_ENONCE = q3([...segs(DEMI), axe3]);
const axesFig = (n) => { // parallélogramme (0), rectangle (2), carré (4), octogone régulier (8) : cas 45
  const R = { 0: [[0, 0], [3, 0], [4, 2], [1, 2]], 2: [[0, 0], [4, 0], [4, 2], [0, 2]], 4: [[0, 0], [2.4, 0], [2.4, 2.4], [0, 2.4]], 8: Array.from({ length: 8 }, (_, i) => [1.3 + 1.3 * Math.cos(((22.5 + 45 * i) * Math.PI) / 180), 1.3 + 1.3 * Math.sin(((22.5 + 45 * i) * Math.PI) / 180)]) }[n];
  const g = [R.reduce((a, p) => a + p[0], 0) / R.length, R.reduce((a, p) => a + p[1], 0) / R.length], dirs = { 0: [], 2: [0, 90], 4: [0, 45, 90, 135], 8: [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5] }[n];
  return pl([g[0] - 2.6, g[1] - 2, g[0] + 2.6, g[1] + 2], {}, [{ k: 'poly', p: R }, ...dirs.map((a) => { const u = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return { k: 'seg', a: [g[0] - u[0] * 2.2, g[1] - u[1] * 2.2], b: [g[0] + u[0] * 2.2, g[1] + u[1] * 2.2], c: ROUGE, dash: true, w: 1 }; })]);
};
const EX3 = { chip: 'Compléter une demi-figure (leçon)', source: 'Fiche 3, exemple guidé', consigne: 'Complète la figure par symétrie : l’axe est en rouge.', figs: [SYM_ENONCE], champs: [], etapes: [
  { titre: 'Je repère l’axe', vues: [[q3([...segs(DEMI), { ...axe3, w: 2.2 }]), 'L’axe est la droite en **pointillés rouges**.']] },
  { titre: 'Je compte la distance de chaque point jusqu’à l’axe', vues: [[q3([...segs(DEMI), axe3, ...[[2, 4], [2, 6]].map((p) => ({ k: 'seg', a: p, b: [p[0], 0], c: VERT, dash: true }))]), 'Le point (2 ; 4) est à **4 carreaux** de l’axe ; le point (2 ; 6) à **6 carreaux**.']] },
  { titre: 'Je reporte la même distance de l’autre côté', vues: [[q3([...segs(DEMI), axe3], { pts: Object.fromEntries(ax(DEMI).map((p, i) => [`P${i}`, p])), muets: ax(DEMI).map((_, i) => `P${i}`) }), 'Chaque point est reporté à la **même distance**, de l’autre côté de l’axe.']] },
  { titre: 'Je relie les points dans le même ordre', vues: [[q3([...segs(DEMI), ...segs(ax(DEMI), VERT), axe3]), 'La figure complète : les deux moitiés se superposent si je plie sur l’axe.']] }] };

// ───── Chapitre 4 : construire en respectant le codage ─────
const T4 = { A: [1, 5], B: [1, 0.5], C: [5.5, 0.5] }, b4 = [-0.2, -0.6, 7.5, 6], code4 = [{ k: 'droit', s: 'B', a: 'A', b: 'C', c: ROUGE }, { k: 'eg', a: 'A', b: 'B' }, { k: 'eg', a: 'B', b: 'C' }];
const EX4 = { chip: 'Triangle rectangle isocèle (leçon)', source: 'Fiche 4, exemple guidé', consigne: 'Construis le triangle ABC d’après son codage : angle droit en B, AB = BC.', figs: [pl(b4, T4, [{ k: 'poly', p: ['A', 'B', 'C'] }, ...code4], { leve: 4 })], champs: [], etapes: [
  { titre: 'Je lis le codage', vues: [[pl(b4, T4, [{ k: 'poly', p: ['A', 'B', 'C'] }, ...code4], { leve: 4 }), 'Angle droit en **B**. **AB = BC**. A, B et C sont les sommets.']] },
  { titre: 'Je trace le segment [BC]', vues: [[pl(b4, { B: T4.B, C: T4.C }, [{ k: 'seg', a: 'B', b: 'C' }, { k: 'regle', zero: T4.B, vers: T4.C, L: 6, cote: -1 }]), 'Je trace [BC] à la règle.']] },
  { titre: 'Je trace un angle droit en B', vues: [[pl(b4, { B: T4.B, C: T4.C }, [{ k: 'seg', a: 'B', b: 'C' }, { k: 'demi', a: 'B', b: [1, 5] }, { k: 'equerre', s: T4.B, vers: T4.C, cote: 1, l1: 4, l2: 3 }]), 'Avec l’équerre, je trace la demi-droite perpendiculaire à [BC] en B.']] },
  { titre: 'Je reporte la longueur BC', vues: [[pl(b4, T4, [{ k: 'seg', a: 'B', b: 'C' }, { k: 'demi', a: 'B', b: 'A' }, { k: 'compas', p: 'B', m: 'C', h: 3.4 }, { k: 'arc', o: 'B', r: 4.5, a0: 75, a1: 105, c: '#8a8a8a' }]), 'J’ouvre le compas de B à C, puis je pique en B et je reporte cette longueur sur la demi-droite : je place **A**.']] },
  { titre: 'Je relie A à C', vues: [[pl(b4, T4, [{ k: 'poly', p: ['A', 'B', 'C'] }, ...code4]), 'Je relie A à C. Je vérifie : angle droit en B, AB = BC.']] }] };
const trace4 = (consigne, pts, els, controle) => tracer({ consigne, figs: [], indice: 'Je lis toutes les données, je trace d’abord un côté, puis j’utilise l’équerre et le compas.', juste: [pl(cadre(pts), pts, els)], controle });
function cadre(P) { const L = Object.values(P), x = L.map((p) => p[0]), y = L.map((p) => p[1]); return [Math.min(...x) - 1, Math.min(...y) - 1, Math.max(...x) + 1, Math.max(...y) + 1]; }

// ───── Chapitre 5 : les polygones ─────
const pent = { A: [3, 5], E: [5.4, 3.4], D: [4.6, 0.6], C: [1.4, 0.6], B: [0.6, 3.4] }, b5 = [-0.6, -0.4, 6.6, 6];
const EX5 = { chip: 'Un pentagone (leçon)', source: 'Fiche 5, exemple guidé', consigne: 'Observe la figure, puis code-la.', figs: [pl(b5, pent, [{ k: 'poly', p: ['A', 'E', 'D', 'C', 'B'] }])], champs: [], etapes: [
  { titre: 'J’observe et je compte', vues: [[pl(b5, pent, [{ k: 'poly', p: ['A', 'E', 'D', 'C', 'B'] }]), '**5 côtés** : c’est un **pentagone**. 5 sommets : A, B, C, D, E.']] },
  { titre: 'Je cherche les côtés de même longueur', vues: [[pl(b5, pent, [{ k: 'poly', p: ['A', 'E', 'D', 'C', 'B'] }, { k: 'eg', a: 'B', b: 'A' }, { k: 'eg', a: 'A', b: 'E' }, { k: 'eg', a: 'B', b: 'C', n: 2 }, { k: 'eg', a: 'E', b: 'D', n: 2 }]), 'BA = AE ; BC = ED. Tous les côtés n’ont pas la même longueur.']] },
  { titre: 'Je cherche les angles droits et les côtés parallèles', vues: [[pl(b5, pent, [{ k: 'poly', p: ['A', 'E', 'D', 'C', 'B'] }, { k: 'eg', a: 'B', b: 'A' }, { k: 'eg', a: 'A', b: 'E' }, { k: 'eg', a: 'B', b: 'C', n: 2 }, { k: 'eg', a: 'E', b: 'D', n: 2 }]), 'Aucun angle droit, aucun côté parallèle à un autre. La figure est codée.']] }] };
const DR = (L) => L.map((s) => { const i = 'ABCD'.indexOf(s); return { k: 'droit', s, a: 'ABCD'[(i + 3) % 4], b: 'ABCD'[(i + 1) % 4] }; }), EG = (L) => L.map(([a, b, n]) => ({ k: 'eg', a, b, n }));
const CODES = { rectangle: DR(['A', 'B', 'C', 'D']), losange: EG([['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']]), carré: [...DR(['A', 'B', 'C', 'D']), ...EG([['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']])], parallélogramme: EG([['A', 'B'], ['C', 'D'], ['B', 'C', 2], ['D', 'A', 2]]), trapèze: [], 'trapèze rectangle': DR(['A', 'B']) };
const QUAD = (P, nom) => pl(cadre(P), P, [{ k: 'poly', p: Object.keys(P) }, ...CODES[nom]], { alt: nom });
const familles = [['rectangle', { A: [0, 2], B: [0, 0], C: [3.5, 0], D: [3.5, 2] }], ['losange', { A: [1.4, 2], B: [0, 0], C: [1.4, -2], D: [2.8, 0] }], ['carré', { A: [0, 2.2], B: [0, 0], C: [2.2, 0], D: [2.2, 2.2] }], ['parallélogramme', { A: [0.9, 2], B: [0, 0], C: [3, 0], D: [3.9, 2] }], ['trapèze', { A: [0.8, 2], B: [0, 0], C: [3.6, 0], D: [2.6, 2] }], ['trapèze rectangle', { A: [0, 2], B: [0, 0], C: [3.6, 0], D: [2.4, 2] }]];

// ───── Chapitre 6 : le cercle ─────
const B6 = [0, 0], po = (a, r = 3) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)], P6 = { B: B6, A: po(180), E: po(55), D: po(235), F: po(320), C: po(110) }, b6 = [-4.3, -4.3, 4.3, 4.3];
const c6 = (els) => pl(b6, P6, [{ k: 'cercle', o: 'B', r: 3 }, ...els]);
const EX6 = { chip: 'Suivre un programme (leçon)', source: 'Fiche 6, exemple guidé (programme de l’exercice 60, cas 47)', consigne: 'Suis le programme de construction.', texte: ['– Trace un segment [AB].', '– Trace le cercle de centre B passant par A.', '– Trace en noir un diamètre [ED].', '– Trace en rouge une corde [DF].', '– Trace en vert un rayon [BC].'], figs: [], champs: [], etapes: [
  { titre: 'Je trace [AB] et le cercle', vues: [[pl(b6, { A: P6.A, B: B6 }, [{ k: 'seg', a: 'A', b: 'B' }, { k: 'compas', p: 'B', m: 'A', h: 3.6 }]), 'J’ouvre le compas de B à A, je pique en **B** : le cercle passe par A.'], [c6([{ k: 'seg', a: 'A', b: 'B' }]), 'Le cercle de centre B passe par A : **[BA] est un rayon**.']] },
  { titre: 'Je trace le diamètre [ED]', vues: [[c6([{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'E', b: 'D', w: 1.6 }]), 'Le diamètre passe par le centre B et relie deux points du cercle.']] },
  { titre: 'Je trace la corde [DF] en rouge', vues: [[c6([{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'E', b: 'D' }, { k: 'seg', a: 'D', b: 'F', c: ROUGE, w: 1.6 }]), 'La corde relie deux points du cercle, sans passer par le centre.']] },
  { titre: 'Je trace le rayon [BC] en vert', vues: [[c6([{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'E', b: 'D' }, { k: 'seg', a: 'D', b: 'F', c: ROUGE }, { k: 'seg', a: 'B', b: 'C', c: VERT, w: 1.6 }]), 'Le rayon relie le centre B à un point du cercle. Le diamètre mesure **deux rayons**.']] }] };

// ───── Chapitre 7 : les angles ─────
const T7 = { A: [0, 4.5], B: [0, 0], C: [4.5 * Math.sqrt(3), 0] }, b7 = [-1.2, -1.1, 9, 5.6], ang = (s, a, b, m) => (m === 90 ? [{ k: 'droit', s, a, b, c: ORANGE }, { k: 'angle', s, a, b, cache: true, txt: '90°' }] : [{ k: 'angle', s, a, b, c: m < 90 ? '#3f8f2c' : ROUGE, txt: `${m}°`, ...(m < 45 ? { r: 1.4, td: 2.6 } : {}) }]);
const f7 = (els = []) => pl(b7, T7, [{ k: 'poly', p: ['A', 'B', 'C'] }, ...ang('A', 'B', 'C', 60), ...ang('B', 'A', 'C', 90), ...ang('C', 'A', 'B', 30), ...els]);
const EX7 = { chip: 'Un triangle (leçon)', source: 'Fiche 7, exemple guidé (cas 48 : angle ABC)', consigne: 'Nomme les angles, donne leur nature, calcule leur somme, puis la moitié du plus grand.', figs: [f7()], champs: [], etapes: [
  { titre: 'Je lis et je code', vues: [[f7(), '^BAC^ = 60° (aigu) ; ^ABC^ = 90° (droit) ; ^BCA^ = 30° (aigu).']] },
  { titre: 'Je calcule la somme des angles', vues: [[f7(), { rep: '60 + 90 + 30 = 180°' }, 'Dans un triangle, la somme des angles est toujours 180°.']] },
  { titre: 'Je calcule la moitié du plus grand angle', vues: [[f7(), 'Le plus grand angle est ^ABC^ : 90°.', { rep: '90 ÷ 2 = 45°' }]] }] };

// ───── Chapitre 8 : programmes de construction ─────
const P8 = { A: [-2, 0], C: [0, 0], B: [2, 0], D: [0, 2], E: [4, 2], F: [4, -2], G: [0, -2] }, b8 = [-3, -3, 5, 3], VU8 = ['AB', 'ABC', 'ABCDG', 'ABCDGE', 'ABCDGEF', 'ABCDGEF'], f8 = (k, vu = 5) => pl(b8, Object.fromEntries([...VU8[vu]].map((n) => [n, P8[n]])), [['A', 'B'], ['D', 'G'], ['D', 'E'], ['E', 'F'], ['F', 'G']].slice(0, k).map(([a, b]) => ({ k: 'seg', a, b })), { fond: 'points' });
const PROG8 = ['Trace un segment [AB] de 4 cm.', 'Place C, le milieu de [AB].', 'Trace le segment [DG] de 4 cm, perpendiculaire à [AB], dont C est le milieu.', 'Trace le segment [DE] de 4 cm, perpendiculaire à [DG].', 'Trace le segment [EF] de 4 cm, perpendiculaire à [DE].', 'Trace le segment [FG].'];
const EX8 = { chip: 'Rédiger un programme (leçon)', source: 'Fiche 8, exemple guidé (deux exemples séparés, C milieu de [AB] : cas 47)', consigne: 'Écris le programme de construction de cette figure (1 intervalle = 1 cm).', figs: [f8(5)], champs: [], etapes: [
  { titre: 'J’observe la figure', vues: [[f8(5), 'Je repère les points, les segments, les angles droits et les longueurs égales.']] },
  { titre: 'J’écris les étapes dans l’ordre', vues: PROG8.map((l, k) => [f8(k < 2 ? 1 : k, k), `${k + 1}. ${l}`]), fin: [f8(5), ...PROG8.map((l, k) => `${k + 1}. ${l}`)] },
  { titre: 'Je vérifie', vues: [[f8(5), 'Je construis en suivant mon programme : mon dessin est identique au modèle.']] }] };

export const LECONS2 = {
  3: {
    mascotte: 'mascotte-03', intro: 'Reproduire une figure en respectant un axe de symétrie.',
    vocab: [['axe de symétrie', 'Il divise une figure en 2 parties symétriques.'], ['deux points symétriques', 'Ils sont à la même distance de l’axe.'], ['le point sur l’axe', 'Il ne bouge pas.']],
    retenir: [
      { h: 'La symétrie axiale' }, 'Une figure est **symétrique** si elle est le reflet d’une autre par rapport à un ==axe de symétrie==.',
      { h: 'Pour trouver un axe de symétrie' }, { liste: ['Les deux moitiés se superposent si on plie sur l’axe.', 'Une figure peut avoir aucun axe, un ou plusieurs axes.'] },
      { figs: [[0, 'aucun axe'], [2, '2 axes'], [4, '4 axes'], [8, '8 axes']].map(([n, nom]) => ({ S: axesFig(n), nom })) },
    ],
    diapos: 3, demarche: ['Je repère ou je cherche l’axe', 'Je trace le ou les axes', 'Je place les points symétriques', 'Je relie puis je contrôle'],
    methodes: [{ titre: 'Pour construire une symétrie', etapes: ['Je repère l’axe.', 'Je compte la distance de chaque point jusqu’à l’axe.', 'Je reporte exactement la même distance de l’autre côté.', 'Je relie les points dans le même ordre.'] }],
    penseA: ['compléter une demi-figure avec précision', 'retrouver le ou les axes d’une figure', 'garder les mêmes distances par rapport à l’axe', 'travailler avec soin et méthode'],
    retiensEncore: ['L’axe de symétrie divise la figure en deux moitiés qui se reflètent.', 'Deux points symétriques sont à la même distance de l’axe.', 'Un point placé sur l’axe ne bouge pas.', 'On reporte toujours la même distance de l’autre côté de l’axe.', 'Une figure peut avoir 0, 1 ou plusieurs axes de symétrie.'],
    exemples: [EX3, { chip: 'Choisir le symétrique', source: 'Ajout', ...G(3, 1, 'choisir') }, { chip: 'Compter les axes', source: 'Ajout', ...G(3, 2, 'compter') }],
    jouer: [
      { source: 'Fiche 3, Je m’entraîne a)', ...tracer({ consigne: 'Complète cette demi-figure en respectant l’axe de symétrie (rouge).', figs: [q3([...segs([[1, 4], [1, 5], [3, 5], [3, 4], [10, 4], [10, 5], [12, 5], [12, 4]]), axe3])], indice: 'Je compte les carreaux jusqu’à l’axe, puis je reporte la même distance de l’autre côté.', juste: [q3([...segs([[1, 4], [1, 5], [3, 5], [3, 4], [10, 4], [10, 5], [12, 5], [12, 4]]), ...segs(ax([[1, 4], [1, 5], [3, 5], [3, 4], [10, 4], [10, 5], [12, 5], [12, 4]]), VERT), axe3])], controle: ['Chaque sommet est à la même distance de l’axe que son symétrique.', 'Les points sont reliés dans le même ordre.', 'Si je plie sur l’axe, les deux moitiés se superposent.'] }) },
      { source: 'Fiche 3, Je m’entraîne b)', ...tracer({ consigne: 'Trace l’axe de symétrie de cette figure.', figs: [{ t: 'plan', grille: true, box: [0, 0, 8, 8], pts: {}, els: [{ k: 'poly', p: [[2, 2], [6, 2], [6, 6], [2, 6]] }] }], indice: 'J’imagine que je plie la figure.', juste: [{ t: 'plan', grille: true, box: [0, 0, 8, 8], pts: {}, els: [{ k: 'poly', p: [[2, 2], [6, 2], [6, 6], [2, 6]] }, ...[[[4, 0.5], [4, 7.5]], [[0.5, 4], [7.5, 4]], [[0.5, 0.5], [7.5, 7.5]], [[0.5, 7.5], [7.5, 0.5]]].map(([a, b]) => ({ k: 'seg', a, b, c: ROUGE, dash: true, w: 1.2 }))] }, 'Le carré a **4 axes** de symétrie.'], controle: ['J’ai tracé les 4 axes, en rouge.', 'Les deux moitiés se superposent pour chaque axe.', '2 axes passent par les milieux des côtés opposés, 2 par les diagonales.'] }) },
      { source: 'Ajout', ...G(3, 1, 'point') }, { source: 'Ajout', ...G(3, 1, 'choisir', 5) }, { source: 'Ajout', ...G(3, 2, 'compter', 4) }, { source: 'Ajout', ...G(3, 2, 'sommet') }, { source: 'Ajout', ...G(3, 3, 'axes') },
    ],
  },
  4: {
    mascotte: 'mascotte-04', intro: 'Observer, lire le codage et construire une figure avec précision.',
    vocab: [['angle droit', 'un petit carré dans le coin.'], ['segments de même longueur', 'le même petit trait sur chaque segment.'], ['autre famille de longueurs égales', 'deux petits traits.'], ['droites parallèles', '(d) // (e)'], ['droites perpendiculaires', '(d) ⊥ (e)'], ['point', 'une croix et une lettre.']],
    retenir: [
      { liste: ['Les figures sont dessinées rapidement.', 'Elles ne sont pas forcément « belles ».', 'Je ne reproduis pas ce que je vois.', 'Je respecte le codage.'] },
      { bulle: ['En géométrie, on construit d’après les **propriétés codées**, pas d’après l’apparence du dessin.'] },
    ],
    diapos: 4, demarche: ['Je lis le codage', 'Je prépare ma construction', 'Je trace les perpendiculaires et les parallèles', 'Je contrôle avec les instruments'],
    methodes: [{ titre: 'Je construis la figure', etapes: ['J’observe le codage.', 'Je choisis mes instruments : règle, équerre, compas.', 'Je construis en respectant toutes les propriétés.'] }],
    penseA: ['respecter tous les angles codés', 'faire tous les segments codés égaux', 'garder les parallèles parallèles', 'garder les perpendiculaires perpendiculaires'],
    attention: ['Je ne mesure pas le dessin.', 'Je ne reproduis pas les longueurs « à l’œil ».', 'Je fais confiance au codage.'],
    retiensEncore: ['Je lis toujours le codage avant de construire.', 'Je choisis les bons instruments : règle, équerre et compas.', 'Je respecte les angles droits, les parallèles, les perpendiculaires.', 'Je construis avec précision et je vérifie que toutes les propriétés sont respectées.', 'Un codage remplace les mesures : je ne mesure pas le dessin, j’applique les propriétés.'],
    exemples: [EX4, { chip: 'Lire le codage', source: 'Ajout', ...G(4, 1, 'nommer') }, { chip: 'Remettre la construction dans l’ordre', source: 'Ajout', ...G(4, 2, 'ordre') }],
    jouer: [
      { source: 'Fiche 4, Je m’entraîne a) (corrigé : AB = BC, cas 46)', ...trace4('Construis le triangle ABC tel que : AB = BC ; BC = 6 cm ; angle droit en B.', { A: [0, 6], B: [0, 0], C: [6, 0] }, [{ k: 'poly', p: ['A', 'B', 'C'] }, { k: 'droit', s: 'B', a: 'A', b: 'C', c: ROUGE }, { k: 'eg', a: 'A', b: 'B' }, { k: 'eg', a: 'B', b: 'C' }], ['BC = 6 cm et AB = 6 cm.', 'L’angle en B est droit (vérifié à l’équerre).', 'J’ai codé l’angle droit et les deux côtés égaux.']) },
      { source: 'Fiche 4, Je m’entraîne b) (corrigé : EF = 3 cm, cas 46)', ...trace4('Construis le rectangle DEFG tel que : DE = 5 cm ; EF = 3 cm ; les angles sont droits.', { D: [0, 3], E: [5, 3], F: [5, 0], G: [0, 0] }, [{ k: 'poly', p: ['D', 'E', 'F', 'G'] }, ...['D', 'E', 'F', 'G'].map((s, i, a) => ({ k: 'droit', s, a: a[(i + 3) % 4], b: a[(i + 1) % 4], c: ROUGE }))], ['DE = GF = 5 cm ; EF = DG = 3 cm.', 'Les 4 angles sont droits.', 'J’ai codé les angles droits.']) },
      { source: 'Fiche 4, Je m’entraîne c) (intersection nommée O, cas 46)', ...trace4('Construis le carré HIJK tel que : HI = 4 cm ; (HI) // (JK) ; (HJ) ⊥ (IK), qui se coupent en O.', { H: [0, 4], I: [4, 4], J: [4, 0], K: [0, 0], O: [2, 2] }, [{ k: 'poly', p: ['H', 'I', 'J', 'K'] }, { k: 'seg', a: 'H', b: 'J' }, { k: 'seg', a: 'I', b: 'K' }, { k: 'droit', s: 'O', a: 'H', b: 'I', c: ROUGE }, ...['H', 'I', 'J', 'K'].map((s, i, a) => ({ k: 'eg', a: s, b: a[(i + 1) % 4] }))], ['Les 4 côtés mesurent 4 cm.', 'Les 4 angles sont droits.', 'Les diagonales sont perpendiculaires et se coupent en O.']) },
      { source: 'Ajout', ...G(4, 1, 'vrai') }, { source: 'Ajout', ...G(4, 1, 'droits') }, { source: 'Ajout', ...G(4, 2, 'exacte') }, { source: 'Ajout', ...G(4, 2, 'cotes') },
    ],
  },
  5: {
    mascotte: 'mascotte-05', intro: 'Observer, reconnaître, classer et coder les polygones.',
    vocab: [['polygone', 'figure fermée formée uniquement de segments.'], ['triangle', '3 côtés.'], ['quadrilatère', '4 côtés.'], ['pentagone', '5 côtés.'], ['hexagone', '6 côtés.'], ['polygone complexe', 'plus de 6 côtés.']],
    retenir: [
      { h: 'Les quadrilatères à connaître' },
      { figs: familles.map(([nom, P]) => ({ S: QUAD(P, nom), nom })) },
      { liste: ['**Rectangle** : 4 angles droits.', '**Losange** : 4 côtés égaux.', '**Carré** : 4 côtés égaux et 4 angles droits.', '**Parallélogramme** : 2 paires de côtés parallèles.', '**Trapèze** : 1 paire de côtés parallèles.', '**Trapèze rectangle** : 1 paire de côtés parallèles et 1 angle droit.'] },
      { bulle: ['Pour reconnaître un polygone, j’observe ses **propriétés**, pas seulement sa forme.'] },
    ],
    demarche: ['J’observe la figure', 'Je compte les côtés et les sommets', 'Je repère les angles droits et les côtés parallèles', 'Je code et je donne le bon nom'],
    methodes: [{ titre: 'Avant de répondre, je regarde', etapes: ['le nombre de côtés ;', 'le nombre de sommets ;', 'les angles droits ;', 'les côtés parallèles.'] }],
    penseA: ['trouver la famille', 'compter les côtés', 'compter les sommets', 'repérer les angles droits', 'repérer les côtés parallèles', 'donner le bon nom'],
    retiensEncore: ['J’observe la figure avant de construire.', 'Je choisis les bons instruments : règle, équerre, compas.', 'Je respecte les propriétés : angles droits, parallèles, longueurs égales.', 'Je code la figure pour montrer ses propriétés.', 'Un polygone est une figure fermée formée uniquement de segments.'],
    exemples: [EX5, { chip: 'Le nom le plus précis', source: 'Ajout', ...G(5, 2, 'nom') }, { chip: 'Fiche d’une figure', source: 'Ajout, d’après « Je m’entraîne »', ...G(5, 1, 'fiche') }],
    jouer: [{ source: 'Fiche 5, Je m’entraîne (tableau)', ...G(5, 1, 'fiche', 5) }, { source: 'Ajout', ...G(5, 1, 'polygone') }, { source: 'Ajout', ...G(5, 1, 'droits') }, { source: 'Ajout', ...G(5, 2, 'devine') }, { source: 'Ajout', ...G(5, 2, 'paralleles') }, { source: 'Ajout', ...G(5, 2, 'nom', 6) }, { source: 'Ajout', ...G(5, 3, 'fiche', 4) }],
  },
  6: {
    mascotte: 'mascotte-06', intro: 'Comprendre, construire et reconnaître le cercle et ses éléments.',
    vocab: [['centre', 'le point au milieu du cercle.'], ['rayon', 'segment reliant le centre à un point du cercle.'], ['diamètre', 'segment passant par le centre et reliant deux points du cercle.'], ['corde', 'segment reliant deux points du cercle.']],
    retenir: [
      { figs: [['rayon', [{ k: 'seg', a: 'O', b: 'R', c: VERT, w: 1.6 }]], ['diamètre', [{ k: 'seg', a: 'D', b: 'E', c: ROUGE, w: 1.6 }]], ['corde', [{ k: 'seg', a: 'F', b: 'R', c: ORANGE, w: 1.6 }]], ['centre', []]].map(([nom, els]) => ({ S: pl([-2.2, -2.2, 2.2, 2.2], { O: [0, 0], R: po(30, 1.6), D: po(160, 1.6), E: po(340, 1.6), F: po(220, 1.6) }, [{ k: 'cercle', o: 'O', r: 1.6 }, ...els], { muets: ['R', 'D', 'E', 'F'] }), nom })) },
      { liste: ['Tous les rayons d’un même cercle ont la **même longueur**.', 'AO = OB : ce sont deux rayons ; AB = diamètre = 2 × AO.'] },
      { bulle: ['Le diamètre passe par le centre et mesure **deux rayons**.'] },
    ],
    demarche: ['Je place le centre', 'J’ouvre le compas à la bonne longueur', 'Je pique sur le centre', 'Je fais un tour complet sans changer l’ouverture'],
    methodes: [{ titre: 'Je construis un cercle', etapes: ['Je place le centre.', 'J’ouvre le compas à la bonne longueur.', 'Je pique sur le centre.', 'Je fais un tour complet sans changer l’ouverture.'] }],
    penseA: ['placer correctement le centre', 'garder la même ouverture du compas', 'reconnaître un rayon', 'reconnaître un diamètre et une corde'],
    retiensEncore: ['Un cercle est un ensemble de points à la même distance du centre.', 'Le rayon relie le centre à un point du cercle.', 'Le diamètre passe par le centre et mesure deux rayons.', 'Une corde relie deux points du cercle.', 'Je construis avec soin et je vérifie mon tracé.'],
    exemples: [EX6, { chip: 'Rayon et diamètre', source: 'Ajout', ...G(6, 1, 'calcul') }, { chip: 'Quelle figure ?', source: 'Ajout', ...G(6, 2, 'figure') }],
    jouer: [
      { source: 'Fiche 6, Je m’entraîne a)', ...tracer({ consigne: 'Trace le cercle de centre O et de rayon 3 cm.', figs: [], indice: 'J’ouvre le compas à 3 cm sur la règle, je pique en O.', juste: [pl([-3.6, -3.6, 3.6, 3.6], { O: [0, 0] }, [{ k: 'cercle', o: 'O', r: 3 }, { k: 'seg', a: 'O', b: [3, 0], dash: true }])], controle: ['J’ai ouvert le compas à 3 cm.', 'J’ai piqué en O.', 'Je n’ai pas changé l’ouverture pendant le tour.'] }) },
      { source: 'Fiche 6, Je m’entraîne b)', ...tracer({ consigne: 'Trace le cercle de centre C passant par D (CD = 3,5 cm).', figs: [pl([-1, -1, 5, 1], { C: [0, 0], D: [3.5, 0] }, [])], indice: 'La pointe du compas en C, la mine en D.', juste: [pl([-4.1, -4.1, 4.1, 4.1], { C: [0, 0], D: [3.5, 0] }, [{ k: 'cercle', o: 'C', r: 3.5 }])], controle: ['La pointe est en C.', 'La mine est en D.', 'Le cercle passe par D.'] }) },
      { source: 'Fiche 6, Je m’entraîne c)', ...tracer({ consigne: 'Trace un cercle de diamètre [MN], avec MN = 6 cm.', figs: [pl([-1, -1, 7, 1], { M: [0, 0], N: [6, 0] }, [])], indice: 'Le centre est le milieu de [MN] ; le rayon mesure 3 cm.', juste: [pl([-0.6, -3.6, 6.6, 3.6], { M: [0, 0], N: [6, 0], O: [3, 0] }, [{ k: 'cercle', o: 'O', r: 3 }, { k: 'seg', a: 'M', b: 'N' }])], controle: ['Le centre O est le milieu de [MN].', 'Le rayon mesure 3 cm.', 'Le cercle passe par M et par N.'] }) },
      { source: 'Fiche 6, Je m’entraîne d)', ...tracer({ consigne: 'Trace une corde [AB] de 4 cm dans ce cercle de centre O (rayon 3 cm).', figs: [pl([-3.6, -3.6, 3.6, 3.6], { O: [0, 0] }, [{ k: 'cercle', o: 'O', r: 3 }])], indice: 'Je place A sur le cercle, j’ouvre le compas à 4 cm, je pique en A : le cercle est coupé en B.', juste: [pl([-3.6, -3.6, 3.6, 3.6], { O: [0, 0], A: po(200), B: po(200 + 2 * Math.asin(2 / 3) * (180 / Math.PI)) }, [{ k: 'cercle', o: 'O', r: 3 }, { k: 'seg', a: 'A', b: 'B', c: ORANGE, w: 1.5 }])], controle: ['A et B sont sur le cercle.', 'AB = 4 cm.', 'La corde ne passe pas par le centre.'] }) },
      { source: 'Ajout', ...G(6, 1, 'nature') }, { source: 'Ajout', ...G(6, 1, 'cliquer') }, { source: 'Ajout', ...G(6, 2, 'erreur') },
    ],
  },
  7: {
    mascotte: 'mascotte-07', intro: 'Reconnaître, nommer, mesurer, calculer et comparer des angles.',
    vocab: [['angle aigu', 'plus petit que 90°.'], ['angle droit', 'mesure 90°.'], ['angle obtus', 'plus grand que 90° et plus petit que 180°.'], ['nom d’un angle', 'la lettre du sommet est toujours au milieu : ^BAC^.'], ['somme', 'on additionne toutes les mesures des angles.'], ['moitié', 'on divise par 2.']],
    retenir: [
      { liste: ['Un angle mesure toujours entre 0° et 180°.', 'Plus l’angle est ouvert, plus sa mesure est grande.', '120° → 60° ; 90° → 45° ; 80° → 40° ; 60° → 30° : la moitié, on divise par 2.', '40° + 90° + 30° = 160° : on additionne toutes les mesures des angles.'] },
      { bulle: ['Dans un triangle, la somme des angles est toujours **180°**.'] },
    ],
    demarche: ['Je nomme tous les angles', 'Je reconnais leur nature', 'Je calcule leur somme', 'Je calcule la moitié du plus grand angle'],
    methodes: [{ titre: 'Ma méthode', etapes: ['Je nomme tous les angles.', 'Je reconnais leur nature.', 'Je calcule leur somme.', 'Je calcule la moitié du plus grand angle.'] }],
    retiensEncore: ['Un angle aigu est plus petit que 90°.', 'Un angle droit mesure 90°.', 'Un angle obtus est plus grand que 90° et plus petit que 180°.', 'Somme des angles d’un triangle = 180°.', 'Moitié d’un angle : on divise sa mesure par 2.', 'Je calcule et je vérifie toujours mes résultats.'],
    exemples: [EX7, { chip: 'Un tableau d’angles', source: 'Ajout, d’après « Je m’entraîne »', ...G(7, 2, 'tableau') }, { chip: 'L’angle qui manque', source: 'Ajout', ...G(7, 3, 'manquant') }],
    jouer: [{ source: 'Fiche 7, Je m’entraîne (tableau)', ...G(7, 2, 'tableau', 5) }, { source: 'Ajout', ...G(7, 1, 'nommer') }, { source: 'Ajout', ...G(7, 1, 'nature') }, { source: 'Ajout', ...G(7, 1, 'somme') }, { source: 'Ajout', ...G(7, 1, 'moitie') }, { source: 'Ajout', ...G(7, 2, 'comparer') }, { source: 'Ajout', ...G(7, 3, 'partage') }],
  },
  8: {
    mascotte: 'mascotte-08', intro: 'Observer, écrire, comprendre et réaliser un programme de construction.',
    vocab: [['point', 'une croix ; il n’a pas de taille, on le nomme avec une lettre.'], ['segment', 'deux extrémités, noté avec des crochets [ ].'], ['droite', 'infinie des deux côtés.'], ['milieu', 'il partage le segment en deux longueurs égales.'], ['parallèle', 'deux droites parallèles ne se coupent jamais.'], ['perpendiculaire', 'deux droites perpendiculaires forment un angle droit (90°).']],
    retenir: [
      { h: 'Je rédige un programme' }, { liste: ['1. Tracer un segment.', '2. Placer un point.', '3. Tracer une droite.', '4. Construire avec la règle, l’équerre ou le compas.'] },
      { bulle: ['Un programme de construction est une suite d’instructions **écrites dans l’ordre**.'] },
      { h: 'Les outils' }, { liste: ['**Règle** : tracer des segments.', '**Équerre** : tracer des perpendiculaires.', '**Compas** : reporter une longueur, tracer un cercle.'] },
    ],
    demarche: ['Observer', 'Écrire', 'Construire', 'Vérifier'],
    methodes: [{ titre: 'Ma méthode', etapes: ['J’observe la figure.', 'Je repère les points et les segments.', 'J’écris les étapes dans l’ordre.', 'Je construis la figure.', 'Je vérifie que mon dessin est identique.'] }],
    penseA: ['utiliser toujours le vocabulaire géométrique'],
    retiensEncore: ['Un point n’a pas de taille. On le nomme avec une lettre.', 'Un segment a deux extrémités. Il se code avec des crochets [ ].', 'Deux droites parallèles ne se coupent jamais.', 'Deux droites perpendiculaires forment un angle droit (90°).', 'Le compas sert à reporter une longueur et à tracer un cercle.', 'Un programme est une suite d’instructions dans l’ordre.'],
    exemples: [EX8, { chip: 'Remettre dans l’ordre', source: 'Ajout', ...G(8, 1, 'ordre') }, { chip: 'Compléter un programme', source: 'Ajout', ...G(8, 2, 'trous') }],
    jouer: [{ source: 'Fiche 8, Je m’entraîne (rédiger, puis construire)', ...G(8, 1, 'trace') }, { source: 'Ajout', ...G(8, 1, 'trous') }, { source: 'Ajout', ...G(8, 1, 'figure') }, { source: 'Ajout', ...G(8, 2, 'manquante') }, { source: 'Ajout', ...G(8, 2, 'ordre', 5) }, { source: 'Ajout', ...G(8, 3, 'erreur') }],
  },
};
