#!/usr/bin/env python3
"""One-time: give the generic block files readable names (updates manifest + skeleton markers)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'src')
MAP = {
 'hub/style-01-block.css': 'hub/style-01-hub-shell.css',
 'hub/script-03-block.js': 'hub/script-03-hub-sync.js',
 'hub/script-04-block.js': 'hub/script-04-smart-text.js',
 'hub/script-05-block.js': 'hub/script-05-customers-crm.js',
 'hub/script-06-block.js': 'hub/script-06-tasks-and-scroll-nav.js',
 'fDay/style-01-block.css': 'fDay/style-01-day-main.css',
 'fDay/script-02-block.js': 'fDay/script-02-day-main.js',
 'fDay/script-04-block.js': 'fDay/script-04-day-quick-add.js',
 'fDeals/style-01-block.css': 'fDeals/style-01-deals-main.css',
 'fDeals/script-02-block.js': 'fDeals/script-02-deals-main.js',
 'fDeals/script-04-block.js': 'fDeals/script-04-deals-quick-add.js',
}
docs = ['index.template.html', 'fDay/index.template.html', 'fDeals/index.template.html', 'manifest.json']
for old, new in MAP.items():
    os.rename(os.path.join(SRC, old), os.path.join(SRC, new))
for d in docs:
    p = os.path.join(SRC, d); t = open(p, encoding='utf8', newline='').read()
    for old, new in MAP.items(): t = t.replace(old, new)
    open(p, 'w', encoding='utf8', newline='').write(t)
print('renamed', len(MAP))
