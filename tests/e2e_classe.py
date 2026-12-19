# En classe (TNI), exercices : 9 chapitres, 3, 2 et 1 exercices côte à côte, « au tableau » et « énoncé, puis correction ».
# Énoncé, indice, vérification, correction : réponse seule (jamais la méthode ni les étapes), texte ≥ 16 px, rien ne dépasse de l'écran,
# nom du chapitre jamais affiché ; touches ; chrono ; chapitre 0 : déplier le solide ; fin de séance : retour aux réglages.
# Les cartes trop chargées pour leur place (« ⤢ Agrandir (Z) ») sont comptées et affichées à la fin, par taille d'écran et nombre d'exercices.
import os, sys, collections
from playwright.sync_api import sync_playwright
URL = os.environ.get('URL', 'http://localhost:8765/'); SH = os.environ.get('SHOTS'); NE = int(os.environ.get('NE', 3))
fails = []; nb = 0; TROP = collections.Counter(); TOT = collections.Counter()
def check(n, c):
    global nb; nb += 1
    if not c: fails.append(n); print('✗', n, flush=True)
MES = """() => { __classe.ajuste(); const L = []; document.querySelectorAll('.tbox').forEach((b) => { if (!b.offsetParent) return; const z = Number(b.firstElementChild.style.zoom || 1); let mn = 99, q = '';
  b.querySelectorAll('*').forEach((e) => { if (e.closest('svg') || !e.getClientRects().length) return; const inp = e.tagName === 'INPUT'; if (!inp && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const f = parseFloat(getComputedStyle(e).fontSize) * z; if (f < mn) { mn = f; q = (e.textContent || '').slice(0, 18) + '/' + e.tagName + '.' + e.className; } });
  L.push({ trop: b.classList.contains('trop'), sc: !b.classList.contains('trop') && (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1), mn, q, z }); });
  return { L, page: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth || document.querySelector('.fctrl').getBoundingClientRect().bottom > innerHeight + 1, txt: document.querySelector('.flash').innerText }; }"""
SEC = "[...document.querySelectorAll('.tbox')].filter((b) => b.querySelector('.cstep, .corr, h3, .fstep') || !b.querySelector('.crep') || !b.querySelector('.crep').innerText.trim() && !b.querySelector('.crep svg')).length"
def ok(pg, n, cle):
    m = pg.evaluate(MES)
    check(f'{n} : la page déborde', not m['page'])
    for x in m['L']:
        TOT[cle] += 1; TROP[cle] += x['trop']
        check(f'{n} : défilement caché dans une carte', not x['sc'])
        check(f'{n} : texte < 16 px ({x["mn"]:.1f} {x["q"]})', x['mn'] >= 15.9)
    return m
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1366, 'height': 768}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); TITRES = pg.evaluate("async () => (await import('./js/content/notions.js')).NOTIONS.map((n) => [n.title, n.short])")
    def projeter(cols, n=3, mode='tableau', count=3, seed=None, time=0, auto=False):
        pg.goto(URL + '#accueil'); pg.evaluate("async (st) => { const m = await import('./js/store.js'); m.setPref('classeEx', st); }", {'n': n, 'tab': 0, 'count': count, 'mode': mode, 'cols': cols, 'time': time, 'auto': auto, 'son': True, **({'seed': seed} if seed else {})})
        pg.goto(URL + '#classe'); pg.reload(); pg.click('#go'); pg.wait_for_selector('.tin2')
    for (w, h) in [(1366, 768), (1280, 720), (1920, 1080), (3840, 2160)]:
        pg.set_viewport_size({'width': w, 'height': h})
        for ch in range(9):
            for n in (3, 2, 1):
                for mode in ('tableau', 'ardoise'):
                    if w == 3840 and (n == 2 or mode == 'ardoise'): continue
                    projeter([{'ch': str(ch), 'niveau': k} for k in ((1, 2, 3) if n == 3 else (2, 3, 1) if n == 2 else (3, 1, 2))], n, mode, NE, 4242 + ch + n, 180 if ch % 2 else 0)
                    cle = f'{w}×{h} {n} ex.'
                    for i in range(NE):
                        nom = f'{w} ch{ch} {n}× {mode} écran {i + 1}'; m = ok(pg, nom, cle)
                        check(nom + ' : chapitre affiché', not any(t in m['txt'] for T in TITRES for t in T) and 'hapitre' not in m['txt'])
                        sol = pg.evaluate("!!__classe.P(__classe.S.actif).solide && __classe.P(__classe.S.actif).solide.n !== 'boule'"); check(nom + ' : bouton Déplier seulement pour un solide', pg.locator('[data-a="deplier"]').is_visible() == sol)
                        pg.keyboard.press('i'); ok(pg, nom + ' indice', cle)
                        if mode == 'tableau' and i == 0 and pg.locator('#tb0 .tform').count():
                            pg.keyboard.press('Enter'); ok(pg, nom + ' vérifié', cle); check(nom + ' : messages', pg.locator('.cmsg.ko').count() >= 1)
                        if mode == 'ardoise': check(nom + ' : énoncé sans case à remplir', pg.locator('.tbox input, .tbox select, .tbox .tver').count() == 0)
                        if i == 0 and SH and w == 1366: pg.screenshot(path=f'{SH}/c{ch}-{n}{mode[0]}e.png')
                        pg.keyboard.press(' '); ok(pg, nom + ' réponse', cle)
                        check(nom + ' : exercice / réponse, rien d’autre', pg.evaluate(SEC) == 0); check(nom + ' : toutes corrigées', pg.locator('.tbox .crep').count() == n)
                        if i == 0 and SH and w == 1366: pg.screenshot(path=f'{SH}/c{ch}-{n}{mode[0]}c.png')
                        if sol and i == 0: pg.keyboard.press('Escape') if False else None; pg.click('[data-a="deplier"]'); pg.wait_for_selector('.dpcarte .dp-vue svg'); check(nom + ' : solide déplié dans la carte', pg.locator('.dpcarte').count() == 1); pg.click('[data-a="deplier"]'); check(nom + ' : retour à l’exercice', pg.locator('.dpcarte').count() == 0)
                        pg.keyboard.press(' ')
                    check(f'{w} ch{ch} {n}× {mode} fin : retour aux réglages, ni récapitulatif ni impression', pg.locator('#go').count() == 1 and pg.locator('.trecap, #print, .fend').count() == 0)
    pg.set_viewport_size({'width': 1366, 'height': 768})
    # réponse juste au tableau ; touches dans une case ; agrandir ; vidéos ; quitter
    projeter([{'ch': '6', 'niveau': 1}] * 3, 3, seed=77)
    for k in range(3):
        c = pg.evaluate(f'__classe.L[{k}][0].champs[0]')
        if c['type'] in ('entier', 'mesure', 'nom', 'coord', 'nomangle'): break
    else: k = None
    if k is not None:
        pg.click(f'.pcol[data-col="{k}"] .pclab'); pg.locator(f'#tb{k} [data-f]').first.fill(str(c['rep']).replace('.', ',')); pg.keyboard.press('Enter'); check('réponse juste au tableau', pg.locator(f'#tb{k} .cmsg.ok').count() == 1)
        pg.locator(f'#tb{k} [data-f]').first.click(); pg.keyboard.type('c o'); check('les touches écrivent dans la case', pg.locator('.tbox .crep').count() == 0 and pg.locator('.obar').is_hidden()); pg.keyboard.press('Escape')
    pg.keyboard.press('3'); pg.keyboard.press('z'); check('agrandir la carte 3', pg.locator('.pcol:visible').count() == 1 and pg.locator('.pcol.on').get_attribute('data-col') == '2'); ok(pg, 'agrandi', 'agrandi'); pg.keyboard.press('z')
    pg.keyboard.press('ArrowRight'); check('écran suivant', '2 / 3' in pg.inner_text('.fcount')); pg.keyboard.press('ArrowLeft'); pg.keyboard.press('c'); pg.keyboard.press('c'); check('correction cachée', pg.locator('.tbox .crep').count() == 0)
    pg.keyboard.press('o'); check('O : instruments', pg.locator('.obar').is_visible()); pg.keyboard.press('Escape'); check('Échap : instruments rangés', pg.locator('.obar').is_hidden() and pg.locator('.ctni').count() == 1)
    pg.keyboard.press('r'); check('vidéos', pg.locator('#resdlg[open] a').count() >= 1); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); check('quitter', pg.locator('#go').count() == 1)
    # chrono : à la demande, pause, fin du temps, correction automatique
    D = [{'ch': '7', 'niveau': 1}] * 3; projeter(D, 3); check('sans chrono : rien d’affiché', pg.locator('#ftimer, #clock, [data-a="pause"]').count() == 0)
    projeter(D, 3, 'ardoise', time=15); check('chrono lancé', pg.inner_text('#clock') in ('15', '14')); pg.keyboard.press('p'); a = pg.inner_text('#clock'); pg.wait_for_timeout(1300); check('pause', pg.inner_text('#clock') == a and 'Reprendre' in pg.inner_text('[data-a="pause"]')); pg.keyboard.press('+'); check('+ 5 s', int(pg.inner_text('#clock')) == int(a) + 5); pg.keyboard.press('p')
    for _ in range(4): pg.keyboard.press('-')
    pg.wait_for_timeout(200); check('fin du temps : ardoises, pas de correction', 'Ardoises' in pg.inner_text('#clock') and pg.locator('.crep').count() == 0); pg.keyboard.press(' '); pg.wait_for_timeout(100); check('correction à la demande', pg.locator('.crep').count() == 3 and pg.inner_text('#clock') == ''); pg.keyboard.press(' '); pg.wait_for_timeout(100); check('écran suivant : le chrono repart', pg.inner_text('#clock') in ('15', '14'))
    projeter(D, 3, 'ardoise', time=2, auto=True); pg.wait_for_selector('.crep', timeout=5000); check('correction automatique à la fin du temps', pg.locator('.crep').count() == 3); pg.keyboard.press('Escape'); pg.wait_for_selector('#go')
    pg.click('[data-tps="30"]'); check('options du chrono', pg.locator('.ckopt').is_visible()); pg.click('[data-tps="0"]'); check('sans limite', not pg.locator('.ckopt').is_visible())
    ordre = pg.evaluate("[...document.querySelectorAll('#app > *')].map((e) => e.id || e.className || e.tagName)"); check(f'ordre de l’écran comme dans le modèle {ordre}', ordre[0] == 'H1' and ordre.index('cfg') < ordre.index('panel res-panel') < ordre.index('actions'))
    # réglages : différencier ; le module « Déplier un solide » n'apparaît qu'avec le chapitre 0
    pg.click('[data-n="3"]'); pg.click('[data-pre="niveaux"]'); pg.click('[data-ch="5"]'); check('changer de chapitre partout', pg.locator('.ctab').all_inner_texts()[2].count('5 · ') == 1); check('pas de solide à déplier hors du chapitre 0', pg.locator('.dp-lien a[href*=deplier]').count() == 0); check('chapitre 5 : tracer un polygone proposé', pg.locator('.dp-lien a[href*=tracer]').count() == 1)
    pg.click('[data-pre="chapitres"]'); check('chapitres qui se suivent', '7 · ' in pg.locator('.ctab').all_inner_texts()[2])
    pg.click('[data-tab="1"]'); pg.click('[data-ch="0"]'); check('chapitre 0 choisi : module proposé', pg.locator('.dp-lien a[href*=deplier]').count() == 1); pg.click('.dp-lien a[href*=deplier]'); pg.wait_for_selector('.dp-vue svg'); check('module ouvert', 'Chapitre 0' in pg.inner_text('.lead')); pg.click('.lead a'); pg.wait_for_selector('#go')
    if SH: pg.screenshot(path=f'{SH}/c-set.png', full_page=True)
    pg.set_viewport_size({'width': 375, 'height': 740}); pg.reload(); check('mobile réglages', pg.evaluate('document.documentElement.scrollWidth') <= 375)
    check(f'0 erreur JS {errs[:2]}', not errs); b.close()
print('Cartes trop chargées (⤢ Agrandir) :', {k: f'{TROP[k]} / {TOT[k]} ({100 * TROP[k] / TOT[k]:.0f} %)' for k in TOT if k != 'agrandi'})
print(f'✗ {len(fails)} échec(s) sur {nb}' if fails else f'✓ En classe : {nb} vérifications réussies, 0 échec'); sys.exit(bool(fails))
