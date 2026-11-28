#!/usr/bin/env python3
"""Feature tests for the added features (run after tools/build.py).
Usage: python3 tests/test_features.py [built.html]
"""
import json, os, sys, tempfile
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _kit import autopen
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'dist', 'index.html'))
DATA = open(os.path.join(ROOT, 'tests', 'test_data_days.json'), encoding='utf8').read()
res = []
def check(name, ok, extra=''):
    res.append(ok); print(('PASS ' if ok else 'FAIL ') + name + ((' - ' + str(extra)) if extra and not ok else ''))

with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.add_init_script("try{if(!localStorage.getItem('dayEndReport_v6'))localStorage.setItem('dayEndReport_v6',%r)}catch(e){}" % DATA)
    pg.add_init_script("localStorage.setItem('hub_record_off','1')")
    pg.goto('file://' + APP); pg.wait_for_timeout(2000)

    # --- rename
    tabs = pg.eval_on_selector_all('#bar .tab', 'els=>els.map(e=>e.textContent.trim())')
    check('tab says Won Deals', any(t.startswith('Won Deals') for t in tabs) and not any('Deals Tracker' in t for t in tabs), tabs)
    pg.evaluate("hubShow('deals')"); pg.wait_for_timeout(600)
    check('Won Deals page heading', pg.frame_locator('#fDeals').locator('h1').inner_text().strip() == 'Won Deals')

    # --- backup
    pg.click('.tab[data-t=day]'); pg.wait_for_timeout(400)
    with pg.expect_download() as dl: pg.click('#bkBackup')
    f1 = os.path.join(tmp, 'b1.json'); dl.value.save_as(f1); b1 = json.load(open(f1))
    live = pg.evaluate("localStorage.getItem('dayEndReport_v6')")
    check('backup file has format + data', b1.get('format') == 'day-end-report-crm-backup' and b1['keys'].get('dayEndReport_v6') == live and len(b1['keys']) >= 2, list(b1.get('keys', {}))[:5])
    check('backup filename', dl.value.suggested_filename.startswith('backup-') and dl.value.suggested_filename.endswith('.json'), dl.value.suggested_filename)

    # --- restore: change the data, restore, data comes back; a before-restore backup is downloaded first
    pg.evaluate("localStorage.setItem('dayEndReport_v6', JSON.stringify({v:6,days:{}}))")
    downloads = []; pg.on('download', lambda d: downloads.append(d))
    pg.set_input_files('#bkFile', f1); pg.wait_for_timeout(3500)
    check('before-restore backup downloaded', any(d.suggested_filename.startswith('before-restore-') for d in downloads), [d.suggested_filename for d in downloads])
    check('data restored after reload', pg.evaluate("localStorage.getItem('dayEndReport_v6')") == live)
    bad = os.path.join(tmp, 'bad.json'); open(bad, 'w').write('{"hello":1}')
    pg.set_input_files('#bkFile', bad); pg.wait_for_timeout(600)
    check('wrong file refused, data untouched', pg.evaluate("localStorage.getItem('dayEndReport_v6')") == live and 'not a backup' in pg.inner_text('.bk-toast'))

    # (Round 47: the Contacts page and its task notes were removed on purpose; those checks are gone)
    check('no script errors', not errs, errs)
    b.close()
print('\nALL FEATURE TESTS PASSED' if all(res) else '\nFEATURE TESTS FAILED'); sys.exit(0 if all(res) else 1)
