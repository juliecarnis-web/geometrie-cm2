// Géométrie CM2 — routeur et écrans (même architecture que Numération CM2).
// Étape 5 : accueil, hub, Apprendre (chapitres 0 à 2), Réviser (QCM, 9 chapitres), S'entraîner et En classe (exercices et QCM, instruments au TNI),
// espace enseignant (#prof : manuel, exercices du manuel projetés avec les instruments, fiches A4 ; chapitres 0 à 2 à cette étape).
import { NOTIONS, byId } from './content/notions.js';
import { resGroupsHtml } from './content/ressources.js';
import { learnList, learnNotion, cartes } from './geo/apprendre.js';
import { monterDeplier } from './geo/deplier.js';
import { monterTracer } from './geo/tracerpoly.js';
import { trainSetup, runTraining } from './geo/train.js';
import { mountClasse } from './geo/classe.js';
import { reviseSetup, runQcm } from './geo/reviser.js';
import { QCM } from './content/qcm.js';
import { mountProf } from './prof.js';
import { HUB, hubSend, hubDoneHtml, hubCatalogue } from './hub.js';
import { PONT } from './pont-prof.js'; // pont avec « Dans ma classe ! » : inactif hors de ce site

const app = document.getElementById('app');
let current = null;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** Écrans pas encore construits. */
const BIENTOT = {};

export function setView(html, { title = '', tni = false } = {}) {
  app.innerHTML = html;
  document.title = title ? `${title} · Géométrie CM2` : 'Géométrie CM2';
  document.body.classList.toggle('tni-play', tni);
  if (!tni) window.scrollTo(0, 0);
  cadrer(); if (!tni) document.fonts?.ready.then(cadrer);
  app.focus({ preventScroll: true });
}
/** Écran d'exercice : s'il dépasse un peu, il est un peu moins agrandi, pour rester entier à l'écran. La taille ne change plus pendant l'exercice. */
let cadre = '';
function cadrer() {
  const R = document.documentElement; R.style.removeProperty('--echm');
  if (!app.querySelector('.ex.pb, .ex.qcmx') || document.body.classList.contains('tni-play')) return;
  let z = parseFloat(getComputedStyle(R).getPropertyValue('--ech')) || 1;
  const min = Math.max(1, z * 0.72), bas = () => (app.querySelector('.ex-actions, .choices') || app).getBoundingClientRect().bottom + scrollY; // les ressources de la leçon peuvent rester sous l'écran
  while (z > min && bas() > innerHeight - 12) { z = Math.max(min, z - 0.05); R.style.setProperty('--echm', z.toFixed(2)); }
}
window.addEventListener('resize', () => { const c = `${innerWidth}x${innerHeight}`; if (c !== cadre) { cadre = c; cadrer(); } });
export const mount = (screen) => { current?.destroy?.(); current = screen; };
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');

const ICONS = {
  learn: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5V5.5"/><path d="M9 8h6M9 12h4"/></svg>',
  quiz: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.4-1.1.9-1.1 1.8M12 17h.01"/></svg>',
  train: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M12 9v6M3 6h18M3 18h11"/></svg>',
  class: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
};

function home() {
  mount(null);
  const mode = (r, ic, t, d, go) => (BIENTOT[r] ? `<div class="mode soon" aria-disabled="true"><span class="ico">${ic}</span><h2>${t}</h2><p>${d}</p><span class="go">Bientôt</span></div>` : `<a class="mode" href="#${r}"><span class="ico">${ic}</span><h2>${t}</h2><p>${d}</p><span class="go">${go} →</span></a>`);
  setView(`
    <section class="hero">
      <img src="assets/logo.png" alt="Logo Géométrie">
      <div><h1>Géométrie</h1>
        <p class="lead">CM2 · J’observe, je nomme, je décris et je construis&nbsp;: solides, plans, symétrie, figures planes, cercle, angles.</p></div>
    </section>
    <div class="modes">
      ${mode('apprendre', ICONS.learn, 'Apprendre', 'Les leçons, la méthode et des exemples guidés pas à pas, avec les figures.', 'Je commence')}
      ${mode('reviser', ICONS.quiz, 'Réviser', 'Des QCM sur le vocabulaire, les propriétés et les figures.', 'Je révise')}
      ${mode('entrainer', ICONS.train, 'S’entraîner', 'Des exercices de plus en plus difficiles, avec un indice et la correction pas à pas.', 'Je m’entraîne')}
      ${mode('classe', ICONS.class, 'En classe', '1 à 3 exercices projetés côte à côte, la correction à la demande, et la règle, l’équerre et le compas au tableau.', 'Mode enseignant')}
    </div>
    <section aria-labelledby="mn"><h2 id="mn">Mes chapitres</h2>
      <p class="lead">Clique sur un chapitre pour revoir la leçon et t’entraîner.</p>${cartes()}</section>
    <details class="panel res-panel homeres"><summary><h2>Nos ressources</h2></summary><p class="vnote">Les vidéos et les sites du manuel, chapitre par chapitre. Ils s’ouvrent dans un nouvel onglet.</p>${resGroupsHtml(NOTIONS)}</details>`, { title: 'Accueil' });
}
function depliage(titre, texte, retour, lib) { setView(`<h1>${titre}</h1><p class="lead"><a href="${retour}">${lib}</a> · <b>Chapitre 0</b> : ${byId['0'].short}. ${texte}</p><section class="panel deplier" aria-labelledby="dpt"><h2 id="dpt">Déplier un solide</h2><div id="dp"></div></section>`, { title: titre }); mount(globalThis.__dp = monterDeplier(document.getElementById('dp'))); }
function tracage(titre, texte, retour, lib, ch) { const c = ch === '4' ? '4' : '5'; setView(`<h1>${titre}</h1><p class="lead"><a href="${retour}">${lib}</a> · <b>Chapitre ${c}</b> : ${byId[c].short}. ${texte}</p><section class="panel deplier tracer" aria-labelledby="tpt"><h2 id="tpt">Tracer un polygone</h2><div id="tp"></div></section>`, { title: titre }); mount(globalThis.__tp = monterTracer(document.getElementById('tp'))); }
function bientot(r) { mount(null); setView(`<h1>${BIENTOT[r]}</h1><p class="lead">Cette partie arrive bientôt.</p><div class="actions"><a class="btn" href="#accueil">← Accueil</a></div>`, { title: BIENTOT[r] }); }

// Démarrage direct depuis l'accueil « Je révise, je mémorise » (voir hub.js).
function hubRoute(path) {
  const ctx = { setView, mount };
  // Bonus proposés dans « Je révise, je mémorise » : le module « Déplier un solide », seul (adresse #solides).
  if (path === 'catalogue') { hubCatalogue(NOTIONS.filter((n) => n.pret), [{ id: 'solides', titre: 'Manipuler les solides', texte: 'Je fais tourner un solide et je le déplie jusqu’à son patron.' }]); return true; }
  if (path === '' || path === 'accueil') { mount(null); setView(hubDoneHtml(), { title: 'Terminé' }); hubSend('fini'); return true; }
  const p = params(), id = p.get('n');
  if (!p.has('auto') || !byId[id]) return false;
  if (path === 'apprendre' && byId[id].pret) learnNotion(ctx, id);
  else if (path === 'reviser' && QCM[id]) runQcm(ctx, [id], Math.max(1, Math.min(40, Number(p.get('q')) || 8)), 'tout', { onExit: () => { location.hash = '#accueil'; } });
  else if (path === 'entrainer') runTraining(ctx, { chs: [id], niv: 'auto', count: Math.min(15, Math.max(1, Number(p.get('q')) || 5)), chrono: 0 });
  else return false;
  return true;
}

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (HUB && hubRoute(path)) return;
  $$('#nav a').forEach((a) => (a.dataset.r === path ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.body.classList.remove('tni-play');
  if (path === 'apprendre') { const id = params().get('n'); if (id && byId[id]?.pret) learnNotion({ setView, mount }, id); else learnList({ setView, mount }); }
  else if (path === 'reviser') reviseSetup({ setView, mount }, { preset: params().get('n') });
  else if (path === 'entrainer') { if (params().get('outil') === 'deplier') depliage('S’entraîner', 'Fais glisser le dessin pour le tourner.', '#entrainer?n=0', '← Les exercices'); else if (params().get('outil') === 'tracer') tracage('S’entraîner', 'Regarde la construction étape par étape, puis refais-la sur ton cahier.', `#entrainer?n=${params().get('n') || '5'}`, '← Les exercices', params().get('n')); else trainSetup({ setView, mount }, { preset: params().get('n') }); }
  else if (path === 'classe') { if (params().get('outil') === 'deplier') depliage('En classe', 'Faites glisser le dessin pour le tourner.', '#classe?n=0', '← En classe'); else if (params().get('outil') === 'tracer') tracage('En classe', 'Déroulez la construction étape par étape au tableau.', '#classe', '← En classe', params().get('n')); else mountClasse({ setView, mount }, { preset: params().get('n') }); }
  else if (path === 'solides') depliage('Manipuler les solides', 'Fais glisser le dessin pour le tourner, puis le curseur pour le déplier.', '#accueil', '← Accueil');
  else if (path === 'prof') mountProf({ setView, mount });
  else if (BIENTOT[path]) bientot(path);
  else home();
}
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.getAttribute('href') === '#app') { e.preventDefault(); app.focus(); return; }
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});
route();
