// En classe (TNI) — exercices par chapitre, sur le modèle de Numération CM2 : 1, 2 ou 3 exercices projetés ensemble, chacun avec son chapitre et son niveau
// (par défaut : même chapitre, niveaux 1 · 2 · 3). Deux façons de projeter :
//   « Au tableau » : on répond dans la carte et on vérifie ; « Énoncé, puis correction » : les élèves cherchent sur l'ardoise ou le cahier.
// Aucun défilement : la carte s'agrandit ou se resserre (texte jamais sous 16 px). Le nom du chapitre n'est jamais affiché pendant la séance.
// Exercice / réponse : la correction s'affiche à la demande, ou à la fin du chrono ; elle montre la réponse sous l'énoncé, d'un coup, jamais la méthode ni les étapes.
// Instruments (règle, équerre, compas, crayon, gomme) : barre cachée, bouton « Instruments » ou touche O (outils.js). Ils agissent sur l'exercice actif ;
// les tracés restent à la correction (bouton pour les masquer) et s'effacent à l'écran suivant.
// Chapitre 0 : le solide d'un exercice peut se déplier dans sa carte (bouton « Déplier »), et le module « Déplier un solide » s'ouvre depuis les réglages.
// Touches : Espace = correction de tous, puis écran suivant · C = correction · O = instruments · P = pause du chrono · + − = 5 s · I = indice · Entrée = vérifier ·
// 1 2 3 = carte active · Z = agrandir · ← → = écran précédent / suivant · R = vidéos · F = plein écran · Échap = ranger les instruments, puis quitter.
import * as store from '../store.js';
import { NOTIONS, byId } from '../content/notions.js';
import { RESSOURCES, resLink, resGroupsHtml } from '../content/ressources.js';
import { GEN, series } from '../gen/index.js';
import { enonceHtml, champsHtml, monterChamps, verifierChamp, blocs } from './exo.js';
import { CHAMPS } from './champs.js';
import { fig } from '../fig/index.js';
import { flechesHtml } from '../fig/cases.js';
import { tenir } from './tenir.js';
import { chronoReglages, brancherChrono, creerChrono } from './chrono.js';
import { creerOutils, appui } from './outils.js';
import { monterDeplier } from './deplier.js';
import { qcmReglages } from './qcmtni.js';
import { md, esc, typo } from './texte.js';

const ABC = 'ABC', DISPO = NOTIONS.filter((n) => GEN[n.n] || GEN[n.id]), LET = 'ABCDEFGH';
const nomCh = (ch) => `${byId[ch].n} · ${typo(esc(byId[ch].short))}`;
const DEF = { n: 3, tab: 0, count: 5, mode: 'tableau', time: 0, auto: false, son: true, cols: [1, 2, 3].map((niveau) => ({ ch: '1', niveau })) };
export const ressources = () => `<div class="panel res-panel"><h2>Ressources complémentaires</h2><p class="vnote">Les vidéos et les sites du manuel, par chapitre (nouvel onglet).</p>${resGroupsHtml(NOTIONS)}</div>`;

/** Ce que l'élève voit d'une réponse sans pouvoir y toucher : avant la correction (énoncé, ardoise) ou avec la bonne réponse (rep). */
const sansLab = (c) => (/^(Ma réponse|Ta réponse)/.test(c.label) ? '' : `${md(c.label)} : `);
export function vueChamp(c, rep) {
  if (c.type === 'cible' || c.type === 'cibles') { const sel = rep ? (c.type === 'cibles' ? c.rep : c.fig.t === 'cases' ? c.bons[0] : c.bons) : null; return `<div class="cv"><div class="zfig" data-fige="1">${fig({ ...c.fig, jeu: !!rep, sel })}</div>${rep ? `<p class="cvr">${md(c.txt)}</p>` : ''}</div>`; }
  if (c.type === 'figures') return `<div class="cv">${c.num ? `<p class="cvl">${md(c.label)}</p>` : ''}<span class="fgs n${c.figs.length}" data-fige="1">${c.figs.map((S, i) => `<span class="fgb" aria-pressed="${!!rep && c.rep.includes(i)}"><b>${c.num ? `${i + 1})` : LET[i]}</b>${fig(S)}</span>`).join('')}</span></div>`;
  if (c.type === 'choix') return `<div class="cv">${/^(Ma réponse|Ta réponse)/.test(c.label) ? '' : `<p class="cvl">${md(c.label)}</p>`}<span class="chx${c.long ? ' long' : ''}" data-fige="1">${c.opts.map((o, i) => `<span class="chip" aria-pressed="${!!rep && i === c.rep}">${md(o)}</span>`).join('')}</span></div>`;
  if (c.type === 'ordre') return rep ? `<div class="cv">${CHAMPS.ordre.texte(c)}</div>` : `<div class="cv"><ol class="od-txt let">${c.aff.map((i, k) => `<li><b>${LET[k]}</b> ${md(c.etapes[i])}</li>`).join('')}</ol></div>`;
  if (c.type === 'trous') return rep ? `<div class="cv">${CHAMPS.trous.texte(c)}</div>` : `<div class="cv"><ol class="od-txt">${c.lignes.map((l) => `<li>${l.split(/(\{\d+\})/).map((x) => { const m = x.match(/^\{(\d+)\}$/); return m ? `<b class="trou">…</b> <small class="trch">(${c.opts[m[1]].map(esc).join(' · ')})</small>` : md(x); }).join('')}</li>`).join('')}</ol></div>`;
  if (c.type === 'trajet') return `<p class="cvr">${rep ? `${sansLab(c)}${flechesHtml(c.rep)}` : `${md(c.label)} : …`}</p>`;
  return `<p class="cvr">${rep ? `${sansLab(c)}<b>${CHAMPS[c.type].texte(c)}</b>` : `${md(c.label)} : …`}</p>`;
}
export const reponseHtml = (P) => `<div class="crep">${P.corrFig ? fig(P.corrFig) : ''}${P.trace ? blocs(P.trace.juste) : P.champs.map((c) => vueChamp(c, true)).join('')}</div>`;
export const ardoiseHtml = (P) => (P.trace ? `<p class="tracer">✏️ ${P.trace.dit || 'Trace sur ton cahier.'}</p>` : `<div class="cvs">${P.champs.map((c) => vueChamp(c, false)).join('')}</div>`);

/** Choix de l'activité, commun à tout le mode En classe (comme dans Numération CM2, sans bonus). */
export const ACTIVITES = [['ex', 'Exercices'], ['qcm', 'QCM de révision']];
export const activitesHtml = (a) => `<div class="field"><span class="lab">Activité</span><div class="chips">${ACTIVITES.map(([k, t]) => `<button type="button" class="chip" data-act="${k}" aria-pressed="${k === a}">${t}</button>`).join('')}</div></div>`;
export function mountClasse(ctx, { preset = null } = {}) {
  const a = store.getPref('classeAct', 'ex') === 'qcm' && !preset ? 'qcm' : 'ex';
  if (a === 'qcm') qcmReglages(ctx, { activites: activitesHtml(a), ressources: ressources(), retour: () => mountClasse(ctx) }); else reglages(ctx, preset, activitesHtml(a));
  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.act === a) return; store.setPref('classeAct', b.dataset.act); mountClasse(ctx); }));
}

function reglages(ctx, preset, activites = '') {
  ctx.mount(null);
  const s = store.getPref('classeEx', null), st = s && Array.isArray(s.cols) && s.cols.length === 3 && s.cols.every((c) => byId[c.ch]) ? { ...structuredClone(DEF), ...s, tab: 0 } : structuredClone(DEF);
  if (preset && byId[preset]) st.cols.forEach((c) => { c.ch = preset; });
  const save = () => store.setPref('classeEx', st);
  const chip = (a, v, t, on) => `<button type="button" class="chip" ${a}="${v}" aria-pressed="${on}">${t}</button>`;
  ctx.setView(`<h1>En classe</h1>
    <p class="lead">Projette 1, 2 ou 3 exercices en même temps, chacun avec son chapitre et son niveau : tu différencies selon les élèves.</p>
    ${activites}<div class="panel" id="cfg"></div><div id="dp0"></div>
    ${ressources()}
    <div class="panel"><h2>Au tableau</h2><p class="vnote"><b>Espace</b> correction de tous les exercices, puis écran suivant · <b>C</b> montrer ou cacher la correction · <b>O</b> instruments (règle, équerre, compas, crayon, gomme) · <b>P</b> pause du chrono, <b>+ −</b> 5 secondes · <b>I</b> indice · <b>Entrée</b> vérifier · <b>1 2 3</b> ou clic : exercice actif · <b>Z</b> agrandir · <b>← →</b> écran précédent, suivant · <b>R</b> vidéos · <b>F</b> plein écran · <b>Échap</b> ranger les instruments, puis quitter. Quand une case est en cours de saisie, les touches écrivent dans la case. Le nom du chapitre n’est jamais affiché pendant la séance.</p></div>
    <div class="actions"><button class="btn big" id="go">▶ Projeter</button></div>`, { title: 'En classe' });
  const box = document.getElementById('cfg');
  const dessine = () => {
    const c = st.cols[st.tab], qui = st.n > 1 ? ` de l’exercice ${ABC[st.tab]}` : '';
    box.innerHTML = `<h2>Réglages</h2>
      <div class="field"><span class="lab">Exercices à l’écran en même temps</span><div class="chips">${[1, 2, 3].map((v) => chip('data-n', v, v === 1 ? '1 exercice' : `${v} exercices`, st.n === v)).join('')}</div></div>
      ${st.n > 1 ? `<div class="field"><span class="lab">Différencier en un clic <small>(à partir de l’exercice A)</small></span><div class="chips">${[['niveaux', 'Même chapitre, niveaux 1 · 2 · 3'], ['meme', 'Même chapitre, même niveau'], ['chapitres', 'Même niveau, chapitres qui se suivent']].map(([k, t]) => `<button type="button" class="chip" data-pre="${k}">${t}</button>`).join('')}</div></div>
      <div class="ctabs" role="tablist">${st.cols.slice(0, st.n).map((x, k) => `<button type="button" role="tab" class="ctab${k === st.tab ? ' on' : ''}" data-tab="${k}" aria-selected="${k === st.tab}"><b>${ABC[k]}</b><span>${nomCh(x.ch)} · niveau ${x.niveau}</span></button>`).join('')}</div>` : ''}
      <div class="${st.n > 1 ? 'colsets' : ''}">
        <div class="field"><span class="lab">Chapitre${qui}</span><div class="chips">${DISPO.map((x) => chip('data-ch', x.id, nomCh(x.id), c.ch === x.id)).join('')}</div></div>
        <div class="field"><span class="lab">Niveau${qui}</span><div class="chips">${[1, 2, 3].map((v) => chip('data-niv', v, `Niveau ${v}`, c.niveau === v)).join('')}</div></div></div>
      <div class="field"><span class="lab">Projection</span><div class="chips">${chip('data-mode', 'tableau', 'Au tableau : on répond et on vérifie', st.mode === 'tableau')}${chip('data-mode', 'ardoise', 'Énoncé, puis correction', st.mode === 'ardoise')}</div></div>
      <div class="field"><span class="lab">Nombre d’écrans</span><div class="chips">${[3, 5, 8, 10].map((v) => chip('data-cnt', v, v, st.count === v)).join('')}</div></div>${chronoReglages(st)}`;
    // Chapitre 0 : le module « Déplier un solide », seulement si ce chapitre est choisi
    document.getElementById('dp0').innerHTML = st.cols.slice(0, st.n).some((x) => x.ch === '0') ? `<div class="panel dp-lien"><h2>Chapitre 0 : déplier un solide</h2><p>Ouvrez un solide jusqu’à son patron, au tableau, et cherchez ses autres patrons.</p><a class="btn ghost" href="#classe?outil=deplier">Déplier un solide →</a></div>` : '';
    const tp = st.cols.slice(0, st.n).map((x) => x.ch).find((c) => c === '5') || st.cols.slice(0, st.n).map((x) => x.ch).find((c) => c === '4');
    if (tp) document.getElementById('dp0').innerHTML += `<div class="panel dp-lien"><h2>Chapitre ${tp} : tracer un polygone</h2><p>Déroulez au tableau la construction d’un polygone, étape par étape, avec les instruments.</p><a class="btn ghost" href="#classe?n=${tp}&outil=tracer">Tracer un polygone →</a></div>`;
    brancherChrono(box, st, save);
    const on = (a, f) => box.querySelectorAll(`[${a}]`).forEach((b) => b.addEventListener('click', () => { const y = window.scrollY; f(b.getAttribute(a)); save(); dessine(); window.scrollTo(0, y); }));
    on('data-n', (v) => { st.n = Number(v); st.tab = Math.min(st.tab, st.n - 1); }); on('data-tab', (v) => { st.tab = Number(v); });
    on('data-ch', (v) => { const meme = new Set(st.cols.map((x) => x.ch)).size === 1 && st.tab === 0; if (meme) st.cols.forEach((x) => { x.ch = v; }); else st.cols[st.tab].ch = v; });
    on('data-niv', (v) => { st.cols[st.tab].niveau = Number(v); }); on('data-mode', (v) => { st.mode = v; }); on('data-cnt', (v) => { st.count = Number(v); });
    on('data-pre', (v) => { const A = st.cols[0], i = DISPO.findIndex((x) => x.id === A.ch); st.cols = [0, 1, 2].map((k) => (v === 'niveaux' ? { ch: A.ch, niveau: k + 1 } : v === 'meme' ? { ...A } : { ch: DISPO[(i + k) % DISPO.length].id, niveau: A.niveau })); st.n = 3; st.tab = 0; });
  };
  dessine();
  document.getElementById('go').addEventListener('click', () => jouer(ctx, structuredClone(st)));
}

/** Les exercices de la séance : une liste par carte, sans doublon à l'écran. */
export const seance = (cols, count, seed0 = Date.now() % 1e9) => cols.map((c, k) => series([{ ch: Number(c.ch), niveau: c.niveau }], count, seed0 + k * 100003));

function jouer(ctx, st) {
  const cols = st.cols.slice(0, st.n), L = seance(cols, st.count, st.seed), nE = Math.min(...L.map((l) => l.length)), app = document.getElementById('app');
  const S = { i: 0, actif: 0, zoom: false, corr: [], dp: [], lire: [], raf: 0 };
  const chrono = creerChrono(st, { montrer: () => { cols.forEach((_, j) => corrige(j, true)); refit(); }, maj: () => refit() });
  const P = (k) => L[k][S.i], $ = (s) => app.querySelector(s), bx = (k) => document.getElementById(`tb${k}`), col = (k) => app.querySelector(`.pcol[data-col="${k}"]`);
  const O = creerOutils({ pcol: col, actif: () => S.actif, nb: () => cols.length });
  const versions = (k) => {
    const p = P(k);
    if (S.corr[k]) return ['', 'cote', 'serre', 'serre cote', 'serre fp', 'serre fpp'].map((z) => ({ cle: `c${z}`, html: `<div class="ten">${enonceHtml(p)}</div>${reponseHtml(p)}`, cls: `tcorr ${z}` }));
    return ['', 'cote', 'serre', 'serre cote', 'serre fp', 'serre fpp'].map((c) => ({ cle: `e${c}`, cls: c })); // l'énoncé reste en place (saisie en cours)
  };
  const ajuste = () => { O.poser(); cols.forEach((_, k) => { const b = bx(k); if (b?.offsetParent && !S.dp[k]) tenir(b, versions(k)); }); O.rendre(); };
  const refit = () => { cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(ajuste); };

  function carte(k) {
    const p = P(k), b = bx(k); S.lire[k] = null; S.dp[k]?.destroy?.(); S.dp[k] = null;
    b.innerHTML = '<div class="tin2"></div>';
    if (!S.corr[k]) {
      const d = b.firstElementChild, form = st.mode === 'tableau' && !p.trace;
      d.innerHTML = `<div class="ten">${enonceHtml(p)}${form ? '' : ardoiseHtml(p)}</div>${form ? `<form class="tform" autocomplete="off">${champsHtml(p)}<button class="btn tver" type="submit">Vérifier</button></form>` : ''}`;
      const f = d.querySelector('form');
      if (f) { S.lire[k] = monterChamps(f, p); f.addEventListener('submit', (e) => { e.preventDefault(); verifie(k); }); f.addEventListener('input', (e) => { const m = e.target.closest('.champ')?.querySelector('.cmsg'); if (m?.textContent) { m.textContent = ''; m.className = 'cmsg'; } refit(); }); f.addEventListener('click', () => refit()); }
    }
    col(k).classList.toggle('corrige', !!S.corr[k]); boutons();
  }
  function verifie(k) {
    const p = P(k), f = bx(k).querySelector('form'); if (!f) return;
    const val = S.lire[k](), R = p.champs.map((c) => verifierChamp(p, c, val[c.id]));
    p.champs.forEach((c, i) => { const m = f.querySelector(`#m-${c.id}`); m.className = `cmsg ${R[i].ok ? 'ok' : 'ko'}`; m.innerHTML = R[i].ok ? `✓ ${R[i].msg ? md(R[i].msg) : 'Juste !'}` : `✗ ${md(R[i].msg)}`; });
    refit();
  }
  /** Chapitre 0 : le solide de l'exercice actif se déplie dans sa carte. */
  function deplier(k) {
    const p = P(k); if (!p.solide || p.solide.n === 'boule') return;
    if (S.dp[k]) { carte(k); refit(); return; }
    const b = bx(k); b.innerHTML = '<div class="tin2 dpcarte"><div></div></div>'; S.dp[k] = globalThis.__dp = monterDeplier(b.firstElementChild.firstElementChild, { solide: p.solide }); S.dp[k].jouer?.(); boutons(); refit();
  }
  function boutons() { const p = P(S.actif), d = $('[data-a="deplier"]'); if (d) { d.hidden = !p.solide || p.solide.n === 'boule'; d.setAttribute('aria-pressed', String(!!S.dp[S.actif])); } }
  function ecran() {
    S.corr = cols.map(() => false); S.dp.forEach((x) => x?.destroy?.()); S.dp = cols.map(() => null); O.reinit();
    const der = S.i === nE - 1;
    app.innerHTML = `<div class="flash ptni pmulti rtni ctni n${cols.length}${S.zoom ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">Géométrie</span>${chrono.horloge()}<span class="fcount">${S.i + 1} / ${nE}</span></div>${chrono.bande()}
      <div class="pcols">${cols.map((c, k) => `<section class="pcol${k === S.actif ? ' on' : ''}" data-col="${k}" aria-label="Exercice ${ABC[k]}"><p class="pclab">${cols.length > 1 ? `<b>${ABC[k]}</b>` : ''}<span class="lvl l${c.niveau}">niveau ${c.niveau}</span></p><div class="tbox" id="tb${k}"></div></section>`).join('')}</div>
      ${O.barre()}
      <footer class="fctrl">${cols.length > 1 ? cols.map((_, k) => `<button class="btn ghost colbtn${k === S.actif ? ' on' : ''}" data-col="${k}" title="Exercice ${ABC[k]}">${ABC[k]}</button>`).join('') : ''}
        <button class="btn ghost" data-a="prev" ${S.i ? '' : 'disabled'} title="Écran précédent (←)">◀</button>${chrono.boutons()}
        <button class="btn ghost" data-a="outils" aria-pressed="false" title="Instruments : règle, équerre, compas, crayon (O)" aria-label="Instruments">📐<span class="lb"> Instruments</span></button>
        <button class="btn ghost" data-a="hint" title="Indice (I)">Indice</button>
        <button class="btn ghost" data-a="deplier" aria-pressed="false" hidden title="Déplier le solide">Déplier</button>
        <button class="btn ghost" data-a="corr" title="Montrer ou cacher la correction (C)">Correction</button>
        <button class="btn go" data-a="primary" title="Espace">${der ? 'Correction · fin' : 'Correction · suivant'}</button>
        <button class="btn ghost" data-a="next" ${der ? 'disabled' : ''} title="Écran suivant (→)">▶</button>
        ${cols.length > 1 ? `<button class="btn ghost" data-a="zoom" title="Agrandir l’exercice actif (Z)" aria-label="Agrandir">${S.zoom ? '⤡<span class="lb"> Tous</span>' : '⤢<span class="lb"> Agrandir</span>'}</button>` : ''}
        <button class="btn ghost" data-a="res" title="Vidéos du manuel (R)">Vidéos</button><button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button><button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button></footer></div>
      <dialog class="resdlg" id="resdlg"><h2>Vidéos</h2><ul class="res-list">${[...new Set(cols.map((c) => c.ch))].flatMap((ch) => RESSOURCES.filter((r) => r.notion === ch)).map(resLink).join('') || '<li>Pas de vidéo pour ce chapitre.</li>'}</ul><form method="dialog"><button class="btn">Fermer</button></form></dialog>`;
    cols.forEach((_, k) => { carte(k); col(k).addEventListener('pointerdown', () => active(k)); });
    appui(app.querySelector('.fctrl'), (b) => (b.dataset.a ? agir(b.dataset.a) : active(Number(b.dataset.col))), '[data-a], [data-col]');
    O.brancherBarre(app, refit);
    globalThis.__classe = { L, S, cols, ajuste, chrono, O, P }; chrono.lancer(); boutons(); refit();
  }
  function active(k) { if (S.actif === k) return; S.actif = k; app.querySelectorAll('.pcol, .colbtn').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k)); boutons(); O.maj(); refit(); }
  const corrige = (k, on) => { if (S.corr[k] === on) return; S.corr[k] = on; carte(k); if (S.corr.some(Boolean)) chrono.arreter(); };
  function agir(a) {
    const k = S.actif; if (chrono.agir(a)) return;
    if (a === 'hint') {
      if (S.corr[k] || S.dp[k]) return; const d = bx(k).firstElementChild;
      const h = d.querySelector('.thint'); if (h) h.remove(); else d.querySelector('.ten').insertAdjacentHTML('beforeend', `<p class="thint">💡 ${md(P(k).indice)}</p>`);
      refit();
    }
    else if (a === 'outils') O.ouvrir();
    else if (a === 'deplier') deplier(k);
    else if (a === 'corr') { const tout = S.corr.every(Boolean); cols.forEach((_, j) => corrige(j, !tout)); refit(); }
    else if (a === 'primary') { if (!S.corr.every(Boolean)) { cols.forEach((_, j) => corrige(j, true)); refit(); } else if (S.i < nE - 1) { S.i++; ecran(); } else agir('quit'); }
    else if (a === 'next') { if (S.i < nE - 1) { S.i++; ecran(); } } else if (a === 'prev') { if (S.i) { S.i--; ecran(); } }
    else if (a === 'zoom') { if (cols.length > 1) { S.zoom = !S.zoom; $('.ctni').classList.toggle('zoom', S.zoom); $('[data-a="zoom"]').innerHTML = S.zoom ? '⤡<span class="lb"> Tous</span>' : '⤢<span class="lb"> Agrandir</span>'; refit(); } }
    else if (a === 'res') { const d = document.getElementById('resdlg'); if (!d.open) d.showModal(); }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); } else if (a === 'quit') { nettoie(); reglages(ctx); }
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || document.getElementById('resdlg')?.open) return;
    const t = e.target, k = e.key;
    if (t && ['INPUT', 'SELECT'].includes(t.tagName)) { if (k === 'Escape') t.blur(); return; }
    if (t?.tagName === 'BUTTON' && k === 'Enter') return;
    const A = { ...chrono.touches, ' ': 'primary', c: 'corr', o: 'outils', i: 'hint', z: 'zoom', r: 'res', f: 'fs', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev' }[k.length === 1 ? k.toLowerCase() : k];
    if (A) { e.preventDefault(); if (t?.tagName === 'BUTTON') t.blur(); agir(A); } else if (k === 'Enter') verifie(S.actif); else if (['1', '2', '3'].includes(k) && Number(k) <= cols.length) active(Number(k) - 1);
    else if (k === 'Escape' && !document.fullscreenElement) { if (O.E.ouvert) O.ouvrir(false); else agir('quit'); }
  }
  function nettoie() { chrono.arreter(); cancelAnimationFrame(S.raf); S.dp.forEach((x) => x?.destroy?.()); document.removeEventListener('keydown', touche); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  document.addEventListener('keydown', touche); window.addEventListener('resize', refit);
  ctx.mount({ destroy: () => nettoie() }); document.body.classList.add('tni-play'); document.title = 'En classe · Géométrie CM2';
  ecran(); document.fonts?.ready.then(refit);
}
