#!/usr/bin/env python3
"""Registers a new source block in the template + manifest. usage: addblock.py <top|fDay|fDeals> <path> <html-tag-line> <after-path>"""
import json, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
where, path, tag, after = sys.argv[1:5]
mf = os.path.join(R, 'src', 'manifest.json'); m = json.load(open(mf))
tpl = os.path.join(R, 'src', 'index.template.html' if where == 'top' else where + '/index.template.html')
blocks = m['top']['blocks'] if where == 'top' else [i for i in m['iframes'] if i['name'] == where][0]['blocks']
if any(b['path'] == path for b in blocks): print('already registered', path); sys.exit(0)
idx = [b['path'] for b in blocks].index(after) + 1
blocks.insert(idx, {'path': path, 'mode': None if where == 'top' else 'plain'})
if where != 'top':
    fr = [i for i in m['iframes'] if i['name'] == where][0]; fr['gap_modes'].append('plain')
json.dump(m, open(mf, 'w'), indent=2)
t = open(tpl, encoding='utf8').read(); marker = '@@INCLUDE:%s@@' % after
i = t.index(marker); j = t.index('\n', i) + 1
t = t[:j] + tag + '\n' + t[j:]; open(tpl, 'w', encoding='utf8').write(t); print('registered', path)
