// Espace enseignant (#prof), protégé par mot de passe — même fonctionnement que Numération CM2 :
//   • le manuel d'exercices complet (PDF) : ouvrir dans un nouvel onglet ou télécharger ;
//   • les exercices du manuel, avec leur correction ; sélection « 00, 13, 25 », « 20-25 », « ch1 », ou clic dans la liste ;
//   • la projection au TNI, avec les instruments (geo/projmanuel.js) ; • la fiche A4 à imprimer, SANS correction, figures en taille réelle ;
//   • la banque d'exercices (BEX) : A4 paysage, un exercice par feuille, correction cursive sur Seyès au verso (geo/verso.js).
// Le contenu (prive/) est chiffré par `npm run chiffrer` dans public/prof/ ; il ne se lit qu'avec le mot de passe.
import { unlock, resume, lock, unlocked, readJson, readBlob, remembered } from './coffre.js';
import * as store from './store.js';
import { esc, typo, md } from './geo/texte.js';
import { chapOf, parseSelection, apercu, MAX_N } from './geo/manuel.js';
import { enonceHtml } from './geo/exo.js';
import { fig } from './fig/index.js';
import { projeter } from './geo/projmanuel.js';
import { chronoReglages, brancherChrono } from './geo/chrono.js';
import { verso } from './geo/verso.js';
import { setMeasure } from './geo/seyes.js';
import { byId } from './content/notions.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let DATA = null; // { CHAPITRES, EXERCICES } une fois déchiffré
const chap = (ex) => DATA.CHAPITRES[chapOf(ex.n)];

export async function mountProf(ctx) {
  ctx.mount(null);
  if (!unlocked()) await resume();
  if (!unlocked()) { loginView(ctx); return; }
  if (!DATA) {
    ctx.setView('<h1>Espace enseignant</h1><p class="lead">Ouverture du coffre…</p>', { title: 'Espace enseignant' });
    try { DATA = await readJson('exos.bin'); } catch { lock(); loginView(ctx, 'Le contenu n’a pas pu être ouvert. Relancez « npm run chiffrer », puis reconnectez-vous.'); return; }
  }
  homeView(ctx);
}

function loginView(ctx, msg = '') {
  ctx.setView(`<h1>Espace enseignant <span aria-hidden="true">🔒</span></h1>
    <p class="lead">Le manuel d’exercices, les exercices à projeter avec leur correction, et vos fiches à imprimer.</p>
    <form class="panel plogin" id="plogin" autocomplete="on">
      <input type="text" name="username" value="enseignant" autocomplete="username" hidden>
      <label class="lab" for="pw">Mot de passe</label>
      <div class="pwrow"><input id="pw" name="password" type="password" autocomplete="current-password" required minlength="1" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="btn ghost pweye" id="pweye" aria-pressed="false" aria-label="Afficher le mot de passe" title="Afficher le mot de passe">👁</button></div>
      <p class="xmsg" id="pcaps" hidden>⇪ La touche Verr. Maj (majuscules) est activée.</p>
      <label class="premember"><input type="checkbox" id="premember"> Rester connectée sur cet ordinateur <span class="vnote">(pas sur un ordinateur partagé)</span></label>
      <div class="actions"><button class="btn big" type="submit" id="pgo">Ouvrir</button></div>
      <p class="vnote" id="pmsg" role="alert">${msg}</p>
      <p class="vnote">Le contenu est chiffré : sans le mot de passe, il est illisible, même pour qui connaît l’adresse des fichiers. Sans « Rester connectée », le mot de passe est oublié quand vous fermez l’onglet.</p>
    </form>`, { title: 'Espace enseignant' });
  $('#pw').focus();
  $('#pweye').addEventListener('click', () => {
    const show = $('#pw').type === 'password';
    $('#pw').type = show ? 'text' : 'password';
    $('#pweye').setAttribute('aria-pressed', String(show));
    $('#pweye').setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    $('#pw').focus();
  });
  const caps = (e) => { if (e.getModifierState) $('#pcaps').hidden = !e.getModifierState('CapsLock'); };
  $('#pw').addEventListener('keydown', caps);
  $('#pw').addEventListener('keyup', caps);
  $('#plogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('#pgo'); b.disabled = true; $('#pmsg').textContent = 'Vérification…';
    try {
      if (await unlock($('#pw').value, $('#premember').checked)) { $('#pw').value = ''; return mountProf(ctx); }
      $('#pmsg').textContent = `Mot de passe incorrect (${[...$('#pw').value].length} caractères tapés). Vérifiez avec 👁, puis réessayez.`;
    } catch (err) {
      $('#pmsg').textContent = err.message === 'absent' ? 'L’espace enseignant n’est pas encore créé sur ce site : lancez « npm run chiffrer » sur votre ordinateur, puis publiez (voir README).' : 'Ouverture impossible (connexion ?). Réessayez.';
    }
    b.disabled = false; $('#pw').select();
  });
}

function homeView(ctx) {
  ctx.mount(null);
  const all = DATA.EXERCICES;
  const cfg = { sel: [], order: 'sel', layout: 'suite', lines: false, time: 0, auto: false, son: true, ...store.getPref('profCfg', {}) };
  cfg.sel = cfg.sel.filter((n) => all.some((e) => e.n === n)); if (!['suite', 'page', 'bex'].includes(cfg.layout)) cfg.layout = 'suite';
  const save = () => store.setPref('profCfg', cfg);
  const chaps = Object.keys(DATA.CHAPITRES).sort((a, b) => a - b);
  const ordered = () => (cfg.order === 'num' ? [...cfg.sel].sort((a, b) => a - b) : cfg.sel);
  const manuelOk = globalThis.__PROF ? !!globalThis.__PROF['manuel.bin'] : true;

  ctx.setView(`<h1>Espace enseignant</h1>
    <div class="actions ptop"><span class="vnote">${all.length} exercices du manuel avec leur correction (chapitres ${chaps[0]} à ${chaps.at(-1)}).</span><span class="spacer"></span>${remembered() ? '<span class="vnote">Connectée sur cet ordinateur.</span>' : ''}<button class="btn ghost" id="plock" title="Verrouiller (et oublier le mot de passe sur cet ordinateur)">🔒 Verrouiller</button></div>
    <section class="panel"><h2>Le manuel d’exercices</h2>
      ${manuelOk ? `<p>Le manuel complet, en PDF.</p><div class="actions"><button class="btn" id="pman">📖 Ouvrir dans un nouvel onglet</button><button class="btn ghost" id="pdl">⬇ Télécharger</button><span class="vnote" id="pmanmsg" aria-live="polite"></span></div>`
        : '<p class="vnote">Le manuel complet n’est pas inclus dans l’aperçu (fichier trop lourd) ; il est bien disponible sur le site.</p>'}
    </section>
    <section class="panel"><h2>Choisir des exercices</h2>
      <p class="vnote">Tapez des numéros, des plages ou des chapitres : « 00, 13, 25 », « 20-25 », « ch1 ». Ou cliquez dans la liste.</p>
      <form class="psel" id="psel"><label class="sr-only" for="pnums">Numéros des exercices</label><input id="pnums" placeholder="00, 13, 25" autocomplete="off"><button class="btn" type="submit">Ajouter</button><span class="vnote" id="punk" aria-live="polite"></span></form>
      <div class="pchaps">${chaps.map((c) => { const exs = all.filter((e) => chapOf(e.n) === c); return `<div class="pchap"><div class="pchap-h"><b>Chapitre ${c}</b> ${typo(esc(DATA.CHAPITRES[c].titre))}
        <button type="button" class="chip" data-chap="${c}">Tout le chapitre</button></div>
        <div class="chips">${exs.map((e) => `<button type="button" class="chip pex" data-n="${e.n}" aria-pressed="false" title="Exercice ${e.n} : ${apercu(e)}"><b>${e.n}</b></button>`).join('')}</div></div>`; }).join('')}</div>
    </section>
    <section class="panel" aria-labelledby="pcart-h"><h2 id="pcart-h">Ma sélection</h2>
      <ol class="pcart" id="pcart"></ol>
      <div class="field"><span class="lab">Ordre</span><div class="chips"><button type="button" class="chip" data-g="order" data-v="sel">Ordre de ma sélection</button><button type="button" class="chip" data-g="order" data-v="num">Ordre des numéros</button></div></div>
      <div id="ptps">${chronoReglages(cfg, 'projection, par exercice')}</div>
      <div class="actions"><button class="btn big" id="pplay">▶ Projeter au TNI</button><button class="btn ghost" id="pprint">🖨 Préparer le PDF</button><button class="btn ghost" id="pclear">Tout retirer</button></div>
      <p class="vnote">Au TNI : <b>Espace</b> correction, puis exercice suivant · <b>C</b> montrer ou cacher la correction · <b>O</b> instruments (règle, équerre, compas, crayon, gomme) · <b>1 2 3</b> question active · <b>Z</b> agrandir · <b>← →</b> exercice précédent, suivant · <b>F</b> plein écran · <b>Échap</b> quitter.</p>
    </section>`, { title: 'Espace enseignant' });

  function refresh() {
    $$('.pex').forEach((b) => b.setAttribute('aria-pressed', String(cfg.sel.includes(b.dataset.n))));
    $$('[data-g="order"]').forEach((b) => b.setAttribute('aria-pressed', String(cfg.order === b.dataset.v)));
    const list = ordered();
    $('#pcart').innerHTML = list.length ? list.map((n) => { const e = all.find((x) => x.n === n); return `<li><b>${n}</b> <span>${esc(chap(e).titre)} · ${apercu(e)}</span> <button type="button" class="pdel" data-del="${n}" aria-label="Retirer l’exercice ${n}">✕</button></li>`; }).join('') : '<li class="vnote">Aucun exercice choisi.</li>';
    $$('#pcart [data-del]').forEach((b) => b.addEventListener('click', () => { cfg.sel = cfg.sel.filter((x) => x !== b.dataset.del); save(); refresh(); }));
    $('#pplay').disabled = $('#pprint').disabled = !list.length;
  }
  brancherChrono($('#ptps'), cfg, save);
  $('#psel').addEventListener('submit', (e) => {
    e.preventDefault();
    const { list, unknown, later } = parseSelection($('#pnums').value, all);
    list.forEach((n) => { if (!cfg.sel.includes(n)) cfg.sel.push(n); });
    const msg = [];
    if (list.length) msg.push(`${list.length} ajouté${list.length > 1 ? 's' : ''}.`);
    if (later.length) msg.push(`Pas encore dans l’espace : ${later.join(', ')}.`);
    if (unknown.length) msg.push(`Numéro inconnu : ${unknown.join(', ')} (le manuel va de 00 à ${MAX_N}).`);
    $('#punk').textContent = msg.join(' ');
    $('#pnums').value = ''; save(); refresh();
  });
  $$('.pex').forEach((b) => b.addEventListener('click', () => { const n = b.dataset.n; cfg.sel = cfg.sel.includes(n) ? cfg.sel.filter((x) => x !== n) : [...cfg.sel, n]; save(); refresh(); }));
  $$('[data-chap]').forEach((b) => b.addEventListener('click', () => { const ns = all.filter((e) => chapOf(e.n) === b.dataset.chap).map((e) => e.n); const allIn = ns.every((n) => cfg.sel.includes(n)); cfg.sel = allIn ? cfg.sel.filter((n) => !ns.includes(n)) : [...cfg.sel, ...ns.filter((n) => !cfg.sel.includes(n))]; save(); refresh(); }));
  $$('[data-g="order"]').forEach((b) => b.addEventListener('click', () => { cfg.order = b.dataset.v; save(); refresh(); }));
  $('#pclear').addEventListener('click', () => { cfg.sel = []; save(); refresh(); });
  $('#plock').addEventListener('click', () => { lock(); DATA = null; location.hash = '#accueil'; });
  $('#pplay').addEventListener('click', () => projeter(ctx, ordered().map((n) => all.find((e) => e.n === n)), chap, cfg, () => homeView(ctx)));
  $('#pprint').addEventListener('click', () => printView(ctx, ordered().map((n) => all.find((e) => e.n === n)), cfg, save));
  const manual = async (download) => {
    const w = download ? null : window.open('', '_blank');
    $('#pmanmsg').textContent = 'Ouverture…';
    try {
      const url = URL.createObjectURL(await readBlob('manuel.bin', 'application/pdf'));
      if (download) { const a = Object.assign(document.createElement('a'), { href: url, download: 'Manuel-exercices-Geometrie-CM2.pdf' }); document.body.append(a); a.click(); a.remove(); }
      else if (w) w.location = url; else location.href = url;
      $('#pmanmsg').textContent = '';
      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch { w?.close(); $('#pmanmsg').textContent = 'Le manuel n’a pas pu être ouvert.'; }
  };
  $('#pman')?.addEventListener('click', () => manual(false));
  $('#pdl')?.addEventListener('click', () => manual(true));
  refresh();
}

// ───────────────────────── Fiche prête à imprimer (SANS correction) ─────────────────────────
// L'aperçu publié sur claude.ai s'affiche dans un cadre protégé qui interdit l'impression : on le signale.
const framed = () => { try { return !!globalThis.__PROF && window.top !== window; } catch { return true; } };
const BLOCKED = '<b>L’impression est bloquée dans l’aperçu de claude.ai</b> (protection de l’aperçu). Sur votre site, ce bouton ouvre la fenêtre d’impression. Pour essayer avant de publier : dans le terminal de VS Code, <code>npm start</code>, puis ouvrez l’adresse affichée suivie de <code>#prof</code>.';
const LARGEUR = 186; // largeur utile de la fiche A4 (mm)
/** Question telle qu'elle est écrite sur la fiche : son libellé, puis une ligne (option) ; les choix et les figures proposées restent visibles. */
function questionsHtml(P, lignes) {
  if (P.trace) return lignes ? '<div class="xz"><span>Ma réponse</span></div>' : '';
  return `<div class="xqs">${P.champs.map((c) => {
    if (c.type === 'figures') return `<div class="xq"><p>${md(c.label)}</p><div class="xfgs">${c.figs.map((S, i) => `<span class="xfgb"><b>${c.num ? `${i + 1})` : 'ABCDEFGH'[i]}</b>${fig(S)}</span>`).join('')}</div></div>`;
    if (c.type === 'choix' && !/^(Ma réponse|Ta réponse)/.test(c.label)) return `<div class="xq"><p>${md(c.label)} ${lignes ? '<i class="xl"></i>' : ''}</p></div>`;
    return `<div class="xq"><p>${md(c.label)}${lignes ? ' <i class="xl"></i>' : ''}</p></div>`;
  }).join('')}</div>`;
}
/** Figures en taille réelle : 1 unité = 1 cm (1 carreau = 8 mm, comme le Seyès). Renvoie les figures trop larges pour la feuille. */
function tailleReelle(root) {
  const trop = [];
  root.querySelectorAll('svg.fsvg').forEach((g) => {
    let ap = null; try { ap = JSON.parse(g.dataset.ap || 'null'); } catch { /* rien */ }
    const vb = g.viewBox.baseVal; if (!vb?.width) return;
    if (ap?.k) { const cm = (vb.width / ap.k) * (ap.u === 'carreau' ? 0.8 : 1); g.style.width = `${Math.round(cm * 100) / 100}cm`; g.style.maxWidth = 'none'; g.dataset.cm = String(cm); if (cm * 10 > LARGEUR + 0.5) trop.push(g.closest('[data-n]')?.dataset.n); }
  });
  return [...new Set(trop.filter(Boolean))];
}

/** Titre écrit en rouge en haut du verso : « Géométrie : {titre de la leçon} ({n°}) ». */
export const titreCahier = (ex) => `Géométrie : ${byId[chapOf(ex.n)].lecon} (${ex.n})`;
// Recto : l'énoncé le plus grand possible (texte jamais sous 14 pt, figures en taille réelle), puis le cadre de travail s'il reste de la place.
function fitRecto(root) {
  const over = [];
  root.querySelectorAll('.brecto').forEach((r) => {
    const box = r.querySelector('.bbody'), work = r.querySelector('.bwork');
    const ok = () => box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1 && [...box.querySelectorAll('svg, .xz')].every((g) => { const a = g.getBoundingClientRect(), b = box.getBoundingClientRect(); return a.right <= b.right + 1 && a.bottom <= b.bottom + 1; });
    const ajuster = () => { let z = 2; box.style.setProperty('--bz', z); while (!ok() && z > 1.17) { z = Math.max(1.17, Math.round((z - 0.05) * 100) / 100); box.style.setProperty('--bz', z); } return z; };
    if (work) work.hidden = false; let z = ajuster();
    if (work && (!ok() || z < 1.3)) { work.hidden = true; z = ajuster(); }
    // Si l'exercice ne tient pas, les figures sont réduites (jamais sous 60 %), sauf au chapitre 1 où l'on mesure sur la figure.
    const G = [...box.querySelectorAll('svg.fsvg[data-cm]')]; let f = 1;
    if (!ok() && r.dataset.n[0] !== '1') { while (!ok() && f > 0.6) { f = Math.round((f - 0.05) * 100) / 100; G.forEach((g) => { g.style.width = `${Math.round(Number(g.dataset.cm) * f * 100) / 100}cm`; }); z = ajuster(); } }
    r.dataset.reduit = String(f);
    r.dataset.z = String(z); r.dataset.work = String(!!work && !work.hidden); if (!ok()) over.push(r.dataset.n);
  });
  return over;
}

export function printView(ctx, list, cfg, save) {
  const today = new Date().toLocaleDateString('fr-FR'), page = cfg.layout === 'page', bex = cfg.layout === 'bex';
  const sans = (P, ex) => ({ ...P, consigne: P.consigne === chap(ex).consigne ? '' : P.consigne });
  const itemHtml = (ex, it, li = cfg.lines) => `<section class="xit">${it.lettre ? `<b class="xlet">${it.lettre})</b>` : ''}<div class="xfig">${enonceHtml(sans(it.P, ex))}${questionsHtml(it.P, li)}</div></section>`;
  const exHtml = (ex) => `<article class="xex xgeo xc${chapOf(ex.n)}" data-n="${ex.n}"><header class="xh"><span class="xn">${ex.n}</span><span class="xsf">${typo(esc(chap(ex).titre))}</span></header>
      <p class="xcons">${md(chap(ex).consigne)}</p><div class="xitems n${ex.items.length}">${ex.items.map((it) => itemHtml(ex, it)).join('')}</div></article>`;
  const logo = '<img class="logo-img" src="assets/logo.png" alt="" width="54" height="40">';
  const bexRecto = (ex) => `<section class="bsheet brecto xgeo" data-n="${ex.n}"><header class="btop">${logo}<b>Géométrie CM2</b><span class="bsub">Banque d’exercices · ${typo(esc(chap(ex).titre))}</span><span class="bnum">${ex.n}</span></header>
      <div class="bbody"><div class="bex-en"><article class="xex xgeo xc${chapOf(ex.n)}" data-n="${ex.n}"><p class="xcons">${md(chap(ex).consigne)}</p><div class="xitems n${ex.items.length}">${ex.items.map((it) => itemHtml(ex, it, false)).join('')}</div></article></div>${cfg.lines ? '<div class="bwork" aria-hidden="true"><div class="xz"><span>Mon travail</span></div></div>' : ''}</div></section>`;
  let cv = null;
  const bexVerso = (ex) => {
    if (!cv) { cv = document.createElement('canvas').getContext('2d'); setMeasure((t, fs) => { cv.font = '300 100px "Playwrite FR Moderne"'; return (cv.measureText(t).width / 100) * fs; }); }
    const v = verso(ex, Number(chapOf(ex.n)), titreCahier(ex));
    return `<section class="bsheet bverso xverso" data-c="${ex.n}" data-z="${v.z}" data-over="${v.over}"><header class="btop"><span class="bsub">Correction de l’exercice</span><span class="bnum">${ex.n}</span><span class="bch">${typo(esc(chap(ex).titre))}</span></header><div class="bseyes">${v.svg}</div></section>`;
  };
  const corps = bex ? list.map((ex) => bexRecto(ex) + bexVerso(ex)).join('') : `<section class="xsheet"><header class="xtop">${logo}<div><b>Géométrie CM2</b><span>Exercices du manuel</span></div><div class="xname">Prénom : ____________________ &nbsp; Date : ____________</div></header>${list.map(exHtml).join('')}</section><p class="xfoot">Géométrie CM2 · ${today}</p>`;
  ctx.mount(null);
  ctx.setView(`<div class="no-print pbar"><h1>Aperçu avant impression</h1>
      <p class="lead">${list.length} exercice${list.length > 1 ? 's' : ''} : ${list.map((e) => e.n).join(', ')}. ${bex ? 'Correction au verso.' : '<b>Sans correction.</b>'} Figures en taille réelle.</p>
      <div class="field"><span class="lab">Mise en page</span><div class="chips">${[['suite', 'Fiche A4 portrait : à la suite (sans couper un exercice)'], ['page', 'Fiche A4 portrait : un exercice par page'], ['bex', 'Banque d’exercices (BEX) : A4 paysage, correction au verso']].map(([v, l]) => `<button type="button" class="chip" data-g="layout" data-v="${v}" aria-pressed="${cfg.layout === v}">${l}</button>`).join('')}</div></div>
      <label class="switch"><input type="checkbox" id="xlines" ${cfg.lines ? 'checked' : ''}> ${bex ? 'Cadre « Mon travail » (dans la place qui reste au recto)' : 'Lignes pour répondre sur la fiche'}</label>
      ${bex ? '<p class="vnote"><b>Banque d’exercices</b> : chaque exercice sur une page A4 paysage ; au verso, ce que l’élève écrit dans son cahier, en cursive bleue sur papier Seyès : le titre en rouge, les figures, les réponses. Les constructions aux instruments sont sur un papier blanc collé. Imprimez en <b>recto verso, retournement sur le bord court</b>, orientation « Paysage ».</p><p class="xmsg" id="xover" hidden></p>' : ''}
      <p class="xmsg xcent"><b>Imprimez à 100 %</b> (« Taille réelle », pas « Ajuster à la page ») : les longueurs des figures sont celles du manuel, les élèves peuvent les mesurer.</p>
      <p class="xmsg" id="xtrop" hidden></p>
      <div class="actions"><button class="btn big" id="xprint">🖨 Imprimer / Enregistrer en PDF</button><button class="btn ghost" id="xback">← Retour</button></div>
      <p class="vnote">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » comme imprimante pour obtenir le fichier.</p>
      <p class="xmsg" id="xmsg" role="alert"${framed() ? '' : ' hidden'}>${framed() ? BLOCKED : ''}</p></div>
    <div class="xpaper xgeo${bex ? ' bex' : page ? ' perpage' : ''}" id="xpaper">${corps}</div>`, { title: 'Impression' });
  document.body.classList.toggle('print-bex', bex);
  document.body.classList.add('printing');
  let ps = document.getElementById('xpagesize'); if (!ps) { ps = document.createElement('style'); ps.id = 'xpagesize'; document.head.append(ps); }
  ps.textContent = bex ? '@page { size: A4 landscape; margin: 0; }' : '@page { size: A4 portrait; margin: 10mm 12mm 12mm; }';
  const paper = $('#xpaper'), trop = tailleReelle(paper);
  paper.dataset.trop = JSON.stringify(trop); $('#xtrop').hidden = !trop.length; $('#xtrop').textContent = trop.length ? `Attention : la figure de l’exercice ${trop.join(', ')} est plus large que la feuille ; elle sera réduite à l’impression.` : '';
  const re = () => { const y = window.scrollY; printView(ctx, list, cfg, save); window.scrollTo(0, y); };
  $$('[data-g="layout"]').forEach((b) => b.addEventListener('click', () => { cfg.layout = b.dataset.v; save(); re(); }));
  $('#xlines').addEventListener('change', (e) => { cfg.lines = e.target.checked; save(); re(); });
  let stop = () => {};
  if (bex) {
    const MM = 96 / 25.4, layout = () => {
      paper.style.zoom = ''; const rc = fitRecto(paper), v = $$('.bverso[data-over="true"]', paper).map((x) => x.dataset.c); paper.dataset.over = JSON.stringify({ recto: rc, verso: v });
      const L = [...rc.map((n) => `le recto de l’exercice ${n} déborde`), ...v.map((n) => `la correction de l’exercice ${n} ne tient pas sur le verso, même à la taille réelle du cahier (×1) : il faut un texte plus court`)]; $('#xover').hidden = !L.length; $('#xover').textContent = L.length ? `Attention : ${L.join(' ; ')}.` : '';
      const w = 297 * MM + 24; paper.style.zoom = innerWidth < w ? String(Math.max(0.3, (innerWidth - 24) / w)) : ''; paper.dataset.ready = '1';
    };
    layout();
    Promise.all([document.fonts?.load('300 20px "Playwrite FR Moderne"'), document.fonts?.ready]).then(() => { if (!paper.isConnected) return; $$('.bverso', paper).forEach((v) => { v.outerHTML = bexVerso(list.find((e) => e.n === v.dataset.c)); }); layout(); paper.dataset.polices = '1'; });
    const avant = () => { paper.style.zoom = ''; }; window.addEventListener('beforeprint', avant); window.addEventListener('afterprint', layout); window.addEventListener('resize', layout);
    stop = () => { window.removeEventListener('beforeprint', avant); window.removeEventListener('afterprint', layout); window.removeEventListener('resize', layout); };
  }
  $('#xprint').addEventListener('click', () => {
    let fired = false; const on = () => { fired = true; }; window.addEventListener('beforeprint', on, { once: true });
    try { window.print(); } catch { /* refusé */ }
    setTimeout(() => { window.removeEventListener('beforeprint', on); if (!fired) { const m = $('#xmsg'); if (m) { m.hidden = false; m.innerHTML = BLOCKED; } } }, 700);
  });
  const leave = () => { stop(); document.body.classList.remove('printing', 'print-bex'); ps.textContent = ''; };
  $('#xback').addEventListener('click', () => { leave(); homeView(ctx); });
  ctx.mount({ destroy: leave });
}
