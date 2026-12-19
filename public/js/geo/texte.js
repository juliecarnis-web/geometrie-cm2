// Texte : typographie française et petit balisage (même principe que Numération CM2).
import { symSvg, flecheSvg, SYMB } from '../fig/cases.js';
export const NBSP = ' ';
export const NNBSP = ' ';
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Apostrophe courbe, espaces insécables (? ! : ; « »), milliers, signes d'opération. */
export function typo(s) {
  return String(s).replace(/'/g, '’')
    .replace(/ ([?!;»]|:(?=\s|$|\*|=))/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`).replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NNBSP}`)
    .replace(/ → /g, `${NBSP}→${NBSP}`).replace(/ ([×÷=])/g, `${NBSP}$1`).replace(/× /g, `×${NBSP}`);
}
/** Balisage : **gras**, ==rouge==, :etoile: (symbole), :>: :<: :^: :v: (flèches), ^ABC^ (angle). */
const ORD = { e: 'ᵉ', re: 'ʳᵉ', er: 'ᵉʳ' };
export const angleHtml = (t) => `<span class="ang" role="img" aria-label="angle ${t}"><i aria-hidden="true"></i>${t}</span>`;
export const md = (s) => typo(esc(s)).replace(/(\d)(re|er|e)(?![\wÀ-ÿ])/g, (m, n, e) => n + ORD[e]).replace(/([\wÀ-ÿ]+(?:-t)?-(?:ils?|elles?|on))(?![\wÀ-ÿ-])/g, '<span class="nb">$1</span>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<b class="rouge">$1</b>')
  .replace(/\^([A-Z]{3})\^/g, (m, t) => angleHtml(t)).replace(/:(&gt;|&lt;|\^|v):/g, (m, f) => flecheSvg({ '&gt;': '>', '&lt;': '<' }[f] || f)).replace(/:([a-z]+):/g, (m, n) => (SYMB[n] ? symSvg(n) : m))
  .replace(/(<svg class="fl"(?:(?!<\/svg>).)*<\/svg>)([\u00a0 ]×[\u00a0 ]\d+)/g, '<span class="nb">$1$2</span>').replace(/(\d) (cm|mm|carreaux?|cases?)(?![\wÀ-ÿ])/g, `$1${NBSP}$2`);
/** Adresse d'une image (dans l'aperçu en un seul fichier, l'image est incluse : globalThis.__IMG). */
export const imgSrc = (f) => globalThis.__IMG?.[f] || `assets/img/${f}`;
/** Lit une mesure ou un nombre (« 4,5 », « 4.5 cm », « 12 »). null si illisible. */
export function lireNombre(s) { const t = String(s ?? '').replace(/\s|cm|°/g, '').replace(',', '.'); return /^\d{1,4}(\.\d{1,2})?$/.test(t) ? Number(t) : null; }
export const nombre = (v) => String(v).replace('.', ',');
/** Texte en cursive (titres, consignes) : espace des milliers plus large, l'espace fine se voit à peine dans Playwrite. */
export const curs = (s) => String(s).replace(/ /g, NBSP);
