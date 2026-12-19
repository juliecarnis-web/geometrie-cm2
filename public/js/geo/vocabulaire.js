// Chapitre 1 : nommer les objets d'une figure, mesurer, tracer. Les réponses acceptées sont calculées à partir des lignes de la figure.
/** Écritures justes d'un objet. lignes : [{ pts: points dans l'ordre, type: 'droite' | 'demi' (origine = premier point) | 'segment', nom: 'd' }]. */
export function ecritures(lignes, objet, origine = null) {
  const R = new Set();
  for (const l of lignes) {
    if (objet === 'droite' && l.type === 'droite' && l.nom) R.add(`(${l.nom.toUpperCase()})`);
    l.pts.forEach((a, i) => l.pts.forEach((b, j) => {
      if (i === j) return;
      if (objet === 'droite' && l.type === 'droite') R.add(`(${a}${b})`);
      if (objet === 'segment') R.add(`[${a}${b}]`);
      if (objet === 'demi' && (origine === null || a === origine) && (l.type === 'droite' || (l.type === 'demi' && j > i))) R.add(`[${a}${b})`);
    }));
  }
  return [...R];
}
export const alignements = (lignes) => lignes.filter((l) => l.pts.length > 2).map((l) => l.pts);
const ART = { droite: 'une droite', segment: 'un segment', demi: 'une demi-droite' };
/** Questions sur une figure : [{ q: 'droite' | 'segment' | 'demi' | 'milieu' | 'alignes', … }] */
export function nommer(figure, lignes, questions, { consigne = 'Observe la figure, puis nomme les éléments demandés.' } = {}) {
  const champs = questions.map((x, k) => {
    const id = `q${k}`;
    if (x.q === 'milieu') return { id, type: 'nom', objet: 'point', label: x.label, bons: [x.rep], rep: x.rep, msg: 'Le milieu partage le segment en deux parties égales : regarde le codage.' };
    if (x.q === 'alignes') return { id, type: 'alignes', label: x.label, groupes: [x.rep] };
    const bons = ecritures(lignes, x.q, x.o || null); return { id, type: 'nom', objet: x.q, label: x.label || `Nomme ${ART[x.q]}${x.o ? ` d’origine ${x.o}` : ''}.`, bons, rep: x.rep, msg: x.q === 'demi' && x.o ? `Je cherche une demi-droite qui part de ${x.o}.` : undefined };
  });
  return { consigne, figs: [figure], champs, indice: 'Parenthèses pour une droite, crochets pour un segment, un seul crochet pour une demi-droite.',
    etapes: [{ titre: 'J’observe la figure', vues: [[figure]] }, { titre: 'Je nomme avec la bonne notation', vues: [[...questions.map((x, k) => { const c = champs[k]; return `${c.label} ${c.type === 'alignes' ? `Les points **${x.rep.join(', ')}**.` : `**${x.rep}**${c.bons.length > 2 && x.q !== 'milieu' ? ' (d’autres réponses sont justes)' : ''}`}`; })]] }] };
}
/** Lire une longueur prélevée au compas : une pointe sur le 0, l'autre sur la mesure. */
export function lireCompas(L, a = 'A', b = 'B') {
  const seg = { t: 'plan', box: [0, 0, 10, 1.6], pts: { [a]: [1.5, 0.5], [b]: [1.5 + L, 0.5] }, els: [{ k: 'seg', a, b }], lab: { [a]: 'n', [b]: 'n' } }, r = { t: 'plan', box: [0, 0, 10, 2.2 + Math.max(2.6, L * 0.8)], els: [{ k: 'regle', zero: [1, 1.4], vers: [9, 1.4], L: 8 }, { k: 'compas', p: [1, 1.4], m: [1 + L, 1.4], h: Math.max(2.6, L * 0.8) }], alt: `Le compas posé sur la règle graduée` };
  const t = String(L).replace('.', ',');
  return { consigne: `J’ai prélevé la longueur du segment [${a}${b}] au compas. Quelle est sa mesure ?`, figs: [seg, r], indice: 'Une pointe est sur le 0. Je lis la mesure à l’autre pointe.', champs: [{ id: 'm', type: 'mesure', label: `${a}${b} =`, rep: L, pieges: [[L + 1, 'La première pointe est sur le 0, pas sur le 1.'], ...(L % 1 ? [[Math.floor(L), 'Regarde aussi les petites graduations entre les nombres.'], [Math.ceil(L), 'Regarde aussi les petites graduations entre les nombres.']] : [])] }],
    etapes: [{ titre: 'J’ouvre le compas', vues: [[{ ...seg, box: [0, -0.6, 10, 1.4 + Math.max(2.6, L * 0.8)], els: [...seg.els, { k: 'compas', p: a, m: b, h: Math.max(2.6, L * 0.8) }], lab: { [a]: 's', [b]: 's' } }, `J’ouvre le compas de ${a} jusqu’à ${b} pour prélever ${a}${b}.`]] }, { titre: 'Je lis sur la règle', vues: [[r, 'Sans changer l’ouverture, je place une pointe sur le 0 d’une règle et je lis la mesure à l’autre pointe.']] }, { titre: 'J’écris la mesure', vues: [[{ rep: `${a}${b} = **${t} cm**` }, 'Pour une longueur, j’écris un nombre et une unité.']] }] };
}
/** Construire un segment de longueur L et son milieu. */
export function segmentMilieu(L) {
  const A = [2, 1.4], B = [2 + L, 1.4], M = [2 + L / 2, 1.4], box = [0.4, 0, 3.6 + L + 2, 4.9], f = (pts, els, o = {}) => ({ t: 'plan', box, pts, els, ...o }), g = { k: 'regle', zero: A, vers: B, L: 8 }, m = String(L / 2).replace('.', ',');
  const juste = f({ A, B, M }, [{ k: 'seg', a: 'A', b: 'B' }, { k: 'eg', a: 'A', b: 'M', n: 2 }, { k: 'eg', a: 'M', b: 'B', n: 2 }], { box: [0.4, 0, 3.6 + L, 2.6], lab: { A: 'n', B: 'n', M: 'n' } });
  return { consigne: `Trace un segment [AB] de ${L} cm. Place M, le milieu de [AB].`, indice: `La moitié de ${L} cm, c’est ${m} cm.`, champs: [], juste,
    etapes: [
      { titre: 'Je trace le segment', vues: [[f({ A }, [g]), `Je place le point A, puis je pose la règle : le 0 est sur A.`], [f({ A, B }, [{ k: 'seg', a: 'A', b: 'B' }, g, { k: 'crayon', p: B }], { lab: { B: 'n' } }), `Je trace jusqu’à ${L}. Je place le point B : [AB] mesure ${L} cm.`]] },
      { titre: 'Je place le milieu', vues: [[`${L} ÷ 2 = ${m}. Le milieu est à ${m} cm de A.`, f({ A, B, M }, [{ k: 'seg', a: 'A', b: 'B' }, g, { k: 'crayon', p: M }])]] },
      { titre: 'Je vérifie au compas', vues: [[f({ A, B, M }, [{ k: 'seg', a: 'A', b: 'B' }, { k: 'compas', p: 'M', m: 'A' }]), 'J’ouvre le compas de M jusqu’à A.'], [f({ A, B, M }, [{ k: 'seg', a: 'A', b: 'B' }, { k: 'compas', p: 'M', m: 'B' }]), 'Sans changer l’ouverture, je vérifie que l’autre pointe tombe sur B.']] },
      { titre: 'Je code et je nomme', vues: [[juste, { rep: 'M est le milieu de [AB] : AM = MB.' }]] },
    ] };
}
/** Tracer la perpendiculaire à (d) passant par A. */
export function angleDroit() {
  const box = [0, 0, 10, 7], A = [4, 1.6], E = [4, 5.4], d = { k: 'droite', a: [0.5, 1.6], b: [9, 1.6], nom: '(d)', bout: 0.94 }, f = (els, pts = { A }, lab = { A: 's' }) => ({ t: 'plan', box, pts, els: [d, ...els], lab }), eq = { k: 'equerre', s: A, vers: [9, 1.6], cote: -1, l1: 3.2, l2: 4.6 };
  const juste = f([{ k: 'droite', a: A, b: E, nom: '(e)', bout: 0.9 }, { k: 'droit', s: A, a: [9, 1.6], b: E }], { A }, { A: 'so' });
  return { consigne: 'Trace une droite (d). Place un point A sur (d). Trace la droite (e), perpendiculaire à (d) et passant par A.', indice: 'Pour tracer un angle droit, j’utilise l’équerre.', champs: [], juste,
    etapes: [
      { titre: 'Je trace une droite', vues: [[f([{ k: 'regle', zero: [1, 1.6], vers: [9, 1.6], L: 8, libre: true }], {}), 'Je trace la droite (d) à la règle.'], [f([]), 'Je place le point A sur (d).']] },
      { titre: 'Je pose l’équerre', vues: [[f([eq]), 'Je pose un côté de l’angle droit de l’équerre sur la droite (d), et le sommet de l’angle droit sur A.']] },
      { titre: 'Je trace', vues: [[f([eq, { k: 'seg', a: A, b: E, c: '#3f7f1f' }, { k: 'crayon', p: E }]), 'Je trace le long de l’autre côté de l’angle droit, puis je prolonge avec la règle.']] },
      { titre: 'Je code', vues: [[juste, { rep: 'L’angle est droit : (d) ⊥ (e).' }]] },
    ] };
}
/** Exercice à tracer : même construction, puis comparaison avec la figure juste. */
export const aTracer = (P, controle) => ({ consigne: P.consigne, indice: P.indice, figs: [], champs: [], etapes: P.etapes, trace: { juste: [P.juste], controle } });
/** « Clique sur … » : bons = identifiants acceptés (p:A pour le point A). */
export function cliquer(figure, consigne, bons, txt, msg, indice, justification, colore = {}) {
  const q = { ...figure, els: figure.els.map((e) => (colore[e.id] ? { ...e, c: '#3f7f1f', w: 1.7 } : e)), cpt: Object.fromEntries(bons.filter((b) => b.startsWith('p:')).map((b) => [b.slice(2), '#3f7f1f'])) };
  return { consigne, indice, champs: [{ id: 'c', type: 'cible', label: 'Ma réponse', fig: figure, bons, txt, msg, nomme: (v) => (v.startsWith('p:') ? `le point ${v.slice(2)}` : figure.els.find((e) => e.id === v)?.dit) }], etapes: [{ titre: 'Je me rappelle', vues: [[indice]] }, { titre: 'Je montre sur la figure', vues: [[q, justification]] }] };
}
