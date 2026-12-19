# Aperçu en un seul fichier (dist/apercu.html) : il démarre et les parties livrées s'ouvrent. À lancer après node tools/bundle.mjs.
import pathlib, sys, os
from playwright.sync_api import sync_playwright
f = (pathlib.Path(__file__).parent.parent / 'dist/apercu.html').resolve().as_uri(); e = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 768}); pg.on('pageerror', lambda x: e.append(str(x))); pg.goto(f)
    for ch in range(9):
        pg.evaluate("location.hash='#accueil'"); pg.wait_for_selector('.modes'); pg.click(f'a.ncard >> nth={ch}'); pg.wait_for_selector('.mascot'); assert pg.evaluate("document.querySelector('.mascot').naturalWidth") > 0
        for k in range(4): pg.click(f'[data-ph="{k}"]')
        assert pg.locator('.ex svg').count() > 0 or pg.locator('.ex .ardoise, .ex button').count() > 0
    for r in ('entrainer?n=5&outil=tracer', 'classe?n=4&outil=tracer'): pg.evaluate(f"location.hash='#{r}'"); pg.wait_for_selector('.tp-vue svg'); pg.click('[data-a="suiv"]'); assert pg.evaluate("window.__tp.etat().f") == 1; pg.evaluate("location.hash='#accueil'"); pg.wait_for_selector('.modes')
    for r in ('entrainer?n=0&outil=deplier', 'classe?outil=deplier'): pg.evaluate(f"location.hash='#{r}'"); pg.wait_for_selector('.dp-vue svg'); pg.click('[data-a="jeu"]'); pg.wait_for_function("window.__dp.etat().t === 1", timeout=8000); pg.evaluate("location.hash='#accueil'"); pg.wait_for_selector('.modes')
    pg.evaluate("location.hash='#classe?n=8'"); pg.wait_for_selector('#go'); pg.click('#go'); pg.wait_for_selector('.ctni .tin2'); pg.keyboard.press('o'); pg.click('[data-o="regle"]'); pg.wait_for_selector('.ovl .oins'); pg.keyboard.press(' '); pg.wait_for_selector('.crep'); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_selector('#go')
    for ch in range(9): pg.evaluate(f"location.hash='#entrainer?n={ch}'"); pg.wait_for_selector('#go'); pg.click('#go'); pg.wait_for_selector('#exhote .ex-actions'); pg.click('#quit'); pg.click('#end'); pg.wait_for_selector('.modes')
    pg.evaluate("location.hash='#reviser'"); pg.wait_for_selector('#go'); pg.click('#all'); pg.click('[data-c="10"]'); pg.click('#go')
    for i in range(10): pg.wait_for_selector('.choice'); pg.click('.choice[data-k="0"]'); pg.click('#nxt')
    assert '10 / 10' in pg.locator('.score').inner_text().replace('\u00a0', ' ')
    pg.evaluate("location.hash='#classe'"); pg.wait_for_selector('[data-act="qcm"]'); pg.click('[data-act="qcm"]'); pg.wait_for_selector('#pk'); pg.click('#go'); pg.wait_for_selector('.q2')
    for i in range(3): pg.keyboard.press(' '); pg.keyboard.press(' ')
    pg.keyboard.press('Escape'); pg.wait_for_selector('#pk'); pg.click('[data-act="ex"]'); pg.wait_for_selector('#cfg')
    if os.environ.get('MDP'):  # coffre de test inclus dans l'aperçu
        pg.evaluate("location.hash='#prof'"); pg.wait_for_selector('#pw'); pg.fill('#pw', os.environ['MDP']); pg.click('#pgo'); pg.wait_for_selector('#plock')
        pg.fill('#pnums', '00, 13, 20'); pg.click('#psel button'); pg.click('#pplay'); pg.wait_for_selector('.pman')
        for i in range(3): pg.keyboard.press(' '); pg.keyboard.press(' ')
        pg.wait_for_selector('#pprint'); pg.click('#pprint'); pg.wait_for_selector('#xpaper'); pg.click('#xback'); pg.click('#plock')
    b.close()
print('✗', e) if e else print('✓ aperçu : démarre, 9 leçons, modules de dépliage et de tracé, 9 chapitres d’exercices, En classe et instruments, Réviser, QCM au TNI, espace enseignant (avec MDP), 0 erreur'); sys.exit(bool(e))
