// Ce que « Dans ma classe ! » doit savoir de CETTE appli (Géométrie). Le reste est dans pont-prof.js, commun à toutes les applis.
// Ici, la fiche et la projection d'un exercice sont celles de l'appli elle-même : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI ».
import { NOTIONS } from './content/notions.js';
import { chapOf, apercu } from './geo/manuel.js';
import * as store from './store.js';
import { unlock } from './coffre.js';

/** Chapitre d'un exercice, avec le même numéro que dans la liste des notions. */
const chapitreDe = (n) => String(chapOf(n));
export const APPLI = {
  id: 'geometrie',
  store,
  deverrouiller: (mdp) => unlock(mdp),
  reelle: true, // figures en taille réelle : la fiche ne doit pas être agrandie à l'impression
  /** [[numéro, titre], …] : public, tiré de content/notions.js. */
  chapitres: () => NOTIONS.filter((n) => n.pret).map((n) => [String(n.id), String(n.title)]),
  /** Liste des exercices du coffre ouvert. */
  exercices: (coffre) => coffre.EXERCICES.map((e) => ({ n: e.n, chapitre: chapitreDe(e.n), titre: apercu(e) })),
  /** Écrans ouverts directement sur une notion : l'adresse de l'appli, puis son bouton de lancement. */
  ouvrir: {
    apprendre: { adresse: (id) => `#apprendre?n=${id}` },
    classe: {
      adresse: () => '#classe', bouton: '#go:not([disabled])', prefs: ['classeAct', 'classeEx', 'classeQcm'],
      avant(ch) {
        store.setPref('classeAct', 'ex'); store.setPref('classeEx', { n: 3, tab: 0, count: 5, mode: 'tableau', time: 0, auto: false, son: true, cols: [1, 2, 3].map((niveau) => ({ ch, niveau })) });
        store.setPref('classeQcm', { ids: [String(ch)], count: 8, sorte: 'tout' });
      },
    },
  },
};
