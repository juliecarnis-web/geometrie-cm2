# Géométrie CM2

Application web d'entraînement à la géométrie (CM2), jumelle de « Numération CM2 » (version 0.7.1) : même architecture, mêmes écrans, même charte, même hub.
Couleur de la matière : vert prairie, `#57A639` (filets, fonds) et `#3F7F1F` (texte, boutons). Site 100 % statique, sans compte et sans envoi de données ; polices dans `public/fonts/`.

## Avancement
| Étape | Contenu | État |
|---|---|---|
| 0 | Analyse des sources, tableau des chapitres et des configurations | ✅ validée |
| 1 | Squelette, accueil, moteur de figures, Apprendre des chapitres 0 à 2, module « Déplier un solide » | ✅ livrée (0.1.0) |
| 2 | Générateurs et S'entraîner (9 chapitres, 3 niveaux), une planche de figures par chapitre | ✅ livrée (0.2.0) |
| 3 | En classe (TNI) et instruments de géométrie | ✅ livrée (0.3.0), à tester sur votre tableau |
| 4 | Réviser et QCM (40 par chapitre), QCM au TNI | ✅ livrée (0.4.0) |
| 5 | Espace enseignant : projection et fiches (90 exercices) | ✅ livrée (0.5.0) |
| 6 | BEX recto verso | ✅ livrée (0.6.0) |
| 7 | Apprendre, chapitres 3 à 8 ; module « Tracer un polygone » | ✅ livrée (0.7.0) |
| 8 | Relecture finale, mise en ligne | ✅ livrée (1.0.0) |

Manuel : 9 chapitres (0 à 8), 90 exercices (00 à 89).

## Ce qui marche à l'étape 1
- **Accueil** : 4 modes, 9 chapitres (titres noirs, cartouches bordés de noir), ressources du manuel, lien discret « Espace enseignant ». Quatre onglets. Pas de bonus.
- **Apprendre 0 à 2** : Je retiens, Ma méthode (avec les diapositives, clic pour agrandir), Exemple guidé pas à pas (11 exemples), À toi de jouer (20 exercices : indice, 2 essais, message ciblé, correction).
- **Exemple guidé** : règle graduée, équerre, compas et crayon posés au bon endroit à chaque étape (chapitre 1). La règle est à l'échelle de la figure.
- **Exercices à tracer** : énoncé, « Trace sur ton cahier », figure juste avec une liste de contrôle, puis « Réussi » ou « À revoir ». Ils sont annoncés comme auto-évalués dans le bilan et ne comptent pas dans la progression.
- **Module « Déplier un solide »** (chapitre 0 seulement) : 10 solides à déplier jusqu'au patron à plat, avec un curseur ou le bouton « Déplier » ; on tourne le solide en glissant (souris, doigt, stylet, flèches du clavier) ; « Autre patron » en montre un autre ; plein écran. La boule n'a pas de patron : c'est dit.
- **Hub** : `?hub=1#apprendre?n=1&auto=1`, `#catalogue` (chapitres ouverts seulement), message `fini`.

## Ce qui marche à l'étape 2
- **S'entraîner** : choix des chapitres, niveau automatique ou choisi, 5, 10 ou 15 exercices, chrono facultatif ; indice, 2 essais, message ciblé, correction pas à pas ; bilan et « Rejouer mes erreurs ».
- **Niveau automatique** : au moins 80 % de réussite du premier coup, niveau suivant ; moins de 50 %, niveau précédent (3 exercices au moins dans le chapitre). Les tracés auto-évalués ne comptent ni dans le score ni dans le niveau ; le bilan les montre à part.
- **Jamais deux fois la même situation dans une série.** Les 40 dernières situations de chaque chapitre sont évitées à la série suivante. Les types d'exercices alternent ; au plus 2 tracés sur 5.
- **Déplier un solide, rattaché au chapitre 0** : dans S'entraîner, il est proposé quand le chapitre 0 est choisi, et le bouton « Déplier ce solide » apparaît à la correction de chaque exercice de solide. Dans En classe, on choisit d'abord un chapitre : le module ne s'ouvre que pour le chapitre 0.
- **Hub** : `#entrainer?n=5&auto=1&q=5` lance directement une série.

## Ce qui marche à l'étape 3
- **En classe** : mêmes réglages et mêmes touches que Numération. 1, 2 ou 3 exercices côte à côte, chapitre et niveau au choix pour chacun, « Différencier en un clic », « Au tableau » (on répond dans la carte et on vérifie) ou « Énoncé, puis correction » (ardoise, cahier), 3 à 10 écrans, chrono facultatif avec correction automatique à la fin du temps.
- **Exercice / réponse** : la correction montre la réponse sous l'énoncé, d'un coup : la bonne figure cochée, l'élément montré sur la figure, la bonne case, la figure juste d'un tracé. Jamais la méthode ni les étapes. Le nom du chapitre n'est jamais affiché ; pas de récapitulatif ni d'impression.
- **Instruments** (bouton « 📐 Instruments » ou touche O ; Échap les range) : règle graduée, équerre, compas, crayon, gomme, annuler, tout effacer, aimant, masquer mes tracés. La barre se place à gauche et la zone des exercices se resserre : elle ne recouvre jamais la figure ni la consigne.
  - Règle et équerre : poignée ✥ pour déplacer, poignée ↻ pour tourner. Le crayon posé contre un bord trace le long de ce bord, au millimètre. L'équerre glisse le long de la règle (parallèles).
  - Compas : pointe (déplace le compas sans changer l'écartement), mine (règle l'écartement ou le reporte d'un point à un autre ; il est écrit à côté), tête (tourne et trace un arc), bouton « cercle ».
  - Aimant léger, désactivable : points de la figure, nœuds du quadrillage ou du fond de points, directions des droites, angle de l'autre instrument.
  - La règle est à l'échelle de la figure (6 cm = 6 graduations). Les tracés restent à la correction (bouton pour les masquer) et s'effacent à l'écran suivant. Avec 2 ou 3 exercices, ils agissent sur l'exercice choisi (clic, touches 1 2 3) ou agrandi (Z).
  - Souris, doigt, stylet : grosses poignées (au moins 44 px), tout se fait d'une main.
- **Chapitre 0** : le module « Déplier un solide » est proposé dans les réglages quand le chapitre 0 est choisi ; pendant la séance, le bouton « Déplier » ouvre le solide de l'exercice dans sa carte.

### Place à l'écran, sans défilement
Chaque carte choisit la mise en page où les figures sont les plus grandes, le texte jamais sous 16 px. Quand un exercice très chargé ne tient pas (fiche d'un solide avec ses patrons, programme long avec quatre figures), la carte l'indique (« ⤢ Agrandir (Z) pour tout voir » ; avec un seul exercice, « Plein écran (F) ») et défile à l'intérieur. Mesures sur 2 écrans par chapitre et par réglage (`tests/e2e_classe.py`) :

| Écran du TNI | 1 exercice | 2 exercices | 3 exercices |
|---|---|---|---|
| 1920 × 1080 | 1 % | 2 % | 0 % |
| 1366 × 768 | 5 % | 7 % | 11 % |
| 1280 × 720 | 8 % | 9 % | 19 % |
| 3840 × 2160 | 0 % | — | 0 % |
| 1024 × 768 (tableau 4:3) | 1 % | 5 % | 22 % |

Sur un tableau en 1366 × 768 ou moins, mieux vaut 1 ou 2 exercices pour les chapitres 0, 2 et 8. **Votre VPI Promethean (écran 4:3, sans doute 1024 × 768)** : 1 exercice tient presque toujours ; avec 2 ou 3, la touche Z agrandit l'exercice choisi.

## Ce qui marche à l'étape 4
- **Réviser** : même écran que Numération. On choisit un ou plusieurs chapitres, le type de questions (toutes ; vocabulaire, propriétés, méthode ; lecture de figures) et le nombre (6, 10, 15, 20). Une question à la fois, 4 propositions A B C D, une seule juste ; après chaque réponse, la bonne est montrée avec « À retenir » et, souvent, la figure corrigée. Bilan avec les questions à revoir et « Un nouveau QCM ». Loupe 🔍 sur chaque figure, y compris les figures proposées (← → pour passer de l'une à l'autre).
- **40 questions par chapitre**, 360 en tout :
  - 20 rédigées (`content/qcm-textes.js`) : 10 de vocabulaire, 5 de propriétés et 5 de méthode (à peu près), d'après le mémo de chaque leçon. Tous les mots du vocabulaire du mémo y sont (testé).
  - 20 de lecture de figures (`content/qcm.js`), tirées des générateurs déjà vérifiés : la figure change à chaque QCM. Une réponse du générateur devient la bonne proposition ; les trois autres sont des erreurs fréquentes (compte d'arêtes oublié, mauvaise notation, case voisine, sommet de l'angle mal placé, figure fausse…). Les tests repassent chaque proposition dans la correction de l'exercice : la bonne est acceptée, les trois autres refusées.
  - Les figures servent aussi de propositions (patrons, symétriques, figures qui suivent un programme de construction, polygones « Qui suis-je ? ») : 32 questions sur 180.
- **En classe → QCM de révision** (choix « Activité » en haut des réglages, comme dans Numération, sans bonus) : une question par écran, réponses A B C D en grand, les élèves répondent sur l'ardoise. Espace : réponse et « À retenir », puis question suivante ; ← → ; L agrandit la figure, A B C D agrandit une figure proposée ; chrono par question facultatif ; F plein écran ; Échap quitte. Le chapitre n'est jamais affiché. Aucun défilement, texte jamais sous 16 px, lettres des figures jamais sous 12 px, aux 4 tailles testées dont 1024 × 768.
- **Hub** : `#reviser?n=3&auto=1&q=8` démarre directement un QCM.

## Ce qui marche à l'étape 5
- **Espace enseignant** (lien discret « 🔒 Espace enseignant » en bas de chaque page) : mot de passe, « Rester connectée sur cet ordinateur », bouton « Verrouiller ». Même écran que Numération : le manuel en PDF (ouvrir, télécharger), la sélection (« 00, 13, 25 », « 20-25 », « ch1 », ou clic dans la liste ; numéro inconnu signalé ; ordre de la sélection ou des numéros), la projection, la fiche A4.
- **Les 90 exercices (00 à 89)**, avec leur correction. Figures redessinées par le moteur de l'application, aux mesures du PDF imprimé à 100 % (figures fausses corrigées selon les cas validés) ; les tests recalculent chaque réponse sur la figure dessinée : patrons repliés, longueurs, alignements, milieux, intersections, trajets rejoués, symétriques et nombres d'axes, codages respectés, nom le plus précis tiré des propriétés, longueurs et rayons des programmes, angles mesurés sur le dessin.
- Corrections : la fiche d'identité (ch. 0) ; des exemples cités (ch. 1) ; le plan rempli et le déplacement (ch. 2) ; la figure complétée et les axes en rouge (ch. 3) ; la figure aux instruments avec un exemple de mesures (ch. 4, 6) ; le tableau et la figure codée (ch. 5) ; le tableau des angles, la somme et la moitié (ch. 7) ; un programme possible et la figure (ch. 8).
- **Projection au TNI** : comme « En classe » ; a), b), c) côte à côte, la consigne du manuel en haut, le numéro de l'exercice, jamais le nom du chapitre. Correction à la demande (Espace, C) ou à la fin du chrono ; exercice et réponse seulement. **Instruments** (O) sur la question choisie, gardés à la correction. Aucun défilement, texte ≥ 16 px, à 1024 × 768, 1280 × 720, 1366 × 768 et 1920 × 1080.
- **Fiche A4 portrait**, sans correction : à la suite (sans couper un exercice) ou un exercice par page, lignes de réponse en option, prénom et date, logo. **Figures en taille réelle** (1 unité = 1 cm ; 1 carreau = 8 mm) : un message rappelle d'imprimer à 100 % ; une figure plus large que la feuille serait signalée (aucune sur la fiche). Si l'impression est bloquée (aperçu claude.ai), un message l'explique.


### Le coffre (dépôt GitHub public)
- Les originaux sont dans `prive/` (ignoré par Git) : `manuel.pdf`, `exercices.mjs` et `ex/c0.mjs` à `ex/c8.mjs` (exercices et corrections, figures relevées sur le PDF).
- `npm run chiffrer` fabrique `public/prof/` (`cle.json`, `exos.bin`, `manuel.bin`) : AES-256-GCM, clé dérivée par PBKDF2-SHA256, 310 000 itérations. Le mot de passe (10 caractères au moins) s'affiche pendant la saisie, vous le confirmez (o/n), puis un contrôle rouvre le coffre (« ✓ Contrôle réussi »). Il n'est écrit nulle part : notez-le.
- `npm run verifier` vérifie un mot de passe et dit si le coffre de GitHub est le même que celui du dossier.
- Le zip ne contient pas `public/prof/` : vous le créez sur votre ordinateur. L'aperçu utilise un mot de passe de test, donné dans le compte rendu (pas dans ce fichier).

## Ce qui marche à l'étape 6 : la banque d'exercices (BEX)
- Dans l'espace enseignant, « Préparer le PDF » → **Banque d'exercices (BEX) : A4 paysage, correction au verso**. Un exercice par feuille ; impression recto verso, retournement sur le bord court.
- **Recto** : l'exercice, le plus grand possible ; texte jamais sous 14 pt ; **figures en taille réelle** (on peut y mesurer). Une figure ne serait réduite (jamais sous 60 %, jamais au chapitre 1) que si l'exercice ne tenait pas : aucune ne l'est. Option : cadre « Mon travail » dans la place qui reste.
- **Verso** : ce que l'élève écrit dans son cahier, en cursive bleue Playwrite FR Moderne posée sur les lignes d'un papier Seyès ; titre rouge souligné « Géométrie : {titre de la leçon} ({n°}) ». Agrandissement automatique de ×4 à ×1 (×1 = taille réelle du cahier). Les figures sont à l'échelle du cahier (1 carreau = 8 mm) ; au chapitre 3, la figure est tracée sur les carreaux ; aux chapitres 4, 6 et 8, la construction est sur un papier blanc collé (cas 35). Noms d'angles avec leur chapeau, flèches des déplacements dessinées.
- Contenu du verso, par chapitre : fiche d'identité (0) ; réponses a) à h) en langage mathématique (1) ; à gauche ce qui s'écrit, à droite le plan imprimé avec les réponses (2) ; figures complétées, axes en rouge, nombre d'axes (3) ; construction et nom de la figure (4, 6) ; figures codées et le tableau rempli (5) ; le tableau des angles, la somme et la moitié (7) ; programme rédigé et construction (8).
- Aucun recto ni verso ne déborde : `python3 tests/e2e_bex.py` (avec la variable MDP) contrôle les 180 pages.

## Ce qui marche à l'étape 7
- **Apprendre, chapitres 3 à 8** : les 9 leçons sont ouvertes. Chaque leçon suit le même parcours que les chapitres 0 à 2 : Je retiens (vocabulaire et encadrés de la fiche mémo, recopiés), Ma méthode (démarche ; diapositives pour les chapitres 3 et 4, les seuls qui en ont), Exemple guidé pas à pas (celui de la fiche, refait étape par étape avec les instruments, puis deux exemples tirés des générateurs), À toi de jouer (6 ou 7 exercices : « Je m'entraîne » de la fiche, puis des exercices des générateurs, avec indice, 2 essais et correction).
- Les exercices à tracer de « Je m'entraîne » (chapitres 3, 4 et 6) se font sur le cahier, puis l'élève compare avec la figure juste et une liste de contrôle (auto-évaluation), comme partout ailleurs.
- **Module « Tracer un polygone »** (`public/js/geo/tracerpoly.js`), rattaché au chapitre 5 et proposé aussi au chapitre 4, dans S'entraîner et En classe (lien affiché quand l'un de ces chapitres est choisi, comme « Déplier un solide ») : carré, rectangle, triangle rectangle, triangle isocèle, triangle équilatéral, triangle donné par ses 3 côtés, losange. La construction se déroule étape par étape : la règle, l'équerre ou le compas est posé à l'échelle, le tracé de l'étape est en vert, la figure finale est codée. « Autres mesures » change les dimensions (5 jeux par polygone) ; « Tout voir » déroule seul ; plein écran au tableau ; clavier : → ou Espace, ←, Début.

## Les trois niveaux, chapitre par chapitre
| Ch. | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|
| 0 Solides | Solides usuels debout ; un seul patron juste ; faces en moins ou en trop | Solides couchés ou penchés ; patrons faux du même solide (faces superposées) ; 1 ou 2 justes | Bases à 5 ou 6 côtés, arêtes cachées parfois non dessinées ; 1 à 3 patrons justes |
| 1 Outils, vocabulaire | 2 ou 3 lignes ; mesures en centimètres entiers | 3 lignes, dont une demi-droite ; un milieu peut ne pas être codé ; demi-centimètres | 4 lignes ; milieu vrai et faux milieu ; millimètres |
| 2 Plans | Plan 8 × 8, 4 à 6 flèches, 2 directions | Plan 10 × 10, 8 à 10 flèches, un passage obligé | Plan 12 × 10, 10 à 12 flèches écrites « → × 3 », départ à retrouver, deux passages ou cases interdites |
| 3 Symétrie | Axe vertical ou horizontal, 3 à 5 sommets, proche ; 0 ou 1 axe | 6 à 8 sommets, côtés obliques, axe plus loin ; 1, 2 ou 4 axes | Axe à 45° ou qui traverse la figure ; faux axes ; 0 à 8 axes |
| 4 Propriétés codées | Triangles, carré, rectangle | Losange, cerf-volant, parallélogramme, trapèzes ; figures tournées | Figures composées de deux formes ; dessin à main levée plus déformé |
| 5 Figures planes | Triangles, carré, rectangle, posés droit, codés | Losange, parallélogramme, trapèzes, pentagone, hexagone ; figures penchées | Sans codage ; quadrilatères quelconques, polygones en creux, carré penché |
| 6 Cercle | Un cercle, rayon entier, 3 étapes | Diamètre, corde et rayon, ou deux cercles ; 3 ou 4 étapes | Deux ou trois cercles qui se coupent, triangle équilatéral, hexagone, carré ; demi-centimètres |
| 7 Angles | Un angle ou un triangle, mesures en dizaines, moitiés entières | Triangles et quadrilatères, multiples de 5, moitiés comme 52,5° | Jusqu'à 6 angles, angle manquant, angles ajoutés ou partagés |
| 8 Programmes | 3 ou 4 étapes | 5 ou 6 étapes | 7 ou 8 étapes, avec une intersection à nommer |

## Combien de situations différentes ?
Nombre de situations distinctes obtenues en 600 tirages par niveau (`node tests/gen.mjs 600 -v`). Le minimum demandé est 40. Une figure tournée, retournée, agrandie ou recoloriée n'est pas comptée deux fois.

| Ch. | N1 | N2 | N3 |
|---|---|---|---|
| 0 | 377 | 471 | 458 |
| 1 | 415 | 449 | 336 |
| 2 | 578 | 597 | 597 |
| 3 | 525 | 559 | 532 |
| 4 | 100 | 167 | 176 |
| 5 | 197 | 243 | 257 |
| 6 | 283 | 288 | 337 |
| 7 | 191 | 433 | 418 |
| 8 | 231 | 371 | 119 |

Ce qui est compté, sans gonfler :
- Deux questions de types différents sur une même figure comptent pour deux (nommer un angle, calculer une somme).
- Chapitre 0 : le même solide avec d'autres patrons compte (décision validée). Chapitre 5 : un autre lot de figures à trier compte aussi.
- Chapitre 4 : les figures possibles sont peu nombreuses (6 familles au niveau 1). Une construction avec d'autres mesures compte, car l'élève refait tout le tracé. Sans ces tracés, il reste 55 situations au niveau 1.
- Certains types pris seuls ont moins de 40 situations (moitié d'un angle au niveau 1 : 6 ; mesurer en centimètres entiers : 6). Le total du niveau dépasse toujours 40 et les types alternent.

## Moteur de figures (`public/js/fig/`)
Une figure = une fiche de données ; un seul rendu SVG pour les leçons, les exercices, puis les QCM, le TNI, les fiches et les BEX.
```
geom.js      calculs exacts : distances, angles, symétrique, intersection, alignement
plan.js      figures planes : points nommés, droites, segments, cercles, codages, quadrillage, axes, instruments
instr.js     règle graduée, équerre, compas, crayon, à l'échelle de la figure (1 graduation = 1 cm = 1 unité)
solide.js    solides en perspective : sommets calculés dans l'espace, arêtes cachées en pointillés
patron.js    patrons obtenus en dépliant vraiment le solide ; patrons faux décrits face par face
depliage.js  dépliage animé, du solide fermé au patron à plat
cases.js     plans quadrillés, symboles, flèches, trajets
```
- Le nom d'un point est placé automatiquement là où il y a de la place, jamais sur un trait.
- Pas de « presque » : trois points sont alignés ou nettement non alignés ; un milieu est exact ou nettement décalé. Les tests le vérifient.
- **Trajets sur un plan** : un trajet ne repasse jamais par une case, n'a pas de demi-tour et a au plus 6 virages. Il peut donc se tracer au cahier.
- Unité des figures sur quadrillage : le carreau Seyès de 8 mm.

## Structure
```
public/js/app.js, hub.js, store.js   routeur et accueil, hub, progression (localStorage)
public/js/prof.js, coffre.js         espace enseignant, déchiffrement ; geo/manuel.js (sélection), geo/projmanuel.js (projection), geo/verso.js et geo/seyes.js (verso des BEX)   tools/chiffrer.mjs, verifier.mjs
public/js/content/                   notions, leçons (lecons.js : 0 à 2 ; lecons2.js : 3 à 8), ressources, qcm-textes (questions rédigées), qcm (banque de 40 questions par chapitre)
public/js/fig/                       moteur de figures (ci-dessus)
public/js/gen/                       générateurs g0.js à g8.js (un par chapitre), outils communs, séries
public/js/geo/                       texte, exo (affichage, correction), champs (types de réponses), exercice (composant commun),
                                     apprendre, train (S'entraîner), classe (En classe), reviser (Réviser), qcmtni (QCM au TNI), outils (instruments du TNI), tenir, chrono, loupe, deplier et tracerpoly (modules) ; solides, vocabulaire, plans : exercices des chapitres 0, 1, 2
prive/                               originaux, jamais publiés (.gitignore)
tests/ (Node et navigateur)          tools/bundle.mjs (aperçu en un fichier)
```

## Tests
- `npm test` : environ 9 580 vérifications du moteur de figures (arêtes cachées recalculées par lancer de rayon, patrons comparés au solide, 11 patrons du cube sur 35 assemblages, règle à l'échelle), 43 075 du dépliage (feuille rigide, d'un seul tenant, sans superposition) et 4 708 des leçons (réponses recalculées à partir des figures affichées, réponses fausses refusées).
- `node tests/gen.mjs 600` (inclus dans `npm test`, 300 tirages) : environ 607 000 vérifications des générateurs. Chaque réponse est recalculée à partir de la figure affichée et de la consigne (axes par symétrie, patrons par pliage, trajets rejoués, programmes de construction exécutés étape par étape, angles mesurés sur le dessin) ; une seule réponse juste ; réponses fausses refusées ; textes jamais sur un trait.
- `node tests/qcm.mjs` (inclus dans `npm test`) : environ 28 000 vérifications du QCM : 40 questions par chapitre, 4 propositions distinctes, chaque proposition des questions de figures repassée dans la correction de l'exercice (une seule acceptée), sur 25 tirages ; « À retenir » non vide ; mots du vocabulaire présents.
- `node tests/tracer.mjs` (inclus dans `npm test`) : environ 1 000 vérifications du module « Tracer un polygone » (chaque arc passe par un sommet, angles droits et longueurs codées exacts, mesures annoncées présentes sur la figure). `tests/e2e_tracer.py` : toutes les étapes des 7 polygones, en 1280 × 800, 1024 × 768 et sur téléphone, sans défilement au TNI, texte ≥ 16 px.
- `python3 -m http.server -d public 8765`, puis `npm run test:navigateur` : e2e.py (1 194 vérifications : leçons, module, hub), e2e_train.py (1 400 : 9 chapitres × 3 niveaux, réponses justes et fausses, tracés, chrono, niveau automatique, erreurs rejouées, ordinateur et 375 px), e2e_classe.py (11 277 : 9 chapitres, 1, 2 et 3 exercices, les deux projections, 4 tailles de TNI, touches, chrono, chapitre 0), e2e_outils.py (196 : souris et doigt, 1280 × 720, 1920 × 1080, 3840 × 2160 ; segment le long de la règle, perpendiculaire et parallèle à l'équerre, cercle et arc au compas, gomme, annuler, coordonnées vérifiées dans le repère de la figure), e2e_ecrans.py (4 379 : 11 tailles d'écran, de 320 × 640 à 3840 × 2160), e2e_qcm.py (12 541 : Réviser juste et faux, loupe, bilan, filtres, hub, les 360 questions sur téléphone, et au TNI énoncé puis réponse à 1024 × 768, 1280 × 720, 1366 × 768 et 1920 × 1080 : aucun défilement, rien de coupé, texte ≥ 16 px, lettres des figures ≥ 12 px).
- À 1366 × 768 ou moins, quelques exercices dépassent encore un peu la hauteur de l'écran (fiche d'un solide avec ses patrons, nommer trois objets) : la page défile. À partir de 1440 × 900, tous tiennent en entier dans nos essais.

- `node tests/prof.mjs` (avec la variable MDP pour ouvrir le coffre) : espace enseignant ; réponses recalculées sur les figures, sélections, aucune réponse en clair dans `public/`, `tests/` ni ce README, coffre illisible et qui s'ouvre. `python3 tests/e2e_prof.py` (même variable) : connexion, sélection, manuel, projection de tous les exercices (énoncé et correction, 4 tailles de TNI, avec et sans chrono), instruments, fiche A4 (PDF), verrouillage. `python3 tests/e2e_bex.py` (même variable) : les 180 pages des BEX, avec et sans cadre de travail (débordement, texte ≥ 14 pt au recto, cursive posée sur les lignes à 0,3 mm près, titre rouge, PDF de 180 pages A4 paysage).

## Mettre en ligne (GitHub, puis Vercel)
Les commandes se tapent dans le Terminal, dans le dossier du projet, une par une ; chacune est vérifiée avant de passer à la suivante.
1. `ls -la` : on voit `public`, `prive`, `tools`, `tests`, `package.json`, `vercel.json` et `.gitignore` à la racine.
2. `cat .gitignore` : la ligne `prive/` est présente (fichier masqué dans le Finder). Sinon : `grep -qx 'prive/' .gitignore || echo 'prive/' >> .gitignore`.
3. Première fois seulement : `git init`, `git branch -M main`, puis `git remote add origin https://github.com/VOTRE-COMPTE/geometrie-cm2.git` (dépôt vide créé sur github.com, sans README).
4. `git ls-files prive` : n'affiche rien (sinon `git rm -r --cached prive`).
5. `npm run chiffrer` : votre vrai mot de passe (10 caractères au moins, écrit nulle part), confirmation, puis « ✓ Contrôle réussi ».
6. `git status` : `public/prof/` apparaît, `prive/` et `dist/` n'apparaissent pas.
7. `git add . && git commit -m "Géométrie CM2 1.0.0" && git push -u origin main`.
8. Sur vercel.com : « Add New… → Project », choisir le dépôt ; Framework : Other ; Build Command : vide ; Output Directory : `public`. Déployer.
9. Ensuite, à chaque changement : `git add . && git commit -m "…" && git push` ; Vercel republie seul. Après un changement dans `prive/`, relancer d'abord `npm run chiffrer`.

Polices : Andika et Playwrite FR Moderne sont dans `public/fonts/` (licence OFL) ; aucune police n'est chargée depuis Google (RGPD).

## Ajouter ou modifier un chapitre
- Générateur : `public/js/gen/gN.js` (3 niveaux, pièges avec message ciblé, correction pas à pas), déclaré dans `gen/index.js`.
- Chapitre : `content/notions.js` (titre, titre de leçon, `pret: true` quand la leçon existe) ; leçon dans `content/lecons2.js` ; QCM dans `content/qcm-textes.js`.
- Exercices du manuel : `prive/ex/cN.mjs`, puis `npm run chiffrer`.
- Puis `npm test` (et `npm run test:navigateur`, serveur lancé avec `python3 -m http.server -d public 8765`).

## Décisions validées
- Cylindre, cône, boule : on compte les faces planes et on cite à part la surface courbe ; un bord courbe n'est pas une arête.
- Quadrillage : carreau Seyès de 8 mm.
- Le même solide avec d'autres patrons compte comme une situation différente.
- Figures fausses du manuel (cas 1 à 10) : corrigées selon les choix proposés. Le PDF du manuel reste intact ; les écarts sont dans `prive/ecarts.md`.
- Trajets irréalisables au cahier : remplacés, avec le même départ et la même arrivée (8 exercices du chapitre 2, détail dans `prive/ecarts.md`).
- Module « Déplier un solide » dans S'entraîner et En classe, rattaché au chapitre 0.
- Pas de rapporteur : ni les fiches ni le manuel n'en utilisent.
- Module « Tracer un polygone » rattaché au chapitre 5, proposé aussi au chapitre 4.
- Cas litigieux 49 à 75 : choix appliqués validés (19 décembre).

## Cas litigieux (tous validés le 19 décembre)
Les cas 1 à 48 sont décrits dans le document de l'étape 0 (il cite le manuel : il n'est pas recopié dans ce fichier public). Cas ajoutés :

| N° | Constat | Choix appliqué | Autre option |
|---|---|---|---|
| 49 | Les diapositives des chapitres 0 à 4 montrent des réponses du premier exercice de chaque chapitre. Elles sont visibles dans « Ma méthode », donc publiques. | Affichées, comme dans Numération : cet exercice sert de modelage | Masquer la partie « Dans l'exercice » |
| 50 | Diapositive 3 du chapitre 2 : elle montre un trajet qui repasse par deux cases ; l'exercice a été remplacé, l'arrivée est la même | Diapositive gardée | Garder l'ancien trajet pour cet exercice |
| 51 | « Clique sur une corde » : un diamètre est aussi une corde | Le diamètre est accepté ; à la question « que représente ce segment ? », la réponse attendue est « un diamètre » | Refuser le diamètre |
| 52 | Le manuel demande souvent « le nom » d'une figure : un carré est aussi un rectangle et un losange | On demande toujours « le nom le plus précis », et le message l'explique | Accepter tous les noms vrais |
| 53 | Trapèze : une seule paire de côtés parallèles, ou au moins une ? | Une seule paire | Au moins une (le parallélogramme serait un trapèze) |
| 55 | Au tableau, la réponse des exercices « clique sur la figure » apparaît sur la figure (élément surligné), avec son nom en dessous | Figure et nom | Le nom seul |
| 56 | « Énoncé, puis correction » : les propositions (noms, étapes) sont montrées comme dans l'exercice ; les étapes à ranger sont repérées A, B, C… pour que les élèves écrivent l'ordre sur l'ardoise | Lettres A, B, C | Numéros |
| 57 | Tracés au TNI : une seule couleur (bleu foncé), un trait assez épais pour le fond de la classe | Bleu foncé | Choix de couleurs dans la barre |
| 58 | QCM : 4 propositions exigées. Quand un exercice n'en a que 3 (nature d'un angle : aigu, droit, obtus), j'ajoute « plat » ; les exercices à 2 ou 3 réponses sans 4ᵉ réponse naturelle (« K est-il le milieu ? », « Pourquoi ce n'est pas un patron ? ») ne sont pas repris dans le QCM | « plat » ajouté | Écrire une 4ᵉ réponse pour chacun |
| 59 | QCM, question « Quelle écriture nomme une droite ? » : les propositions fausses sont des erreurs de notation ([AB], [AB), AB) et jamais une autre droite possible, pour qu'il n'y ait qu'une réponse juste | Erreurs de notation | Proposer aussi des droites non tracées |
| 60 | QCM au TNI : la figure corrigée de « À retenir » peut être petite sur un tableau 4:3 ; la touche L l'agrandit | Touche L | Ne pas montrer la figure corrigée au TNI |
| 61 | Chapitre 2 : en b) et c), le manuel renvoie au plan rempli au a). Projeter ce plan rempli à côté du a) donnerait sa réponse | Le plan n'est dessiné qu'au a) ; b) et c) montrent leur consigne (et les flèches) ; la correction montre le plan rempli | Montrer le plan rempli en b) et c) |
| 62 | Chapitre 1, exercice 19 : un point semblait le milieu d'un segment, sans codage | Point déplacé nettement (cas 15) | Le coder comme milieu |
| 63 | Chapitre 0, exercice 09 : d'après le pliage, vérifié par le calcul, un seul des trois patrons forme un cube | Réponse calculée (voir l'espace enseignant) | À vérifier sur votre corrigé papier |
| 64 | Chapitre 0, exercice 07 : deux patrons sont justes | Les deux sont acceptés | — |
| 65 | Chapitre 3 : les figures à compléter débordent du quadrillage du manuel une fois complétées (33, 35, 36, 37, 38) | Quadrillage agrandi du côté de la partie à tracer | Garder le quadrillage du manuel |
| 66 | Chapitre 4 : un exemple de mesures est donné dans la correction (le manuel n'en donne pas) | Exemple, avec la phrase « Toute figure qui respecte le codage est juste » | Pas de mesures |
| 67 | Chapitre 7 : la fiche et la projection reprennent les trois questions du manuel ; la correction donne une ligne par angle (nom, nature, mesure, moitié) | Une ligne par angle | Un tableau |
| 68 | Chapitre 8 : en b), aucune figure n'est montrée (l'élève construit d'après son programme) ; la correction montre la figure exacte | Comme ci-contre | Montrer la figure en b) |
| 69 | Verso des BEX, chapitres 5 et 7 : le tableau du manuel, tracé sur les carreaux et rempli comme dans le cahier (titres en rouge, réponses en bleu) ; au 5, les figures codées au-dessus ; au 7, la ligne « Somme des angles » | Tableau (décision du 19 décembre) | — |
| 70 | Verso des BEX, chapitre 2 : les élèves répondent sur un plan imprimé. À gauche, sur le Seyès, ce qui s'écrit (b) et l'arrivée du c)) ; à droite, sur fond blanc, le plan avec les réponses (symboles du a), trajet et symbole du c)) | Partage gauche / droite (décision du 19 décembre) | — |
| 71 | Chapitre 1 : réponses en langage mathématique (∈, ∉, ∩) et non en phrases ; intersection écrite « (AB) ∩ (CD) = A » | Comme ci-contre (décision du 19 décembre) | « (AB) ∩ (CD) = {A} » |
| 72 | Leçons 3 à 8 : la fiche mémo n'a qu'un exemple par chapitre et quelques exercices « Je m'entraîne » | Exemple de la fiche refait pas à pas, puis exemples et exercices tirés des générateurs (déjà vérifiés) | Rédiger des exemples à part |
| 73 | Leçon 4, « Je m'entraîne » : coquilles corrigées comme décidé au cas 46 (AB = BC, EF = 3 cm, point O nommé) | Comme ci-contre | — |
| 74 | Leçon 8, exemple guidé : les deux exemples de la fiche sont séparés, et C est bien le milieu de [AB] (cas 47) | Programme en 6 étapes, sur fond de points | — |
| 75 | Module « Tracer un polygone » : pour reporter une longueur sur une demi-droite verticale (carré, rectangle), la règle est utilisée ; le compas sert aux triangles et au losange | Comme ci-contre | Le compas partout |
| 54 | Chapitre 8 : le manuel a un parallélogramme de départ, difficile à décrire en une étape | Remplacé par le losange (diagonales perpendiculaires) dans les exercices nouveaux | Ajouter le parallélogramme, avec des points du quadrillage |

## À valider (rédigé par Claude, absent des sources)
- Chapitre 0 : exemples guidés du prisme, de la pyramide et du cylindre ; exercices 2 à 6 ; phrases de comptage des faces, arêtes et sommets.
- Chapitre 1 : exemples « Tracer un milieu » et « Tracer un angle droit » ; exercices 3 à 7 ; figure de « Je m'entraîne » refaite (cas 43).
- Chapitre 2 : exemples « Suivre des flèches » et « Passer par une case » ; exercices 4 à 7. Couleur des flèches : celle des diapositives.
- Étape 2 : les consignes, indices, messages d'erreur et corrections des 9 générateurs ; les critères des trois niveaux ; les types d'exercices ajoutés à ceux du manuel (trouver l'étape fausse ou manquante, texte à trous, comparer des angles, « Qui suis-je ? », cases interdites).
- Étape 3 : les textes de la barre d'instruments et des réglages ; la présentation de la réponse au tableau.
- Chapitre 1 : la notation de l'intersection, « (AB) ∩ (CD) = A » (cas 71).
- Étape 5 : toutes les corrections des 90 exercices, en particulier les programmes de construction rédigés (ch. 8, un programme possible) et les exemples de mesures (ch. 4) ; les noms de points ajoutés (17 : trois sommets ; 82 : le point I, pour pouvoir rédiger le programme).
- Étape 4 : les 180 questions rédigées du QCM (`content/qcm-textes.js`), surtout celles de méthode ; les formulations des questions de lecture de figures et le choix des propositions fausses.
- Les indices, les messages d'erreur et les listes de contrôle des tracés.
- Titres des vidéos, d'après les vignettes du manuel (YouTube n'est pas consultable d'ici), surtout les chapitres 0, 3 et 7.
- Textes de l'accueil et du module.
- Étape 7 : les étapes et phrases des exemples guidés des chapitres 3 à 8 ; les listes de contrôle des tracés de « Je m'entraîne » ; les figures du « Je retiens » (axes de symétrie, quadrilatères, éléments du cercle) redessinées ; tous les textes du module « Tracer un polygone » et le choix des 7 polygones.

## Points à contrôler par vous
0. Instruments du TNI : un test automatique (faire glisser l'équerre le long de la règle, puis tracer la parallèle) échoue environ une fois sur trois, pas toujours au même écran ; relancé seul, il passe. Au tableau, essayez ce geste plusieurs fois : si l'équerre ne bouge pas, reprenez-la par sa poignée.
0. Étape 7 : parcourez une leçon des chapitres 3 à 8 jusqu'à « À toi de jouer » ; au tableau, ouvrez En classe avec le chapitre 5, puis « Tracer un polygone » et déroulez le losange.
0. Étape 6 : imprimez quelques BEX (recto verso, bord court) depuis votre site ou `npm start` (l'impression est bloquée dans l'aperçu) ; regardez les versos des chapitres 2, 3, 5 et 8.
0. Étape 5 : l'espace enseignant de l'aperçu (mot de passe de test dans le compte rendu) : projetez un exercice de chaque chapitre, puis préparez une fiche ; imprimez-la à 100 % et mesurez un segment de l'exercice 10. Relisez surtout les programmes rédigés du chapitre 8.
0. Étape 4 : un QCM « Toutes les questions » par chapitre dans Réviser ; dites-moi les questions à reformuler ou à retirer (une capture d'écran suffit). Les 180 questions rédigées sont aussi lisibles dans `public/js/content/qcm-textes.js`.
0. Étape 3, sur votre tableau : la barre d'instruments (touche O), la règle, l'équerre et le compas au doigt ou au stylet, une séance à 1, 2 et 3 exercices. Votre VPI Promethean est en 4:3 : 1 exercice à la fois est conseillé (Z pour agrandir). Si vous le pouvez, donnez-moi sa définition exacte (réglages d'affichage de l'ordinateur relié au tableau).
0. Étape 2 : la planche de figures de chaque chapitre, puis une série par chapitre sur l'aperçu.
1. Déplier un solide au TNI et sur tablette : curseur, glissement, plein écran.
2. Les textes de « Je retiens » et « Ma méthode » des leçons 0 à 8 (fiches mémo recopiées ; coquilles corrigées comme aux cas 45 à 48).
3. Les exemples guidés du chapitre 1 : position des instruments.
4. Les liens des ressources.
5. Le hub : envoyer son fichier ou son adresse pour y ajouter l'application (étape 8 au plus tard).

## Pont avec « Dans ma classe ! »
Trois changements seulement : `public/js/pont-prof.js` (commun à toutes les applis), `public/js/pont-appli.js` (propre à cette appli) et une ligne d'import dans `public/js/app.js`.
Le pont est inactif quand l'appli est ouverte normalement. Il n'obéit qu'à l'adresse écrite dans `ORIGINES` (`pont-prof.js`), et ne donne les exercices qu'avec le mot de passe de l'espace enseignant, qui n'est enregistré nulle part.
La fiche (PDF, modelage) et la projection d'un exercice sont celles de l'appli : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI » (`#pprint`, `#pplay`) et la classe `.xex`. Garder ces noms si `prof.js` change.
Tests : `node tests/pont.mjs`.
