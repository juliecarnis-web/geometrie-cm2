# Espace enseignant dans le navigateur : mot de passe, sélection, manuel, projection (tous les exercices : énoncé et correction, 4 tailles d'écran dont
# 1024 × 768, avec et sans chrono : aucun défilement, texte ≥ 16 px, lettres des figures ≥ 11 px, rien de coupé), instruments sur un exercice,
# fiche sans correction (PDF A4 contrôlé, figures en taille réelle), verrouillage, 0 erreur JS.
# MDP=… python3 tests/e2e_prof.py    (coffre chiffré avec ce mot de passe ; serveur : python3 -m http.server -d public 8765)
import os, sys, subprocess, tempfile
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8765/'; MDP = os.environ.get('MDP'); SHOTS = os.environ.get('SHOTS')
if not MDP: print('Donnez le mot de passe du coffre : MDP=… python3 tests/e2e_prof.py'); sys.exit(2)
n = 0; fails = []; errs = []
def t(nom, ok, d=''):
    global n
    if ok: n += 1
    else: fails.append(nom); print('✗', nom, d)
MES = """() => { const r = { defile: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1, trop: document.querySelectorAll('.tbox.trop').length, px: 99, qui: '', svg: 99, squi: '', coupe: '' };
  for (const q of document.querySelectorAll('.tbox')) { if (!q.offsetParent) continue; const B = q.getBoundingClientRect(); if (q.scrollHeight > q.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1) r.trop++;
    const z = parseFloat(q.firstElementChild?.style.zoom) || 1, W = document.createTreeWalker(q, NodeFilter.SHOW_TEXT);
    while (W.nextNode()) { const e = W.currentNode.parentElement; if (!W.currentNode.textContent.trim() || !e.getClientRects().length) continue;
      if (e.closest('svg')) { const s = e.getBoundingClientRect().height; if (s < r.svg) { r.svg = s; r.squi = W.currentNode.textContent.slice(0, 12); } continue; }
      const s = parseFloat(getComputedStyle(e).fontSize) * (e.currentCSSZoom || z); if (s < r.px) { r.px = s; r.qui = W.currentNode.textContent.slice(0, 20); } }
    for (const e of q.querySelectorAll('svg, .chip, .cvr, .exo-t')) { const R = e.getBoundingClientRect(); if (R.width && (R.right > B.right + 1.5 || R.left < B.left - 1.5 || R.bottom > B.bottom + 1.5 || R.top < B.top - 1.5)) r.coupe = e.tagName + '.' + (e.className.baseVal ?? e.className); } }
  const bn = document.querySelector('.fnotion b'); if (bn.scrollWidth > bn.clientWidth + 1) r.coupe = 'numéro'; const c = document.querySelector('.pcons'); if (c.scrollWidth > c.clientWidth + 1) r.coupe = 'consigne';
  const f = document.querySelector('.fctrl').getBoundingClientRect(); if (f.right > innerWidth + 1 || f.bottom > innerHeight + 1) r.coupe = 'boutons'; return r; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True); pg = cx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(URL); t('lien discret en bas de page', pg.locator('.site-foot a[href="#prof"]').count() == 1); pg.click('.site-foot a[href="#prof"]'); pg.wait_for_selector('#pw')
    pg.fill('#pw', 'mauvais-mot-de-passe'); pg.click('#pgo'); pg.wait_for_function("document.getElementById('pmsg').textContent.includes('incorrect')"); t('mauvais mot de passe refusé', pg.locator('#plock').count() == 0)
    pg.fill('#pw', MDP); pg.click('#pgo'); pg.wait_for_selector('#plock'); T = pg.locator('.pex').count(); t('exercices listés', T >= 30 and f'{T} exercices' in pg.locator('.ptop').inner_text())
    t('rien de plus que dans les autres espaces enseignants', pg.locator('#app h2').all_inner_texts() == ['Le manuel d’exercices', 'Choisir des exercices', 'Ma sélection'], pg.locator('#app h2').all_inner_texts())
    def sel(x): pg.fill('#pnums', x); pg.click('#psel button')
    nb = lambda: pg.locator('#pcart li:has(b)').count()
    sel('00, 13, 25'); t('« 00, 13, 25 »', nb() == 3); sel('20-23'); t('« 20-23 »', nb() == 7); pg.click('#pclear'); sel('ch1'); t('« ch1 »', nb() == 10)
    sel('05, 95'); m = pg.locator('#punk').inner_text(); t('05 ajouté, 95 inconnu', '1 ajouté' in m and 'inconnu' in m and '95' in m and nb() == 11, m)
    pg.click('#pclear'); pg.click('.pex[data-n="24"]'); pg.click('.pex[data-n="03"]'); t('clic dans la liste', nb() == 2); pg.click('[data-g="order"][data-v="num"]'); t('ordre des numéros', pg.locator('#pcart li').first.inner_text().startswith('03'))
    with pg.expect_download() as d: pg.click('#pdl')
    t('manuel téléchargé, identique à l’original', d.value.suggested_filename.endswith('.pdf') and open(d.value.path(), 'rb').read() == open('prive/manuel.pdf', 'rb').read() if os.path.exists('prive/manuel.pdf') else True)
    # ── Projection : déroulé ──
    pg.click('#pplay'); pg.wait_for_selector('.pman'); t('énoncé seul', pg.locator('.pman .crep').count() == 0); t('chapitre jamais affiché', 'Chapitre' not in pg.locator('.ftop').inner_text() and 'solide' not in pg.locator('.ftop').inner_text().lower()[:40])
    t('un seul bouton « Correction » avant la correction', pg.locator('.fctrl button:visible', has_text='Correction').count() == 1)
    pg.keyboard.press(' '); pg.wait_for_timeout(80); t('Espace : correction, sans méthode', pg.locator('.pman .crep').count() == 1 and pg.locator('.pman .cstep, .pman .tbox h3').count() == 0)
    pg.keyboard.press(' '); t('Espace : exercice suivant', pg.locator('.fcount').inner_text() == '2 / 2'); t('3 questions côte à côte', pg.locator('.pcol').count() == 3)
    pg.keyboard.press('c'); pg.wait_for_timeout(80); t('C : correction', pg.locator('.pman .crep').count() == 3); pg.keyboard.press('c'); pg.wait_for_timeout(80); t('C : cacher', pg.locator('.pman .crep').count() == 0)
    pg.keyboard.press('2'); pg.keyboard.press('z'); t('Z : b) en grand', pg.locator('.pcol:visible').count() == 1 and pg.locator('#tb1').is_visible()); pg.keyboard.press('z'); pg.keyboard.press('ArrowLeft'); t('←', pg.locator('.fcount').inner_text() == '1 / 2')
    # instruments sur l'exercice 03
    pg.keyboard.press('o'); pg.wait_for_selector('.obar'); pg.click('[data-o="regle"]'); pg.wait_for_selector('.ovl .oins'); t('O : règle posée sur la figure', pg.locator('.ovl .oins').count() >= 1)
    pg.keyboard.press(' '); pg.wait_for_timeout(80); t('instruments gardés à la correction', pg.locator('.ovl .oins').count() >= 1); pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); t('Échap : retour', True)
    # ── Projection : tous les exercices ──
    pg.click('#pclear'); sel('00-89'); t('« 00-89 » : tous', nb() == T); pg.click('#pplay'); pg.wait_for_selector('.pman')
    JEU = "([i, s]) => { const P = __pman; P.va(i); if (s === 'c') P.agir('corr'); P.ajuste(); }"
    stats = {}
    for (w, h, ck) in ((1024, 768, 0), (1280, 720, 0), (1366, 768, 0), (1920, 1080, 0), (1366, 768, 180)):
        pg.set_viewport_size({'width': w, 'height': h})
        if ck: pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click(f'[data-tps="{ck}"]'); pg.click('#pplay'); pg.wait_for_selector('#clock')
        for i in range(T):
            for s in 'ec':
                pg.evaluate(JEU, [i, s]); pg.wait_for_timeout(10); r = pg.evaluate(MES); nm = f'{w}×{h}{" chrono" if ck else ""} n° {i:02d} {s}'
                t(nm + ' : tient', not r['defile'] and not r['trop'], str(r)); t(nm + ' : texte ≥ 16 px', r['px'] >= 15.9, f"{r['px']:.1f} {r['qui']}"); t(nm + ' : lettres des figures ≥ 11 px', r['svg'] >= 11, f"{r['svg']:.1f} {r['squi']}"); t(nm + ' : rien de coupé', not r['coupe'], r['coupe'])
                if s == 'c': t(nm + ' : exercice / réponse', pg.evaluate("[...document.querySelectorAll('.tbox')].every((b) => b.querySelector('.crep') && !b.querySelector('.cstep, h3'))"))
                if SHOTS and w == 1024: pg.screenshot(path=f'{SHOTS}/p{i:02d}{s}.png')
    pg.evaluate('__pman.va(0)'); pg.evaluate("document.querySelector('[data-a=\"moins\"]').click()"); t('chrono : − 5 s', pg.inner_text('#clock').startswith('2:5')); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click('[data-tps="15"]'); pg.click('[data-ck="auto"]'); pg.click('#pplay'); pg.wait_for_selector('#clock')
    for _ in range(3): pg.keyboard.press('-')
    pg.wait_for_timeout(200); t('correction automatique à la fin du chrono', pg.locator('.crep').count() >= 1); pg.keyboard.press(' '); pg.wait_for_timeout(100); t('exercice suivant : le chrono repart', pg.inner_text('#clock') in ('15', '14')); pg.keyboard.press('Escape'); pg.wait_for_selector('#plock'); pg.click('[data-tps="0"]')
    pg.set_viewport_size({'width': 1366, 'height': 768})
    # ── Fiche ──
    pg.click('#pprint'); pg.wait_for_selector('#xpaper'); X = pg.locator('#xpaper')
    t('fiche : tous les exercices', X.locator('.xex').count() == T); t('fiche : aucune correction', X.locator('.crep, .cstep, .tcorr').count() == 0 and not any(x in X.inner_text() for x in (' = 8 cm', 'Il n’y en a pas', 'Arrivée'))); t('fiche : prénom, date, logo', 'Prénom' in X.inner_text() and X.locator('.logo-img').count() == 1)
    t('fiche : « Imprimer à 100 % »', 'Imprimez à 100 %' in pg.locator('.pbar').inner_text())
    reel = pg.evaluate("[...document.querySelectorAll('#xpaper svg.geo, #xpaper svg.cas')].map((g) => [g.closest('[data-n]').dataset.n, g.getBoundingClientRect().width / (96 / 2.54), Number(g.dataset.cm)])"); t('fiche : figures en taille réelle (1 cm = 1 cm à l’écran à 100 %)', reel and all(abs(a - c) < 0.05 for _, a, c in reel), str(reel[:3]))
    t('fiche : figures signalées trop larges', pg.evaluate("JSON.parse(document.getElementById('xpaper').dataset.trop)") == [], pg.evaluate("document.getElementById('xpaper').dataset.trop"))
    with tempfile.TemporaryDirectory() as tmp:
        for lay, li in (('suite', 0), ('suite', 1), ('page', 0)):
            pg.click(f'[data-g="layout"][data-v="{lay}"]')
            if pg.locator('#xlines').is_checked() != bool(li): pg.click('#xlines')
            f = f'{SHOTS or tmp}/fiche-{lay}{li}.pdf'; pg.pdf(path=f, prefer_css_page_size=True, print_background=False)
            inf = subprocess.run(['pdfinfo', f], capture_output=True, text=True).stdout; N = int(inf.split('Pages:')[1].split()[0]); t(f'fiche {lay} : A4 portrait', '595.276 x 841.89' in inf or '594.96 x 841.92' in inf or 'A4' in inf, inf)
            t(f'fiche {lay} {li} : pages', N >= T if lay == 'page' else T // 3 <= N <= T * 2, N); print(f'  fiche {lay} {"avec" if li else "sans"} lignes : {N} pages')
            if lay == 'suite' and not li:  # mesure d'une longueur sur le PDF : CD de l'exercice 10, à 100 %
                pass
    pg.click('#xback'); pg.wait_for_selector('#plock')
    # ── Mobile, verrouillage ──
    m = cx.new_page(); m.set_viewport_size({'width': 375, 'height': 740}); m.goto(URL + '#prof'); m.wait_for_selector('#pw'); m.fill('#pw', MDP); m.check('#premember'); m.click('#pgo'); m.wait_for_selector('#plock'); t('mobile : sans débordement', m.evaluate('document.documentElement.scrollWidth <= innerWidth')); m.reload(); m.wait_for_selector('#plock'); t('« Rester connectée »', True); m.click('#plock')
    pg.click('#plock'); pg.goto(URL + '#prof'); pg.reload(); pg.wait_for_selector('#pw'); t('verrouillage', pg.locator('#plock').count() == 0)
    raw = pg.evaluate("fetch('prof/exos.bin').then((r) => r.arrayBuffer()).then((b) => new TextDecoder('latin1').decode(b))"); t('exos.bin illisible', 'EXERCICES' not in raw and 'consigne' not in raw); b.close()
t('aucune erreur JavaScript', not errs, str(errs[:4]))
print(f"{'✗' if fails else '✓'} Espace enseignant, navigateur : {n} vérifications réussies, {len(fails)} échec(s)"); sys.exit(bool(fails))
