// Espace enseignant : exercices du manuel (prive/), réponses recalculées sur les figures redessinées, lecture des sélections, sécurité.
// Aucune réponse n'est écrite ici (dépôt public) : tout est lu dans prive/ puis recalculé.
// MDP=… node tests/prof.mjs vérifie en plus que le coffre s'ouvre. Sans le dossier prive/, seuls la sélection et la sécurité sont testés.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { webcrypto as crypto } from 'node:crypto';
import { parseSelection, chapOf } from '../public/js/geo/manuel.js';
import { estPatronCube, seReplie } from '../public/js/fig/patron.js';
import { suivre, realisable } from '../public/js/fig/cases.js';
import { fig } from '../public/js/fig/index.js';
import { enonceHtml } from '../public/js/geo/exo.js';
import { verso } from '../public/js/geo/verso.js';

let ok = 0; const fails = [];
const t = (nom, c) => { if (c) ok++; else fails.push(nom); };
const U = (f) => new URL(`../${f}`, import.meta.url), lit = (f) => readFileSync(U(f), 'utf8');
const prive = existsSync(U('prive/exercices.mjs'));
let EXERCICES = Array.from({ length: 90 }, (_, k) => ({ n: String(k).padStart(2, '0') })), CHAPITRES = {};
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), aligne = (P) => P.slice(2).every((c) => Math.abs((P[1][0] - P[0][0]) * (c[1] - P[0][1]) - (P[1][1] - P[0][1]) * (c[0] - P[0][0])) / d(P[0], P[1]) < 0.01);
/** Cases d'un patron de carrés (côté a) : [[colonne, ligne]]. */
const cases = (formes) => { const a = d(formes[0].P[0], formes[0].P[1]); return formes.map((f) => [Math.round(Math.min(...f.P.map((p) => p[0])) / a), Math.round(-Math.max(...f.P.map((p) => p[1])) / a)]); };
const carre = (f) => f.P?.length === 4 && Math.abs(d(f.P[0], f.P[1]) - d(f.P[1], f.P[2])) < 1e-6;

if (prive) {
  ({ EXERCICES, CHAPITRES } = await import('../prive/exercices.mjs'));
  const CH = Object.keys(CHAPITRES).map(Number);
  t('10 exercices par chapitre, dans l’ordre', EXERCICES.map((e) => Number(e.n)).join() === CH.flatMap((c) => Array.from({ length: 10 }, (_, k) => c * 10 + k)).join());
  const M = lit('prive/manuel.txt').replace(/ﬁ/g, 'fi').replace('consruction', 'construction').replace(/[\s  ]+/g, ' ').replace(/'/g, '’');
  for (const c of CH) t(`consigne du chapitre ${c} recopiée`, M.includes(CHAPITRES[c].consigne.replace(/ :$/, '')));
  for (const e of EXERCICES) {
    const c = Number(chapOf(e.n));
    t(`${e.n} : au moins une question`, e.items?.length >= 1);
    { const v = verso(e, c, `Géométrie : titre (${e.n})`); t(`${e.n} : verso du cahier complet, de ×1 à ×4`, !v.over && v.z >= 1 && v.z <= 4 && !/NaN|undefined/.test(v.svg)); }
    for (const it of e.items) {
      const { P } = it, nm = `${e.n}${it.lettre ? ` ${it.lettre})` : ''}`;
      t(`${nm} : consigne`, typeof P.consigne === 'string' && P.consigne.length > 5);
      t(`${nm} : une correction pour chaque question`, P.trace ? P.trace.juste.length > 0 : P.champs.length > 0 && P.champs.every((ch) => ch.rep !== undefined && ch.rep !== '' && (!Array.isArray(ch.rep) || ch.rep.length)));
      try { const h = enonceHtml(P) + (P.trace ? P.trace.juste.filter((x) => x?.t).map(fig).join('') : ''); t(`${nm} : dessin sans erreur`, h.length > 50 && !/NaN|undefined/.test(h)); } catch (err) { t(`${nm} : dessin (${err.message})`, false); }
      // ── Chapitre 0 : patrons justes recalculés ──
      if (c === 0) {
        const pc = P.champs.find((x) => x.id === 'patrons'), S = P.solide;
        t(`${nm} : 3 patrons numérotés 1) 2) 3)`, pc?.figs.length === 3 && pc.num);
        pc.figs.forEach((f, i) => {
          let juste = null;
          if (f.formes.length === 6 && f.formes.every(carre)) juste = S.n === 'cube' && estPatronCube(cases(f.formes));
          else if (S.n === 'pave' && f.formes.length === 6 && f.formes.every((x) => x.P?.length === 4)) { const L = f.formes.flatMap((x) => [d(x.P[0], x.P[1]), d(x.P[1], x.P[2])]), m = Math.min(...L), D = [...new Set(L.map((l) => Math.round((l / m) * 100) / 100))]; juste = seReplie(f.formes, { n: 'pave', dim: S.dim.map((v) => (v / Math.min(...S.dim)) * m) }) || seReplie(f.formes, { n: 'pave', dim: [D.at(-1) * m, m, m] }); }
          else if (['prisme', 'pyramide'].includes(S.n) && f.formes.every((x) => x.P)) juste = seReplie(f.formes, S);
          else if (S.n === 'boule') juste = !f.formes.length;
          else if (S.n === 'cylindre') juste = f.formes.length === 3 && !f.formes.some((x) => x.a0 !== undefined) && f.formes.filter((x) => x.r).every((x) => x.o[1] !== f.formes[1].o[1] || x === f.formes[1]) && f.formes.filter((x) => x.r).some((x) => x.o[1] < 0) && f.formes.filter((x) => x.r).some((x) => x.o[1] > 0) && f.formes.filter((x) => x.r).every((x) => x.o[0] > 0);
          else if (S.n === 'cone') juste = f.formes.length === 2 && f.formes.some((x) => x.a0 !== undefined);
          if (juste !== null) t(`${nm} : patron ${i + 1} ${juste ? 'juste' : 'faux'}`, pc.rep.includes(i) === juste);
        });
      }
      // ── Chapitre 1 : réponses vérifiées sur la figure ──
      if (c === 1) {
        const F = P.figs[0], X = F.pts, R = Object.fromEntries(P.champs.map((ch) => [ch.id, ch.rep])), lettres = (s) => (s.replace(/\(([a-z])\)/g, '').match(/\b[A-Z]\b|\^[A-Z]{3}\^|\[[A-Z]{2}[\])]|\([A-Z]{2}\)/g) || []).join('').replace(/[^A-Z]/g, '');
        t(`${nm} : 8 questions a) à h)`, P.champs.map((ch) => ch.label[0]).join('') === 'abcdefgh');
        t(`${nm} : réponses sur des points de la figure`, [...lettres(Object.values(R).join(' '))].every((L) => X[L]));
        const m = R.f.match(/([A-Z])([A-Z]) = (\d+(?:,\d)?) cm/); t(`${nm} : longueur prélevée = longueur dessinée`, m && Math.abs(d(X[m[1]], X[m[2]]) - Number(m[3].replace(',', '.'))) < 0.005);
        const lig = (t2) => { const m = t2.match(/^[\[(]([A-Z])([A-Z])[\])]$/); return m && [X[m[1]], X[m[2]]]; };
        const al = R.b.match(/^([A-Z](?:, [A-Z])*) ∈ ([\[(][A-Z]{2}[\])])/); if (al) t(`${nm} : appartenance exacte (${al[0]})`, al[1].split(', ').every((k) => aligne([...lig(al[2]), X[k]])));
        else t(`${nm} : « aucun alignement » vérifié`, /^Aucun/.test(R.b) && F.els.filter((l) => l.k !== 'eg').every((l) => Object.keys(X).filter((k) => [l.a, l.b].every((q) => typeof q === 'string') && aligne([X[l.a], X[l.b], X[k]])).length < 3));
        for (const m of Object.values(R).join(' ').matchAll(/([A-Z]) ∉ ([\[(][A-Z]{2}[\])])/g)) t(`${nm} : ${m[0]}`, !aligne([...lig(m[2]), X[m[1]]]));
        const mi = R.h.match(/^([A-Z]) milieu de \[([A-Z])([A-Z])\]/); if (mi) t(`${nm} : milieu exact et codé`, Math.abs(d(X[mi[1]], X[mi[2]]) - d(X[mi[1]], X[mi[3]])) < 0.005 && aligne([X[mi[2]], X[mi[3]], X[mi[1]]]) && F.els.filter((l) => l.k === 'eg').length === 2);
        else t(`${nm} : aucun milieu codé`, /^Aucun/.test(R.h) && !F.els.some((l) => l.k === 'eg'));
        for (const m of R.g.matchAll(/([\[(][A-Z]{2}[\])]) ∩ ([\[(][A-Z]{2}[\])]) = ([A-Z])/g)) t(`${nm} : intersection ${m[0]}`, aligne([...lig(m[1]), X[m[3]]]) && aligne([...lig(m[2]), X[m[3]]]));
        t(`${nm} : langage mathématique (pas de phrase « point d’intersection », « sont alignés »)`, !/point d’intersection|sont alignés|appartient/.test(Object.values(R).join(' ')));
      }
      // ── Chapitre 3 : symétriques recalculés, axes comptés ──
      if (c === 3) {
        const F = P.trace.juste[0], polys = F.els.filter((e) => e.k === 'poly' || (e.k === 'seg' && !e.dash)), noeuds = polys.every((e) => (e.p || [e.a, e.b]).every((q) => Number.isInteger(q[0]) && Number.isInteger(q[1])));
        t(`${nm} : sommets sur les nœuds du quadrillage`, noeuds && F.grille);
        if (it.lettre === 'a') {
          const A = P.axe, ref = (q) => { const [x, y] = [q[0], -q[1]], r = A.v !== undefined ? [2 * A.v - x, y] : A.h !== undefined ? [x, 2 * A.h - y] : [A.d - y, A.d - x]; return [r[0], -r[1]]; };
          const noir = F.els.filter((e) => !e.c && e.k !== 'droit').flatMap((e) => e.p || [e.a, e.b]), vert = F.els.filter((e) => e.c === '#3f7f1f').flatMap((e) => e.p || [e.a, e.b]);
          t(`${nm} : la partie ajoutée est la symétrique exacte`, noir.length === vert.length && noir.every((q, i) => d(ref(q), vert[i]) < 1e-9));
          t(`${nm} : la figure complète tient dans le quadrillage`, [...noir, ...vert].every((q) => q[0] > F.box[0] && q[0] < F.box[2] && q[1] > F.box[1] && q[1] < F.box[3]));
        } else {
          const Q = F.els.find((e) => e.k === 'poly').p, g = [Q.reduce((a, q) => a + q[0], 0) / Q.length, Q.reduce((a, q) => a + q[1], 0) / Q.length];
          let n2 = 0; for (let k = 0; k < 360; k++) { const t2 = (k * Math.PI) / 360, u = [Math.cos(t2), Math.sin(t2)], im = (q) => { const v = [q[0] - g[0], q[1] - g[1]], s2 = v[0] * u[0] + v[1] * u[1]; return [g[0] + 2 * s2 * u[0] - v[0], g[1] + 2 * s2 * u[1] - v[1]]; }; if (Q.every((q) => Q.some((r) => d(im(q), r) < 1e-6))) n2++; }
          const txt = P.trace.juste[1].rep; t(`${nm} : nombre d’axes recalculé (${n2})`, n2 === (txt.startsWith('Aucun') ? 0 : Number(txt.match(/^(\d+)/)[1])) && F.els.filter((e) => e.dash).length === n2);
        }
      }
      // ── Chapitre 4 : la figure exacte respecte tout le codage ──
      if (c === 4) {
        const F = P.trace.juste[0], X = F.pts, pt = (q) => (typeof q === 'string' ? X[q] : q);
        const G = {}; for (const e of F.els.filter((x) => x.k === 'eg')) (G[e.n] ||= []).push(d(pt(e.a), pt(e.b)));
        t(`${nm} : longueurs codées égales`, Object.values(G).every((L) => L.every((l) => Math.abs(l - L[0]) < 1e-9)) && Object.keys(G).length >= 1);
        t(`${nm} : angles droits codés exacts`, F.els.filter((x) => x.k === 'droit').every((e) => { const s2 = pt(e.s), a = pt(e.a), b = pt(e.b); return Math.abs((a[0] - s2[0]) * (b[0] - s2[0]) + (a[1] - s2[1]) * (b[1] - s2[1])) < 1e-9; }));
        t(`${nm} : dessin à main levée dans l’énoncé`, !!P.figs[0].leve);
      }
      // ── Chapitre 5 : le nom est celui que donnent les propriétés ──
      if (c === 5) {
        const pr = P.props, R = Object.fromEntries(P.champs.map((x) => [x.id, x.rep])), n = Number(R.cotes), nd = pr.droits.filter(Boolean).length, np = pr.par.length, eg = pr.egaux.map((g) => g.length), tout = eg.includes(n);
        const attendu = n === 3 ? (nd ? 'triangle rectangle' : eg.includes(2) ? 'triangle isocèle' : 'triangle quelconque') : n === 4 ? (nd === 4 ? (tout ? 'carré' : 'rectangle') : tout ? 'losange' : np === 2 ? 'parallélogramme' : np === 1 ? (eg.includes(2) ? 'trapèze isocèle' : 'trapèze') : 'quadrilatère quelconque') : { 5: 'pentagone', 6: 'hexagone' }[n];
        t(`${nm} : nom le plus précis (${attendu})`, R.nom.startsWith(attendu)); t(`${nm} : famille`, R.famille === { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone', 6: 'hexagone' }[n]);
      }
      // ── Chapitres 6 et 8 : longueurs et rayons du programme = figure ──
      if (c === 6 || (c === 8 && it.lettre === 'a')) {
        const F = P.trace.juste.find((x) => x?.t) || P.figs[0], X = F.pts, txt = (c === 6 ? P.texte : P.programme).join(' ');
        for (const m of txt.matchAll(/(?:segment |\[)\[?([A-Z])([A-Z])\] de (\d+(?:,\d)?) cm/g)) t(`${nm} : ${m[1]}${m[2]} = ${m[3]} cm`, X[m[1]] && Math.abs(d(X[m[1]], X[m[2]]) - Number(m[3].replace(',', '.'))) < 1e-9);
        for (const m of txt.matchAll(/rayon (\d+(?:,\d)?) cm/g)) t(`${nm} : un cercle de rayon ${m[1]} cm`, F.els.some((e) => e.k === 'cercle' && Math.abs((e.r ?? d(X[e.o] || e.o, X[e.par])) - Number(m[1].replace(',', '.'))) < 1e-9));
        for (const m of txt.matchAll(/([A-Z]), le milieu de \[([A-Z])([A-Z])\]/g)) t(`${nm} : ${m[1]} milieu de [${m[2]}${m[3]}]`, d(X[m[1]], [(X[m[2]][0] + X[m[3]][0]) / 2, (X[m[2]][1] + X[m[3]][1]) / 2]) < 1e-9);
        for (const m of txt.matchAll(/cercle de centre ([A-Z]) passant par ([A-Z])/g)) t(`${nm} : cercle de centre ${m[1]} par ${m[2]}`, F.els.some((e) => e.k === 'cercle' && d(typeof e.o === 'string' ? X[e.o] : e.o, X[m[1]]) < 1e-9 && Math.abs(e.r - d(X[m[1]], X[m[2]])) < 1e-9));
      }
      // ── Chapitre 7 : angles mesurés sur la figure ──
      if (c === 7) {
        const F = P.figs[0], N = F.els[0].p, X = F.pts, ang = N.map((s2, i) => { const a = X[N[(i + N.length - 1) % N.length]], b = X[N[(i + 1) % N.length]], o = X[s2], u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]]; return (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI; });
        t(`${nm} : angles du dessin = mesures écrites`, ang.every((a, i) => Math.abs(a - P.mesures[i]) < 1e-6)); const S2 = P.mesures.reduce((a, x) => a + x, 0);
        t(`${nm} : somme`, S2 === (N.length - 2) * 180 && P.champs.find((x) => x.id === 'b').rep.endsWith(`= ${S2}°`)); t(`${nm} : moitié du plus grand`, P.champs.find((x) => x.id === 'c').rep.endsWith(`= ${String(Math.max(...P.mesures) / 2).replace('.', ',')}°`));
      }
      // ── Chapitre 2 : déplacements rejoués ──
      if (c === 2) {
        const J = P.trace.juste[0], plan = { cols: 12, rows: 10 }, cs = J.syms.map((s) => s[1]);
        t(`${nm} : plan A à L × 1 à 10`, J.cols === 12 && J.rows === 10);
        if (J.chemin) {
          const C = suivre(J.chemin.dep, J.chemin.f); t(`${nm} : trajet réalisable (pas de case deux fois, pas de sortie)`, realisable(J.chemin.dep, J.chemin.f, plan));
          if (it.lettre === 'c') { const arr = J.syms.at(-1)[1]; t(`${nm} : arrivée recalculée`, C.at(-1) === arr && P.trace.juste[1].rep.includes(`**${arr}**`)); t(`${nm} : ne traverse aucun symbole`, C.slice(1, -1).every((x) => !cs.includes(x))); t(`${nm} : mêmes flèches que l’énoncé`, P.figs.find((f) => f.t === 'fleches').f === J.chemin.f); }
          if (it.lettre === 'b') { const cib = P.consigne.match(/jusqu’à \S+ :(\w+):/)[1], pas = P.consigne.match(/en passant par \S+ :(\w+):/)[1], S = Object.fromEntries(J.syms); t(`${nm} : passe par le bon symbole et arrive au bon`, C.includes(S[pas]) && C.at(-1) === S[cib] && C.indexOf(S[pas]) < C.length - 1); }
        }
      }
    }
  }
}
// ── Sélection ──
const S = (s) => parseSelection(s, EXERCICES), j = (s) => S(s).list.join();
const pres = EXERCICES.map((e) => e.n);
t('« 00, 13, 25 »', j('00, 13, 25') === ['00', '13', '25'].filter((n) => pres.includes(n)).join()); t('« 20-25 »', j('20-25') === ['20', '21', '22', '23', '24', '25'].filter((n) => pres.includes(n)).join());
t('« 20 à 22 »', j('20 à 22') === ['20', '21', '22'].filter((n) => pres.includes(n)).join()); t('« ch1 »', S('ch1').list.length === pres.filter((n) => n[0] === '1').length); t('« 5 » = 05', j('5') === '05'); t('ordre conservé', j('25 03 14') === '25,03,14');
t('numéros inconnus', S('90, abc').unknown.join() === '90,abc'); t('chapitre du numéro', chapOf('07') === '0' && chapOf('89') === '8');
// ── Sécurité ──
const gi = lit('.gitignore').split('\n').map((l) => l.trim()); for (const x of ['prive/', 'dist/', '__pycache__/']) t(`.gitignore contient ${x}`, gi.includes(x));
try { t('git ls-files prive : vide', execSync('git ls-files prive', { cwd: U('.'), stdio: ['ignore', 'pipe', 'ignore'] }).toString() === ''); } catch { /* pas encore un dépôt git */ }
// Les réponses rédigées du manuel (lues dans prive/) ne doivent apparaître nulle part en clair.
const REP = prive ? [...new Set(EXERCICES.flatMap((e) => e.items.flatMap((it) => (it.P.champs || []).filter((c) => c.type === 'libre').map((c) => c.rep))).filter((r) => r.length > 20 && /[A-Z][A-Z\]]/.test(r)))] : [];
const clair = (f) => readdirSync(U(f), { recursive: true }).filter((x) => /\.(js|mjs|py|md|json|css|html)$/.test(x)).some((x) => { const s = readFileSync(new URL(`${f}/${x}`, U('.')), 'utf8'); return REP.some((r) => s.includes(r)); });
t('aucune réponse du manuel en clair dans public/', !clair('public')); t('ni dans tests/', !clair('tests')); t('ni dans le README', !REP.some((r) => lit('README.md').includes(r)));
if (existsSync(U('public/prof/cle.json'))) {
  const m = JSON.parse(lit('public/prof/cle.json')), bin = readFileSync(U('public/prof/exos.bin')), txt = bin.toString('latin1');
  t('coffre : PBKDF2 310 000 itérations', m.iter === 310000); t('coffre : exos.bin illisible', !/EXERCICES|patron|consigne|cases/.test(txt)); t('coffre : manuel.bin illisible', !readFileSync(U('public/prof/manuel.bin')).subarray(0, 4096).toString('latin1').includes('%PDF'));
  if (process.env.MDP) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.MDP.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(m.salt, 'base64'), iterations: m.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bin.subarray(0, 12) }, key, bin.subarray(12)))); t('coffre : s’ouvre, tous les exercices', D.EXERCICES.length === EXERCICES.length);
  }
}
if (fails.length) console.log(fails.slice(0, 40).map((f) => `✗ ${f}`).join('\n'));
console.log(`${fails.length ? '✗' : '✓'} espace enseignant : ${ok} vérifications réussies, ${fails.length} échec (${prive ? `${EXERCICES.length} exercices, ${EXERCICES.reduce((a, e) => a + e.items.length, 0)} questions` : 'sans prive/'})`);
process.exit(fails.length ? 1 : 0);
