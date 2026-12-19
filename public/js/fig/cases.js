// Plan quadrillé (cases A1…L10) et symboles. Fiche : { t: 'cases', cols, rows, syms: [[symbole, 'C3'], …], chemin: { dep: 'B2', f: '>>^^' }, jeu, sel, marque: ['F7'] }
const r = (v) => Math.round(v * 100) / 100;
export const DIRS = { '>': [1, 0], '<': [-1, 0], '^': [0, 1], v: [0, -1] };
export const SENS = { '>': 'à droite', '<': 'à gauche', '^': 'vers le haut', v: 'vers le bas' };
export const COULF = { '>': '#d32f2f', '<': '#1c62b9', '^': '#3f7f1f', v: '#c65a00' };
export const lettre = (c) => String.fromCharCode(65 + c);
export const nomCase = (c, l) => `${lettre(c)}${l}`;
export const xy = (s) => [s.charCodeAt(0) - 65, Number(s.slice(1))];
/** Cases traversées, départ compris. */
export function suivre(dep, f) { let [c, l] = xy(dep); return [dep, ...[...f].map((k) => { c += DIRS[k][0]; l += DIRS[k][1]; return nomCase(c, l); })]; }
export const dansPlan = (s, cols, rows) => { const [c, l] = xy(s); return c >= 0 && c < cols && l >= 1 && l <= rows; };
/** Trajet réalisable à la règle sur le cahier : il reste dans le plan, ne repasse jamais par une case (donc aucun demi-tour) et ne traverse pas un symbole interdit. */
export function realisable(dep, f, { cols, rows }, interdits = []) { const C = suivre(dep, f); return C.every((c) => dansPlan(c, cols, rows)) && new Set(C).size === C.length && !C.some((c) => interdits.includes(c)); }
const etoile = (n, a, b, d = -90) => Array.from({ length: n * 2 }, (_, i) => { const R = i % 2 ? b : a, t = ((d + (180 * i) / n) * Math.PI) / 180; return `${r(R * Math.cos(t))},${r(R * Math.sin(t))}`; }).join(' '), poly = (n, a, d = -90) => Array.from({ length: n }, (_, i) => { const t = ((d + (360 * i) / n) * Math.PI) / 180; return `${r(a * Math.cos(t))},${r(a * Math.sin(t))}`; }).join(' ');
const F = {
  etoile: `<polygon points="${etoile(5, 11, 4.6)}"/>`, rond: '<circle r="8.5"/>', triangle: `<polygon points="${poly(3, 10.5)}" transform="translate(0 2)"/>`, losange: '<path d="M0-11 8 0 0 11-8 0Z"/>', carre: '<rect x="-8" y="-8" width="16" height="16"/>',
  coeur: '<path d="M0 9.5C-14-1-9-11-4-9.5-1.5-9 0-6 0-5 0-6 1.5-9 4-9.5 9-11 14-1 0 9.5Z"/>', soleil: `<circle r="5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0-7V-11" stroke="currentColor" stroke-width="2" transform="rotate(${45 * i})"/>`).join('')}`,
  pentagone: `<polygon points="${poly(5, 10)}"/>`, hexagone: `<polygon points="${poly(6, 10)}"/>`, drapeau: '<path d="M-7-11V11M-7-10C-2-13 2-7 8-10V1C2 4-2-2-7 1Z" stroke="currentColor" stroke-width="2"/>', pion: '<circle cy="-6" r="4.5"/><path d="M-2-3C-1 3-6 5-6 10H6C6 5 1 3 2-3Z"/>', depart: '<circle cy="-6" r="4.5"/><path d="M-2-3C-1 3-6 5-6 10H6C6 5 1 3 2-3Z"/>',
};
export const SYMB = { etoile: ['étoile', '#a67c00', 'une'], rond: ['rond', '#1c1c1c', 'un'], triangle: ['triangle', '#1c62b9', 'un'], losange: ['losange', '#6a3fa0', 'un'], carre: ['carré', '#1c1c1c', 'un'], coeur: ['cœur', '#c2185b', 'un'], soleil: ['soleil', '#c65a00', 'un'], pentagone: ['pentagone', '#3f7f1f', 'un'], hexagone: ['hexagone', '#1c1c1c', 'un'], drapeau: ['drapeau', '#c65a00', 'un'], pion: ['point de départ', '#d32f2f', 'le'], depart: ['point de départ', '#d32f2f', 'le'] };
export const symSvg = (s) => `<svg class="sym" viewBox="-13 -13 26 26" role="img" aria-label="${SYMB[s][0]}" style="color:${SYMB[s][1]}" fill="currentColor">${F[s]}</svg>`;
export const flecheSvg = (k) => `<svg class="fl" viewBox="-12 -12 24 24" role="img" aria-label="${SENS[k]}" style="color:${COULF[k]}"><path d="M-9 0H4M0-6 8 0 0 6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${{ '>': 0, v: 90, '<': 180, '^': -90 }[k]})"/></svg>`;
export const flechesHtml = (f, vide = '…') => `<span class="fleches">${[...f].map(flecheSvg).join('') || vide}</span>`;
export function casesSvg(S) {
  const c0 = S.cols, l0 = S.rows, K = 40, g = 34, W = g + c0 * K + 4, H = g + l0 * K + 4, X = (c) => g + c * K, Y = (l) => g + (l0 - l) * K, cx = (s) => [X(xy(s)[0]) + K / 2, Y(xy(s)[1]) + K / 2], o = [];
  for (const m of S.marque || []) { const [a, b] = xy(m); o.push(`<rect x="${X(a)}" y="${Y(b)}" width="${K}" height="${K}" fill="#dcefcf"/>`); }
  for (const m of S.noir || []) { const [a, b] = xy(m); o.push(`<rect x="${X(a)}" y="${Y(b)}" width="${K}" height="${K}" fill="#8b8f99"/><path d="M${X(a) + 10} ${Y(b) + 10}l20 20M${X(a) + 30} ${Y(b) + 10}l-20 20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`); }
  let d = ''; for (let c = 0; c <= c0; c++) d += `M${X(c)} ${g}V${g + l0 * K}`; for (let l = 0; l <= l0; l++) d += `M${g} ${Y(l)}H${X(c0)}`;
  o.push(`<path d="${d}" stroke="#8b8f99" stroke-width="1.4" fill="none"/>`);
  for (let c = 0; c < c0; c++) o.push(`<text x="${X(c) + K / 2}" y="${g - 9}" text-anchor="middle">${lettre(c)}</text>`); for (let l = 1; l <= l0; l++) o.push(`<text x="${g - 8}" y="${Y(l) + K / 2 + 7}" text-anchor="end">${l}</text>`);
  if (S.chemin) { const C = suivre(S.chemin.dep, S.chemin.f); [...S.chemin.f].forEach((k, i) => { const [a, b] = cx(C[i]), [p, q] = cx(C[i + 1]), der = i === S.chemin.f.length - 1, n = der ? 0.74 : 1; o.push(`<path d="M${a} ${b}L${r(a + (p - a) * n)} ${r(b + (q - b) * n)}" stroke="${COULF[k]}" stroke-width="4" stroke-linecap="round"/><path d="M-5-6 4 0-5 6" transform="translate(${r(a + (p - a) * (der ? 0.66 : 0.58))} ${r(b + (q - b) * (der ? 0.66 : 0.58))}) rotate(${{ '>': 0, v: 90, '<': 180, '^': -90 }[k]})" fill="none" stroke="${COULF[k]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`); }); }
  for (const [s, c] of S.syms || []) { const [a, b] = cx(c); o.push(`<g transform="translate(${a} ${b}) scale(1.22)" fill="currentColor" style="color:${SYMB[s][1]}"><title>${SYMB[s][0]}</title>${S.chemin ? '<circle r="12" fill="#fff" fill-opacity=".85"/>' : ''}${F[s]}</g>`); }
  if (S.jeu) for (let l = l0; l >= 1; l--) for (let c = 0; c < c0; c++) { const n = nomCase(c, l); o.push(`<g class="cib${S.sel === n ? ' sel' : ''}" data-cib="${n}" role="button" tabindex="${S.sel ? (S.sel === n ? 0 : -1) : n === `A${l0}` ? 0 : -1}" aria-pressed="${S.sel === n}" aria-label="case ${n}"><rect class="plein" x="${X(c)}" y="${Y(l)}" width="${K}" height="${K}"/></g>`); }
  return `<svg class="fsvg cas${S.jeu ? ' jeu' : ''}" data-ap='${JSON.stringify({ o: [g, g + l0 * K], k: K, g: 1, p: [], s: [], u: 'carreau' })}' viewBox="0 0 ${W} ${H}" style="--u:${r(W / 46)};--r:${r(H / W)}" role="img" aria-label="Plan quadrillé, colonnes A à ${lettre(c0 - 1)}, lignes 1 à ${l0}${(S.syms || []).map(([s, c]) => `, ${SYMB[s][0]} en ${c}`).join('')}" xmlns="http://www.w3.org/2000/svg">${o.join('')}</svg>`;
}
