# Mise en page sur toutes les tailles d'écran : contenu centré, agrandi sur grand écran, exercice entier à l'écran, rien ne dépasse, textes des figures lisibles.
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); fails = []; nb = 0; hauts = []
def check(n, c, d=''):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, d, flush=True)
MES = """() => { const m = document.getElementById('app'), K = [...m.children].filter((e) => e.getClientRects().length && e.tagName !== 'DIALOG').map((e) => e.getBoundingClientRect()), l = Math.min(...K.map((r) => r.left)), r = Math.max(...K.map((x) => x.right)), t = Math.min(...K.map((x) => x.top)), b = Math.max(...K.map((x) => x.bottom)), H = document.querySelector('.site-header').getBoundingClientRect(), F = document.querySelector('.site-foot').getBoundingClientRect(), W = document.documentElement.clientWidth;
  const mil = (s) => { const e = document.querySelector(s); if (!e) return 0; const R = document.createRange(); R.selectNodeContents(e); const q = R.getBoundingClientRect(); return (q.left + q.right) / 2 - W / 2; };
  const T = [...document.querySelectorAll('main svg.fsvg text')].filter((e) => e.getClientRects().length && !e.closest('.instr')).map((e) => parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a);
  const hors = [...document.querySelectorAll('main .fsvg')].filter((e) => e.getClientRects().length).filter((s) => { const q = s.getBoundingClientRect(); return [...s.querySelectorAll('text')].some((x) => { const y = x.getBoundingClientRect(); const m = y.height * 0.25; return y.left < q.left - 2 || y.right > q.right + 2 || y.top + m < q.top - 2 || y.bottom - m > q.bottom + 2; }); }).length;
  return { dep: document.documentElement.scrollWidth - W, gauche: l, droite: W - r, haut: t - H.bottom, bas: F.top - b, bout: (() => { const e = document.querySelector('.ex-actions'); return e ? e.getBoundingClientRect().bottom + scrollY - innerHeight : 0; })(), defile: document.documentElement.scrollHeight - innerHeight, px: parseFloat(getComputedStyle(m).fontSize) * (m.currentCSSZoom || 1), cons: mil('.ex-instr.cons'), btn: document.querySelector('.ex.cotes2') && W >= 900 ? 0 : mil('.ex-actions'), h1: mil('#app h1'), txt: T.length ? Math.min(...T) : 99, hors }; }"""
T = [(320, 640), (375, 740), (768, 1024), (1024, 768), (1280, 720), (1366, 768), (1440, 900), (1920, 1080), (2560, 1080), (2560, 1440), (3840, 2160)]
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in T:
        pg = b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        def vue(n, exo=False):
            pg.wait_for_timeout(60); m = pg.evaluate(MES); nm = f'{w}×{h} {n}'
            check(nm + ' : rien ne dépasse', m['dep'] <= 0, m); check(nm + ' : centré en largeur', abs(m['gauche'] - m['droite']) <= 3, m); check(nm + ' : titre et consigne au milieu', all(abs(m[k]) <= 4 for k in ('h1', 'cons', 'btn')) or n == 'accueil', m)
            if m['defile'] <= 0: check(nm + ' : centré en hauteur', abs(m['haut'] - m['bas']) <= 45 * max(1, m['px'] / 16), m)
            check(nm + ' : taille du texte', m['px'] >= (16 if w < 1900 or (exo and w < 2500) or (exo and h < 1200) else 20 if exo and w < 3000 else 26 if exo else 17 if w < 2500 or h < 1200 else 22 if w < 3000 else 30), m['px'])
            check(nm + ' : noms des figures lisibles', m['txt'] >= (9 if w < 700 else 11), m['txt']); check(nm + ' : noms dans leur figure', m['hors'] == 0, m['hors']); return m
        pg.goto(URL); vue('accueil')
        for c in range(3):
            pg.goto(URL + '#accueil'); pg.goto(URL + f'#apprendre?n={c}'); pg.wait_for_selector('.lstep')
            for k in range(4): pg.click(f'[data-ph="{k}"]'); m = vue(f'leçon {c} phase {k + 1}', k == 3)
            if w >= 1900: check(f'{w}×{h} leçon {c} : exercice entier à l’écran', m['bout'] <= 0, m['bout'])
        for r in ('apprendre', 'reviser', 'entrainer', 'classe', 'prof', 'entrainer?n=0&outil=deplier', 'classe?outil=deplier'): pg.goto(URL + '#' + r); pg.wait_for_timeout(60); m = vue(r); check(f'{w}×{h} {r} : module entier, sans défilement', '?' not in r or w < 900 or m['defile'] <= 0, m['defile'])
        # S'entraîner : pour chaque chapitre et chaque niveau, des exercices tirés au hasard ; rien ne dépasse, l'énoncé et les boutons tiennent à l'écran sur ordinateur
        pg.goto(URL + '#accueil')
        for c in range(9):
            for niv in (1, 2, 3):
                for k in range(3 if w in (320, 1366, 1920) else 1):
                    pg.evaluate("([c, n, s]) => import('./js/gen/index.js').then(async (g) => { const { monterExercice } = await import('./js/geo/exercice.js'); const { setView } = await import('./js/app.js'); const P = g.generate(c, n, s); window.__ex = P; setView('<div class=\"prog\"><span class=\"tag\">1 / 5</span><div class=\"bar\"><i></i></div><span class=\"tag\">niveau 1</span></div><div class=\"ex pb\" id=\"exhote\"></div><div class=\"actions\"><button class=\"btn ghost\">Arrêter la série</button></div>'); monterExercice(document.getElementById('exhote'), P); dispatchEvent(new Event('resize')); })", [c, niv, 100 * k + 7 * c + niv + w]); m = vue(f'chapitre {c} niveau {niv} tirage {k} {pg.evaluate("__ex.type")}', True)
                    if w >= 1280 and m['bout'] > 0: hauts.append((w, h, c, niv, pg.evaluate('__ex.type'), round(m['bout'])))
        check(f'{w}×{h} 0 erreur JS', not errs, errs[:2]); pg.close()
    b.close()
print('Exercices plus hauts que l’écran (défilement) :', len(hauts), hauts[:60])
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ Écrans : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
