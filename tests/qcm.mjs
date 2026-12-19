// QCM de révision : 40 questions par chapitre, 4 propositions distinctes, une seule juste (recorrigée par la correction de l'exercice), « À retenir » non vide,
// tous les mots du vocabulaire de chaque leçon présents dans les questions rédigées.
import { QCM, buildQ, MOTS_CLES } from '../public/js/content/qcm.js';
import { CHAMPS } from '../public/js/geo/champs.js';
import { NOTIONS } from '../public/js/content/notions.js';

let n = 0, err = 0;
const ok = (c, m) => { n++; if (!c) { err++; if (err < 40) console.error('✗', m); } };
const GRAINES = Number(process.env.GRAINES || 25);
for (const N of NOTIONS) {
  const L = QCM[N.id]; ok(L && L.length === 40, `ch${N.id} : 40 questions`);
  const k = (x) => L.filter((it) => it.kind === x).length;
  ok(k('figures') === 20 && k('vocab') + k('proprietes') + k('methode') === 20, `ch${N.id} : 20 rédigées + 20 figures`);
  const txt = L.filter((it) => !it.gen).map((it) => `${it.q} ${it.choix.join(' ')} ${it.why}`).join(' ').toLowerCase();
  for (const m of MOTS_CLES[N.id]) ok(txt.includes(m.toLowerCase()), `ch${N.id} : mot-clé « ${m} » absent`);
  const vus = new Set();
  for (const it of L) {
    for (let g = 1; g <= (it.gen ? GRAINES : 1); g++) {
      const Q = buildQ(it, g * 37 + 1);
      ok(Q.choix.length === 4, `${it.n} : 4 propositions`);
      const cle = Q.choix.map((c) => (typeof c === 'object' ? JSON.stringify(c) : c.toLowerCase()));
      ok(new Set(cle).size === 4, `${it.n} (${g}) : propositions distinctes ${cle.join(' | ').slice(0, 200)}`);
      ok(typeof Q.why === 'string' && Q.why.trim().length > 10, `${it.n} : « À retenir » vide`);
      ok(typeof Q.q === 'string' && Q.q.trim().length > 8 && !/undefined|null|NaN/.test(Q.q + Q.why + cle.join()), `${it.n} : énoncé`);
      if (it.gen) {
        const R = Q.vals.map((v) => CHAMPS[Q.c.type].verifier(Q.P, Q.c, v));
        ok(R[0].ok === true, `${it.n} (${g}) : la bonne proposition est refusée (${Q.choix[0]})`);
        ok(R.slice(1).every((r) => !r.ok), `${it.n} (${g}) : une autre proposition est acceptée ${JSON.stringify(Q.choix.slice(1)).slice(0, 160)} (${Q.c.type})`);
        vus.add(JSON.stringify([it.n, Q.choix]));
      } else ok(g === 1 && !/^\s|\s$/.test(Q.q), `${it.n} : espaces`);
    }
  }
  ok(vus.size > 20 * GRAINES * 0.5, `ch${N.id} : les figures changent d'un QCM à l'autre (${vus.size})`);
}
console.log(err ? `✗ ${err} erreur(s) sur ${n} vérifications` : `✓ QCM : ${n} vérifications`); process.exit(err ? 1 : 0);
