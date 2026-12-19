# Saisie automatique des réponses, justes ou fausses, dans tous les types de champs (partagée par les tests navigateur).
EX = "() => { const P = window.__ex; return { trace: !!P.trace, champs: P.champs.map((c) => ({ id: c.id, type: c.type, rep: c.rep ?? null, bons: c.bons ?? null, groupes: c.groupes ?? null, opts: c.opts ?? null, n: c.etapes?.length ?? 0, avant: c.avant ?? null })) }; }"
def remplir(pg, C, juste, essai=0):
    for c in C:
        i, t = c['id'], c['type']; f = pg.locator(f'[data-f="{i}"]'); z = f'[data-z="{i}"]'
        if t == 'entier': f.fill(str(c['rep'] if juste else 30 + essai))
        elif t == 'mesure': f.fill(str(c['rep']).replace('.', ',') if juste else str(int(c['rep']) + 3 + essai))
        elif t == 'choix': pg.locator(f'{z} [data-o]').nth(c['rep'] if juste else (c['rep'] + 1 + essai) % pg.locator(f'{z} [data-o]').count()).click()
        elif t == 'figures':
            n = pg.locator(f'{z} [data-o]').count(); W = [k for k in range(n) if k not in c['rep']]; veut = c['rep'] if juste else W[:1 + essai] if len(W) > essai else W[:1] + c['rep'][:1]  # un seul patron faux : 2e essai différent du 1er
            for k in range(n):
                b = pg.locator(f'{z} [data-o]').nth(k)
                if (b.get_attribute('aria-pressed') == 'true') != (k in veut): b.click()
        elif t == 'nom': f.fill(c['rep'] if juste else 'XY'[essai])
        elif t == 'alignes': f.fill(', '.join(c['groupes'][0]) if juste else 'A B' + ' M' * essai)
        elif t == 'coord': f.fill(c['rep'].lower() if juste else [x for x in ('H10', 'G9', 'A1') if x != c['rep']][essai])
        elif t == 'cible':
            ids = pg.eval_on_selector_all(f'{z} [data-cib]', 'L => L.map(e => e.dataset.cib)'); v = [x for x in ids if x in c['bons']][0] if juste else [x for x in ids if x not in c['bons']][essai]
            g = pg.locator(f'{z} [data-cib="{v}"]'); g.focus(); pg.keyboard.press('Enter'); assert pg.locator(f'{z} .sel').first.get_attribute('data-cib') == v
        elif t == 'nomangle': f.fill(c['rep'].lower() if juste else (c['rep'][1] + c['rep'][0] + c['rep'][2], 'XYZ')[essai])
        elif t == 'cibles':
            while pg.locator(f'{z} .sel').count(): pg.locator(f'{z} .sel').first.focus(); pg.keyboard.press('Enter')
            ids = pg.eval_on_selector_all(f'{z} [data-cib]', 'L => L.map(e => e.dataset.cib)'); v = c['rep'] if juste else [x for x in ids if x not in c['rep']][essai:essai + 1] or c['rep'][:-1]
            for x in v: pg.locator(f'{z} [data-cib="{x}"]').focus(); pg.keyboard.press('Enter')
        elif t == 'ordre':
            while pg.locator(f'{z} [data-r]').count(): pg.locator(f'{z} [data-r]').first.click()
            L = list(range(c['n'])); V = L if juste else L[::-1] if essai == 0 else L[1:] + L[:1]
            for k in V: pg.click(f'{z} [data-i="{k}"]')
        elif t == 'trous':
            for k in range(len(c['opts'])): pg.locator(f'{z} [data-t="{k}"]').select_option(c['bons'][k][0] if juste else [o for o in c['opts'][k] if o not in c['bons'][k]][essai])
        elif t == 'trajet':
            while pg.locator(f'{z} output .fl').count(): pg.click(f'{z} [data-d="x"]')
            for k in (c['rep'] if juste else '>' * (1 + essai)): pg.click(f'{z} [data-d="{k}"]')
