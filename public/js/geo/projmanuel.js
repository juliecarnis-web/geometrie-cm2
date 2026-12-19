// Projection des exercices du manuel au TNI (espace enseignant), exactement comme « En classe » : les questions a), b), c) côte à côte,
// la consigne du manuel au-dessus ; la correction s'affiche à la demande, ou à la fin du chrono si on le choisit. Exercice / réponse, jamais la méthode.
// Instruments (O) : règle, équerre, compas, crayon, gomme, sur la question choisie. Le nom du chapitre n'est pas affiché.
// Espace = correction, puis exercice suivant · C = correction · O = instruments · P = pause du chrono · + − = 5 s · 1 2 3 = question active ·
// Z = agrandir · ← → = exercice précédent, suivant · F = plein écran · Échap = quitter. Aucun défilement, texte ≥ 16 px.
import { enonceHtml } from './exo.js';
import { ardoiseHtml, reponseHtml } from './classe.js';
import { creerChrono } from './chrono.js';
import { tenir } from './tenir.js';
import { creerOutils, appui } from './outils.js';
import { md, curs } from './texte.js';

const V = ['', 'cote', 'q2c', 'serre', 'serre cote', 'serre q2c', 'serre fp', 'serre fpp'];
export function projeter(ctx, list, chapDe, cfg, onQuit) {
  const app = document.getElementById('app'), S = { i: 0, actif: 0, corr: false, zoom: false, raf: 0 }; let I = [];
  const $ = (s) => app.querySelector(s), bx = (k) => document.getElementById(`tb${k}`), col = (k) => app.querySelector(`.pcol[data-col="${k}"]`), seul = () => I.length === 1;
  const O = creerOutils({ pcol: col, actif: () => S.actif, nb: () => I.length });
  const chrono = creerChrono(cfg, { montrer: () => { S.corr = true; etat(); }, maj: () => refit() });
  // La consigne du chapitre est en haut de l'écran ; on ne la répète pas dans la carte.
  const sans = (P) => ({ ...P, consigne: P.consigne === chapDe(list[S.i]).consigne ? '' : P.consigne });
  const versions = (k) => { const P0 = sans(I[k].P), P = S.corr && (P0.trace || P0.corrFig) ? { ...P0, figs: P0.figs.filter((f) => f.t === 'fleches') } : P0, e = `<div class="ten">${enonceHtml(P)}`; /* corrigé : le plan rempli remplace le plan vide */ return V.map((z) => (S.corr ? { cle: `c${z}`, html: `${e}</div>${reponseHtml(P)}`, cls: `tcorr ${z}` } : { cle: `e${z}`, html: `${e}${ardoiseHtml(P)}</div>`, cls: z })); };
  const ajuste = () => { O.poser(); I.forEach((_, k) => { const b = bx(k); if (b?.offsetParent) tenir(b, versions(k)); }); O.rendre(); };
  const refit = () => { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(ajuste); };
  function ecran() {
    const ex = list[S.i], der = S.i === list.length - 1; I = ex.items; S.actif = 0; S.corr = false; O.reinit();
    app.innerHTML = `<div class="flash ptni pmulti rtni ctni pman n${I.length}${S.zoom && !seul() ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion"><b>${ex.n}</b>Géométrie</span><span class="pcons">${curs(md(chapDe(ex).consigne))}</span>${chrono.horloge()}<span class="fcount">${S.i + 1} / ${list.length}</span></div>${chrono.bande()}
      <div class="pcols">${I.map((x, k) => `<section class="pcol${k === 0 ? ' on' : ''}" data-col="${k}" aria-label="Exercice ${ex.n} ${x.lettre}">${x.lettre ? `<p class="pclab"><b>${x.lettre})</b></p>` : ''}<div class="tbox" id="tb${k}"><div class="tin2"></div></div></section>`).join('')}</div>
      ${O.barre()}
      <footer class="fctrl">${seul() ? '' : I.map((x, k) => `<button class="btn ghost colbtn${k === 0 ? ' on' : ''}" data-col="${k}" title="Question ${x.lettre} (${k + 1})">${x.lettre}</button>`).join('')}
        <button class="btn ghost" data-a="prev" ${S.i ? '' : 'disabled'} title="Exercice précédent (←)">◀</button>${chrono.boutons()}
        <button class="btn ghost" data-a="outils" aria-pressed="false" title="Instruments : règle, équerre, compas, crayon (O)" aria-label="Instruments">📐<span class="lb"> Instruments</span></button>
        <button class="btn ghost" data-a="corr" title="Montrer ou cacher la correction (C)">Correction</button>
        <button class="btn go" data-a="primary"></button>
        <button class="btn ghost" data-a="next" ${der ? 'disabled' : ''} title="Exercice suivant (→)">▶</button>
        ${seul() ? '' : '<button class="btn ghost" data-a="zoom" title="Agrandir la question active (Z)" aria-label="Agrandir"></button>'}
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button></footer></div>`;
    I.forEach((_, k) => col(k).addEventListener('pointerdown', () => active(k)));
    appui(app.querySelector('.fctrl'), (b) => (b.dataset.a ? agir(b.dataset.a) : active(Number(b.dataset.col))), '[data-a], [data-col]');
    O.brancherBarre(app, refit);
    globalThis.__pman = { S, list, get I() { return I; }, agir, ajuste, chrono, O, va: (i) => { S.i = i; ecran(); } }; etat(); chrono.lancer();
  }
  function etat() {
    const der = S.i === list.length - 1; if (S.corr) chrono.arreter();
    app.querySelectorAll('.pcol').forEach((c) => c.classList.toggle('corrige', S.corr));
    I.forEach((_, k) => { const b = bx(k); if (b) b.innerHTML = '<div class="tin2"></div>'; });
    $('[data-a="primary"]').innerHTML = `${S.corr ? (der ? 'Terminer' : 'Exercice suivant →') : 'Correction'} <kbd>Espace</kbd>`;
    const c = $('[data-a="corr"]'); c.textContent = 'Masquer la correction'; c.hidden = !S.corr;
    const z = $('[data-a="zoom"]'); if (z) z.innerHTML = S.zoom ? '⤡<span class="lb"> Tous</span>' : '⤢<span class="lb"> Agrandir</span>'; refit();
  }
  function active(k) { if (k >= I.length || S.actif === k) return; S.actif = k; app.querySelectorAll('.pcol, .colbtn').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k)); O.maj(); refit(); }
  function agir(a) {
    if (chrono.agir(a)) return;
    if (a === 'primary') { if (!S.corr) { S.corr = true; etat(); } else if (S.i < list.length - 1) { S.i++; ecran(); } else quitter(); }
    else if (a === 'corr') { S.corr = !S.corr; etat(); } else if (a === 'outils') O.ouvrir();
    else if (a === 'next') { if (S.i < list.length - 1) { S.i++; ecran(); } } else if (a === 'prev') { if (S.i) { S.i--; ecran(); } }
    else if (a === 'zoom') { if (!seul()) { S.zoom = !S.zoom; $('.ctni').classList.toggle('zoom', S.zoom); etat(); } }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); } else if (a === 'quit') quitter();
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, t = e.target;
    if (t?.tagName === 'BUTTON' && k === 'Enter') return;
    const A = { ...chrono.touches, ' ': 'primary', Enter: 'primary', c: 'corr', o: 'outils', z: 'zoom', f: 'fs', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev' }[k.length === 1 ? k.toLowerCase() : k];
    if (A) { e.preventDefault(); if (t?.tagName === 'BUTTON') t.blur(); agir(A); } else if (/^[1-3]$/.test(k)) active(Number(k) - 1);
    else if (k === 'Escape' && !document.fullscreenElement) { if (O.E.ouvert) O.ouvrir(false); else quitter(); }
  }
  function nettoie() { chrono.arreter(); cancelAnimationFrame(S.raf); document.removeEventListener('keydown', touche); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quitter() { nettoie(); onQuit(); }
  document.addEventListener('keydown', touche); window.addEventListener('resize', refit); ctx.mount({ destroy: nettoie });
  document.body.classList.add('tni-play'); document.title = 'Exercices du manuel · Géométrie CM2'; ecran(); document.fonts?.ready.then(refit);
}
