#!/usr/bin/env python3
"""One-time lossless splitter.

Takes the single-file app and cuts it into editable source files:
  * every <style> and <script> block becomes its own .css / .js file
  * the two embedded iframes (Day End Report, Deals Tracker) become their own documents
  * a manifest records the exact order and the quote-escaping each piece had

tools/build.py puts the pieces back together. The rebuilt file must be byte-identical
to original/*.html (checked by tools/check_parity.py).

Usage: python3 tools/split_original.py original/<file>.html src/
"""
import html, json, os, re, sys

MARK = '@@INCLUDE:{}@@'
BLOCK_PLAIN = re.compile(r'<(style|script)\b([^>]*)>(.*?)</\1>', re.S | re.I)
BLOCK_ESC = re.compile(r'&lt;(style|script)\b((?:(?!&gt;).)*)&gt;(.*?)&lt;/\1&gt;', re.S | re.I)


def esc(t, mode):
    t = t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
    return t.replace("'", '&#x27;') if mode == 'x27' else t


def mode_of(raw, text):
    """which quote escaping reproduces `raw` from the unescaped `text`"""
    for m in ('plain', 'x27'):
        if esc(text, m) == raw:
            return m
    raise SystemExit('cannot reproduce escaping for a piece of %d chars' % len(raw))


def slug(kind, body, attrs, n):
    m = re.search(r'\bid=(?:&quot;|")([\w-]+)', attrs)
    if m:
        return m.group(1)
    m = re.search(r'^\s*(?:/\*|//)\s*=*\s*([A-Za-z][^\n=*]{3,50}?)\s*(?:=|\*/|\n|$)', body)
    if m:
        s = re.sub(r'[^a-z0-9]+', '-', m.group(1).lower()).strip('-')
        return s[:40] or 'block'
    return 'block'


def split(text, prefix, outdir, escaped, manifest, used):
    """returns skeleton text (unescaped) and fills manifest"""
    pat = BLOCK_ESC if escaped else BLOCK_PLAIN
    pieces, pos, n = [], 0, 0
    sk = []
    text_modes = []
    files = []
    for m in pat.finditer(text):
        gap = text[pos:m.start(3)]          # text up to and including the opening tag
        pieces.append(gap)
        body_raw = m.group(3)
        kind = m.group(1).lower()
        attrs = m.group(2)
        body = html.unescape(body_raw) if escaped else body_raw
        n += 1
        base = '%s-%02d-%s' % (kind, n, slug(kind, body, html.unescape(attrs) if escaped else attrs, n))
        ext = 'css' if kind == 'style' else 'js'
        rel = '%s/%s.%s' % (prefix, base, ext)
        used.add(rel)
        os.makedirs(os.path.dirname(os.path.join(outdir, rel)), exist_ok=True)
        with open(os.path.join(outdir, rel), 'w', encoding='utf8', newline='') as f:
            f.write(body)
        files.append({'path': rel, 'mode': mode_of(body_raw, body) if escaped else None})
        pieces.append(MARK.format(rel))
        pos = m.end(3)
    pieces.append(text[pos:])
    return pieces, files


def main(src, outdir):
    s = open(src, encoding='utf8', newline='').read()
    manifest = {'source_sha256': None, 'top': None, 'iframes': []}
    used = set()
    # --- iframes first: cut out the srcdoc values
    ifr = list(re.finditer(r'(<iframe id="(\w+)"[^>]*?srcdoc=")(.*?)("></iframe>)', s, re.S))
    top, pos = [], 0
    for m in ifr:
        name = m.group(2)
        top.append(s[pos:m.start(3)])
        top.append('@@IFRAME:%s@@' % name)
        pos = m.end(3)
        raw = m.group(3)
        # split the escaped doc into text gaps and blocks, then unescape each piece with its own mode
        pieces, files = split(raw, name, outdir, True, manifest, used)
        sk_parts, modes = [], []
        for p in pieces:
            if p.startswith('@@INCLUDE:'):
                sk_parts.append(p)
            else:
                t = html.unescape(p)
                modes.append(mode_of(p, t))
                sk_parts.append(t)
        # the text gaps and include markers alternate: gap, marker, gap, marker, ..., gap
        skeleton = ''.join(sk_parts)
        skel_rel = '%s/index.template.html' % name
        os.makedirs(os.path.join(outdir, name), exist_ok=True)
        with open(os.path.join(outdir, skel_rel), 'w', encoding='utf8', newline='') as f:
            f.write(skeleton)
        manifest['iframes'].append({'name': name, 'skeleton': skel_rel, 'gap_modes': modes, 'blocks': files})
    top.append(s[pos:])
    top_text = ''.join(top)
    # --- top-level doc: its own blocks
    pieces, files = split(top_text, 'hub', outdir, False, manifest, used)
    skeleton = ''.join(pieces)
    with open(os.path.join(outdir, 'index.template.html'), 'w', encoding='utf8', newline='') as f:
        f.write(skeleton)
    manifest['top'] = {'skeleton': 'index.template.html', 'blocks': files}
    with open(os.path.join(outdir, 'manifest.json'), 'w', encoding='utf8') as f:
        json.dump(manifest, f, indent=1)
    print('wrote', len(used), 'block files')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
