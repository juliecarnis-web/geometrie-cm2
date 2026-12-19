// Leçons et « À toi de jouer » : réponses recalculées à partir des figures affichées, réponses fausses refusées, noms lisibles, textes propres.
import { LECONS } from '../public/js/content/lecons.js';
import { NOTIONS } from '../public/js/content/notions.js';
import { RESSOURCES } from '../public/js/content/ressources.js';
import { CHAMPS } from '../public/js/geo/champs.js';
import { framesOf, correctionHtml, enonceHtml, champsHtml } from '../public/js/geo/exo.js';
import { fig } from '../public/js/fig/index.js';
import { realisable } from '../public/js/fig/cases.js';
import { estPatronCube } from '../public/js/fig/patron.js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
let nb = 0; const ko = [], ok = (n, c, d = '') => { nb++; if (!c) ko.push(`${n} ${d}`); };
const V = (c, v) => CHAMPS[c.type].verifier({}, c, v), al = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]));
/** Toutes les figures citées dans un objet. */
function figures(x, out = []) { if (Array.isArray(x)) x.forEach((y) => figures(y, out)); else if (x && typeof x === 'object') { if (['plan', 'solide', 'patron', 'cases'].includes(x.t)) out.push(x); else Object.values(x).forEach((y) => figures(y, out)); } return out; }
const textes = (x, out = []) => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach((y) => textes(y, out)); else if (x && typeof x === 'object' && typeof x.t !== 'string') Object.values(x).forEach((y) => textes(y, out)); return out; };
const mil = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

ok('9 chapitres', NOTIONS.length === 9 && NOTIONS.every((n, i) => n.n === i)); ok('27 ressources, 3 par chapitre', RESSOURCES.length === 27 && NOTIONS.every((n) => RESSOURCES.filter((r) => r.notion === n.id).length === 3)); ok('ressources sans paramètre de suivi', RESSOURCES.every((r) => /^https:/.test(r.url) && !/[?&](si|utm)/.test(r.url)));
for (const n of NOTIONS) ok(`chapitre ${n.n} : leçon ${n.pret ? 'présente' : 'absente'}`, !!LECONS[n.n] === n.pret);
for (const [ch, L] of Object.entries(LECONS)) {
  ok(`${ch} personnage`, existsSync(new URL(`../public/assets/img/${L.mascotte}.jpg`, import.meta.url))); if (L.diapos !== undefined) for (let k = 1; k <= 4; k++) ok(`${ch} diapositive ${k}`, existsSync(new URL(`../public/assets/img/diapo-${L.diapos}-${k}.jpg`, import.meta.url)));
  for (const t of textes(L)) { ok(`${ch} apostrophes`, !/'/.test(t), t); ok(`${ch} rien d’oublié`, !/undefined|NaN|TODO|\bnull\b/.test(t), t); }
  for (const S of figures(L)) {
    let conflits = []; const h = fig(S.t === 'plan' ? { ...S, controle: (c) => { conflits = c; } } : S); ok(`${ch} figure valide`, !/NaN|undefined|Infinity/.test(h)); ok(`${ch} noms lisibles`, !conflits.length, `${conflits} ${JSON.stringify(S).slice(0, 160)}`);
    if (S.t === 'cases') for (const [, c] of S.syms || []) ok(`${ch} symbole dans le plan`, c.charCodeAt(0) - 64 <= S.cols && Number(c.slice(1)) >= 1 && Number(c.slice(1)) <= S.rows);
    if (S.t === 'cases' && S.chemin) { ok(`${ch} trajet réalisable au cahier`, realisable(S.chemin.dep, S.chemin.f, S), S.chemin.f); ok(`${ch} au plus 6 virages`, [...S.chemin.f].filter((k, i, f) => i && k !== f[i - 1]).length <= 6, S.chemin.f); }
    if (S.t === 'cases') ok(`${ch} un symbole par case`, new Set((S.syms || []).map((x) => x[1])).size === (S.syms || []).length);
    if (S.t === 'plan' && S.pts && !S.leve) { // pas de « presque » : trois points sont alignés ou nettement non alignés ; un codage d'égalité est vrai
      const P = Object.entries(S.pts); P.forEach(([a, p], i) => P.slice(i + 1).forEach(([b, q], j) => { ok(`${ch} points distincts`, d(p, q) > 0.8, a + b); P.slice(i + j + 2).forEach(([c, r]) => { const k = al(p, q, r); ok(`${ch} alignement net`, k < 1e-9 || k > 0.12, `${a}${b}${c} ${k.toFixed(3)}`); }); }));
      for (const e of S.els) if (e.k === 'droit') { const [s, a, b] = [e.s, e.a, e.b].map((x) => (typeof x === 'string' ? S.pts[x] : x)); ok(`${ch} angle droit codé exact`, Math.abs((a[0] - s[0]) * (b[0] - s[0]) + (a[1] - s[1]) * (b[1] - s[1])) < 1e-6); }
      const eg = S.els.filter((e) => e.k === 'eg'), g = {}; for (const e of eg) (g[e.n || 1] ??= []).push(d(S.pts[e.a], S.pts[e.b])); for (const l of Object.values(g)) ok(`${ch} longueurs codées égales`, l.every((x) => Math.abs(x - l[0]) < 1e-9));
    }
  }
  for (const [genre, E] of [['exemple', L.exemples], ['exercice', L.jouer]]) E.forEach((P, i) => {
    const id = `${ch} ${genre} ${i + 1}`; ok(`${id} source`, !!P.source); ok(`${id} consigne`, P.consigne.length > 10); enonceHtml(P);
    if (P.trace) { ok(`${id} tracé : figure juste et contrôle`, P.trace.juste.length && P.trace.controle.length >= 3); return; }
    ok(`${id} étapes`, P.etapes.length >= 1 && framesOf(P).every((f) => f.html.length > 60)); correctionHtml(P); if (genre === 'exemple') { ok(`${id} libellé`, !!P.chip); return; }
    ok(`${id} indice`, !!P.indice); champsHtml(P); const [F] = P.figs || [];
    if (+ch >= 3) return; /* chapitres 3 à 8 : exercices tirés des générateurs, vérifiés un à un par gen.mjs */
    for (const c of P.champs) {
      const bonne = { figures: c.rep, cible: c.bons?.[0], nom: c.rep, alignes: c.groupes?.[0].join(', '), entier: String(c.rep), mesure: String(c.rep).replace('.', ','), choix: c.rep, coord: c.rep, trajet: c.rep }[c.type]; ok(`${id} ${c.id} : la bonne réponse est acceptée`, V(c, bonne).ok, JSON.stringify(bonne));
      const R = []; // réponses fausses
      if (c.type === 'entier') { for (let v = 0; v < 25; v++) if (v !== c.rep) R.push(String(v)); ok(`${id} ${c.id} : aucun message pour la bonne réponse`, !(c.rep in (c.pieges || {}))); }
      if (c.type === 'choix') c.opts.forEach((_, k) => k !== c.rep && R.push(k));
      if (c.type === 'figures') { const n = c.figs.length; for (let m = 1; m < 1 << n; m++) { const v = [...Array(n).keys()].filter((k) => (m >> k) & 1); if (String(v) !== String(c.rep)) R.push(v); } ok(`${id} une explication par patron`, c.pourquoi.length === n && c.pourquoi.every(Boolean)); }
      if (c.type === 'coord') { const s = (P.figs || []).find((x) => x.t === 'cases'), sy = s.syms.find((x) => x[0] === c.id); if (sy) ok(`${id} ${c.id} lu sur la figure`, sy[1] === c.rep); for (let a = 0; a < 8; a++) for (let l = 1; l <= 10; l++) { const x = String.fromCharCode(65 + a) + l; if (x !== c.rep) R.push(x); } ok(`${id} ${c.id} ordre signalé`, /lettre/.test(V(c, c.rep.slice(1) + c.rep[0]).msg)); ok(`${id} minuscules acceptées`, V(c, ` ${c.rep.toLowerCase()} `).ok); }
      if (c.id === 'arr') { const f = P.figs.find((x) => x.t === 'fleches').f, [, dep] = F.syms[0], n = (k) => [...f].filter((x) => x === k).length; ok(`${id} arrivée recalculée`, c.rep === String.fromCharCode(dep.charCodeAt(0) + n('>') - n('<')) + (Number(dep.slice(1)) + n('^') - n('v'))); }
      if (c.type === 'trajet') { R.push(c.rep.slice(0, -1), `${c.rep}>`, c.rep.replace(/>/g, 'x').replace(/</g, '>').replace(/x/g, '<'), '<'.repeat(12)); ok(`${id} départ et arrivée de la figure`, F.syms[0][1] === c.dep && F.syms[1][1] === c.arr); const inv = [...c.rep].reverse().join(''); if (!c.par.length) ok(`${id} un autre trajet juste est accepté`, V(c, inv).ok); else R.push([...c.rep].filter((k) => k === '>').length > [...c.rep].filter((k) => k === '<').length ? '' : ''); }
      if (c.type === 'mesure') { const k = P.figs[1].els.find((e) => e.k === 'compas'), r = P.figs[1].els.find((e) => e.k === 'regle'), s = P.figs[0]; ok(`${id} mesure lue sur la règle`, Math.abs(k.m[0] - r.zero[0] - c.rep) < 1e-9 && k.p[0] === r.zero[0]); const [a, b] = Object.values(s.pts); ok(`${id} segment de la bonne longueur`, Math.abs(d(a, b) - c.rep) < 1e-9); for (let v = 0.5; v < 9; v += 0.5) if (v !== c.rep) R.push(String(v).replace('.', ',')); ok(`${id} point accepté`, V(c, `${c.rep} cm`).ok); }
      if (c.type === 'nom' && c.objet !== 'point') { // chaque écriture acceptée : points réellement sur une ligne tracée
        const li = F.els.filter((e) => ['droite', 'demi', 'seg'].includes(e.k)), pt = (x) => (typeof x === 'string' ? F.pts[x] : x); for (const b of c.bons) { const l = b.replace(/[^A-Z]/g, ''); if (l.length === 1) continue; const [p, q] = [F.pts[l[0]], F.pts[l[1]]]; ok(`${id} ${b} est sur la figure`, li.some((e) => al(pt(e.a), pt(e.b), p) < 1e-9 && al(pt(e.a), pt(e.b), q) < 1e-9 && (c.objet !== 'droite' || e.k === 'droite'))); ok(`${id} ${b} bien noté`, { droite: /^\(..\)$/, segment: /^\[..\]$/, demi: /^\[..\)$/ }[c.objet].test(b)); }
        const l = c.rep.replace(/[^A-Z]/g, ''); R.push(l, ...[['(', ')'], ['[', ']'], ['[', ')']].map(([a, b]) => a + l + b).filter((x) => !c.bons.includes(x)), '(XY)'); ok(`${id} notation expliquée`, c.bons.includes(`(${l})`) || /crochet/.test(V(c, `(${l})`).msg)); }
      if (c.type === 'nom' && c.objet === 'point') { const [a, b] = c.label.match(/\[(\w)(\w)\]/).slice(1); ok(`${id} milieu exact`, d(mil(F.pts[a], F.pts[b]), F.pts[c.rep]) < 1e-9); R.push(...Object.keys(F.pts).filter((x) => x !== c.rep)); }
      if (c.type === 'alignes') { const g = c.groupes[0]; ok(`${id} points alignés`, al(F.pts[g[0]], F.pts[g[1]], F.pts[g[2]]) < 1e-9); R.push('AB', 'A, M, E', Object.keys(F.pts).join('')); }
      if (c.type === 'cible') { const S = { ...c.fig, jeu: true }, ids = [...fig(S).matchAll(/data-cib="([^"]+)"/g)].map((m) => m[1]); ok(`${id} la bonne réponse peut être choisie`, c.bons.some((b) => ids.includes(b))); ids.filter((x) => !c.bons.includes(x)).forEach((x) => R.push(x)); ok(`${id} il y a des erreurs possibles`, R.length > 0); if (ch === '1' && c.bons[0] === 'p:N') { const p = c.fig.pts; ok('milieu N exact, K nettement décalé', d(mil(p.C, p.D), p.N) < 1e-9 && d(mil(p.A, p.B), p.K) > 1); } }
      for (const v of R) { const r = V(c, v); ok(`${id} ${c.id} : réponse fausse refusée`, !r.ok && r.msg.length > 8, JSON.stringify(v)); }
    }
  });
}
// Patron du cube à tracer
const T = LECONS[0].jouer.at(-1).trace.juste[0].formes.map((f) => [Math.round(Math.min(...f.P.map((p) => p[0]))), Math.round(Math.max(...f.P.map((p) => -p[1])))]); ok('patron du cube à tracer', estPatronCube(T));
// Dépôt public : aucune trace du manuel ni de mot de passe
const lis = (u) => readdirSync(u, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lis(new URL(`${e.name}/`, u)) : [new URL(e.name, u)])); const F = lis(new URL('../public/', import.meta.url)).map(String); ok('pas de manuel en clair dans public/ (seulement le coffre chiffré public/prof/)', !F.some((f) => /\.pdf$/.test(f) || (/\/prof\//.test(f) && !/\/prof\/(cle\.json|exos\.bin|manuel\.bin)$/.test(f)))); ok('prive/ ignoré par Git', readFileSync(new URL('../.gitignore', import.meta.url), 'utf8').split('\n').includes('prive/'));
console.log(ko.length ? `✗ ${ko.length} échec(s) sur ${nb}\n${[...new Set(ko)].slice(0, 25).join('\n')}` : `✓ Leçons : ${nb} vérifications réussies`); process.exit(ko.length ? 1 : 0);
