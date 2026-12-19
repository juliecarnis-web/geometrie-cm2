// Un exercice à faire (Apprendre, S'entraîner) : énoncé, réponse, indice, 2 essais, message ciblé, correction pas à pas.
import { md } from './texte.js';
import { cote, enonceHtml, champsHtml, monterChamps, verifierChamp, compareHtml, correctionHtml, blocs } from './exo.js';
import { estVide } from './champs.js';
import { monterDeplier } from './deplier.js';

/** Chapitre 0 : le solide de l'exercice peut se déplier à la correction. */
const boutonDeplier = (P) => (P.solide && P.solide.n !== 'boule' ? '<div class="dp-ex"><button class="btn ghost" type="button" id="dpx">▶ Déplier ce solide</button></div>' : '');
function brancherDeplier(hote, P) { hote.querySelector('#dpx')?.addEventListener('click', (e) => { const z = e.target.parentElement; z.classList.add('deplier'); z.innerHTML = '<div></div>'; globalThis.__dp = monterDeplier(z.firstChild, { solide: P.solide }); z.querySelector('.dp-vue').focus({ preventScroll: true }); z.scrollIntoView({ block: 'nearest' }); globalThis.__dp.jouer(); }); }

/** onFini({ ok, premier, erreurs }) dès que l'exercice est terminé ; onSuite() au clic sur le bouton « suite ». Renvoie { arreter(msg) } (chrono). */
export function monterExercice(hote, P, { suite = 'Suite', onFini = () => {}, onSuite = () => {} } = {}) {
  if (P.trace) return monterTrace(hote, P, { suite, onFini, onSuite });
  hote.classList.toggle('cotes2', cote(P));
  hote.innerHTML = `${enonceHtml(P)}
    <form id="f" class="ex-form col" autocomplete="off">${champsHtml(P)}
      <div class="ex-actions"><button class="btn" type="submit" id="ok">Valider</button><button class="btn ghost" type="button" id="hint">💡 Indice</button><span class="essais">Essai 1 sur 2</span></div></form>
    <div id="hintbox" class="hint-line" hidden><p class="bubble">${md(P.indice)}</p></div><div id="fb" class="ex-fb" aria-live="polite"></div>`;
  const $ = (s) => hote.querySelector(s), lire = monterChamps($('#f'), P);
  let avant = null, essais = 0, fini = false;
  $('#hint').addEventListener('click', () => { $('#hintbox').hidden = false; });
  // le message « réponse vide » disparaît dès que l'élève écrit
  $('#f').addEventListener('input', (e) => { const m = e.target.closest('.champ')?.querySelector('.cmsg'); if (m && m.dataset.vide) { m.textContent = ''; m.className = 'cmsg'; delete m.dataset.vide; } });
  const marque = (c, R, revele, val) => {
    const m = $(`#m-${c.id}`);
    m.className = `cmsg ${R.ok ? 'ok' : 'ko'}`;
    m.innerHTML = `${R.ok ? `✓ ${R.msg ? md(R.msg) : 'Juste !'}` : `✗ ${md(R.msg)}`}${revele && !R.ok ? compareHtml(c, val) : ''}`;
  };
  function termine(ok, R, val, msg = null) {
    fini = true;
    $('#ok').disabled = true; $('#hint').disabled = true; $('.essais').textContent = '';
    hote.querySelectorAll('#f input, #f select, #f .champ button').forEach((x) => { x.disabled = true; });
    hote.querySelectorAll('[data-z]').forEach((x) => { x.dataset.fige = '1'; });
    $('#fb').innerHTML = `${ok ? '<div class="fb ok"><b>Bravo, c’est juste !</b></div><details class="sol-wrap"><summary>Voir la correction</summary>' : `<div class="fb ko">${msg ? `${md(msg)} ` : ''}Voici la correction, étape par étape.</div><div class="sol-wrap">`}${correctionHtml(P)}${ok ? '</details>' : '</div>'}${boutonDeplier(P)}<div class="actions"><span class="spacer"></span><button class="btn big" type="button" id="nx">${suite} →</button></div>`;
    $('#nx').addEventListener('click', onSuite); brancherDeplier(hote, P);
    if (ok) $('#nx').focus({ preventScroll: true });
    onFini({ ok, premier: ok && essais === 1, erreurs: P.champs.filter((c, i) => R && !R[i].ok).map((c) => c.label) });
  }
  $('#f').addEventListener('submit', (e) => {
    e.preventDefault();
    if (fini) return;
    const val = lire(), R = P.champs.map((c) => verifierChamp(P, c, val[c.id]));
    if (R.some(estVide)) { P.champs.forEach((c, i) => { if (estVide(R[i])) { marque(c, R[i]); $(`#m-${c.id}`).dataset.vide = '1'; } else { $(`#m-${c.id}`).textContent = ''; $(`#m-${c.id}`).className = 'cmsg'; } }); return; }
    const cle = JSON.stringify(val);
    if (cle === avant) { $('#fb').innerHTML = '<div class="fb ko">C’est la même réponse : corrige-la avant de valider. Ton essai n’est pas compté.</div>'; return; }
    avant = cle; essais++;
    const ok = R.every((r) => r.ok), der = ok || essais >= 2;
    P.champs.forEach((c, i) => marque(c, R[i], der, val[c.id]));
    if (der) { termine(ok, R, val); return; }
    $('#hintbox').hidden = false; $('.essais').textContent = 'Essai 2 sur 2';
    $('#fb').innerHTML = '<div class="fb ko">Lis l’indice et corrige ce qui est en orange.</div>';
  });
  return { arreter: (msg) => { if (!fini) termine(false, null, null, msg); } };
}

/** Exercice à tracer : énoncé et « Trace sur ton cahier », puis la figure juste ; l'élève compare et dit « réussi » ou « à revoir ».
 *  Réponse auto-évaluée : onFini reçoit auto: true, elle ne compte pas dans le niveau automatique. */
function monterTrace(hote, P, { suite, onFini, onSuite }) {
  hote.innerHTML = `${enonceHtml(P)}<p class="tracer">✏️ Trace sur ton cahier.</p>
    <div class="ex-actions"><button class="btn" type="button" id="ok">J’ai fini : voir la figure juste</button>${P.indice ? '<button class="btn ghost" type="button" id="hint">💡 Indice</button>' : ''}</div>
    <div id="hintbox" class="hint-line" hidden><p class="bubble">${md(P.indice || '')}</p></div><div id="fb" class="ex-fb" aria-live="polite"></div>`;
  const $ = (s) => hote.querySelector(s); let fini = false, vu = false;
  $('#hint')?.addEventListener('click', () => { $('#hintbox').hidden = false; });
  const montre = (msg = '') => {
    vu = true;
    $('.ex-actions').hidden = true; $('.tracer').hidden = true;
    $('#fb').innerHTML = `<div class="sol-wrap juste-fig">${msg ? `<p>${md(msg)}</p>` : ''}<h3>La figure juste</h3>${blocs(P.trace.juste)}<ul class="check">${P.trace.controle.map((t) => `<li>✓ ${md(t)}</li>`).join('')}</ul></div>${boutonDeplier(P)}
      <p class="tracer">Compare avec ton tracé.</p><div class="ex-actions auto"><button class="btn" type="button" data-av="1">✓ Réussi</button><button class="btn ghost" type="button" data-av="0">↺ À revoir</button></div>`;
    brancherDeplier(hote, P); hote.querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => {
      if (fini) return; fini = true; const ok = b.dataset.av === '1'; hote.querySelectorAll('[data-av]').forEach((x) => { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); });
      $('#fb').insertAdjacentHTML('beforeend', `<div class="actions"><span class="spacer"></span><button class="btn big" type="button" id="nx">${suite} →</button></div>`); $('#nx').addEventListener('click', onSuite); $('#nx').focus({ preventScroll: true }); onFini({ ok, premier: ok, auto: true, erreurs: ok ? [] : ['Tracé à revoir'] });
    }));
  };
  $('#ok').addEventListener('click', () => montre());
  return { arreter: (msg) => { if (!vu) montre(msg); } };
}
