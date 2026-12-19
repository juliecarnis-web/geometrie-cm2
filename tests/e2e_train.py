# Tests navigateur de S'entraîner : 9 chapitres × 3 niveaux, réponses justes puis fausses saisies dans l'écran, chrono, niveau automatique,
# rejouer les erreurs, bilan ; ordinateur et mobile 375 px sans débordement, 0 erreur JS.
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS')
fails = []; nb = 0
def check(n, c, d=''):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, d, flush=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saisie import EX, remplir
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh, lab in [(1366, 900, 'ordinateur'), (375, 740, 'mobile')]:
        pg = b.new_page(viewport={'width': vw, 'height': vh}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        large = lambda w: check(f'{lab} débordement : {w}', pg.evaluate('document.documentElement.scrollWidth') <= vw)
        def regle(ch, niv, count=5, chrono=0):
            pg.goto(URL + '#accueil'); pg.goto(URL + f'#entrainer?n={ch}'); pg.wait_for_selector('#go'); pg.click(f'[data-g="niv"][data-v="{niv}"]'); pg.click(f'[data-g="count"][data-v="{count}"]'); pg.click(f'[data-g="chrono"][data-v="{chrono}"]'); pg.click('#go'); pg.wait_for_selector('#exhote .ex-actions')
        pg.goto(URL + '#entrainer'); large('réglages'); check(f'{lab} 9 chapitres à choisir', pg.locator('[data-ch]').count() == 9)
        if SH and vw > 999: pg.screenshot(path=f'{SH}/e-set.png', full_page=True)
        for ch in range(9):
            for niv in (1, 2, 3):
                regle(ch, niv); ex = nf = nt = 0
                while pg.locator('#exhote').count():
                    X = pg.evaluate(EX); nom = f'{lab} ch{ch} n{niv} ex{ex}'; large(nom)
                    if X['trace']:
                        nt += 1; pg.click('#ok'); pg.wait_for_selector('.juste-fig svg, .juste-fig table'); large(nom + ' tracé'); pg.click(f'[data-av="{1 if ex % 2 else 0}"]')
                    else:
                        C = X['champs']; juste = nf != 1; nf += 1
                        if nf == 1: pg.click('#ok'); check(nom + ' : réponse vide signalée', pg.locator('.cmsg.ko').count() >= 1 and 'Essai 1' in pg.inner_text('.essais'))
                        for essai in range(1 if juste else 2):
                            remplir(pg, C, juste, essai); pg.click('#ok')
                            if not juste and not essai: check(nom + ' : indice et 2e essai', pg.locator('#hintbox').is_visible() and 'Essai 2' in pg.inner_text('.essais'))
                        check(nom + (' : juste' if juste else ' : correction'), pg.locator('.fb.ok' if juste else '.sol-wrap .cstep').count() >= 1); large(nom + ' corrigé')
                        if SH and not juste: pg.screenshot(path=f'{SH}/{lab[0]}{ch}{niv}.png', full_page=True)
                    if pg.evaluate('!!(window.__ex.solide && window.__ex.solide.n !== "boule")'):
                        check(nom + ' : ce solide peut se déplier', pg.locator('#dpx').count() == 1)
                        if ex < 2: pg.click('#dpx'); pg.wait_for_function("window.__dp.etat().t === 1", timeout=8000); check(nom + ' : déplié', 'patron à plat' in pg.locator('.dp-ex .dp-vue svg').get_attribute('aria-label')); large(nom + ' déplié')
                    else: check(nom + ' : pas de solide à déplier', pg.locator('#dpx').count() == 0)
                    pg.click('#nx'); ex += 1
                check(f'{lab} ch{ch} n{niv} : 5 exercices, 2 tracés au plus', ex == 5 and nt <= 2, (ex, nt)); check(f'{lab} ch{ch} n{niv} bilan', pg.inner_text('.score').strip() == f'{nf - 1} / {nf}', pg.inner_text('.score')); check(f'{lab} tracés signalés à part', (nt == 0) or 'Ils ne changent pas mon niveau' in pg.inner_text('main')); large(f'bilan ch{ch}')
                if SH and niv == 2: pg.screenshot(path=f'{SH}/{lab[0]}{ch}b.png', full_page=True)
        pg.click('#redo'); pg.wait_for_selector('#exhote .ex-actions'); check(f'{lab} rejouer les erreurs', pg.inner_text('.prog').startswith('1 / '))
        # niveau automatique : tout juste → niveau 2 ; tout faux → redescend
        for att, juste in ((2, True), (1, False)):
            regle(6, 'auto')
            while pg.locator('#exhote').count():
                X = pg.evaluate(EX)
                if X['trace']: pg.click('#ok'); pg.click(f'[data-av="{0 if juste else 1}"]')  # le tracé dit le contraire : il ne doit pas compter
                else:
                    for essai in range(1 if juste else 2): remplir(pg, X['champs'], juste, essai); pg.click('#ok')
                pg.click('#nx')
            check(f'{lab} niveau automatique → {att}', f'chapitre 6 → niveau {att}' in pg.inner_text('.vnote'))
        v = pg.evaluate("JSON.parse(localStorage.getItem('cm2-geometrie-v1')).prefs.vus"); check(f'{lab} situations récentes retenues', len(v['6']) >= 10 and all(len(x) <= 40 for x in v.values()))
        pg.evaluate("async () => (await import('./js/store.js')).resetAll()")
        regle(8, 1, 5, 1); check(f'{lab} chrono', 'min' in pg.inner_text('#ttxt')); pg.click('#quit'); check(f'{lab} arrêt sans réponse', 'Aucun' in pg.inner_text('.lead')); pg.click('#end')
        check(f'{lab} 0 erreur JS {errs[:2]}', not errs); pg.close()
    # chrono écoulé : exercice à réponse, puis tracé
    for tr in (False, True):
        pg = b.new_page(); pg.clock.install(); ok = False
        for _ in range(40):
            pg.goto(URL + '#accueil'); pg.goto(URL + '#entrainer?n=6'); pg.wait_for_selector('#go'); pg.click('[data-g="chrono"][data-v="1"]'); pg.click('#go'); pg.wait_for_selector('#exhote .ex-actions')
            if pg.evaluate('!!window.__ex.trace') == tr: ok = True; break
        pg.clock.run_for(63000); check(f'temps écoulé, tracé {tr}', ok and 'temps est écoulé' in pg.inner_text('#fb') and pg.locator('.sol-wrap').count() == 1); pg.close()
    b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ S’entraîner : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
