// S'entraîner : réglages (chapitres, niveau automatique ou choisi, nombre d'exercices, chrono), série d'exercices générés, bilan, rejouer les erreurs.
// Niveau automatique : après chaque série, ≥ 80 % de réussite → niveau suivant ; < 50 % → niveau précédent (store.js). Même écran que dans Numération CM2.
// Tracés : réponse auto-évaluée, signalée au bilan ; elle ne compte ni dans le score, ni dans le niveau automatique. Les situations vues récemment sont évitées (store : « vus »).
import { NOTIONS } from '../content/notions.js';
import { GEN, series, cle } from '../gen/index.js';
import { monterExercice } from './exercice.js';
import { esc, md, typo } from './texte.js';
import { blocs } from './exo.js';
import { CHAMPS } from './champs.js';
import { fig } from '../fig/index.js';
import * as store from '../store.js';

const DISPO = NOTIONS.filter((n) => GEN[n.n]);
const repHtml = (P) => (P.trace ? '' : P.champs.map((c) => `${P.champs.length > 1 ? `${md(c.label)} : ` : ''}${c.type === 'figures' ? `<span class="bfigs">${c.rep.length ? c.rep.map((i) => `<span><b>${'ABCDE'[i]}</b>${fig(c.figs[i])}</span>`).join('') : 'aucun'}</span>` : CHAMPS[c.type].texte(c)}`).join('<br>'));
const VUS = 40;
/** Garde les empreintes des derniers exercices de chaque chapitre, pour ne pas les redonner trop vite. */
function retenir(P) { const v = store.getPref('vus', {}), c = String(P.ch); v[c] = [...(v[c] || []).filter((x) => x !== cle(P)), cle(P)].slice(-VUS); store.setPref('vus', v); }
/** Énoncé court pour le bilan. */
const court = (P) => md(P.consigne);

export function trainSetup(ctx, { preset = null } = {}) {
  ctx.mount(null);
  const S = { chs: ['0'], niv: 'auto', count: 5, chrono: 0, ...store.getPref('train', {}) };
  if (preset && GEN[preset]) S.chs = [String(preset)];
  S.chs = S.chs.filter((c) => GEN[c]);
  const chip = (g, v, label, on) => `<button type="button" class="chip" data-g="${g}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const draw = () => {
    const y = window.scrollY;
    ctx.setView(`<h1>S’entraîner</h1>
      <p class="lead">Choisis tes chapitres et règle ta série. Pour chaque exercice : un indice, deux essais, puis la correction avec la figure. Prépare ton cahier, ta règle, ton équerre et ton compas.</p>
      <div class="panel"><h2>Mes chapitres</h2><div class="picker">${NOTIONS.map((n) => (GEN[n.n] ? `<button type="button" class="ncard" data-ch="${n.id}" aria-pressed="${S.chs.includes(n.id)}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate">niveau ${store.level(n.id)}</span></button>` : `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${typo(esc(n.short))}</span><span class="nstate">Bientôt</span></span>`)).join('')}</div>
        <div class="picker-tools"><button type="button" class="btn small ghost" id="all">Tout choisir</button><button type="button" class="btn small ghost" id="none">Tout enlever</button></div></div>
      ${S.chs.includes('0') ? '<div class="panel dp-lien"><h2>Chapitre 0 : déplier un solide</h2><p>Ouvre un solide jusqu’à son patron, tourne-le et cherche ses autres patrons.</p><a class="btn ghost" href="#entrainer?n=0&outil=deplier">Déplier un solide →</a></div>' : ''}
      ${S.chs.some((c) => c === '4' || c === '5') ? `<div class="panel dp-lien"><h2>Chapitre ${S.chs.includes('5') ? '5' : '4'} : tracer un polygone</h2><p>Regarde la construction étape par étape, avec la règle, l’équerre et le compas.</p><a class="btn ghost" href="#entrainer?n=${S.chs.includes('5') ? '5' : '4'}&outil=tracer">Tracer un polygone →</a></div>` : ''}
      <div class="panel"><h2>Ma série</h2>
        <div class="field"><p class="flabel">Niveau</p><div class="chips">${chip('niv', 'auto', 'Automatique (mon niveau)', S.niv === 'auto')}${[1, 2, 3].map((k) => chip('niv', k, `Niveau ${k}`, S.niv === k)).join('')}</div></div>
        <div class="field"><p class="flabel">Nombre d’exercices</p><div class="chips">${[5, 10, 15].map((k) => chip('count', k, k, S.count === k)).join('')}</div></div>
        <div class="field"><p class="flabel">Chrono (par exercice)</p><div class="chips">${[[0, 'Sans chrono'], [1, '1 minute'], [2, '2 minutes'], [3, '3 minutes']].map(([k, l]) => chip('chrono', k, l, S.chrono === k)).join('')}</div></div></div>
      <div class="actions"><span class="spacer"></span><button class="btn big" id="go" ${S.chs.length ? '' : 'disabled'}>C’est parti →</button></div>`, { title: 'S’entraîner' });
    window.scrollTo(0, y);
    document.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.ch; S.chs = S.chs.includes(id) ? S.chs.filter((x) => x !== id) : [...S.chs, id].sort((a, c) => a - c); draw(); document.querySelector(`[data-ch="${id}"]`)?.focus({ preventScroll: true }); }));
    document.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v; S[b.dataset.g] = /^\d+$/.test(v) ? Number(v) : v; draw(); document.querySelector(`[data-g="${b.dataset.g}"][data-v="${v}"]`)?.focus({ preventScroll: true }); }));
    document.getElementById('all').addEventListener('click', () => { S.chs = DISPO.map((n) => n.id); draw(); });
    document.getElementById('none').addEventListener('click', () => { S.chs = []; draw(); });
    document.getElementById('go').addEventListener('click', () => { store.setPref('train', S); runTraining(ctx, S); });
  };
  draw();
  window.scrollTo(0, 0);
}

/** Lance une série. items : exercices imposés (rejouer les erreurs). */
export function runTraining(ctx, cfg, { items = null, onExit = null } = {}) {
  const plan = cfg.chs.map((ch) => ({ ch, niveau: cfg.niv === 'auto' ? store.level(ch) : cfg.niv }));
  const L = items || series(plan, Math.max(cfg.count, 1), Date.now() % 1e9, Object.values(store.getPref('vus', {})).flat()), T = { i: 0, res: [], timer: null };
  ctx.mount({ destroy: () => clearInterval(T.timer) });

  function show() {
    clearInterval(T.timer);
    if (T.i >= L.length) { bilan(); return; }
    const P = L[T.i];
    ctx.setView(`<div class="prog"><span class="tag">${T.i + 1} / ${L.length}</span><div class="bar" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${T.i}"><i style="width:${(T.i / L.length) * 100}%"></i></div><span class="tag">niveau ${P.niveau}</span></div>
      ${cfg.chrono ? '<div class="timer"><i id="tbar"></i></div><p class="timer-txt" id="ttxt"></p>' : ''}
      <div class="ex pb" id="exhote"></div>
      <div class="actions"><button class="btn ghost" id="quit">Arrêter la série</button><span class="spacer"></span></div>`, { title: 'S’entraîner' });
    globalThis.__ex = P; // pour les tests automatiques
    retenir(P);
    const ctl = monterExercice(document.getElementById('exhote'), P, {
      suite: T.i + 1 < L.length ? 'Exercice suivant' : 'Voir mon bilan',
      onFini: (r) => { clearInterval(T.timer); T.res[T.i] = { ...r, P }; if (!r.auto) store.recordResult(String(P.ch), r.premier); },
      onSuite: () => { T.i++; show(); },
    });
    document.getElementById('quit').addEventListener('click', bilan);
    if (cfg.chrono) {
      const tot = cfg.chrono * 60; let left = tot;
      const tick = () => {
        const b = document.getElementById('tbar'), t = document.getElementById('ttxt');
        if (!b) { clearInterval(T.timer); return; }
        b.style.width = `${(left / tot) * 100}%`; t.textContent = `⏱ ${Math.floor(left / 60)} min ${String(left % 60).padStart(2, '0')} s`;
        if (left-- <= 0) { clearInterval(T.timer); ctl.arreter('Le temps est écoulé.'); }
      };
      tick(); T.timer = setInterval(tick, 1000);
    }
  }
  function bilan() {
    clearInterval(T.timer);
    const tout = T.res.filter(Boolean), R = tout.filter((r) => !r.auto), tr = tout.filter((r) => r.auto), trOk = tr.filter((r) => r.ok).length, ok = R.filter((r) => r.premier).length, apres = R.filter((r) => r.ok && !r.premier).length, n = R.length;
    if (!items && cfg.niv === 'auto') for (const ch of cfg.chs) { const rr = R.filter((r) => String(r.P.ch) === ch); store.adjustLevel(ch, rr.filter((r) => r.premier).length, rr.length); }
    const rates = tout.filter((r) => !r.premier).map((r) => r.P);
    ctx.setView(`<h1>Bilan de ma série</h1>${n ? `<p class="score">${ok} / ${n}</p>
      <p class="lead">${ok} exercice${ok > 1 ? 's' : ''} réussi${ok > 1 ? 's' : ''} du premier coup${apres ? `, ${apres} réussi${apres > 1 ? 's' : ''} au 2e essai` : ''}.</p>` : tr.length ? '' : '<p class="lead">Aucun exercice terminé.</p>'}${tr.length ? `<p class="lead">✏️ Tracés que j’ai vérifiés moi-même : ${trOk} réussi${trOk > 1 ? 's' : ''} sur ${tr.length}. Ils ne changent pas mon niveau.</p>` : ''}
      ${!items && cfg.niv === 'auto' && n ? `<p class="vnote">Mon niveau : ${cfg.chs.map((ch) => `chapitre ${ch} → niveau ${store.level(ch)}`).join(' · ')}.</p>` : ''}
      ${tout.length ? `<div class="panel"><ol class="bilan">${tout.map((r) => `<li class="${r.premier ? 'ok' : r.ok ? 'mi' : 'ko'}"><p class="bres"><b>${r.auto ? (r.ok ? '✏️ tracé réussi' : '✏️ tracé à revoir') : r.premier ? '✔ du premier coup' : r.ok ? '↺ au 2e essai' : '✗ à revoir'}</b> <small>Chapitre ${r.P.ch} · niveau ${r.P.niveau}</small></p><p>${court(r.P)}</p>${!r.premier ? `<div class="bsup">${blocs(r.P.trace ? r.P.trace.juste : r.P.figs?.length ? r.P.figs : r.P.champs[0].fig ? [r.P.champs[0].fig] : [])}</div>` : ''}${r.P.trace ? '' : `<div class="brep">${repHtml(r.P)}</div>`}</li>`).join('')}</ol></div>` : ''}
      <div class="actions">${rates.length ? '<button class="btn" id="redo">Rejouer mes erreurs</button>' : ''}<button class="btn ghost" id="again">Une nouvelle série</button><span class="spacer"></span><button class="btn big" id="end">Terminer</button></div>`, { title: 'Bilan' });
    document.getElementById('redo')?.addEventListener('click', () => runTraining(ctx, cfg, { items: rates, onExit }));
    document.getElementById('again').addEventListener('click', () => runTraining(ctx, cfg, { onExit }));
    document.getElementById('end').addEventListener('click', () => (onExit ? onExit() : (location.hash = '#accueil')));
  }
  show();
}
