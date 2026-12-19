// Exercices du manuel (espace enseignant) : numéros, sélection, aperçu. Le contenu (prive/) arrive déchiffré : { CHAPITRES, EXERCICES }.
// Un exercice : { n: '13', items: [{ lettre, P }] } ; P a la forme d'un exercice de l'application (voir geo/exo.js et geo/classe.js).
export const MAX_N = 89, MAX_CH = 8; // le manuel numérote ses exercices de 00 à 89
/** Chapitre d'un numéro : « 07 » → '0', « 25 » → '2'. */
export const chapOf = (n) => String(n)[0];
const deux = (k) => String(k).padStart(2, '0');

/** « 00, 13, 25 », « 20-25 », « ch1 ». later : numéros du manuel pas encore dans l'espace ; unknown : numéros qui n'existent pas. */
export function parseSelection(text, all) {
  const nums = all.map((e) => e.n), list = [], unknown = [], later = [], mets = (L, x) => { if (!L.includes(x)) L.push(x); };
  const add = (k) => { const n = deux(k); mets(nums.includes(n) ? list : k <= MAX_N ? later : unknown, n); };
  for (const raw of String(text).replace(/(\d)\s*(?:[-–—]|\sà\s)\s*(\d)/gi, '$1-$2').split(/[\s,;]+/).filter(Boolean)) {
    const r = raw.match(/^(\d{1,2})-(\d{1,3})$/), ch = raw.match(/^ch(\d{1,2})$/i);
    if (r) { const [a, b] = [Number(r[1]), Number(r[2])].sort((x, y) => x - y); for (let k = a; k <= Math.min(b, MAX_N); k++) add(k); if (b > MAX_N) mets(unknown, r[2]); }
    else if (ch) { const L = nums.filter((n) => Number(chapOf(n)) === Number(ch[1])); if (L.length) L.forEach((n) => mets(list, n)); else mets(Number(ch[1]) <= MAX_CH ? later : unknown, `chapitre ${Number(ch[1])}`); }
    else if (/^\d{1,3}$/.test(raw)) add(Number(raw)); else mets(unknown, raw);
  }
  return { list, unknown, later };
}
/** Ce que contient un exercice, pour les listes (sans donner de réponse). */
export const apercu = (ex) => (ex.items.length > 1 ? `${ex.items.length} questions (${ex.items.map((i) => i.lettre).join(', ')})` : `${ex.items[0].P.champs.length || 1} question${ex.items[0].P.champs.length > 1 ? 's' : ''}`);
