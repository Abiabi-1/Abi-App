#!/usr/bin/env python3
"""Round 65: compare the old-build and new-build results of run_all_both.sh. Prints regressions (pass on old, fail on new)."""
import os, re, sys
OUT = sys.argv[1]
def parse(f):
    res = {}; tb = 0; txt = open(f, errors='replace').read() if os.path.exists(f) else ''
    for line in txt.splitlines():
        m = re.match(r'(PASS|FAIL|ok|FAIL:)\s+(.*)', line)
        if not m: continue
        st = 'P' if m.group(1) in ('PASS', 'ok') else 'F'
        name = re.sub(r'\s+[\[\({].*$', '', m.group(2)).strip()[:140]
        name = re.sub(r'\s+-?\d[\d.,]*(px)?\s*$', '', name)
        res.setdefault(name, []).append(st)
    tb = txt.count('Traceback'); last = txt.strip().splitlines()[-1] if txt.strip() else ''
    return res, tb, last
tot = {'reg': 0, 'tests': 0}
for t in sorted(os.listdir(os.path.join(OUT, 'new'))):
    o, otb, olast = parse(os.path.join(OUT, 'old', t)); n, ntb, nlast = parse(os.path.join(OUT, 'new', t)); tot['tests'] += 1
    regs = [k for k in n if 'F' in n[k] and k in o and 'F' not in o[k]]
    missing = [k for k in o if k not in n and 'F' not in o[k]]
    flag = regs or (ntb > otb) or (missing and ntb > 0)
    oldf = sum(1 for k in o if 'F' in o[k]); newf = sum(1 for k in n if 'F' in n[k])
    print(('REG  ' if flag else 'same ') + t[:-4], 'old_fail=%d new_fail=%d old_tb=%d new_tb=%d' % (oldf, newf, otb, ntb))
    for k in regs: print('       regression:', k); tot['reg'] += 1
    if ntb > otb: print('       crashed on new:', nlast[:200])
    if missing and ntb > 0: print('       checks not reached on new:', len(missing))
print('TOTAL tests %d, regressions %d' % (tot['tests'], tot['reg']))
