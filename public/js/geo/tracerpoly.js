// Module « Tracer un polygone » (chapitre 5, proposé aussi au chapitre 4) : S'entraîner et En classe, comme « Déplier un solide ».
// L'élève ou l'enseignante choisit un polygone ; la construction se déroule pas à pas avec la règle, l'équerre et le compas, dessinés à l'échelle (1 unité = 1 cm).
// Le tracé de l'étape est en vert, l'instrument est posé ; les étapes précédentes restent en noir. « Autres mesures » change les dimensions.
// Clavier : → ou Espace étape suivante, ← étape précédente, Début (Home) recommencer.
import { fig } from '../fig/index.js';
import { md } from './texte.js';
import { encombrement } from '../fig/instr.js';

const V = '#3f7f1f', GRIS = '#8a8a8a', v = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
const pol = (o, r, a) => [o[0] + r * Math.cos((a * Math.PI) / 180), o[1] + r * Math.sin((a * Math.PI) / 180)];
const dirDeg = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
/** Intersection de deux cercles (centres p, q ; rayons r1, r2) : le point situé au-dessus de [pq]. */
function inter(p, q, r1, r2) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return [p[0] + a * u[0] - h * u[1], p[1] + a * u[1] + h * u[0]]; }
const arcVers = (o, r, cible, ouv = 16) => { const a = dirDeg(o, cible); return { k: 'arc', o, r, a0: a - ouv, a1: a + ouv, c: GRIS }; };

/** Fabrique une construction : chaque pas = { t (texte), pts (noms visibles), traits ajoutés, instrument }. */
function construction(pts, pas, code) { return { pts, pas, code }; }

const POLY = {
  carre: { nom: 'Carré', mesures: (k) => [[4, 5, 3.5, 4.5, 6][k % 5]], donnees: ([c]) => `Carré ABCD de côté ${v(c)} cm`, fab: ([c]) => {
    const A = [0, 0], B = [c, 0], C = [c, c], D = [0, c];
    return construction({ A, B, C, D }, [
      { t: `Je trace le segment [AB] de ${v(c)} cm à la règle.`, voit: ['A', 'B'], tr: [{ k: 'seg', a: 'A', b: 'B' }], ins: { k: 'regle', zero: A, vers: B, L: Math.ceil(c) + 2, cote: -1 } },
      { t: 'Avec l’équerre, je trace un angle droit en B.', voit: ['A', 'B'], tr: [{ k: 'demi', a: 'B', b: [c, c + 1.2] }], ins: { k: 'equerre', s: B, vers: A, cote: 1, l1: 3, l2: Math.min(c + 1, 6) } },
      { t: `Je mesure ${v(c)} cm à la règle à partir de B : je place C sur la demi-droite.`, voit: ['A', 'B', 'C'], tr: [], ins: { k: 'regle', zero: B, vers: C, L: Math.ceil(c) + 2, cote: 1 } },
      { t: 'Avec l’équerre, je trace un angle droit en A.', voit: ['A', 'B', 'C'], tr: [{ k: 'demi', a: 'A', b: [0, c + 1.2] }], ins: { k: 'equerre', s: A, vers: B, cote: -1, l1: 3, l2: Math.min(c + 1, 6) } },
      { t: `Je mesure ${v(c)} cm à partir de A : je place D.`, voit: ['A', 'B', 'C', 'D'], tr: [], ins: { k: 'regle', zero: A, vers: D, L: Math.ceil(c) + 2, cote: -1 } },
      { t: 'Je relie C et D. Je vérifie avec l’équerre et je code la figure.', voit: ['A', 'B', 'C', 'D'], tr: [{ k: 'seg', a: 'C', b: 'D' }], ins: { k: 'regle', zero: D, vers: C, L: Math.ceil(c) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C', 'D'] }, ...['A', 'B', 'C', 'D'].map((s, i, t) => ({ k: 'droit', s, a: t[(i + 3) % 4], b: t[(i + 1) % 4] })), ...['A', 'B', 'C', 'D'].map((s, i, t) => ({ k: 'eg', a: s, b: t[(i + 1) % 4] }))]);
  } },
  rectangle: { nom: 'Rectangle', mesures: (k) => [[6, 3], [5, 3.5], [7, 4], [5.5, 2.5], [6.5, 3]][k % 5], donnees: ([L, l]) => `Rectangle ABCD : AB = ${v(L)} cm, BC = ${v(l)} cm`, fab: ([L, l]) => {
    const A = [0, 0], B = [L, 0], C = [L, l], D = [0, l];
    return construction({ A, B, C, D }, [
      { t: `Je trace le segment [AB] de ${v(L)} cm à la règle.`, voit: ['A', 'B'], tr: [{ k: 'seg', a: 'A', b: 'B' }], ins: { k: 'regle', zero: A, vers: B, L: Math.ceil(L) + 2, cote: -1 } },
      { t: 'Avec l’équerre, je trace un angle droit en B.', voit: ['A', 'B'], tr: [{ k: 'demi', a: 'B', b: [L, l + 1.2] }], ins: { k: 'equerre', s: B, vers: A, cote: 1, l1: 3, l2: Math.min(l + 1, 6) } },
      { t: `Je mesure ${v(l)} cm à la règle à partir de B : je place C.`, voit: ['A', 'B', 'C'], tr: [], ins: { k: 'regle', zero: B, vers: C, L: Math.ceil(l) + 2, cote: 1 } },
      { t: 'Avec l’équerre, je trace un angle droit en A.', voit: ['A', 'B', 'C'], tr: [{ k: 'demi', a: 'A', b: [0, l + 1.2] }], ins: { k: 'equerre', s: A, vers: B, cote: -1, l1: 3, l2: Math.min(l + 1, 6) } },
      { t: `Je mesure ${v(l)} cm à partir de A : je place D.`, voit: ['A', 'B', 'C', 'D'], tr: [], ins: { k: 'regle', zero: A, vers: D, L: Math.ceil(l) + 2, cote: -1 } },
      { t: 'Je relie C et D. Je vérifie les angles droits et je code la figure.', voit: ['A', 'B', 'C', 'D'], tr: [{ k: 'seg', a: 'C', b: 'D' }], ins: { k: 'regle', zero: D, vers: C, L: Math.ceil(L) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C', 'D'] }, ...['A', 'B', 'C', 'D'].map((s, i, t) => ({ k: 'droit', s, a: t[(i + 3) % 4], b: t[(i + 1) % 4] })), { k: 'eg', a: 'A', b: 'B' }, { k: 'eg', a: 'C', b: 'D' }, { k: 'eg', a: 'B', b: 'C', n: 2 }, { k: 'eg', a: 'D', b: 'A', n: 2 }]);
  } },
  rect3: { nom: 'Triangle rectangle', mesures: (k) => [[5, 3], [4, 4], [6, 3.5], [4.5, 3], [5.5, 4]][k % 5], donnees: ([a, b]) => `Triangle ABC rectangle en A : AB = ${v(a)} cm, AC = ${v(b)} cm`, fab: ([a, b]) => {
    const A = [0, 0], B = [a, 0], C = [0, b];
    return construction({ A, B, C }, [
      { t: `Je trace le segment [AB] de ${v(a)} cm à la règle.`, voit: ['A', 'B'], tr: [{ k: 'seg', a: 'A', b: 'B' }], ins: { k: 'regle', zero: A, vers: B, L: Math.ceil(a) + 2, cote: -1 } },
      { t: 'Avec l’équerre, je trace un angle droit en A.', voit: ['A', 'B'], tr: [{ k: 'demi', a: 'A', b: [0, b + 1.2] }], ins: { k: 'equerre', s: A, vers: B, cote: -1, l1: 3, l2: Math.min(b + 1, 6) } },
      { t: `Je mesure ${v(b)} cm à partir de A : je place C.`, voit: ['A', 'B', 'C'], tr: [], ins: { k: 'regle', zero: A, vers: C, L: Math.ceil(b) + 2, cote: -1 } },
      { t: 'Je relie B et C. Je code l’angle droit.', voit: ['A', 'B', 'C'], tr: [{ k: 'seg', a: 'B', b: 'C' }], ins: { k: 'regle', zero: C, vers: B, L: Math.ceil(Math.hypot(a, b)) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C'] }, { k: 'droit', s: 'A', a: 'B', b: 'C' }]);
  } },
  isocele: { nom: 'Triangle isocèle', mesures: (k) => [[5, 4], [4, 5], [6, 4.5], [3, 4], [5, 3.5]][k % 5], donnees: ([b, c]) => `Triangle ABC isocèle en A : BC = ${v(b)} cm, AB = AC = ${v(c)} cm`, fab: ([b, c]) => {
    const B = [0, 0], C = [b, 0], A = inter(B, C, c, c);
    return construction({ A, B, C }, [
      { t: `Je trace la base [BC] de ${v(b)} cm à la règle.`, voit: ['B', 'C'], tr: [{ k: 'seg', a: 'B', b: 'C' }], ins: { k: 'regle', zero: B, vers: C, L: Math.ceil(b) + 2, cote: -1 } },
      { t: `J’ouvre le compas à ${v(c)} cm, je pique en B et je trace un arc.`, voit: ['B', 'C'], tr: [arcVers(B, c, A, 22)], ins: { k: 'compas', p: B, m: A, h: c * 0.8 + 1 } },
      { t: `Sans changer l’ouverture, je pique en C et je trace un autre arc. A est le point où les arcs se coupent.`, voit: ['A', 'B', 'C'], tr: [arcVers(C, c, A, 22)], ins: { k: 'compas', p: C, m: A, h: c * 0.8 + 1 } },
      { t: 'Je relie A à B, puis A à C. Je code les côtés égaux.', voit: ['A', 'B', 'C'], tr: [{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'A', b: 'C' }], ins: { k: 'regle', zero: B, vers: A, L: Math.ceil(c) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C'] }, { k: 'eg', a: 'A', b: 'B' }, { k: 'eg', a: 'A', b: 'C' }]);
  } },
  equi: { nom: 'Triangle équilatéral', mesures: (k) => [[5], [4], [6], [4.5], [5.5]][k % 5], donnees: ([c]) => `Triangle ABC équilatéral de côté ${v(c)} cm`, fab: ([c]) => {
    const B = [0, 0], C = [c, 0], A = inter(B, C, c, c);
    return construction({ A, B, C }, [
      { t: `Je trace le segment [BC] de ${v(c)} cm à la règle.`, voit: ['B', 'C'], tr: [{ k: 'seg', a: 'B', b: 'C' }], ins: { k: 'regle', zero: B, vers: C, L: Math.ceil(c) + 2, cote: -1 } },
      { t: `J’ouvre le compas de B à C (${v(c)} cm), je pique en B et je trace un arc.`, voit: ['B', 'C'], tr: [arcVers(B, c, A, 22)], ins: { k: 'compas', p: B, m: A, h: c * 0.8 + 1 } },
      { t: 'Même ouverture : je pique en C et je trace un autre arc. Les arcs se coupent en A.', voit: ['A', 'B', 'C'], tr: [arcVers(C, c, A, 22)], ins: { k: 'compas', p: C, m: A, h: c * 0.8 + 1 } },
      { t: 'Je relie A à B et A à C. Les trois côtés sont égaux : je les code.', voit: ['A', 'B', 'C'], tr: [{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'A', b: 'C' }], ins: { k: 'regle', zero: C, vers: A, L: Math.ceil(c) + 2, cote: -1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C'] }, { k: 'eg', a: 'A', b: 'B' }, { k: 'eg', a: 'B', b: 'C' }, { k: 'eg', a: 'C', b: 'A' }]);
  } },
  quelc: { nom: 'Triangle (3 côtés)', mesures: (k) => [[6, 4, 5], [5, 3, 4], [7, 5, 4], [6, 5, 3.5], [5.5, 4.5, 3]][k % 5], donnees: ([a, b, c]) => `Triangle ABC : BC = ${v(a)} cm, AC = ${v(b)} cm, AB = ${v(c)} cm`, fab: ([a, b, c]) => {
    const B = [0, 0], C = [a, 0], A = inter(B, C, c, b);
    return construction({ A, B, C }, [
      { t: `Je trace le segment [BC] de ${v(a)} cm à la règle.`, voit: ['B', 'C'], tr: [{ k: 'seg', a: 'B', b: 'C' }], ins: { k: 'regle', zero: B, vers: C, L: Math.ceil(a) + 2, cote: -1 } },
      { t: `J’ouvre le compas à ${v(c)} cm (AB), je pique en B et je trace un arc.`, voit: ['B', 'C'], tr: [arcVers(B, c, A, 22)], ins: { k: 'compas', p: B, m: A, h: c * 0.8 + 1 } },
      { t: `J’ouvre le compas à ${v(b)} cm (AC), je pique en C et je trace un arc. Les arcs se coupent en A.`, voit: ['A', 'B', 'C'], tr: [arcVers(C, b, A, 22)], ins: { k: 'compas', p: C, m: A, h: b * 0.8 + 1 } },
      { t: 'Je relie A à B et A à C. Je vérifie les trois longueurs.', voit: ['A', 'B', 'C'], tr: [{ k: 'seg', a: 'A', b: 'B' }, { k: 'seg', a: 'A', b: 'C' }], ins: { k: 'regle', zero: B, vers: A, L: Math.ceil(c) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C'] }]);
  } },
  losange: { nom: 'Losange', mesures: (k) => [[4, 6], [3.5, 5], [4, 4.5], [3, 5], [4.5, 7]][k % 5], donnees: ([c, d]) => `Losange ABCD de côté ${v(c)} cm, diagonale BD = ${v(d)} cm`, fab: ([c, d]) => {
    const B = [0, 0], D = [d, 0], A = inter(B, D, c, c), C = [A[0], -A[1]];
    return construction({ A, B, C, D }, [
      { t: `Je trace la diagonale [BD] de ${v(d)} cm, en pointillés.`, voit: ['B', 'D'], tr: [{ k: 'seg', a: 'B', b: 'D', dash: true }], ins: { k: 'regle', zero: B, vers: D, L: Math.ceil(d) + 2, cote: -1 } },
      { t: `J’ouvre le compas à ${v(c)} cm. Je pique en B : un arc au-dessus, un arc au-dessous.`, voit: ['B', 'D'], tr: [arcVers(B, c, A, 18), arcVers(B, c, C, 18)], ins: { k: 'compas', p: B, m: A, h: c * 0.8 + 1 } },
      { t: 'Même ouverture : je pique en D et je trace deux arcs. Ils coupent les premiers en A et en C.', voit: ['A', 'B', 'C', 'D'], tr: [arcVers(D, c, A, 18), arcVers(D, c, C, 18)], ins: { k: 'compas', p: D, m: C, h: c * 0.8 + 1 } },
      { t: 'Je relie A, B, C et D. Les quatre côtés sont égaux : je les code.', voit: ['A', 'B', 'C', 'D'], tr: [{ k: 'poly', p: ['A', 'B', 'C', 'D'] }], ins: { k: 'regle', zero: B, vers: A, L: Math.ceil(c) + 2, cote: 1 } },
    ], [{ k: 'poly', p: ['A', 'B', 'C', 'D'] }, { k: 'seg', a: 'B', b: 'D', dash: true }, ...['A', 'B', 'C', 'D'].map((s, i, t) => ({ k: 'eg', a: s, b: t[(i + 1) % 4] }))]);
  } },
};
export const POLYGONES = Object.keys(POLY);
/** Images de la construction : une par pas, puis la figure codée. Exporté pour les tests. */
export function images(id, k = 0) {
  const P = POLY[id], m = P.mesures(k), C = P.fab(m), tous = Object.values(C.pts), ins = C.pas.map((p) => p.ins);
  const arcs = C.pas.flatMap((p) => p.tr).filter((e) => e.k === 'arc').flatMap((e) => [pol(e.o, e.r, e.a0), pol(e.o, e.r, e.a1), pol(e.o, e.r, (e.a0 + e.a1) / 2)]), Q = [...tous, ...arcs, ...ins.flatMap((e) => encombrement(e, (p) => p).flat())], X = Q.map((p) => p[0]), Y = Q.map((p) => p[1]), box = [Math.min(...X) - 1, Math.min(...Y) - 1, Math.max(...X) + 1, Math.max(...Y) + 1];
  const nets = (L) => L.map((e) => (e.k === 'arc' ? e : { ...e, c: undefined, w: undefined }));
  const F = []; let fait = [];
  for (const p of C.pas) {
    const pts = Object.fromEntries(p.voit.map((n) => [n, C.pts[n]]));
    F.push({ t: p.t, S: { t: 'plan', box, pts, els: [...nets(fait), ...p.tr.map((e) => (e.k === 'arc' ? { ...e, c: V } : { ...e, c: V, w: 1.7 })), p.ins], fs: 0.5 } });
    fait = [...fait, ...p.tr];
  }
  F.push({ t: 'La figure est terminée et codée.', S: { t: 'plan', box, pts: C.pts, els: [...fait.filter((e) => e.k === 'arc'), ...C.code], fs: 0.5 } });
  return { nom: P.nom, donnees: P.donnees(m), F, ins };
}

export function monterTracer(hote, { choix = 'carre' } = {}) {
  const S = { id: choix, k: 0, f: 0, auto: 0 }; let I = images(choix);
  hote.classList.add('dp', 'tp'); hote.innerHTML = `<div class="dp-choix chips" role="group" aria-label="Polygone">${POLYGONES.map((id) => `<button type="button" class="chip" data-s="${id}" aria-pressed="false">${POLY[id].nom}</button>`).join('')}</div>
    <div class="dp-vue tp-vue" tabindex="0" role="group" aria-label="Construction. Flèche droite ou Espace : étape suivante. Flèche gauche : étape précédente."></div>
    <div class="dp-cmd"><p class="tp-txt" aria-live="polite"></p>
      <div class="dp-btn"><button type="button" class="btn ghost" data-a="prec">← Étape</button><span class="stepno"></span><button type="button" class="btn" data-a="suiv">Étape →</button><button type="button" class="btn ghost" data-a="jeu">▶ Tout voir</button><button type="button" class="btn ghost" data-a="autre">Autres mesures</button><button type="button" class="btn ghost" data-a="fs" title="Plein écran">⛶</button></div></div>`;
  const $ = (q) => hote.querySelector(q), vue = $('.tp-vue');
  const dessine = () => {
    const x = I.F[S.f], n = I.F.length; vue.innerHTML = fig({ ...x.S, alt: `${I.donnees}. Étape ${S.f + 1} sur ${n}.` });
    $('.tp-txt').innerHTML = `<b>${md(I.donnees)}</b><br>${S.f < n - 1 ? `${S.f + 1}. ` : ''}${md(x.t)}`; $('.stepno').textContent = `${S.f + 1} / ${n}`;
    $('[data-a="prec"]').disabled = S.f === 0; $('[data-a="suiv"]').disabled = S.f === n - 1;
  };
  const stop = () => { clearInterval(S.auto); S.auto = 0; $('[data-a="jeu"]').textContent = '▶ Tout voir'; };
  const aller = (f) => { S.f = Math.max(0, Math.min(I.F.length - 1, f)); dessine(); };
  const choisir = (id) => { stop(); Object.assign(S, { id, k: 0, f: 0 }); I = images(id); hote.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === id))); dessine(); };
  const agir = (a) => {
    if (a === 'prec') { stop(); aller(S.f - 1); } else if (a === 'suiv') { stop(); aller(S.f + 1); }
    else if (a === 'autre') { stop(); S.k++; I = images(S.id, S.k); aller(0); }
    else if (a === 'jeu') { if (S.auto) { stop(); return; } if (S.f === I.F.length - 1) aller(0); $('[data-a="jeu"]').textContent = '⏸ Pause'; S.auto = setInterval(() => { if (!vue.isConnected || S.f >= I.F.length - 1) { stop(); return; } aller(S.f + 1); }, 2600); }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : (hote.closest('.deplier') || hote).requestFullscreen().catch(() => {}); }
  };
  hote.addEventListener('click', (e) => { const s = e.target.closest('[data-s]'), a = e.target.closest('[data-a]'); if (s) choisir(s.dataset.s); else if (a) agir(a.dataset.a); });
  vue.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); agir('suiv'); } else if (e.key === 'ArrowLeft') { e.preventDefault(); agir('prec'); } else if (e.key === 'Home') { e.preventDefault(); stop(); aller(0); } });
  choisir(choix);
  return { aller, choisir, etat: () => ({ ...S, n: I.F.length }) };
}
