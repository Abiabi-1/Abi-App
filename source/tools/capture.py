#!/usr/bin/env python3
"""Open an app file in a fresh headless browser and capture what each section shows.
Usage: python3 tools/capture.py <app.html> <out_dir>
Writes day_report.txt, deals_report.txt, day_period_*.txt, deals_period_*.txt, customers.txt, tasks.txt, errors.txt
"""
import os, re, sys, time
from playwright.sync_api import sync_playwright

SEED_DAY = '2026-11-10'      # a day from tests/test_data_days.json
def norm(t):
    t = re.sub(r'[ \t]+\n', '\n', t.replace('\r', ''))
    return t.strip() + '\n'

def main(app, out):
    os.makedirs(out, exist_ok=True)
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_context(viewport={'width': 1280, 'height': 900}).new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        data = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'test_data_days.json'), encoding='utf8').read()
        # fixed test data, stored before the app starts (the app migrates / syncs it exactly as it would real data)
        pg.add_init_script("try{if(!localStorage.getItem('dayEndReport_v6'))localStorage.setItem('dayEndReport_v6',%r)}catch(e){}" % data)
        pg.goto('file://' + os.path.abspath(app)); time.sleep(2.0)
        def save(n, t): open(os.path.join(out, n), 'w', encoding='utf8').write(norm(t))
        for key, frame in (('day', 'fDay'), ('deals', 'fDeals')):
            fr = pg.frame_locator('#' + frame)
            pg.evaluate("k=>hubShow(k)", key); time.sleep(0.8)
            pg.evaluate("document.getElementById('%s').contentWindow.setDay('%s')" % (frame, SEED_DAY)); time.sleep(0.5)
            save(key + '_report.txt', fr.locator('#reportPreview').inner_text())
            for mode in ('month', 'year', 'all'):
                try:
                    fr.locator('#periodMode button[data-m=%s]' % mode).click(); time.sleep(0.4)
                    save('%s_period_%s.txt' % (key, mode), fr.locator('#periodPreview').inner_text())
                except Exception as e:
                    errs.append('period %s %s: %s' % (key, mode, e))
            try: save(key + '_plan_breakdown.txt', fr.locator('#statsCard, #planGrid').first.inner_text())
            except Exception: pass
        pg.evaluate("hubShow('crm')"); time.sleep(1.2)
        save('customers.txt', pg.inner_text('#crmView'))
        for tag, who in (('beta', 'Beta Cafe'), ('gamma', 'Gamma Traders'), ('zeta', 'Zeta Salon')):
            try:
                cid = pg.get_attribute('tr[data-a=open]:has-text("%s")' % who, 'data-id')
                pg.evaluate("(id)=>{ if (window.hubRecord) hubRecord.close(); hubCRM.openOld(id); }", cid); time.sleep(0.5)
                save('contact_%s_overview.txt' % tag, pg.inner_text('#crmView'))
                pg.click('#crmView button[data-a=pt][data-t=notes]'); time.sleep(0.3)
                save('contact_%s_notes.txt' % tag, pg.inner_text('#crmView'))
                pg.click('#crmView button[data-a=back]'); time.sleep(0.4)
            except Exception as e:
                errs.append('contact %s: %s' % (who, e))
        pg.click('.tab[data-t=tasks]'); time.sleep(1.0)
        save('tasks.txt', pg.inner_text('#tasksView'))
        b.close()
    open(os.path.join(out, 'errors.txt'), 'w').write('\n'.join(errs) + ('\n' if errs else ''))
    print('captured to', out, '| errors:', len(errs))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
