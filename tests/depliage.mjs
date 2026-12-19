// Module « Déplier un solide » : la feuille reste rigide et d'un seul tenant pendant tout le mouvement, et finit à plat sans superposition.
import { preparer, arbreDepart, autreArbre, deplie, chevauche, depliageSvg, COTES } from '../public/js/fig/depliage.js';
import { SOLIDES } from '../public/js/geo/deplier.js';
let nb = 0; const ko = [], ok = (n, c) => { nb++; if (!c) ko.push(n); }, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
let g = 7; const hasard = () => ((g = (g * 16807) % 2147483647) / 2147483647);
for (const [id, , S] of SOLIDES) {
  if (id === 'boule') continue; const G = preparer(S), essais = G.rond ? 1 : 25, vus = new Set();
  for (let e = 0; e < essais; e++) {
    const T = e ? autreArbre(G, hasard) : arbreDepart(G); vus.add(JSON.stringify(T)); ok(`${id} : chaque face dépliée une fois`, T.length === G.F.length - 1 && new Set(T.map((x) => x[1])).size === T.length);
    for (const t of [0, 0.2, 0.5, 0.8, 1]) {
      const P = deplie(G, T, t); G.F.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % f.length]; ok(`${id} t=${t} : côtés rigides`, Math.abs(d(P[i][k], P[i][(k + 1) % f.length]) - d(G.S[a], G.S[b])) < 1e-6); if (!t) ok(`${id} : fermé, chaque sommet à sa place`, d(P[i][k], G.S[a]) < 1e-9); }));
      for (const [a, b] of T) for (const x of G.F[a].filter((y) => G.F[b].includes(y))) ok(`${id} t=${t} : les faces voisines restent attachées`, d(P[a][G.F[a].indexOf(x)], P[b][G.F[b].indexOf(x)]) < 1e-6);
      ok(`${id} dessin`, !/NaN/.test(depliageSvg(G, T, t)));
    }
    const P = deplie(G, T, 1), y = P[0][0][1]; ok(`${id} : à plat`, P.flat().every((p) => Math.abs(p[1] - y) < 1e-6)); ok(`${id} : rien ne se superpose`, !chevauche(P.map((f) => f.map((p) => [p[0], p[2]]))));
  }
  if (!G.rond) ok(`${id} : plusieurs patrons`, vus.size > 5);
  if (id === 'cylindre') { const P = deplie(G, arbreDepart(G), 1).slice(2).flat().map((p) => [p[0], p[2]]), L = Math.max(...P.flatMap((a) => P.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))), tour = 2 * COTES * S.dim[0] * Math.sin(Math.PI / COTES); ok('cylindre : longueur du rectangle = tour du disque', Math.abs(L - Math.hypot(tour, S.dim[1])) < 1e-6); }
}
console.log(ko.length ? `✗ ${ko.length} échec(s) sur ${nb}\n${[...new Set(ko)].slice(0, 20).join('\n')}` : `✓ Dépliage : ${nb} vérifications réussies`); process.exit(ko.length ? 1 : 0);
