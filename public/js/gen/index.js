// Générateurs d'exercices : un fichier par chapitre (g0.js … g8.js), 3 niveaux, graine (série reproductible).
// Chaque exercice porte une empreinte (sig) : deux exercices de même empreinte sont la même situation, même tournée, agrandie ou recoloriée.
import { rng } from './outils.js';
import { gen0 } from './g0.js';
import { gen1 } from './g1.js';
import { gen2 } from './g2.js';
import { gen3 } from './g3.js';
import { gen4 } from './g4.js';
import { gen5 } from './g5.js';
import { gen6 } from './g6.js';
import { gen7 } from './g7.js';
import { gen8 } from './g8.js';
export const GEN = { 0: gen0, 1: gen1, 2: gen2, 3: gen3, 4: gen4, 5: gen5, 6: gen6, 7: gen7, 8: gen8 };

/** Un exercice du chapitre ch, au niveau 1, 2 ou 3, pour la graine seed. type : imposer un type d’exercice (QCM de révision). */
export function generate(ch, niveau, seed, type = null) {
  for (let k = 0; k < 40; k++) { const P = GEN[ch](rng(Math.imul(seed + k * 7717, 7919) + Number(ch) * 104729 + niveau * 1299709), niveau, type); if (P) return { ...P, ch: Number(ch), niveau, seed }; }
  throw new Error(`générateur ${ch}, niveau ${niveau}, graine ${seed}`);
}
export const cle = (P) => `${P.ch}|${P.sig}`;
/** Série de count exercices tous différents. plan : [{ ch, niveau }], répété dans l'ordre ; recents : empreintes déjà vues, évitées tant que c'est possible.
 *  Les types d'exercices alternent ; au plus 2 tracés (auto-évalués) sur 5 exercices. */
export function series(plan, count, seed0 = Date.now() % 1e9, recents = []) {
  const out = [], vus = new Set(recents), dernier = {}; let traces = 0;
  for (let s = seed0, k = 0; out.length < count && k < count * 300; s++, k++) {
    const { ch, niveau } = plan[out.length % plan.length], P = generate(ch, niveau, s), c = cle(P), large = k > count * 150;
    if (P.trace && traces >= Math.max(1, Math.floor(((out.length + 1) * 2) / 5))) continue;
    if ((vus.has(c) && !(large && !out.some((x) => cle(x) === c))) || (dernier[ch] === P.type && !large)) continue;
    vus.add(c); dernier[ch] = P.type; if (P.trace) traces++; out.push(P);
  }
  return out;
}
