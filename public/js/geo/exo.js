// Un exercice de géométrie : affichage, exemple guidé pas à pas, correction, réponse de l'élève et vérification.
// Exercice : { consigne, figs: [fiches de figures], texte: [lignes], champs, etapes, indice, source, trace }
//   etapes : [{ titre, vues: [[ligne de texte ou figure, …], …], fin }] — l'exemple guidé montre les vues une à une ; la correction montre « fin » ou la dernière vue.
//   trace : exercice à tracer sur le cahier ; l'élève compare avec la figure juste et dit « réussi » ou « à revoir » (auto-évalué).
import { md, esc, typo, curs, imgSrc } from './texte.js';
import { fig } from '../fig/index.js';
import { CHAMPS } from './champs.js';

export const bloc = (x) => (typeof x === 'string' ? `<p>${md(x)}</p>` : x.rep ? `<p class="rep-fin">${md(x.rep)}</p>` : x.figs ? `<div class="figs">${x.figs.map((f) => (f.nom ? `<figure class="fnom">${fig(f.S)}<figcaption>${md(f.nom)}</figcaption></figure>` : fig(f))).join('')}</div>` : x.tableau ? `<div class="tn-wrap"><table class="tcah"><thead><tr>${x.tableau.tete.map((t) => `<th scope="col">${md(t)}</th>`).join('')}</tr></thead><tbody>${x.tableau.lignes.map((l) => `<tr>${l.map((c) => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : x.prog ? `<ol class="sol prog-c">${x.prog.map((t) => `<li>${md(t)}</li>`).join('')}</ol>` : fig(x));
export const blocs = (L) => L.map(bloc).join('');
export const consigneHtml = (P) => `<p class="ex-instr cons">${curs(md(P.consigne))}</p>`;
export const enonceHtml = (P) => `${consigneHtml(P)}${P.figs?.length || P.texte ? `<div class="exo-sup">${P.texte && P.texte.every((t) => /^(– |\d+\. )/.test(t)) ? `<div class="exo-prog">${P.texte.map((t) => `<p class="exo-t">${md(t)}</p>`).join('')}</div>` : (P.texte || []).map((t) => `<p class="exo-t">${md(t)}</p>`).join('')}${P.figs?.length > 1 ? bloc({ figs: P.figs }) : (P.figs || []).map(fig).join('')}</div>` : ''}`;
export const correctionHtml = (P) => `<ol class="corr">${P.etapes.map((e, k) => `<li class="cstep"><span class="cnum">${k + 1}</span><h3>${curs(typo(esc(e.titre)))}</h3>${blocs(e.fin || e.vues[e.vues.length - 1])}</li>`).join('')}</ol>`;
export function framesOf(P) {
  const F = [];
  P.etapes.forEach((e, k) => e.vues.forEach((v, i) => {
    const dia = e.diapo && i === e.vues.length - 1 ? `<details class="diapo"><summary>Voir la diapositive</summary><img src="${imgSrc(`diapo-${e.diapo}.jpg`)}" alt="Diapositive : ${esc(e.titre)}" loading="lazy"></details>` : '';
    F.push({ k, html: `<div class="fstep"><span class="cnum">${k + 1}</span><h2>${curs(typo(esc(e.titre)))}</h2></div>${blocs(v)}${dia}` });
  }));
  return F;
}
/** Énoncé et réponses côte à côte sur un écran large, quand les réponses prennent beaucoup de place. */
export const cote = (P) => !P.trace && !!(P.figs?.length) && !P.champs.some((c) => c.type === 'figures' && P.champs.length === 1) && (P.champs.length > 3 || P.type === 'mesurer' || P.champs.some((c) => ['ordre', 'trous', 'trajet'].includes(c.type) || c.long));
export const champsHtml = (P) => `<div class="chs${P.champs.filter((c) => ['entier', 'coord', 'nom'].includes(c.type)).length > 1 ? ' grille' : ''}">${P.champs.map((c) => `${CHAMPS[c.type].html(c)}<b class="cmsg" id="m-${c.id}"></b>${CHAMPS[c.type].fin}`).join('')}</div>`;
export function monterChamps(root, P) { for (const c of P.champs) CHAMPS[c.type].monter?.(root, c); return () => Object.fromEntries(P.champs.map((c) => [c.id, CHAMPS[c.type].lire(root, c)])); }
/** Vérifie un champ. { ok, code, msg } */
export const verifierChamp = (P, c, val) => CHAMPS[c.type].verifier(P, c, val);
/** La réponse de l'élève et la réponse attendue, l'une sous l'autre. */
export const compareHtml = (c, val) => `<span class="cmp"><span><i>Ta réponse :</i> ${CHAMPS[c.type].dit(c, val)}</span><span><i>Réponse attendue :</i> ${CHAMPS[c.type].texte(c)}</span></span>`;
