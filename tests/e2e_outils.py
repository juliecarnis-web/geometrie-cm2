# Instruments au TNI (En classe) : souris et doigt, de 1280 × 720 à 3840 × 2160.
# Segment le long de la règle, perpendiculaire et parallèle à l'équerre, cercle et arc au compas, gomme, annuler, tout effacer ;
# les coordonnées des tracés sont vérifiées dans le repère de la figure (1 unité = 1 cm). Tracés gardés à la correction, effacés à l'écran suivant.
# python3 -m http.server -d public 8765, puis python3 tests/e2e_outils.py
import math, os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS')
fails = []; nb = 0
def check(n, c, d=''):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, d, flush=True)
def proche(a, b, e=1e-6): return all(abs(x - y) < e for x, y in zip(a, b))
def ang(a, b): return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))

def session(b, w, h, touch):
    cx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch); pg = cx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    cdp = cx.new_cdp_session(pg) if touch else None
    def glisser(p, q, n=12, nudge=(0, 0)):
        x0, y0 = p; x1, y1 = q[0] + nudge[0], q[1] + nudge[1]
        if touch:
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
            for i in range(1, n + 1): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / n, 'y': y0 + (y1 - y0) * i / n}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            pg.mouse.move(x0, y0); pg.mouse.down()
            for i in range(1, n + 1): pg.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)
            pg.mouse.up()
    def tourner(c, p, q, n=24):  # geste circulaire autour de c, de p vers q (angle le plus court)
        a0 = math.atan2(p[1] - c[1], p[0] - c[0]); a1 = math.atan2(q[1] - c[1], q[0] - c[0]); r = math.dist(c, p); d = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
        pts = [(c[0] + r * math.cos(a0 + d * i / n), c[1] + r * math.sin(a0 + d * i / n)) for i in range(n + 1)]
        if touch:
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': pts[0][0], 'y': pts[0][1]}]})
            for x, y in pts[1:]: cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            pg.mouse.move(*pts[0]); pg.mouse.down()
            for x, y in pts[1:]: pg.mouse.move(x, y)
            pg.mouse.up()
    def tap(sel):
        if touch: pg.tap(sel)
        else: pg.click(sel)
    return cx, pg, errs, glisser, tourner, tap

JS_PX = "([p]) => { const O = __classe.O, k = __classe.S.actif, q = O.versPx(k, p), r = document.querySelector(`.pcol[data-col='${k}'] .ovl`).getBoundingClientRect(); return [r.left + q[0], r.top + q[1]]; }"
JS_H = "(h) => { const c = document.querySelector(`.pcol.on .ovl [data-h='${h}'] circle`) || document.querySelector(`.ovl [data-h='${h}'] circle`); const b = c.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }"
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in [x for x in ((1280, 720), (1920, 1080), (3840, 2160)) if not os.environ.get('W') or str(x[0]) == os.environ['W']]:
        for touch in [x for x in (False, True) if not os.environ.get('TOUCH') or str(x) == os.environ['TOUCH']]:
            lab = f'{w}×{h} {"doigt" if touch else "souris"}'
            cx, pg, errs, glisser, tourner, tap = session(b, w, h, touch)
            pg.goto(URL + '#accueil'); pg.wait_for_selector('.modes'); pg.evaluate('localStorage.clear()')
            pg.goto(URL + '#classe?n=8'); pg.wait_for_selector('#go'); pg.click('[data-n="1"]'); pg.click('[data-mode="ardoise"]'); pg.click('[data-niv="1"]'); pg.click('#go'); pg.wait_for_selector('.ctni .tin2')
            pg.evaluate("window.__ev=[];document.addEventListener('pointerdown',e=>__ev.push([e.pointerType,e.target.closest('[data-h]')?.dataset.h||e.target.tagName, e.clientX|0, e.clientY|0]),true)")
            pg.wait_for_timeout(300); check(f'{lab} barre cachée au départ', pg.locator('.obar').is_hidden())
            pg.keyboard.press('o'); pg.wait_for_timeout(250); check(f'{lab} touche O : barre ouverte', pg.locator('.obar').is_visible())
            # la barre ne recouvre ni la figure ni la consigne
            rb = pg.locator('.obar').bounding_box(); rf = pg.locator('.pcol.on .tbox .fsvg').first.bounding_box(); rc = pg.locator('.pcol.on .ex-instr').bounding_box()
            check(f'{lab} barre à côté de la figure et de la consigne', rb['x'] + rb['width'] <= min(rf['x'], rc['x']) + 0.5, (rb, rf, rc))
            check(f'{lab} boutons assez grands', min(x['width'] for x in pg.eval_on_selector_all('.obt:not([hidden])', 'L => L.map(e => e.getBoundingClientRect().toJSON())')) >= 48)
            st = lambda: pg.evaluate('JSON.parse(JSON.stringify(__classe.O.t(__classe.S.actif)))')
            ap = pg.evaluate('__classe.O.t(0).R.ap'); P = pg.evaluate('__classe.P(0).f.pts'); A, B = P['B'], P['C']  # [BC] : base de la figure
            kp = pg.evaluate('__classe.O.t(0).R.kp'); check(f'{lab} règle à l’échelle de la figure', kp > 20, kp)
            px = lambda q: pg.evaluate(JS_PX, [q]); hd = lambda x: pg.evaluate(JS_H, x)
            # ── règle : zéro sur A, bord passant par B, segment au crayon le long du bord
            tap('[data-o="regle"]'); pg.wait_for_timeout(100); T = st(); o = T['regle']['o']
            pa, po = px(A), px(o); hm = hd('r-dep'); glisser(hm, (hm[0] + pa[0] - po[0] + 5, hm[1] + pa[1] - po[1] - 4))
            T = st(); check(f'{lab} règle : zéro aimanté sur le point', proche(T['regle']['o'], A), T['regle']['o'])
            hr = hd('r-rot'); c = px(A); L = math.dist(c, hr); a = math.atan2(px(B)[1] - c[1], px(B)[0] - c[0]) + 0.03; tourner(c, hr, (c[0] + L * math.cos(a), c[1] + L * math.sin(a)))
            T = st(); check(f'{lab} règle tournée jusqu’au point', abs(((T['regle']['a'] - ang(A, B)) + 180) % 360 - 180) < 1e-6, (T['regle']['a'], ang(A, B)))
            tap('[data-o="crayon"]'); pa, pb = px(A), px(B); n = (pb[1] - pa[1], pa[0] - pb[0]); l = math.hypot(*n); off = (n[0] / l * 8, n[1] / l * 8)
            glisser((pa[0] + off[0] + 3, pa[1] + off[1]), (pb[0] + off[0] - 3, pb[1] + off[1]))
            T = st(); s = T['traits'][-1] if T['traits'] else {}; check(f'{lab} segment le long de la règle, de point à point', s.get('t') == 'seg' and proche(s['a'], A) and proche(s['b'], B), s)
            # ── équerre : sommet sur A, un côté sur [AB], tracé le long de l'autre côté : perpendiculaire
            tap('[data-o="crayon"]'); tap('[data-o="equerre"]'); T = st(); o = T['equerre']['o']; pa, po = px(A), px(o); hm = hd('e-dep'); glisser(hm, (hm[0] + pa[0] - po[0] - 6, hm[1] + pa[1] - po[1] + 5))
            T = st(); check(f'{lab} équerre : sommet aimanté sur le point', proche(T['equerre']['o'], A), T['equerre']['o'])
            hr = hd('e-rot'); c = px(A); L = math.dist(c, hr); a0 = math.atan2(hr[1] - c[1], hr[0] - c[0]); cur = T['equerre']['a']; tgt = ang(A, B) + 2.2  # léger écart : l'aimant le rattrape
            a = a0 - math.radians(tgt - cur); tourner(c, hr, (c[0] + L * math.cos(a), c[1] + L * math.sin(a)))
            T = st(); eq = T['equerre']; check(f'{lab} équerre alignée sur la droite', abs(((eq['a'] - ang(A, B)) + 180) % 90 - 45 + 45 - 45) < 1e-6 or abs(((eq['a'] - ang(A, B)) % 90 + 90) % 90) < 1e-6 or abs(((eq['a'] - ang(A, B)) % 90 + 90) % 90 - 90) < 1e-6, (eq['a'], ang(A, B)))
            wv = (math.cos(math.radians(eq['a'] - 90)), math.sin(math.radians(eq['a'] - 90))); q0 = [A[0] + wv[0] * 0.5, A[1] + wv[1] * 0.5]; q1 = [A[0] + wv[0] * min(3, eq['l2'] - 0.2), A[1] + wv[1] * min(3, eq['l2'] - 0.2)]
            tap('[data-o="crayon"]'); glisser(px(q0), px(q1)); T = st(); s = T['traits'][-1]
            u = (B[0] - A[0], B[1] - A[1]); v = (s['b'][0] - s['a'][0], s['b'][1] - s['a'][1])
            os.environ.get('DBG') and print(pg.evaluate("[__classe.O.E.mode, JSON.stringify(__classe.O.t(0).equerre), __ev.slice(-6)]"), px(q0), px(q1)); check(f'{lab} perpendiculaire à l’équerre', s['t'] == 'seg' and abs(u[0] * v[0] + u[1] * v[1]) < 1e-6 and math.hypot(*v) > 1, s)
            check(f'{lab} longueur au millimètre', abs(round(math.hypot(*v) * 10) - math.hypot(*v) * 10) < 1e-6, math.hypot(*v))
            # ── parallèle : la règle contre l'autre côté de l'équerre, on fait glisser l'équerre, on trace le long du côté posé sur [AB]
            tap('[data-o="crayon"]'); hr = hd('r-rot'); c = px(A); L = math.dist(c, hr); a0 = math.atan2(hr[1] - c[1], hr[0] - c[0]); cur = st()['regle']['a']; tgt = eq['a'] - 90 + 1.5
            a = a0 - math.radians(tgt - cur); tourner(c, hr, (c[0] + L * math.cos(a), c[1] + L * math.sin(a))); T = st()
            check(f'{lab} règle contre l’équerre', abs(((T['regle']['a'] - (eq['a'] - 90)) % 180 + 180) % 180) < 1e-6 or abs(((T['regle']['a'] - (eq['a'] - 90)) % 180 + 180) % 180 - 180) < 1e-6, (T['regle']['a'], eq['a']))
            rv = (math.cos(math.radians(T['regle']['a'])), math.sin(math.radians(T['regle']['a']))); d = 2.37; ob = pg.locator('.pcol.on .ovl').bounding_box(); dedans = lambda z: ob['x'] + 30 < z[0] < ob['x'] + ob['width'] - 30 and ob['y'] + 30 < z[1] < ob['y'] + ob['height'] - 30
            sens = next((sg for sg in (1, -1) if dedans(px([A[0] + rv[0] * d * sg, A[1] + rv[1] * d * sg])) and dedans(px([A[0] + rv[0] * d * sg + math.cos(math.radians(eq['a'])) * (eq['l1'] - 0.5), A[1] + rv[1] * d * sg + math.sin(math.radians(eq['a'])) * (eq['l1'] - 0.5)]))), 1)
            hm = hd('e-dep'); dv = px([A[0] + rv[0] * d * sens, A[1] + rv[1] * d * sens]); pa = px(A); nn = (-(dv[1] - pa[1]), dv[0] - pa[0]); ln = math.hypot(*nn)
            glisser(hm, (hm[0] + dv[0] - pa[0] + nn[0] / ln * 6, hm[1] + dv[1] - pa[1] + nn[1] / ln * 6))
            T = st(); E = T['equerre']['o']; rg = T['regle']; dl = abs((E[0] - rg['o'][0]) * rv[1] - (E[1] - rg['o'][1]) * rv[0])
            check(f'{lab} l’équerre glisse le long de la règle', dl < 1e-6 and math.dist(E, A) > 1, (E, dl))
            uv = (math.cos(math.radians(T['equerre']['a'])), math.sin(math.radians(T['equerre']['a']))); q0 = [E[0] + uv[0] * 0.3, E[1] + uv[1] * 0.3]; q1 = [E[0] + uv[0] * (T['equerre']['l1'] - 0.5), E[1] + uv[1] * (T['equerre']['l1'] - 0.5)]
            tap('[data-o="crayon"]'); glisser(px(q0), px(q1)); T = st(); s = T['traits'][-1]; v = (s['b'][0] - s['a'][0], s['b'][1] - s['a'][1])
            os.environ.get('DBG') and print(pg.evaluate("[__classe.O.E.mode, JSON.stringify(__classe.O.t(0).equerre), JSON.stringify(__classe.O.t(0).regle), __ev.slice(-3)]"), px(q0), px(q1), q0, q1); check(f'{lab} parallèle à l’équerre et à la règle', s['t'] == 'seg' and abs(u[0] * v[1] - u[1] * v[0]) < 1e-6 and math.hypot(*v) > 1 and abs((s['a'][0] - A[0]) * u[1] - (s['a'][1] - A[1]) * u[0]) > 0.5, s)
            tap('[data-o="crayon"]'); tap('[data-o="regle"]'); tap('[data-o="equerre"]')
            # ── compas : pointe sur A, mine sur B, cercle ; puis un arc en tournant la tête
            tap('[data-o="compas"]'); T = st(); pp, pa = px(T['compas']['p']), px(A); h1 = hd('c-p'); glisser(h1, (h1[0] + pa[0] - pp[0] + 4, h1[1] + pa[1] - pp[1] + 6))
            T = st(); check(f'{lab} pointe du compas sur le point', proche(T['compas']['p'], A), T['compas']['p'])
            hmn = hd('c-m'); pb = px(B); glisser(hmn, (pb[0] - 5, pb[1] + 4)); T = st(); check(f'{lab} écartement reporté : AB', abs(T['compas']['r'] - math.dist(A, B)) < 1e-9, T['compas']['r'])
            check(f'{lab} écartement affiché', f"{str(round(math.dist(A, B) * 10) / 10).replace('.0', '').replace('.', ',')} cm" in pg.text_content('.pcol.on .ovl .oouv'), pg.text_content('.pcol.on .ovl .oouv'))
            n0 = len(st()['traits']); tap('[data-o="cercle"]'); s = st()['traits'][-1]; check(f'{lab} cercle de centre A passant par B', s['t'] == 'arc' and proche(s['o'], A) and abs(s['r'] - math.dist(A, B)) < 1e-9 and abs(s['d1'] - s['d0']) == 360, s)
            ht = hd('c-t'); c = px(A); tourner(c, ht, (c[0] + (ht[0] - c[0]) * 0 - (ht[1] - c[1]), c[1] + (ht[0] - c[0])))
            T = st(); s = T['traits'][-1]; check(f'{lab} arc au compas en tournant la tête', len(T['traits']) == n0 + 2 and s['t'] == 'arc' and 80 < abs(s['d1'] - s['d0']) < 100 and abs(s['r'] - math.dist(A, B)) < 1e-9, s)
            check(f'{lab} le compas garde son écartement', abs(T['compas']['r'] - math.dist(A, B)) < 1e-9)
            if SH: pg.screenshot(path=f'{SH}/o{w}{"t" if touch else "s"}.png')
            # ── gomme, annuler, tout effacer
            n1 = len(T['traits']); tap('[data-o="compas"]'); tap('[data-o="gomme"]'); rb = pg.locator('.pcol.on .ovl').bounding_box(); q = next(px([A[0] + math.dist(A, B) * math.cos(math.radians(g)), A[1] + math.dist(A, B) * math.sin(math.radians(g))]) for g in (135, 120, 150, 60, 45, 225, 210, 100) if (lambda z: rb['x'] + 40 < z[0] < rb['x'] + rb['width'] - 40 and rb['y'] + 40 < z[1] < rb['y'] + rb['height'] - 40)(px([A[0] + math.dist(A, B) * math.cos(math.radians(g)), A[1] + math.dist(A, B) * math.sin(math.radians(g))]))); glisser(q, (q[0] + 2, q[1] + 2), n=2)
            check(f'{lab} gomme : le cercle est effacé', len(st()['traits']) == n1 - 1, len(st()['traits']))
            tap('[data-o="annuler"]'); check(f'{lab} annuler', len(st()['traits']) == n1)
            tap('[data-o="gomme"]'); tap('[data-o="crayon"]'); q = px([A[0] + 0.5, A[1] + 1.3]); glisser(q, (q[0] + 60, q[1] - 30), n=10); s = st()['traits'][-1]; check(f'{lab} crayon à main levée', s['t'] == 'path' and len(s['p']) > 3, s.get('t'))
            # ── correction : tracés gardés, au même endroit ; masquer ; écran suivant : effacés
            n2 = len(st()['traits']); pa = px(A); pg.keyboard.press('c'); pg.wait_for_timeout(400); pa2 = px(A)
            check(f'{lab} tracés gardés à la correction', len(st()['traits']) == n2 and pg.locator('.pcol.on .otraits > *').count() == n2)
            fa = pg.evaluate("() => { const f = [...document.querySelectorAll('.pcol.on .tbox .fsvg')].find((x) => x.dataset.ap === __classe.O.t(0).sig); return !!f; }"); check(f'{lab} même figure de référence à la correction', fa)
            tap('[data-o="cacher"]'); check(f'{lab} masquer les tracés', pg.locator('.pcol.on .otraits').count() == 0); tap('[data-o="cacher"]')
            tap('[data-o="effacer"]'); check(f'{lab} tout effacer', len(st()['traits']) == 0); tap('[data-o="annuler"]'); check(f'{lab} annuler « tout effacer »', len(st()['traits']) == n2)
            pg.keyboard.press('Escape'); check(f'{lab} Échap range les instruments', pg.locator('.obar').is_hidden() and pg.locator('.ctni').count() == 1)
            pg.keyboard.press('o'); pg.click('[data-a="next"]'); pg.wait_for_timeout(300); check(f'{lab} écran suivant : tracés effacés', len(st()['traits']) == 0 and pg.locator('.otraits > *').count() == 0 and pg.locator('.obar').is_visible())
            check(f'{lab} 0 erreur JS', not errs, errs[:3]); cx.close()
    # plusieurs exercices : les instruments agissent sur l'exercice choisi
    cx = b.new_context(viewport={'width': 1920, 'height': 1080}); pg = cx.new_page(); pg.goto(URL + '#accueil'); pg.wait_for_selector('.modes'); pg.evaluate('localStorage.clear()')
    pg.goto(URL + '#classe?n=6'); pg.wait_for_selector('#go'); pg.click('[data-n="3"]'); pg.click('[data-pre="niveaux"]'); pg.click('#go'); pg.wait_for_selector('.ctni.n3')
    pg.keyboard.press('2'); pg.keyboard.press('o'); pg.click('[data-o="regle"]'); check('3 exercices : la règle est sur l’exercice B', pg.locator('.pcol[data-col="1"] .ovl .oins').count() == 1 and pg.locator('.pcol[data-col="0"] .ovl .oins').count() == 0)
    pg.keyboard.press('3'); pg.wait_for_timeout(250); check('3 exercices : la règle de B attend, rien sur C', pg.locator('.pcol[data-col="2"] .ovl .oins').count() == 0 and pg.locator('.pcol[data-col="1"] .ovl .oins').count() == 0)
    pg.keyboard.press('2'); pg.wait_for_timeout(250); check('retour à B : la règle est restée', pg.locator('.pcol[data-col="1"] .ovl .oins').count() == 1)
    pg.keyboard.press('z'); pg.wait_for_timeout(300); check('agrandi : la règle suit', pg.locator('.pcol[data-col="1"] .ovl .oins').count() == 1); cx.close(); b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ Instruments : {nb} vérifications réussies, 0 échec'); sys.exit(1 if fails else 0)
