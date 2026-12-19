// Leçons « Apprendre » : textes recopiés des fiches mémo LECONS_GEOM (chapitres 0 à 2 ici ; 3 à 8 dans lecons2.js) ; titres des étapes : diapositives SLIDE_GEOM.
// Coquilles et erreurs des fiches : corrigées d'après les décisions validées (cas 24, 41 à 44 du README). Ajouts : liste « À valider » du README.
// Blocs : chaîne (texte ; **gras**, ==rouge==), figure { t, … }, { bulle }, { alerte }, { liste }, { centre }, { h }, { cartes: [{ titre, L }] }, { figs: [{ S, nom }] }.
import { ficheSolide, montrer, croix, etoile, eventail, bande, basesMemeCote, rectangles, cylindrePatron, conePatron } from '../geo/solides.js';
import { cubePatron } from '../fig/patron.js';
import { nommer, lireCompas, segmentMilieu, angleDroit, aTracer, cliquer } from '../geo/vocabulaire.js';
import { LECONS2 } from './lecons2.js';
import { lireCoord, placer, suivreFleches, trajet, reproduire } from '../geo/plans.js';

const S = (n, o = {}) => ({ t: 'solide', n, ...o }), pl = (box, pts, els, o = {}) => ({ t: 'plan', box, pts, els, fs: 0.62, ...o });
const CUBE = S('cube'), PAVE = S('pave', { dim: [3, 1.2, 1] }), PRISME = S('prisme', { base: 3, dim: [1.5, 2.4] }), PYR = S('pyramide', { base: 4, dim: [1.6, 2.6] }), CYL = S('cylindre', { dim: [0.8, 2.2] });
const R = { ray: PYR.dim[0], a: PYR.dim[0] * Math.SQRT2 };
// ───── Chapitre 1 : petites figures du tableau « Les mots de la géométrie » ─────
const b4 = [0, 0, 5, 2.4];
const MOT = {
  point: pl(b4, { A: [2.2, 1.1] }, []), droite: pl(b4, {}, [{ k: 'droite', a: [0.4, 0.4], b: [4.6, 2], nom: '(d)' }]), demi: pl(b4, { A: [0.9, 1], B: [3.6, 1] }, [{ k: 'demi', a: 'A', b: 'B' }], { lab: { A: 'n', B: 'n' } }), segment: pl(b4, { A: [0.9, 1], B: [4.1, 1] }, [{ k: 'seg', a: 'A', b: 'B' }], { lab: { A: 'n', B: 'n' } }),
  alignement: pl(b4, { A: [0.8, 0.8], B: [2.5, 1], C: [4.2, 1.2] }, [{ k: 'droite', a: 'A', b: 'C' }], { lab: { A: 'n', B: 'n', C: 'n' } }), milieu: pl(b4, { A: [0.7, 1], M: [2.5, 1], B: [4.3, 1] }, [{ k: 'seg', a: 'A', b: 'B' }, { k: 'eg', a: 'A', b: 'M', n: 2 }, { k: 'eg', a: 'M', b: 'B', n: 2 }], { lab: { A: 'n', M: 'n', B: 'n' }, cpt: { M: '#d32f2f' } }), intersection: pl(b4, { P: [2.5, 1.1] }, [{ k: 'droite', a: [0.6, 0.35], b: 'P' }, { k: 'droite', a: [0.6, 1.85], b: 'P' }], { lab: { P: 'n' }, cpt: { P: '#d32f2f' } }),
};
const ANGLE = pl([0, -0.2, 5, 3], { A: [1, 0.8], B: [4.2, 0.8], C: [3.2, 2.5] }, [{ k: 'angle', s: 'A', a: 'B', b: 'C', c: '#6a3fa0', r: 1 }, { k: 'demi', a: 'A', b: 'B' }, { k: 'demi', a: 'A', b: 'C' }], { lab: { A: 'so', B: 's' } });
const OUTILS = { regle: pl([0, 0, 7.2, 2], {}, [{ k: 'regle', zero: [0.6, 1.5], vers: [6, 1.5], L: 6 }]), equerre: pl([0, 0, 5, 3.6], {}, [{ k: 'equerre', s: [0.8, 0.4], vers: [4, 0.4], cote: -1, l1: 3.6, l2: 2.8 }]), compas: pl([0, 0, 5, 4], {}, [{ k: 'compas', p: [1.4, 0.3], m: [3.6, 0.3], h: 3 }]) };
const DECRIRE = { t: 'plan', box: [0, 0, 11, 8], pts: { A: [1.5, 6.9], M: [4.5, 6.9], B: [7.5, 6.9], P: [4.5, 4], C: [3, 1], D: [8.8, 1] }, els: [{ k: 'droite', a: 'A', b: 'B', id: 'ab', dit: 'la droite (AB)' }, { k: 'eg', a: 'A', b: 'M', n: 2 }, { k: 'eg', a: 'M', b: 'B', n: 2 }, { k: 'droite', a: 'P', b: [9, 5.2], nom: '(d)', id: 'd', dit: 'la droite (d)' }, { k: 'droite', a: 'P', b: [9, 2.6], nom: '(e)', id: 'e', dit: 'la droite (e)' }, { k: 'seg', a: 'C', b: 'D', id: 'cd', dit: 'le segment [CD]' }], cpt: { M: '#d32f2f', P: '#d32f2f' } };
const vert = (F, ids, pts = []) => ({ ...F, els: F.els.map((e) => (ids.includes(e.id) ? { ...e, c: '#3f7f1f', w: 1.8 } : e)), cpt: Object.fromEntries(pts.map((p) => [p, '#3f7f1f'])) });
const FIG6 = { t: 'plan', box: [0, 0, 11, 8], pts: { A: [1.2, 6.6], P: [5.2, 4.6], B: [9.2, 2.6], F: [1.2, 2.6], C: [9.2, 6.6], D: [3.2, 0.8], M: [5.7, 0.8], E: [8.2, 0.8] }, els: [{ k: 'droite', a: 'A', b: 'B' }, { k: 'droite', a: 'F', b: 'C', nom: '(d)', bout: 0.12 }, { k: 'demi', a: 'B', b: 'C' }, { k: 'seg', a: 'D', b: 'E' }, { k: 'eg', a: 'D', b: 'M', n: 2 }, { k: 'eg', a: 'M', b: 'E', n: 2 }], lab: { D: 'o', E: 'e' } };
const LIG6 = [{ pts: ['A', 'P', 'B'], type: 'droite' }, { pts: ['F', 'P', 'C'], type: 'droite', nom: 'd' }, { pts: ['B', 'C'], type: 'demi' }, { pts: ['D', 'M', 'E'], type: 'segment' }];
const CLIC = { t: 'plan', box: [0, 0, 11, 7], pts: { A: [1, 5.6], K: [3.6, 5.6], B: [9, 5.6], C: [2, 1.4], N: [5.4, 2.4], D: [8.8, 3.4] }, els: [{ k: 'seg', a: 'A', b: 'B', id: 'ab', dit: 'le segment [AB]' }, { k: 'seg', a: 'C', b: 'D', id: 'cd', dit: 'le segment [CD]' }, { k: 'eg', a: 'C', b: 'N' }, { k: 'eg', a: 'N', b: 'D' }] };
const MIL = segmentMilieu(6), DROIT = angleDroit();
// ───── Chapitre 2 ─────
const PL = { t: 'cases', cols: 8, rows: 10 }, P6 = { t: 'cases', cols: 6, rows: 6 };

export const LECONS = {
  0: {
    mascotte: 'mascotte-00', intro: 'Décrire les solides et identifier leurs patrons',
    vocab: [['solide', 'objet en 3 dimensions qui occupe un volume.'], ['face', 'surface plane du solide.'], ['arête', 'segment qui est à la rencontre de deux faces.'], ['sommet', 'point où se rencontrent plusieurs arêtes.'], ['patron', 'figure plane qui, une fois pliée, permet de fabriquer le solide.']],
    retenir: [
      { liste: ['Un solide possède des faces, des arêtes et des sommets.', 'Les faces peuvent être des surfaces planes (polygones) ou courbes.', 'Un **patron** d’un solide est une figure plane composée de ses faces disposées à plat.', 'Tous les solides n’ont pas de patron (ex. : la boule).'] },
      { h: 'Exemples de solides' },
      { figs: [[CUBE, 'cube'], [S('pave'), 'pavé droit'], [PRISME, 'prisme droit'], [S('pyramide'), 'pyramide'], [S('cylindre'), 'cylindre'], [S('cone'), 'cône'], [S('boule'), 'boule (sphère)']].map(([f, nom]) => ({ S: f, nom })) },
    ],
    diapos: 0, demarche: ['Je reconnais les familles', 'Je repère les prismes', 'Je décris et je compte', 'Je reconnais les patrons'],
    methodes: [{ titre: 'Pour décrire un solide et identifier son patron', etapes: ['J’observe le solide.', 'Je compte ses faces.', 'Je compte ses arêtes.', 'Je compte ses sommets.', 'Je reconnais sa forme.', 'J’observe le patron et je vérifie qu’il peut se plier pour former le solide.'], bulle: ['Astuce : les arêtes sont toujours droites sur un cube ou un pavé droit. La boule n’a pas d’arête.'] }],
    penseA: ['compter aussi les éléments cachés, sans les compter deux fois', 'compter les bases parmi les faces', 'vérifier la forme, le nombre et les dimensions des faces du patron'],
    attention: ['Le cylindre a 2 faces planes et 1 surface courbe. Le cône a 1 face plane et 1 surface courbe. La boule n’a qu’une surface courbe.', 'Un même solide peut avoir plusieurs patrons.'],
    exemples: [
      { chip: 'Le cube (leçon)', source: 'Fiche 0, exemple illustré', ...ficheSolide(CUBE, [{ formes: croix(CUBE), ok: true, pourquoi: 'Oui, ce patron est correct car il possède 6 carrés identiques qui, une fois pliés, forment un cube.' }], { consigne: 'Décris ce solide et vérifie si ce patron est correct.' }) },
      { chip: 'Le prisme droit', source: 'Ajout, d’après la diapositive 2', ...ficheSolide(PRISME, [{ formes: bande(PRISME), ok: true, pourquoi: 'correct : 3 rectangles et 2 triangles, un de chaque côté.' }, { formes: basesMemeCote(PRISME), ok: false, pourquoi: 'incorrect : les deux triangles sont du même côté, ils se superposent au pliage.' }]) },
      { chip: 'La pyramide', source: 'Ajout', ...ficheSolide(PYR, [{ formes: etoile(PYR), ok: true, pourquoi: 'correct : 1 carré et 4 triangles.' }, { formes: eventail(PYR), ok: true, pourquoi: 'correct aussi : les mêmes faces, dépliées autrement.' }, { formes: [...rectangles([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], [R.a, R.a, R.a, R.a], [R.a, R.a, R.a])], ok: false, pourquoi: 'incorrect : c’est un patron de cube, il n’a pas de triangle.' }]) },
      { chip: 'Le cylindre', source: 'Ajout', ...ficheSolide(CYL, [{ formes: cylindrePatron(0.8, 2.2), ok: true, pourquoi: 'correct : un rectangle et deux disques, un sur chaque grand côté.' }, { formes: cylindrePatron(0.8, 2.2, 'bouts'), ok: false, pourquoi: 'incorrect : les disques touchent les petits côtés, ils ne ferment pas le cylindre.' }]) },
    ],
    jouer: [
      { source: 'Fiche 0, Je m’entraîne', ...ficheSolide(PAVE, [{ formes: croix(PAVE), ok: true, pourquoi: 'correct : 6 rectangles bien placés.' }, { formes: rectangles([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0]], [1, 3, 1, 3], [1, 1.2]), ok: false, pourquoi: 'il n’a que 5 faces. Il en manque une.' }, { formes: [[0, 0], [1, 0.45], [2, 0.9], [3, 1.35]].map(([x, y]) => ({ P: [[x, -y], [x + 1, -y], [x + 1, -y - 1.2], [x, -y - 1.2]] })), ok: false, pourquoi: 'il n’a que 4 faces. Il en manque deux.' }, { formes: rectangles([[0, 1], [1, 1], [2, 1], [1, 0], [1, 2]], [1, 3, 1], [1, 1.2, 1]), ok: false, pourquoi: 'il n’a que 5 faces. La boîte reste ouverte.' }], { consigne: 'Décris le solide, puis regarde les patrons proposés. Quels patrons sont corrects ?' }) },
      { source: 'Ajout', ...montrer(S('pave', { pose: 'couche', dim: [2, 3.4, 1.8] }), 'arete') },
      { source: 'Ajout', ...montrer(S('prisme', { base: 3, pose: 'couche', dim: [1.5, 3] }), 'sommet') },
      { source: 'Ajout', ...ficheSolide(S('pyramide', { base: 3, dim: [1.6, 2.4] }), [{ formes: etoile(S('pyramide', { base: 3, dim: [1.6, 2.4] })), ok: true, pourquoi: 'correct : 4 triangles.' }, { formes: etoile(PYR), ok: false, pourquoi: 'sa base est un carré. Ici, la base est un triangle.' }, { formes: bande(PRISME), ok: false, pourquoi: 'c’est un patron de prisme : il a des rectangles.' }]) },
      { source: 'Ajout', ...ficheSolide(S('cone', { dim: [0.9, 2.5] }), [{ formes: cylindrePatron(0.8, 2.2), ok: false, pourquoi: 'c’est un patron de cylindre.' }, { formes: conePatron(0.9, Math.hypot(0.9, 2.5)), ok: true, pourquoi: 'correct : un disque et un secteur.' }, { formes: conePatron(0.9, Math.hypot(0.9, 2.5), 2), ok: false, pourquoi: 'il a un disque en trop.' }]) },
      { source: 'Ajout', consigne: 'Trace sur les carreaux de ton cahier un patron du cube. Chaque côté mesure 2 carreaux.', figs: [CUBE], champs: [], etapes: [], indice: 'Il faut 6 carrés identiques. Commence par une bande de 4 carrés.', trace: { juste: [{ t: 'patron', formes: cubePatron([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]]), alt: 'Un patron du cube' }], controle: ['J’ai tracé 6 carrés identiques de 2 carreaux de côté.', 'Les carrés se touchent par un côté entier.', 'Une fois pliés, deux carrés ne se superposent pas.', 'Un autre patron peut être juste.'] } },
    ],
  },
  1: {
    mascotte: 'mascotte-01', intro: 'Utiliser correctement les outils et nommer avec précision les objets géométriques.',
    vocab: [['point', 'Il est représenté par une croix et une lettre.'], ['droite', 'Elle est infinie des deux côtés.'], ['demi-droite', 'Elle part d’un point et se prolonge à l’infini.'], ['segment', 'Il a deux extrémités.'], ['alignement', 'Des points sont alignés s’ils sont sur une même droite.'], ['milieu', 'Il partage le segment en deux parties égales.'], ['intersection', 'C’est le point commun à des droites.']],
    retenir: [
      { figs: [[MOT.point, 'point'], [MOT.droite, 'droite'], [MOT.demi, 'demi-droite'], [MOT.segment, 'segment'], [MOT.alignement, 'alignement'], [MOT.milieu, 'milieu'], [MOT.intersection, 'intersection'], [ANGLE, 'angle']].map(([f, nom]) => ({ S: f, nom })) },
      { h: 'À savoir' },
      { liste: ['Pour nommer une **droite**, on utilise deux points : (AB) ou (BA).', 'Pour nommer un **segment**, on écrit les deux extrémités : [AB] ou [BA].', 'Pour une **demi-droite**, on donne l’origine puis un autre point : [AB).', 'Un **angle** a un sommet et deux côtés (demi-droites).'] },
      { bulle: ['Le **vocabulaire précis** en géométrie est la clé pour comprendre, communiquer et réussir !'] },
    ],
    diapos: 1, demarche: ['Je reconnais et je nomme', 'Je repère les relations', 'Je vérifie avec les outils', 'Je réponds et je justifie'],
    pas: [{ titre: 'La règle', L: [OUTILS.regle, 'pour tracer des droites et mesurer.'] }, { titre: 'L’équerre', L: [OUTILS.equerre, 'pour tracer des angles droits.'] }, { titre: 'Le compas', L: [OUTILS.compas, 'pour tracer des cercles et reporter des longueurs.'] }], pasTitre: 'Les outils',
    methodes: [{ titre: 'Rappels outils', etapes: ['Pour tracer une droite : je choisis deux points et j’utilise la règle.', 'Pour tracer un angle droit : j’utilise l’équerre.', 'Pour tracer un cercle : j’utilise le compas.'] }],
    penseA: ['reconnaître les mots de géométrie', 'les nommer correctement', 'repérer un alignement, un milieu, une intersection, un angle, un sommet', 'utiliser la règle, l’équerre et le compas à bon escient', 'être précis dans tes réponses'],
    attention: ['Un point qui semble au milieu n’est pas forcément le milieu !', 'Je n’affirme un alignement ou un milieu que si les données, les codages ou une vérification le justifient.'],
    exemples: [
      { chip: 'Décrire une figure (leçon)', source: 'Fiche 1, exemple illustré', consigne: 'Décris cette figure avec le vocabulaire précis.', figs: [], champs: [], etapes: [
        { titre: 'J’observe le dessin', vues: [[DECRIRE]] },
        { titre: 'Je nomme les points et les droites', vues: [[vert(DECRIRE, [], ['A']), '**A** est un point.'], [vert(DECRIRE, ['ab'], ['A', 'M', 'B']), 'La droite qui passe par A, M et B se note **(AB)**.']] },
        { titre: 'Je repère les relations', vues: [[vert(DECRIRE, [], ['M']), '**M** est le milieu du segment **[AB]** : le codage montre que AM = MB.'], [vert(DECRIRE, ['d', 'e'], ['P']), '**P** est le point d’intersection de **(d)** et **(e)**.']] },
        { titre: 'Je termine ma description', vues: [[vert(DECRIRE, ['cd'], ['C', 'D']), '**C** et **D** sont les extrémités du segment **[CD]**.']] }] },
      { chip: 'Mesurer au compas', source: 'Diapositive 3', ...lireCompas(3) },
      { chip: 'Tracer un milieu', source: 'Ajout, d’après la diapositive 3', ...MIL, etapes: MIL.etapes },
      { chip: 'Tracer un angle droit', source: 'Ajout, d’après « Rappels outils »', ...DROIT },
    ],
    jouer: [
      { source: 'Fiche 1, Je m’entraîne, 1 à 3 (figure refaite, cas 43)', ...nommer(FIG6, LIG6, [{ q: 'droite', label: 'Nomme une droite.', rep: '(AB)' }, { q: 'segment', label: 'Nomme un segment.', rep: '[DE]' }, { q: 'demi', o: 'B', label: 'Nomme une demi-droite d’origine B.', rep: '[BC)' }]) },
      { source: 'Fiche 1, Je m’entraîne, 4 à 6 (figure refaite, cas 43)', ...nommer(FIG6, LIG6, [{ q: 'milieu', label: 'Quel point est le milieu du segment [DE] ?', rep: 'M' }, { q: 'alignes', label: 'Quels points sont alignés sur la droite (AB) ?', rep: ['A', 'P', 'B'] }, { q: 'alignes', label: 'Quels points sont alignés sur la droite (d) ?', rep: ['F', 'P', 'C'] }]) },
      { source: 'Ajout', ...cliquer(CLIC, 'Clique sur le point qui est le milieu d’un segment.', ['p:N'], 'le point N', 'Ce point n’est pas un milieu : cherche les codages d’égalité.', 'Le milieu partage le segment en deux parties égales. Le codage le montre.', 'CN = ND : **N** est le milieu de [CD]. K est sur [AB], mais rien ne dit que c’est son milieu, et il est plus près de A.') },
      { source: 'Ajout', ...cliquer({ ...DECRIRE, cpt: {} }, 'Clique sur la droite (d).', ['d'], 'la droite (d)', 'Ce n’est pas la droite (d).', 'Le nom d’une droite est écrit à côté d’elle, entre parenthèses.', 'La droite **(d)** coupe la droite (e) au point P.', { d: true }) },
      { source: 'Ajout', ...lireCompas(4.5, 'E', 'F') },
      { source: 'Ajout', ...aTracer(segmentMilieu(7), ['[AB] mesure 7 cm.', 'M est à 3,5 cm de A et à 3,5 cm de B.', 'J’ai codé les deux longueurs égales.']) },
      { source: 'Ajout', ...aTracer(DROIT, ['A est sur la droite (d).', 'J’ai vérifié l’angle droit avec l’équerre.', 'J’ai codé l’angle droit.']) },
    ],
  },
  2: {
    mascotte: 'mascotte-02', intro: 'Se repérer, décrire et suivre un déplacement pour aller d’un point à un autre.',
    vocab: [['coordonnées', 'd’abord la lettre (colonne), puis le chiffre (ligne).'], ['déplacement', 'On utilise des flèches pour se déplacer. Chaque flèche indique une case.'], ['droite', ':>:'], ['gauche', ':<:'], ['haut', ':^:'], ['bas', ':v:']],
    retenir: [
      { cartes: [
        { titre: 'Lire des coordonnées', L: ['Sur un repère, on repère un point avec : d’abord la **lettre** (colonne), puis le **chiffre** (ligne).', { t: 'cases', cols: 4, rows: 4, syms: [['etoile', 'C3']] }, ':etoile: → **C3**'] },
        { titre: 'Décrire un déplacement', L: ['On utilise des flèches pour se déplacer.', { t: 'cases', cols: 5, rows: 4, syms: [['rond', 'A2']], chemin: { dep: 'A2', f: '>>^>>' } }, { t: 'fleches', f: '>>^>>' }] },
        { titre: 'Placer un symbole', L: ['On place chaque symbole dans la **bonne case**.', { ...PL, syms: [['etoile', 'F6'], ['rond', 'B3'], ['triangle', 'D8'], ['losange', 'D5'], ['pion', 'E5']] }, ':etoile: → F6 ; :rond: → B3 ; :triangle: → D8 ; :losange: → D5 ; départ :pion: → E5'] },
      ] },
      { bulle: ['Je lis, je place, je décris ou je suis le déplacement.', 'Je vérifie toujours que j’arrive à la bonne case.'] },
    ],
    diapos: 2, demarche: ['Je repère les emplacements', 'Je traduis les symboles', 'Je suis le programme dans l’ordre', 'Je code et je vérifie mon trajet'],
    methodes: [{ titre: 'Ma méthode', etapes: ['Je lis les coordonnées.', 'Je place les symboles.', 'Je décris ou je suis le déplacement.', 'Je vérifie mon arrivée.'] }],
    attention: ['Je compte les cases parcourues, sans compter la case de départ.', 'Les directions sont celles du quadrillage : je ne tourne pas la feuille.'],
    exemples: [
      { chip: 'De B2 à F7 (leçon)', source: 'Fiche 2, exemple guidé (corrigé, cas 44)', ...trajet('etoile', 'B2', 'carre', 'F7') },
      { chip: 'Suivre des flèches', source: 'Ajout, d’après la diapositive 3', ...suivreFleches('pion', 'C4', '<^^>>v>>', PL, 'losange') },
      { chip: 'Passer par une case', source: 'Ajout, d’après la diapositive 4', ...trajet('pion', 'D3', 'etoile', 'B8', ['rond', 'G6']) },
    ],
    jouer: [
      { source: 'Fiche 2, Je m’entraîne a)', ...lireCoord([['etoile', 'D6'], ['rond', 'D1'], ['triangle', 'A4'], ['losange', 'F2']], P6) },
      { source: 'Fiche 2, Je m’entraîne b)', ...trajet('etoile', 'A6', 'rond', 'F1', null, P6) },
      { source: 'Fiche 2, Je m’entraîne c)', ...suivreFleches('triangle', 'A4', '>>>vv>', P6) },
      { source: 'Ajout', ...placer('losange', 'E3', [['etoile', 'C5'], ['rond', 'G8']]) },
      { source: 'Ajout', ...trajet('pion', 'E2', 'triangle', 'H6', ['coeur', 'C5']) },
      { source: 'Ajout', ...suivreFleches('pion', 'F7', '<<vvv>^>>v') },
      { source: 'Ajout', ...reproduire([['etoile', 'B5'], ['rond', 'F2'], ['triangle', 'D4'], ['losange', 'A1']], P6) },
    ],
  },
};
Object.assign(LECONS, LECONS2);
