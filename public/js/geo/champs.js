// Types de réponses. Chaque type : html(c), fin, monter(root, c), lire(root, c), verifier(P, c, val), texte(c) (réponse attendue, HTML), dit(c, val) (réponse de l'élève, HTML).
// À l'écran l'élève observe et répond ; il ne trace jamais ici (les tracés se font sur le cahier, voir exercice.js).
import { esc, md, lireNombre, nombre, angleHtml } from './texte.js';
import { fig } from '../fig/index.js';
import { suivre, dansPlan, flecheSvg, flechesHtml, SENS } from '../fig/cases.js';

const vide = (m = 'Écris ta réponse.') => ({ ok: false, code: 'vide', msg: m }), illis = (m) => ({ ok: false, code: 'illisible', msg: m }), bon = (msg = '') => ({ ok: true, code: 'ok', msg }), faux = (msg, code = 'faux') => ({ ok: false, code, msg });
const inp = (c, cls = '', mode = 'text') => `<input type="text" inputmode="${mode}" autocomplete="off" autocapitalize="characters" spellcheck="false" class="blank-in ${cls}" data-f="${c.id}" aria-label="${esc(c.label)}">`;
const zone = (root, c) => root.querySelector(`[data-z="${c.id}"]`), lit = (root, c) => root.querySelector(`[data-f="${c.id}"]`).value.trim();
const ABC = 'ABCDEFGH', liste = (L) => (L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} et ${L.at(-1)}`);
/** Boutons qui écrivent dans la case (crochets, parenthèses : absents de certains claviers de tablette). */
const touches = (T) => `<span class="ins">${T.map((x) => `<button type="button" data-ins="${x}" aria-label="Écrire ${x}">${x}</button>`).join('')}</span>`;
const brancher = (root, c) => { const i = root.querySelector(`[data-f="${c.id}"]`); i.closest('.champ').addEventListener('click', (e) => { const b = e.target.closest('[data-ins]'); if (!b || i.disabled) return; const p = i.selectionStart ?? i.value.length; i.setRangeText(b.dataset.ins, p, i.selectionEnd ?? p, 'end'); i.focus(); }); };
const net = (s) => s.toUpperCase().replace(/[\s.]/g, '').replace(/^(LADROITE|LESEGMENT|LADEMI-DROITE|DROITE|SEGMENT)/, '');
/** Clic, Entrée ou Espace sur un élément d'une figure ; flèches dans un plan quadrillé. */
export function surFigure(z, f) {
  z.addEventListener('click', (e) => { const g = e.target.closest('[data-cib]'); if (g && !z.dataset.fige) f(g.dataset.cib); });
  z.addEventListener('keydown', (e) => {
    const g = e.target.closest('[data-cib]'); if (!g || z.dataset.fige) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(g.dataset.cib, true); return; }
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], m = g.dataset.cib.match(/^([A-Z])(\d+)$/); if (!d || !m) return;
    const q = z.querySelector(`[data-cib="${String.fromCharCode(m[1].charCodeAt(0) + d[0])}${Number(m[2]) + d[1]}"]`); if (q) { e.preventDefault(); q.focus(); }
  });
}

export const CHAMPS = {
  /** Réponse libre, rédigée (exercices du manuel, espace enseignant) : affichée seulement, jamais corrigée par l'application. */
  libre: {
    html: (c) => `<label class="champ"><span>${md(c.label)}</span>${inp(c)}`, fin: '</label>', lire: lit, texte: (c) => md(c.rep), dit: (c, v) => esc(v),
    verifier: () => bon(),
  },
  entier: {
    html: (c) => `<label class="champ court"><span>${md(c.label)}</span>${inp(c, 'ct', 'numeric')}`, fin: '</label>', lire: lit, texte: (c) => esc(c.rep), dit: (c, v) => esc(v),
    verifier(P, c, s) { if (!s) return vide(); const v = lireNombre(s); if (v === null || v % 1) return illis('Écris un nombre entier, en chiffres.'); if (v === c.rep) return bon(); return faux(c.pieges?.[v] || c.msg || 'Recompte lentement.', c.pieges?.[v] ? 'piege' : 'faux'); },
  },
  mesure: {
    html: (c) => `<label class="champ"><span>${md(c.label)}</span><span class="mes">${inp(c, 'ct', 'decimal')} <b>${c.u || 'cm'}</b></span>`, fin: '</label>', lire: lit, texte: (c) => `${nombre(c.rep)}${c.u === '°' ? '' : ' '}${c.u || 'cm'}`, dit: (c, v) => `${esc(v)}${c.u === '°' ? '' : ' '}${c.u || 'cm'}`,
    verifier(P, c, s) { if (!s) return vide(); const v = lireNombre(s); if (v === null) return illis('Écris un nombre, avec une virgule si besoin.'); if (Math.abs(v - c.rep) < 1e-9) return bon(); const p = (c.pieges || []).find((x) => Math.abs(x[0] - v) < 1e-9); return p ? faux(p[1], 'piege') : faux(c.msg || 'Pars bien du 0 de la règle et lis la graduation sous l’autre pointe.'); },
  },
  choix: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="chx${c.long ? ' long' : ''}" data-z="${c.id}" role="group" aria-label="${esc(c.label)}">${c.opts.map((o, i) => `<button type="button" class="chip" data-o="${i}" aria-pressed="false">${md(o)}</button>`).join('')}</span>`, fin: '</div>',
    monter(root, c) { const z = zone(root, c); z.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b || z.dataset.fige) return; z.querySelectorAll('[data-o]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); z.dispatchEvent(new Event('input', { bubbles: true })); }); },
    lire: (root, c) => { const b = zone(root, c).querySelector('[aria-pressed="true"]'); return b ? Number(b.dataset.o) : null; }, texte: (c) => md(c.opts[c.rep]), dit: (c, v) => md(c.opts[v]),
    verifier(P, c, v) { if (v === null) return vide('Choisis une réponse.'); return v === c.rep ? bon() : faux(c.msgs?.[v] || c.msg || 'Observe encore la figure.'); },
  },
  /** Plusieurs figures : on choisit toutes les bonnes. */
  figures: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><span class="fgs n${c.figs.length}" data-z="${c.id}" role="group" aria-label="${esc(c.label)}">${c.figs.map((S, i) => `<button type="button" class="fgb" data-o="${i}" aria-pressed="false" aria-label="Figure ${ABC[i]}"><b>${ABC[i]}</b>${fig(S)}</button>`).join('')}</span>`, fin: '</div>',
    monter(root, c) { const z = zone(root, c); z.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b || z.dataset.fige) return; if (c.seul) z.querySelectorAll('[data-o]').forEach((x) => x !== b && x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', String(c.seul || b.getAttribute('aria-pressed') !== 'true')); z.dispatchEvent(new Event('input', { bubbles: true })); }); },
    lire: (root, c) => [...zone(root, c).querySelectorAll('[aria-pressed="true"]')].map((b) => Number(b.dataset.o)), texte: (c) => (c.rep.length ? liste(c.rep.map((i) => (c.num ? String(i + 1) : ABC[i]))) : 'aucun'), dit: (c, v) => liste(v.map((i) => ABC[i])),
    verifier(P, c, v) { if (!v.length) return vide(c.seul ? 'Choisis une figure.' : 'Choisis au moins une figure.'); const t = v.find((i) => !c.rep.includes(i)); if (t !== undefined) return faux(`${ABC[t]} : ${c.pourquoi[t]}`); return v.length === c.rep.length ? bon() : faux('Ce que tu as choisi est juste, mais il en manque.'); },
  },
  /** Un élément à montrer sur la figure. c.bons : identifiants acceptés ; c.familles : [[expression, message]] pour les erreurs. */
  cible: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="zfig" data-z="${c.id}"></div>`, fin: '</div>',
    monter(root, c) { const z = zone(root, c); z._v = null; const d = (f) => { z.innerHTML = fig({ ...c.fig, jeu: true, sel: z._v }); if (f) z.querySelector('.sel')?.focus({ preventScroll: true }); }; surFigure(z, (id, k) => { z._v = id; d(k); z.dispatchEvent(new Event('input', { bubbles: true })); }); d(); },
    lire: (root, c) => zone(root, c)._v, texte: (c) => md(c.txt), dit: (c, v) => md(c.nomme?.(v) || 'un autre élément'),
    verifier(P, c, v) { if (v === null) return vide('Clique sur la figure.'); if (c.bons.includes(v)) return bon(); return faux((c.familles || []).find(([x]) => new RegExp(x).test(v))?.[1] || c.msg || 'Ce n’est pas cet élément.'); },
  },
  /** Tous les éléments à montrer (angles droits, côtés égaux…) : c.rep = identifiants attendus, c.quoi = leur nom au pluriel. */
  cibles: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="zfig" data-z="${c.id}"></div>`, fin: '</div>',
    monter(root, c) { const z = zone(root, c); z._v = []; const d = (id) => { z.innerHTML = fig({ ...c.fig, jeu: true, sel: z._v }); if (id) z.querySelector(`[data-cib="${id}"]`)?.focus({ preventScroll: true }); }; surFigure(z, (id, k) => { z._v = z._v.includes(id) ? z._v.filter((x) => x !== id) : [...z._v, id]; d(k && id); z.dispatchEvent(new Event('input', { bubbles: true })); }); d(); },
    lire: (root, c) => zone(root, c)._v.slice(), texte: (c) => md(c.txt), dit: (c, v) => `${v.length} élément${v.length > 1 ? 's' : ''} : ${md(liste(v.map((x) => c.nomme(x))))}`,
    verifier(P, c, v) { if (!v.length) return vide('Clique sur la figure. Clique encore pour enlever.'); const t = v.find((x) => !c.rep.includes(x)); if (t) return faux(`${c.nomme(t)[0].toUpperCase()}${c.nomme(t).slice(1)} : ${c.non || 'à enlever'}.`); return v.length === c.rep.length ? bon() : faux('Ce que tu as choisi est juste, mais il en manque.'); },
  },
  /** Étapes à remettre dans l'ordre. c.avant = [[i, j], …] : l'étape i doit venir avant l'étape j ; tout ordre qui le respecte est juste. c.aff = ordre d'affichage. */
  ordre: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="ordet" data-z="${c.id}"></div>`, fin: '</div>',
    monter(root, c) {
      const z = zone(root, c); z._v = []; const d = (f) => { z.innerHTML = `<ol class="od-ma" aria-label="Mon programme">${c.etapes.map((_, k) => (z._v[k] === undefined ? `<li class="vide"><b>${k + 1}</b></li>` : `<li><b>${k + 1}</b><button type="button" data-r="${k}" title="Enlever cette étape">${md(c.etapes[z._v[k]])}</button></li>`)).join('')}</ol><div class="od-reste" role="group" aria-label="Étapes à ranger">${c.aff.filter((i) => !z._v.includes(i)).map((i) => `<button type="button" data-i="${i}">${md(c.etapes[i])}</button>`).join('')}</div>`; if (f) z.querySelector('.od-reste button, .od-ma button')?.focus({ preventScroll: true }); };
      z.addEventListener('click', (e) => { if (z.dataset.fige) return; const a = e.target.closest('[data-i]'), b = e.target.closest('[data-r]'); if (a) z._v.push(Number(a.dataset.i)); else if (b) z._v.splice(Number(b.dataset.r), 1); else return; d(true); z.dispatchEvent(new Event('input', { bubbles: true })); }); d();
    },
    lire: (root, c) => zone(root, c)._v.slice(), texte: (c) => `<ol class="od-txt">${c.etapes.map((t) => `<li>${md(t)}</li>`).join('')}</ol>`, dit: (c, v) => `<ol class="od-txt">${v.map((i) => `<li>${md(c.etapes[i])}</li>`).join('')}</ol>`,
    verifier(P, c, v) { if (v.length < c.etapes.length) return vide('Range toutes les étapes.'); const f = c.avant.find(([i, j]) => v.indexOf(i) > v.indexOf(j)); return f ? faux(`L’étape « ${c.etapes[f[1]]} » a besoin d’une autre étape avant elle.`) : bon(); },
  },
  /** Texte à trous avec listes déroulantes. c.txt : « Trace le cercle de centre {0} passant par {1}. » ; c.opts[k] : choix ; c.bons[k] : choix acceptés. */
  trous: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><ol class="trous" data-z="${c.id}">${c.lignes.map((l) => `<li>${l.split(/(\{\d+\})/).map((x) => { const m = x.match(/^\{(\d+)\}$/); return m ? `<select data-t="${m[1]}" aria-label="Mot à choisir"><option value="">…</option>${c.opts[m[1]].map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : md(x); }).join('')}</li>`).join('')}</ol>`, fin: '</div>',
    lire: (root, c) => [...zone(root, c).querySelectorAll('select')].map((s) => s.value), plein: (c, v) => `<ol class="od-txt">${c.lignes.map((l) => `<li>${md(l.replace(/\{(\d+)\}/g, (m, k) => `**${v[k] || '…'}**`))}</li>`).join('')}</ol>`, texte: (c) => CHAMPS.trous.plein(c, c.bons.map((b) => b[0])), dit: (c, v) => CHAMPS.trous.plein(c, v),
    verifier(P, c, v) { if (v.some((x) => !x)) return vide('Complète tous les trous.'); const n = v.filter((x, k) => !c.bons[k].includes(x)).length; if (!n) return bon(); const k = v.findIndex((x, i) => !c.bons[i].includes(x)); return faux(`${n > 1 ? `${n} trous sont faux` : 'Un trou est faux'}. Vérifie « ${v[k]} ».`); },
  },
  /** Nom d'un angle : le sommet au milieu. */
  nomangle: {
    html: (c) => `<label class="champ court"><span>${md(c.label)}</span>${inp(c, 'ct')}`, fin: '</label>', lire: lit, texte: (c) => angleHtml(c.rep), dit: (c, v) => esc(v.toUpperCase()),
    verifier(P, c, s) { if (!s) return vide('Écris trois lettres.'); const v = s.toUpperCase().replace(/[^A-Z]/g, ''); if (v.length !== 3) return illis('Écris trois lettres : le sommet est au milieu.'); if (c.bons.includes(v)) return bon(); return faux([...v].sort().join('') === [...c.rep].sort().join('') ? 'Les trois lettres sont bonnes, mais la lettre du sommet s’écrit au milieu.' : `Le sommet de l’angle doit être au milieu du nom.`); },
  },
  /** Nom d'un objet : droite (AB), segment [AB], demi-droite [AB), point A. c.bons : toutes les écritures justes. */
  nom: {
    html: (c) => `<div class="champ court nomme"><span>${md(c.label)}</span>${inp(c, 'ct')}${c.objet === 'point' ? '' : touches(['[', ']', '(', ')'])}`, fin: '</div>', monter: brancher, lire: lit, texte: (c) => esc(c.rep), dit: (c, v) => esc(v),
    verifier(P, c, s) {
      if (!s) return vide(); const v = net(s); if (c.bons.includes(v)) return bon();
      const l = v.replace(/[^A-Z]/g, ''), L = c.bons.map((b) => b.replace(/[^A-Z]/g, '')), par = { droite: 'Une droite se note avec des parenthèses : (AB).', segment: 'Un segment se note avec des crochets : [AB].', demi: 'Une demi-droite se note avec un crochet du côté de l’origine : [AB).' }[c.objet];
      if (l.length && (L.includes(l) || L.includes([...l].reverse().join(''))) && par) return faux(L.includes(l) ? `Les lettres sont bonnes. ${par}` : c.objet === 'demi' ? 'L’origine de la demi-droite s’écrit en premier.' : par, 'notation');
      return faux(c.msg || 'Ce n’est pas cet objet. Observe encore la figure.');
    },
  },
  /** Points alignés : c.groupes = listes de points d'une même droite ; il en faut au moins trois. */
  alignes: {
    html: (c) => `<label class="champ"><span>${md(c.label)}</span>${inp(c)}`, fin: '</label>', lire: lit, texte: (c) => `${liste(c.groupes[0])}`, dit: (c, v) => esc(v),
    verifier(P, c, s) { if (!s) return vide(); const L = [...new Set(s.toUpperCase().replace(/\bET\b/g, ' ').replace(/[^A-Z]/g, ''))]; if (L.length < 3) return faux('Deux points sont toujours alignés : il faut au moins trois points.'); if (c.groupes.some((g) => L.every((x) => g.includes(x)))) return bon(); return faux('Vérifie avec une règle : ces points ne sont pas tous sur la même droite.'); },
  },
  /** Coordonnées d'une case : la lettre puis le nombre. */
  coord: {
    html: (c) => `<label class="champ court"><span>${md(c.label)}</span>${inp(c, 'ct')}`, fin: '</label>', lire: lit, texte: (c) => esc(c.rep), dit: (c, v) => esc(v.toUpperCase()),
    verifier(P, c, s) {
      if (!s) return vide(); const v = s.toUpperCase().replace(/[\s;,()]/g, ''); if (v === c.rep) return bon(); const m = v.match(/^(\d+)([A-Z])$/); if (m && m[2] + m[1] === c.rep) return faux('La case est bonne, mais on lit d’abord la lettre, puis le nombre.', 'ordre');
      if (!/^[A-Z]\d{1,2}$/.test(v)) return illis('Écris une lettre puis un nombre, par exemple C3.'); if (v[0] === c.rep[0]) return faux('La colonne est bonne. Vérifie la ligne.'); if (v.slice(1) === c.rep.slice(1)) return faux('La ligne est bonne. Vérifie la colonne.'); return faux('Suis la colonne avec un doigt et la ligne avec l’autre.');
    },
  },
  /** Trajet à composer avec des flèches : c.plan (cols, rows), c.dep, c.arr, c.par (passages obligés) ; tout trajet juste est accepté. */
  trajet: {
    html: (c) => `<div class="champ"><span>${md(c.label)}</span><div class="traj" data-z="${c.id}"></div>`, fin: '</div>',
    monter(root, c) {
      const z = zone(root, c); z._v = '';
      const d = (f) => { z.innerHTML = `<output class="fl-cadre" aria-live="polite">${flechesHtml(z._v, '<span class="vnote">Compose ton trajet.</span>')}</output><div class="pave">${['<', '^', 'v', '>'].map((k) => `<button type="button" data-d="${k}" aria-label="Une case ${SENS[k]}">${flecheSvg(k)}</button>`).join('')}<button type="button" class="eff" data-d="x" aria-label="Enlever la dernière flèche">⌫</button></div>`; if (f) z.querySelector(`[data-d="${f === '<' || f === '>' || f === '^' || f === 'v' ? f : 'x'}"]`)?.focus({ preventScroll: true }); };
      const met = (k) => { if (z.dataset.fige) return; z._v = k === 'x' ? z._v.slice(0, -1) : z._v.length < 24 ? z._v + k : z._v; d(k); z.dispatchEvent(new Event('input', { bubbles: true })); };
      z.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) met(b.dataset.d); });
      z.addEventListener('keydown', (e) => { const k = { ArrowRight: '>', ArrowLeft: '<', ArrowUp: '^', ArrowDown: 'v', Backspace: 'x' }[e.key]; if (k) { e.preventDefault(); met(k); } }); d();
    },
    lire: (root, c) => zone(root, c)._v, texte: (c) => flechesHtml(c.rep), dit: (c, v) => flechesHtml(v),
    verifier(P, c, v) {
      if (!v) return vide('Compose ton trajet avec les flèches.'); const C = suivre(c.dep, v), der = C.at(-1);
      if (C.some((x) => !dansPlan(x, c.plan.cols, c.plan.rows))) return faux('Ton trajet sort du plan.');
      if ((c.interdits || []).some((x) => C.includes(x))) return faux('Ton trajet traverse une case interdite.');
      if (der !== c.arr) return faux(`Ton trajet part bien de ${c.dep}, mais il arrive en ${der} au lieu de ${c.arr}.`);
      let k = 0; for (const p of c.par || []) { k = C.indexOf(p, k); if (k < 0) return faux(`Tu arrives bien en ${c.arr}, mais tu ne passes pas par ${p}.`); } return bon(v.length > c.rep.length ? 'Il existe un trajet plus court.' : '');
    },
  },
};
export const estVide = (r) => ['vide', 'illisible'].includes(r.code);
