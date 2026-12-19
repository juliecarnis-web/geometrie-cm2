# Module « Tracer un polygone » : liens (S'entraîner et En classe, chapitres 4 et 5), toutes les étapes de chaque polygone, clavier, écrans du TNI.
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'; ko = []; nb = 0
def check(m, c, x=''):
    global nb; nb += 1
    if not c: ko.append(f'{m} {x}')
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for (w, h) in [(1280, 800), (1024, 768), (390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL + '#entrainer?n=5'); pg.wait_for_selector('#go'); check(f'{w} lien au chapitre 5', pg.locator('a[href*="outil=tracer"]').count() == 1)
        pg.goto(URL + '#entrainer?n=3'); pg.wait_for_selector('#go'); check(f'{w} pas de lien au chapitre 3', pg.locator('a[href*="outil=tracer"]').count() == 0)
        pg.goto(URL + '#entrainer?n=4&outil=tracer'); pg.wait_for_selector('.tp-vue svg'); check(f'{w} chapitre 4 annoncé', 'Chapitre 4' in pg.inner_text('.lead'))
        ids = pg.eval_on_selector_all('[data-s]', 'L => L.map(b => b.dataset.s)'); check(f'{w} 7 polygones', len(ids) == 7)
        for i in ids:
            pg.click(f'[data-s="{i}"]'); n = int(pg.inner_text('.stepno').split('/')[1])
            for k in range(n - 1):
                pg.click('[data-a="suiv"]'); check(f'{w} {i} étape {k + 2}', pg.inner_text('.stepno').startswith(str(k + 2)))
            check(f'{w} {i} dernière étape : bouton désactivé', pg.locator('[data-a="suiv"]').is_disabled())
            check(f'{w} {i} pas de débordement', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
            t = pg.inner_text('.tp-txt'); check(f'{w} {i} texte', len(t) > 20 and 'undefined' not in t, t)
            pg.click('[data-a="autre"]'); check(f'{w} {i} autres mesures', pg.inner_text('.stepno').startswith('1') and pg.inner_text('.tp-txt') != t)
        pg.focus('.tp-vue'); pg.keyboard.press('ArrowRight'); check(f'{w} clavier →', pg.inner_text('.stepno').startswith('2')); pg.keyboard.press('ArrowLeft'); check(f'{w} clavier ←', pg.inner_text('.stepno').startswith('1'))
        pg.goto(URL + '#classe?n=5&outil=tracer'); pg.wait_for_selector('.tp-vue svg'); check(f'{w} En classe', 'Déroulez' in pg.inner_text('.lead'))
        if w >= 1024:
            r = pg.evaluate("(() => { const v = document.querySelector('.tp').getBoundingClientRect(); return [v.bottom, innerHeight, document.documentElement.scrollHeight] })()"); check(f'{w} TNI : le module tient sans défilement', r[0] <= r[1] + 1, r)
            fs = pg.evaluate("Math.min(...[...document.querySelectorAll('.tp-txt, .tp .btn, .tp .chip')].map(e => parseFloat(getComputedStyle(e).fontSize)))"); check(f'{w} texte ≥ 16 px', fs >= 16, fs)
        pg.close()
    check('aucune erreur JS', not errs, errs)
print(f'✗ {len(ko)} échec(s) sur {nb}\n' + '\n'.join(ko[:25]) if ko else f'✓ Tracer un polygone (navigateur) : {nb} vérifications réussies')
