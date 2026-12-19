// Les 9 chapitres de la progression « Géométrie CM2 » (0 à 8).
// title : titre de la progression ; lecon : titre du mémo de leçon (titre des BEX) ; pret : disponible dans « Apprendre ».
const C = (n, title, lecon, o = {}) => ({ id: String(n), n, title, short: o.short || title, lecon, pret: !!o.pret });
export const NOTIONS = [
  C(0, 'Décrire les solides, identifier les patrons', 'Les solides', { pret: true }),
  C(1, 'Consolider l’usage des outils et le vocabulaire précis', 'Consolider l’usage des outils et du vocabulaire précis', { pret: true }),
  C(2, 'Lire et interpréter des plans et déplacements complexes', 'Lire, interpréter des plans et déplacements complexes', { pret: true }),
  C(3, 'Construire la figure symétrique complète à partir d’un axe', 'Construire la figure symétrique complète à partir d’un axe', { pret: true }),
  C(4, 'Construire des figures en respectant leurs propriétés (// et perpendiculaires)', 'Construire des figures en respectant leurs propriétés', { pret: true }),
  C(5, 'Figures planes : décrire et construire des figures plus complexes', 'Classer et décrire des polygones complexes', { pret: true }),
  C(6, 'Le cercle', 'Le cercle', { pret: true }),
  C(7, 'Identifier les types d’angles, moitiés et sommes simples', 'Angles, propriétés, sommes simples', { pret: true }),
  C(8, 'Programmes de construction', 'Programmes de construction', { pret: true }),
];
export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
