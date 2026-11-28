#!/usr/bin/env python3
"""Parity check: does the built app still behave exactly like the original?

  1. byte check   - built file vs original/*.html (only meaningful until the first intentional change)
  2. behaviour    - open the built file in a headless browser with fixed test data and compare what each
                    section shows (reports, monthly/yearly/all-days reports, plan breakdown, contacts, tasks)
                    against tests/golden/ (captured from the original file)

Usage: python3 tools/check_parity.py [--skip-bytes]
Anything listed under tests/allowed_changes.txt (one file name per line) is reported but does not fail the check;
use it only for changes you asked for.
"""
import difflib, hashlib, os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(ROOT, 'original', 'Day_End_Report_and_Deals_Tracker_w_Tasks_.html')
ok = True
with tempfile.TemporaryDirectory() as tmp:
    built = os.path.join(tmp, 'built.html')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), built], stdout=subprocess.DEVNULL)
    if '--skip-bytes' not in sys.argv:
        a, b = hashlib.sha256(open(built, 'rb').read()).hexdigest(), hashlib.sha256(open(ORIG, 'rb').read()).hexdigest()
        print('byte-identical to original:', a == b); ok &= (a == b)
    out = os.path.join(tmp, 'cap')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools', 'capture.py'), built, out], stdout=subprocess.DEVNULL)
    allowed = set()
    p = os.path.join(ROOT, 'tests', 'allowed_changes.txt')
    if os.path.exists(p): allowed = {l.strip() for l in open(p) if l.strip()}
    gold = os.path.join(ROOT, 'tests', 'golden')
    for n in sorted(os.listdir(gold)):
        g = open(os.path.join(gold, n), encoding='utf8').read(); cp = os.path.join(out, n); c = open(cp, encoding='utf8').read() if os.path.exists(cp) else ''   # Round 47: the Contacts page was removed, so its captures no longer exist
        same = g == c
        print(('PASS ' if same else ('ALLOWED ' if n in allowed else 'FAIL ')) + n)
        if not same:
            print(''.join(list(difflib.unified_diff(g.splitlines(1), c.splitlines(1), 'golden/' + n, 'built/' + n))[:40]))
            if n not in allowed: ok = False
print('\nPARITY OK' if ok else '\nPARITY FAILED'); sys.exit(0 if ok else 1)
