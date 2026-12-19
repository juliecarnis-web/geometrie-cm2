# Parcours complet dans le navigateur : accueil, leçons, exemples guidés, À toi de jouer (juste, faux, tracés), clavier, hub. python3 -m http.server -d public 8765
import os, sys
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); fails = []; nb = 0
def check(n, c, d=''):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, d, flush=True)
DEB = "() => { const W = document.documentElement.clientWidth; return document.documentElement.scrollWidth <= W && [...document.querySelectorAll('main svg, main button, main input, main p, main img, main h1, main h2')].every((e) => { if (!e.getClientRects().length || e.closest('svg') !== e && e.closest('svg')) return true; const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= W + 1; }); }"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saisie import EX, remplir
with sync_playwright() as p:
    b = p.chromium.launch()
    for lab, w, h, tact in [('ordi', 1366, 768, False), ('mobile', 375, 740, True), ('petit', 320, 640, True)]:
        cx = b.new_context(viewport={'width': w, 'height': h}, has_touch=tact); pg = cx.new_page(); errs = []; ext = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith((URL, 'data:')) else None)
        large = lambda n: check(f'{lab} {n} : rien ne dépasse', pg.evaluate(DEB))
        pg.goto(URL); pg.wait_for_selector('.modes'); check(f'{lab} 4 onglets, 4 modes, 9 chapitres', pg.locator('#nav a').count() == 4 and pg.locator('.mode').count() == 4 and pg.locator('.ncard').count() == 9); check(f'{lab} pas de bonus', 'onus' not in pg.inner_text('main')); large('accueil')
        pg.goto(URL + '#prof'); pg.wait_for_selector('#pw'); check(f'{lab} prof : mot de passe demandé', pg.locator('#plock').count() == 0)
        pg.goto(URL + '#reviser'); pg.wait_for_selector('#go'); check(f'{lab} reviser : 9 chapitres', pg.locator('#pk [data-id]').count() == 9)
        for ch in range(3):
            pg.goto(URL + '#accueil'); pg.click(f'a.ncard >> nth={ch}'); pg.wait_for_selector('.mascot'); check(f'{lab} {ch} personnage', pg.evaluate("document.querySelector('.mascot').naturalWidth") > 0); large(f'{ch} je retiens')
            pg.click('#next'); large(f'{ch} méthode'); pg.wait_for_function("[...document.querySelectorAll('.ldiapos img')].every(i => i.complete)"); check(f'{lab} {ch} 4 diapositives', pg.locator('.ldiapos img').count() == 4 and pg.evaluate("[...document.querySelectorAll('.ldiapos img')].every(i => i.naturalWidth > 0)"))
            pg.click('[data-dia="1"]'); pg.wait_for_selector('#loupe[open]'); pg.keyboard.press('Escape'); pg.click('#next')
            for e in range(pg.locator('[data-ex]').count()):
                pg.click(f'[data-ex="{e}"]'); n = int(pg.inner_text('.stepno').split('/')[1])
                for i in range(n - 1): large(f'{ch} exemple {e} vue {i}'); pg.click('#fn')
                check(f'{lab} {ch} exemple {e} : fin', pg.locator('#fn').is_disabled()); pg.click('#fa'); check(f'{lab} {ch} exemple {e} : tout', pg.locator('#frame .cstep').count() >= 3); large(f'{ch} exemple {e} tout')
            for juste in (True, False):
                pg.click('[data-ph="3"]'); score = nt = 0; N = int(pg.inner_text('.lcount').split('sur')[1])
                for k in range(N):
                    X = pg.evaluate(EX); large(f'{ch} exercice {k}')
                    if X['trace']:
                        check(f'{lab} {ch}.{k} : Trace sur ton cahier', 'Trace sur ton cahier' in pg.inner_text('.ex')); pg.click('#ok'); check(f'{lab} {ch}.{k} figure juste', pg.locator('.juste-fig svg').count() >= 1); large(f'{ch} tracé {k}')
                        pg.click(f'[data-av="{int(juste)}"]'); nt += 1; score += juste
                    else:
                        pg.click('#ok'); check(f'{lab} {ch}.{k} champ vide signalé, essai non compté', pg.locator('.cmsg.ko').count() >= 1 and 'Essai 1' in pg.inner_text('.essais'))
                        for essai in range(1 if juste else 2):
                            remplir(pg, X['champs'], juste, essai); pg.click('#ok')
                            if not juste and essai == 0: check(f'{lab} {ch}.{k} indice et 2e essai', pg.locator('#hintbox').is_visible() and 'Essai 2' in pg.inner_text('.essais')); large(f'{ch} {k} erreur')
                        check(f'{lab} {ch}.{k} {"juste" if juste else "correction affichée"}', pg.locator('.fb.ok').count() == 1 if juste else pg.locator('.sol-wrap .cstep').count() >= 1, pg.inner_text('#fb')[:80]); score += juste; large(f'{ch} {k} correction')
                    pg.click('#nx')
                check(f'{lab} {ch} bilan', pg.inner_text('.score').strip() == f'{score} / {N}'); check(f'{lab} {ch} tracés annoncés comme auto-évalués', (nt == 0) or 'toi-même' in pg.inner_text('.panel.center'))
            pg.click('#end'); pg.wait_for_selector('.modes')
        # un tracé « à revoir » ne compte pas dans la progression
        pg.evaluate("localStorage.clear()"); pg.goto(URL + '#accueil'); pg.reload(); pg.goto(URL + '#apprendre?n=0'); pg.click('[data-ph="3"]'); n0 = pg.evaluate("(JSON.parse(localStorage.getItem('cm2-geometrie-v1')).notions[0].hist||[]).length"); check(f'{lab} rien d’enregistré avant de répondre', n0 == 0)
        # En classe : le module de dépliage n'apparaît que dans le chapitre 0
        pg.goto(URL + '#classe'); pg.wait_for_selector('#go'); check(f'{lab} en classe : réglages, pas de solide seul', pg.locator('.dp-vue').count() == 0); large('classe')
        pg.goto(URL + '#classe?n=0'); pg.wait_for_selector('#go'); check(f'{lab} en classe : chapitre 0 choisi, module proposé', pg.locator('.dp-lien a').count() == 1); pg.click('.dp-lien a'); pg.wait_for_selector('.dp-vue svg'); check(f'{lab} en classe : chapitre 0', 'Chapitre 0' in pg.inner_text('.lead'))
        pg.goto(URL + '#entrainer?n=3'); pg.wait_for_selector('#go'); check(f'{lab} chapitre 3 : pas de solide à déplier', pg.locator('.dp-lien').count() == 0); pg.click('[data-ch="0"]'); check(f'{lab} chapitre 0 choisi : le module est proposé', pg.locator('.dp-lien a').count() == 1); pg.click('.dp-lien a'); pg.wait_for_selector('.dp-vue svg')
        # module « Déplier un solide » du chapitre 0 : dans S'entraîner et En classe
        for r in ('entrainer?n=0&outil=deplier', 'classe?outil=deplier'):
            pg.goto(URL + '#accueil'); pg.goto(URL + '#' + r); pg.wait_for_selector('.dp-vue svg'); check(f'{lab} {r} : 11 solides', pg.locator('[data-s]').count() == 11)
            for i in range(11):
                pg.locator('[data-s]').nth(i).click(); large(f'{r} solide {i} plié')
                if pg.locator('.dp-cmd').is_hidden(): check(f'{lab} la boule n’a pas de patron', 'pas de patron' in pg.inner_text('.dp-vue')); continue
                pg.locator('.dp-cur input').fill('100'); check(f'{lab} {r} solide {i} : à plat', 'patron à plat' in pg.locator('.dp-vue svg').get_attribute('aria-label') and 'Replier' in pg.inner_text('[data-a="jeu"]')); large(f'{r} solide {i} à plat')
            pg.locator('[data-s]').first.click(); pg.click('[data-a="jeu"]'); pg.wait_for_function("window.__dp.etat().t === 1", timeout=6000); check(f'{lab} {r} : le bouton déplie', True)
            a0 = pg.evaluate("JSON.stringify(window.__dp.etat().arbre)"); pg.click('[data-a="autre"]'); check(f'{lab} {r} : autre patron', pg.evaluate("JSON.stringify(window.__dp.etat().arbre)") != a0)
            pg.click('[data-a="jeu"]'); pg.wait_for_function("window.__dp.etat().t === 0", timeout=6000); pg.locator('.dp-vue').scroll_into_view_if_needed(); q = pg.locator('.dp-vue').bounding_box(); z = pg.evaluate("window.__dp.etat().az"); pg.mouse.move(q['x'] + q['width'] / 2, q['y'] + q['height'] / 2); pg.mouse.down(); pg.mouse.move(q['x'] + q['width'] / 2 + 60, q['y'] + q['height'] / 2 + 10, steps=4); pg.mouse.up(); check(f'{lab} {r} : on tourne en glissant', abs(pg.evaluate("window.__dp.etat().az") - z) > 20)
            pg.focus('.dp-vue'); z = pg.evaluate("window.__dp.etat().az"); pg.keyboard.press('ArrowRight'); check(f'{lab} {r} : flèches du clavier', pg.evaluate("window.__dp.etat().az") != z); pg.keyboard.press(' '); pg.wait_for_function("window.__dp.etat().t > 0.2", timeout=6000)
        # clic dans le plan, puis flèches du clavier
        pg.goto(URL + '#apprendre?n=2'); pg.click('[data-ph="3"]')
        for _ in range(3): X = pg.evaluate(EX); remplir(pg, X['champs'], True); pg.click('#ok'); pg.click('#nx')
        c = pg.locator('[data-cib="D4"]'); (c.tap if tact else c.click)(); check(f'{lab} clic sur une case', pg.locator('.cib.sel').get_attribute('data-cib') == 'D4'); pg.focus('[data-cib="D4"]'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.click('#ok'); check(f'{lab} flèches du clavier jusqu’en E3', pg.locator('.fb.ok').count() == 1)
        check(f'{lab} 0 erreur JS', not errs, errs[:3]); check(f'{lab} aucun appel extérieur', not ext, ext[:3]); cx.close()
    # hub : page d'accueil commune qui ouvre l'application dans son cadre
    pg = b.new_page(); pg.goto(URL); pg.set_content(f'<script>window.M=[];addEventListener("message",e=>M.push(e.data))</script><iframe src="{URL}?hub=1#catalogue" width="900" height="700"></iframe>'); pg.wait_for_timeout(600)
    m = pg.evaluate("M"); check('hub : catalogue des chapitres ouverts', any(x.get('type') == 'catalogue' and [c[0] for c in x['chapitres']] == [str(i) for i in range(9)] for x in m), m)
    pg.evaluate(f"document.querySelector('iframe').src='{URL}?hub=1&x=1#apprendre?n=1&auto=1'"); pg.wait_for_timeout(600); fr = pg.frames[1]; check('hub : leçon lancée, sans en-tête', fr.locator('.lstep').count() == 3 and not fr.locator('.site-header').is_visible()); fr.click('#next'); fr.click('#next'); fr.click('#next'); pg.wait_for_timeout(300); check('hub : fin signalée', any(x.get('type') == 'fini' for x in pg.evaluate("M")))
    b.close()
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ Navigateur : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
