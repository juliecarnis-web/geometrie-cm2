// Module « Déplier un solide » du chapitre 0 (S'entraîner, En classe, et à la correction de chaque exercice de solide) : l'élève ou l'enseignante ouvre le solide jusqu'à son patron, le referme, le fait tourner, change de patron.
// Souris, doigt ou stylet : glisser sur le dessin pour tourner, glisser le curseur pour déplier. Clavier : flèches sur le dessin, Espace pour déplier ou replier.
import { preparer, arbreDepart, autreArbre, angleDroitVue, depliageSvg } from '../fig/depliage.js';
import { fig } from '../fig/index.js';
import { NOMS } from '../fig/solide.js';
import { md } from './texte.js';
export const SOLIDES = [['cube', 'Cube', { n: 'cube' }], ['pave', 'Pavé droit', { n: 'pave', dim: [3.4, 1.7, 2.2] }], ['prisme3', 'Prisme à base triangulaire', { n: 'prisme', base: 3, dim: [1.4, 2.4] }], ['prisme5', 'Prisme à base pentagonale', { n: 'prisme', base: 5, dim: [1.3, 2.2] }], ['prisme6', 'Prisme à base hexagonale', { n: 'prisme', base: 6, dim: [1.2, 2.2] }], ['pyramide3', 'Pyramide à base triangulaire', { n: 'pyramide', base: 3, dim: [1.5, 2.2] }], ['pyramide4', 'Pyramide à base carrée', { n: 'pyramide', base: 4, dim: [1.5, 2.4] }], ['pyramide6', 'Pyramide à base hexagonale', { n: 'pyramide', base: 6, dim: [1.4, 2.4] }], ['cylindre', 'Cylindre', { n: 'cylindre', dim: [0.9, 2.2] }], ['cone', 'Cône', { n: 'cone', dim: [1, 2.6] }], ['boule', 'Boule', { n: 'boule' }]];
export function monterDeplier(hote, { choix = 'cube', solide = null } = {}) {
  const LISTE = solide ? [['donne', NOMS[solide.n].replace(/^./, (c) => c.toUpperCase()), solide]] : SOLIDES; if (solide) choix = 'donne';
  const S = { s: choix, t: 0, az: 24, el: 20, auto: true, raf: 0 }; let G = null, arbre = null;
  hote.classList.add('dp'); hote.innerHTML = `<div class="dp-choix chips"${solide ? ' hidden' : ''} role="group" aria-label="Solide">${LISTE.map(([id, nom]) => `<button type="button" class="chip" data-s="${id}" aria-pressed="false">${nom}</button>`).join('')}</div>
    <div class="dp-vue" tabindex="0" role="group" aria-label="Dessin du solide. Flèches : tourner. Espace : déplier ou replier."></div>
    <div class="dp-cmd"><label class="dp-cur"><span>Plié</span><input type="range" min="0" max="100" value="0" aria-label="Déplier le solide"><span>À plat</span></label>
      <div class="dp-btn"><button type="button" class="btn" data-a="jeu">▶ Déplier</button><button type="button" class="btn ghost" data-a="autre">Autre patron</button><button type="button" class="btn ghost" data-a="vue" title="Remettre la vue de départ">↺ Vue</button>${document.fullscreenEnabled ? '<button type="button" class="btn ghost" data-a="fs" title="Plein écran" aria-label="Plein écran">⛶</button>' : ''}</div></div>`;
  const $ = (q) => hote.querySelector(q), vue = $('.dp-vue'), cur = $('input[type=range]'), jeu = $('[data-a="jeu"]');
  const dessine = () => {
    if (S.s === 'boule') { vue.innerHTML = `<div class="dp-boule">${fig({ t: 'solide', n: 'boule' })}<p class="rep-fin">${md('La boule n’a pas de patron : sa surface est entièrement courbe.')}</p></div>`; return; }
    if (S.auto) { const k = S.t * S.t * (3 - 2 * S.t); S.el = 20 + 70 * k; S.az = 24 * (1 - k) + angleDroitVue(G, arbre) * k; } // en s'ouvrant, le patron se montre de dessus
    vue.innerHTML = depliageSvg(G, arbre, S.t, { az: S.az, el: S.el, alt: `${LISTE.find((x) => x[0] === S.s)[1]}, ${S.t < 0.01 ? 'plié' : S.t > 0.99 ? 'patron à plat' : `déplié à ${Math.round(S.t * 100)} %`}` }); cur.value = Math.round(S.t * 100); jeu.textContent = S.t > 0.5 ? '◀ Replier' : '▶ Déplier';
  };
  const stop = () => { cancelAnimationFrame(S.raf); S.raf = 0; };
  const anime = (but) => { stop(); const t0 = S.t, d = 1800 * Math.abs(but - t0) || 1, h = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { S.t = but; dessine(); return; } const pas = (n) => { if (!vue.isConnected) return; const k = Math.max(0, Math.min(1, (n - h) / d)); S.t = t0 + (but - t0) * (k * k * (3 - 2 * k)); dessine(); if (k < 1) S.raf = requestAnimationFrame(pas); else S.raf = 0; }; S.raf = requestAnimationFrame(pas); };
  const choisir = (id) => { stop(); Object.assign(S, { s: id, t: 0, auto: true }); hote.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === id))); const boule = id === 'boule'; if (!boule) { G = preparer(LISTE.find((x) => x[0] === id)[2]); arbre = arbreDepart(G); } $('.dp-cmd').hidden = boule; $('[data-a="autre"]').hidden = boule || G?.rond; dessine(); };
  const agir = (a) => {
    if (a === 'jeu') anime(S.t > 0.5 ? 0 : 1); else if (a === 'vue') { S.auto = true; dessine(); }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : (hote.closest('.deplier') || hote).requestFullscreen().catch(() => {}); }
    else if (a === 'autre') { const c = JSON.stringify(arbre); let n = arbre; for (let i = 0; i < 12 && JSON.stringify(n) === c; i++) n = autreArbre(G); arbre = n; if (S.t < 0.5) anime(1); else dessine(); }
  };
  hote.addEventListener('click', (e) => { const s = e.target.closest('[data-s]'), a = e.target.closest('[data-a]'); if (s) choisir(s.dataset.s); else if (a) agir(a.dataset.a); });
  cur.addEventListener('input', () => { stop(); S.t = cur.value / 100; dessine(); });
  let p = null; const tourner = (dx, dy) => { S.auto = false; S.az = (S.az - dx) % 360; S.el = Math.max(-25, Math.min(90, S.el + dy)); dessine(); };
  vue.addEventListener('pointerdown', (e) => { if (S.s === 'boule') return; p = [e.clientX, e.clientY]; vue.setPointerCapture(e.pointerId); }); vue.addEventListener('pointermove', (e) => { if (!p) return; tourner((e.clientX - p[0]) * 0.5, (e.clientY - p[1]) * 0.5); p = [e.clientX, e.clientY]; }); for (const x of ['pointerup', 'pointercancel']) vue.addEventListener(x, () => { p = null; });
  vue.addEventListener('keydown', (e) => { if (S.s === 'boule') return; const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (d) { e.preventDefault(); tourner(...d); } else if (e.key === ' ') { e.preventDefault(); agir('jeu'); } });
  choisir(choix); return { etat: () => ({ ...S, arbre }), jouer: () => anime(1), destroy: stop };
}
