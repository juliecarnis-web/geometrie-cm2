// Géométrie exacte (coordonnées, y vers le haut). Sert au dessin, aux générateurs et aux vérifications.
export const EPS = 1e-9;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
export const norme = (a) => Math.hypot(a[0], a[1]);
export const dist = (a, b) => norme(sub(a, b));
export const unit = (a) => mul(a, 1 / norme(a));
export const perp = (a) => [-a[1], a[0]];
export const milieu = (a, b) => mul(add(a, b), 0.5);
export const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const polaire = (o, r, d) => [o[0] + r * Math.cos(rad(d)), o[1] + r * Math.sin(rad(d))];
export const direction = (a, b) => deg(Math.atan2(b[1] - a[1], b[0] - a[0]));
/** Mesure de l'angle ASB, en degrés (0 à 180). */
export const angle = (a, s, b) => deg(Math.abs(Math.atan2(cross(sub(a, s), sub(b, s)), dot(sub(a, s), sub(b, s)))));
export const alignes = (a, b, c, e = EPS) => Math.abs(cross(sub(b, a), sub(c, a))) <= e * Math.max(1, dist(a, b) * dist(a, c));
export const symetrique = (p, a, b) => { const u = unit(sub(b, a)), v = sub(p, a), h = add(a, mul(u, dot(v, u))); return sub(mul(h, 2), p); };
export const intersection = (a, b, c, d) => { const u = sub(b, a), v = sub(d, c), k = cross(u, v); return Math.abs(k) < EPS ? null : add(a, mul(u, cross(sub(c, a), v) / k)); };
/** Distance d'un point au segment [ab]. */
export const distSeg = (p, a, b) => { const u = sub(b, a), l = dot(u, u), t = l ? Math.max(0, Math.min(1, dot(sub(p, a), u) / l)) : 0; return dist(p, add(a, mul(u, t))); };
export const aire = (P) => P.reduce((s, p, i) => s + cross(p, P[(i + 1) % P.length]), 0) / 2;
/** Partie de la droite (ab) contenue dans le cadre [x0, y0, x1, y1] ; demi : seulement à partir de a. */
export function couperCadre(a, b, [x0, y0, x1, y1], demi = false) {
  const u = sub(b, a); let t0 = demi ? 0 : -Infinity, t1 = Infinity;
  for (const [p, d, m, M] of [[a[0], u[0], x0, x1], [a[1], u[1], y0, y1]]) { if (Math.abs(d) < EPS) continue; const s = (m - p) / d, t = (M - p) / d; t0 = Math.max(t0, Math.min(s, t)); t1 = Math.min(t1, Math.max(s, t)); }
  return [add(a, mul(u, t0)), add(a, mul(u, t1))];
}
