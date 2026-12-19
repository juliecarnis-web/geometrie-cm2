// Module « Tracer un polygone » : chaque construction, avec 5 jeux de mesures, est exacte et lisible.
import { images, POLYGONES } from '../public/js/geo/tracerpoly.js';
import { fig } from '../public/js/fig/index.js';
const ko = []; let nb = 0; const ok = (m, c, x = '') => { nb++; if (!c) ko.push(`${m} ${x}`); };
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), num = (s) => [...s.matchAll(/(\d+(?:,\d+)?) cm/g)].map((m) => Number(m[1].replace(',', '.')));
for (const id of POLYGONES) for (let k = 0; k < 5; k++) {
  const I = images(id, k), fin = I.F.at(-1).S, P = fin.pts, n = `${id} ${k}`;
  ok(`${n} au moins 4 images`, I.F.length >= 4); ok(`${n} chaque étape a un instrument`, I.ins.every((e) => ['regle', 'equerre', 'compas'].includes(e.k)));
  ok(`${n} règle, équerre ou compas utilisés`, new Set(I.ins.map((e) => e.k)).size >= 2);
  for (const [i, x] of I.F.entries()) { let c = []; const h = fig({ ...x.S, controle: (z) => { c = z; } }); ok(`${n} image ${i + 1} valide`, !/NaN|undefined|Infinity/.test(h)); ok(`${n} image ${i + 1} noms lisibles`, !c.length, String(c)); ok(`${n} texte`, x.t.length > 15 && !/'/.test(x.t)); }
  for (const x of I.F) for (const e of x.S.els) if (e.k === 'arc') { const cible = Object.values(P).filter((p) => Math.abs(d(p, e.o) - e.r) < 1e-9); ok(`${n} chaque arc passe par un sommet`, cible.length >= 1); }
  for (const e of fin.els) { if (e.k === 'droit') { const [s, a, b] = [P[e.s], P[e.a], P[e.b]]; ok(`${n} angle droit exact`, Math.abs((a[0] - s[0]) * (b[0] - s[0]) + (a[1] - s[1]) * (b[1] - s[1])) < 1e-9); } }
  const g = {}; for (const e of fin.els.filter((e) => e.k === 'eg')) (g[e.n || 1] ??= []).push(d(P[e.a], P[e.b])); for (const l of Object.values(g)) ok(`${n} longueurs codées égales`, l.every((x) => Math.abs(x - l[0]) < 1e-9));
  const L = num(I.donnees), cotes = Object.keys(P).flatMap((a, i, t) => t.slice(i + 1).map((b) => d(P[a], P[b])));
  ok(`${n} chaque mesure annoncée est sur la figure`, L.every((m) => cotes.some((c) => Math.abs(c - m) < 1e-9)), `${I.donnees}`);
  ok(`${n} la figure tient sur une page de cahier`, fin.box[2] - fin.box[0] < 14 && fin.box[3] - fin.box[1] < 14);
}
console.log(ko.length ? `✗ ${ko.length} échec(s) sur ${nb}\n${[...new Set(ko)].slice(0, 25).join('\n')}` : `✓ Tracer un polygone : ${nb} vérifications réussies`); process.exit(ko.length ? 1 : 0);
