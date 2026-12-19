// Ressources : les liens des vignettes d'ouverture de chaque chapitre du manuel « Dans mon cahier – Géométrie et espace ».
// Paramètres de suivi retirés (?si=…, utm_source=…). Titres : d'après les vignettes du manuel ou l'adresse de la page (à vérifier, README).
export const TYPES = { video: { ico: '🎬', label: 'Vidéo' }, site: { ico: '🧩', label: 'À manipuler en ligne' } };
const L = (notion, type, titre, url) => ({ notion: String(notion), type, titre, url, source: /youtu/.test(url) ? 'YouTube' : new URL(url).hostname.replace(/^www\./, '') });
const GEO = [['GeoGebra : solides et patrons', 'https://www.geogebra.org/m/WBQexSFJ'], ['GeoGebra : géométrie', 'https://www.geogebra.org/classic#geometry']]; // les deux vignettes présentes à chaque chapitre du manuel
export const RESSOURCES = [
  L(0, 'video', 'Les solides', 'https://youtu.be/gFpJUZKnILE'), ...GEO.map(([t, u]) => L(0, 'site', t, u)),
  L(1, 'video', 'Géométrie, vocabulaire n° 1 : le plan, les points, l’alignement', 'https://youtu.be/MKWmKm98beM'), ...GEO.map(([t, u]) => L(1, 'site', t, u)),
  L(2, 'video', 'Se repérer sur un plan (Maître Lucas)', 'https://youtu.be/ThTYsi3fgTA'), ...GEO.map(([t, u]) => L(2, 'site', t, u)),
  L(3, 'video', 'La symétrie', 'https://youtu.be/ZzOoIZWYxog'), ...GEO.map(([t, u]) => L(3, 'site', t, u)),
  L(4, 'video', 'Décrire et construire des figures complexes (Pass Education)', 'https://youtu.be/yMdEI35Nyrs'), ...GEO.map(([t, u]) => L(4, 'site', t, u)),
  L(5, 'video', 'Les polygones (Maître Lucas)', 'https://youtu.be/gOjOVfrw1NQ'), ...GEO.map(([t, u]) => L(5, 'site', t, u)),
  L(6, 'video', 'Géométrie, vocabulaire n° 5 : le cercle', 'https://youtu.be/4XdZIPyQhig'), ...GEO.map(([t, u]) => L(6, 'site', t, u)),
  L(7, 'video', 'Les angles', 'https://youtu.be/6ex5FU7sZWQ'), ...GEO.map(([t, u]) => L(7, 'site', t, u)),
  L(8, 'video', 'Rédiger un programme de construction (Pass Education)', 'https://youtu.be/t_t9XD6km_A'), ...GEO.map(([t, u]) => L(8, 'site', t, u)),
];
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function resLink(r) {
  const t = TYPES[r.type];
  return `<li><a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span class="res-ico" aria-hidden="true">${t.ico}</span>
    <span class="res-t">${esc(r.titre)}<small>${t.label} · ${r.source}</small></span><span class="res-go" aria-hidden="true">↗</span><span class="sr-only"> (nouvel onglet)</span></a></li>`;
}
export function resGroupsHtml(NOTIONS, ids = null) {
  return NOTIONS.filter((n) => !ids || ids.includes(n.id)).map((n) => [n, RESSOURCES.filter((r) => r.notion === n.id)]).filter(([, l]) => l.length)
    .map(([n, l]) => `<details class="res-group"${ids ? ' open' : ''}><summary><b>${n.n}</b> ${esc(n.title)} <small>(${l.length})</small></summary><ul class="res-list">${l.map(resLink).join('')}</ul></details>`).join('');
}
