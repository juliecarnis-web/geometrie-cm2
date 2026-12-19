// Une figure = une fiche { t, … }. Le même rendu sert partout : leçons, exemples guidés, exercices, corrections, QCM, TNI, fiches, BEX.
import { planSvg } from './plan.js';
import { solideSvg } from './solide.js';
import { patronSvg } from './patron.js';
import { casesSvg, flechesHtml } from './cases.js';

export function fig(S) {
  switch (S.t) {
    case 'plan': return planSvg(S);
    case 'solide': return solideSvg(S);
    case 'patron': return patronSvg(S);
    case 'cases': return casesSvg(S);
    case 'fleches': return `<p class="fl-cadre">${flechesHtml(S.f)}</p>`;
    default: throw new Error(`figure inconnue : ${S.t}`);
  }
}
