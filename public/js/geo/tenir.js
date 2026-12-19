// En classe : ajuste un contenu à sa carte, sans défilement (repris de Numération CM2).
// Géométrie : on cherche pour chaque version le plus grand agrandissement qui tient dans la carte, puis on vérifie que les figures y sont assez grandes ;
// on garde la version où les figures sont les plus grandes (le texte n'a pas besoin de dépasser 1,5 fois sa taille).
// Si rien ne tient au zoom 1, on resserre un peu, sans qu'aucun texte passe sous 16 px.
/** Plus petite taille de texte (hors figures), en px, au zoom 1. */
function plusPetit(d) { let mn = 99; d.querySelectorAll('*').forEach((e) => { if (e.closest('svg') || !e.getClientRects().length || !(e.tagName === 'INPUT' || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))) return; mn = Math.min(mn, parseFloat(getComputedStyle(e).fontSize)); }); return mn; }
/** Plus grand agrandissement sans défilement. versions : contenus du plus complet au plus resserré. */
export function tenir(box, versions, max0 = 3) {
  const max = max0 * Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080)); // très grand écran : on agrandit davantage
  const tel = innerWidth < 700, f = tel ? 0.8 : 1; // téléphone : dessins un peu plus petits, et la carte peut défiler
  const deborde = () => box.firstElementChild.getBoundingClientRect().height > box.getBoundingClientRect().height + 0.5 || box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1 || [...box.querySelectorAll('.tn-wrap')].some((w) => w.scrollWidth > w.clientWidth + 1);
  // figures assez grandes : vignettes à choisir d'au moins 72 px ; figure principale à l'échelle de la carte
  const petit = () => [...box.querySelectorAll('.fsvg')].some((g) => { const v = g.viewBox.baseVal.width, b = g.getBoundingClientRect(); if (g.closest('.fgb')) return Math.max(b.width, b.height) < f * 72 || b.height < 34; if (g.closest('.qrep, .qret, .figs')) return Math.max(b.width, b.height) < f * 120 || b.height < 60; return b.width < f * 0.55 * Math.min(v, 380) || Math.max(b.width, b.height) < f * 0.25 * Math.min(box.clientWidth, 1.3 * box.clientHeight); });
  const poser = (v) => { const d = box.firstElementChild; if (d.dataset.v !== v.cle) { d.dataset.v = v.cle; if (v.html !== undefined) d.innerHTML = v.html; d.className = `tin2 ${v.cls || ''}`; } return d; };
  let best = null;
  for (const v of versions) {
    const d = poser(v); let lo = 1; d.style.zoom = 1;
    if (deborde()) { lo = 16 / plusPetit(d); if (lo >= 0.995) continue; d.style.zoom = lo; if (deborde()) continue; }
    let hi = max; while (hi - lo > 0.02) { const m = (lo + hi) / 2; d.style.zoom = m; if (deborde()) hi = m; else lo = m; }
    d.style.zoom = lo; if (petit()) continue;
    // la meilleure version : des figures grandes d'abord ; un texte plus grand que 1,5 fois sa taille n'apporte plus rien
    const B = box.clientWidth * box.clientHeight, fa = [...box.querySelectorAll('.fsvg')].reduce((t, g) => { const b = g.getBoundingClientRect(); return t + (b.width * b.height) / B; }, 0), sc = Math.min(lo, 1.5) + 1.5 * fa;
    if (!best || sc > best.sc + (/cote/.test(v.cls || '') ? 0.15 : 0.05)) best = { z: lo, v, sc };
  }
  const d = poser(best ? best.v : (tel && versions.filter((v) => !/cote|cols/.test(v.cls || '')).at(-1)) || versions[versions.length - 1]); d.style.zoom = best ? best.z : 1;
  box.classList.toggle('trop', !best);
  return !!best;
}
