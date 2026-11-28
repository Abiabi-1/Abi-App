#!/usr/bin/env python3
"""Round 65: run one of the old Python feature tests against a build, without a web server.
Usage: python3 tests/run_py.py <build dir with index.html> tests/test_vNN.py

- http://localhost:8765/* is served from the build dir by the test browser itself (request routing); every other host is
  blocked unless the test routes it itself (mock_supabase), so no test can reach the real cloud.
- The installed Chromium is used.
- Round 64 builds have no embedded pages: page.frame(name='fDay'), page.frames, frame_locator('#fDay') get a stand-in
  that runs code inside the section (same globals) and finds elements inside it – the old tests run unchanged.
"""
import os, sys, runpy, mimetypes, json
from playwright.sync_api import sync_playwright
import playwright.sync_api._generated as G

DIST = os.path.abspath(sys.argv[1]); TEST = os.path.abspath(sys.argv[2])
EXE = '/opt/pw-browsers/chromium'
if os.path.isdir(EXE):
    for root, dirs, files in os.walk(EXE):
        if 'chrome' in files: EXE = os.path.join(root, 'chrome'); break

def serve(route):
    url = route.request.url
    if __import__('re').match(r'http://(?:localhost|127\.0\.0\.1):\d+/(rest|auth|realtime|functions|storage)/', url): return route.continue_()
    import re as _re
    m = _re.match(r'http://(?:localhost|127\.0\.0\.1):\d+/', url)
    if m:
        path = url.split('?')[0].split('#')[0][m.end():] or 'index.html'
        f = os.path.join(DIST, path)
        if os.path.isfile(f):
            ct = mimetypes.guess_type(f)[0] or 'application/octet-stream'
            return route.fulfill(status=200, body=open(f, 'rb').read(), headers={'Content-Type': ct})
        return route.fulfill(status=404, body='')
    return route.abort()

_cont = G.Route.continue_
def _api(url): return __import__('re').match(r'http://(?:localhost|127\.0\.0\.1):\d+/(rest|auth|realtime|functions|storage)/', url)
def continue_(self, *a, **k):
    if _api(self.request.url): return _cont(self, *a, **k)
    if __import__('re').match(r'http://(?:localhost|127\.0\.0\.1):\d+/', self.request.url): return serve(self)
    return _cont(self, *a, **k)
G.Route.continue_ = continue_
_fb = G.Route.fallback
def fallback(self, *a, **k):
    if _api(self.request.url): return _fb(self, *a, **k)
    if __import__('re').match(r'http://(?:localhost|127\.0\.0\.1):\d+/', self.request.url): return serve(self)
    return _fb(self, *a, **k)
G.Route.fallback = fallback
_ab = G.Route.abort
def abort(self, *a, **k):
    if _api(self.request.url): return _ab(self, *a, **k)
    if __import__('re').match(r'http://(?:localhost|127\.0\.0\.1):\d+/', self.request.url): return serve(self)
    return _ab(self, *a, **k)
G.Route.abort = abort
_goto = G.Page.goto
def goto(self, url, *a, **k):
    import re as _r
    if isinstance(url, str):
        m = _r.match(r'file://.*/dist/(.*)$', url)
        if m: url = 'http://localhost:8765/' + (m.group(1) or 'index.html')
    return _goto(self, url, *a, **k)
G.Page.goto = goto
_launch = G.BrowserType.launch
def launch(self, *a, **k):
    if 'executable_path' not in k and os.path.isfile(EXE): k['executable_path'] = EXE
    return _launch(self, *a, **k)
G.BrowserType.launch = launch
_nc = G.Browser.new_context
def new_context(self, *a, **k):
    c = _nc(self, *a, **k); c.route('**/*', serve); return c
G.Browser.new_context = new_context
_np = G.Browser.new_page
def new_page(self, *a, **k):
    pg = _np(self, *a, **k); pg.context.route('**/*', serve); return pg
G.Browser.new_page = new_page
_lpc = G.BrowserType.launch_persistent_context
def lpc(self, *a, **k):
    if 'executable_path' not in k and os.path.isfile(EXE): k['executable_path'] = EXE
    c = _lpc(self, *a, **k); c.route('**/*', serve); return c
G.BrowserType.launch_persistent_context = lpc

def fix_sel(s):
    import re
    if not isinstance(s, str): return s
    s = re.sub(r'(^|[\s>+~,(])html(?![\w-])', r'\1.vf-html', s)
    return re.sub(r'(^|[^\w.#-])body(?![\w-])', r'\1.vf-body', s)

class VFrame:
    """stand-in for the old embedded page (a Playwright Frame)"""
    def __init__(self, page, name): self.page = page; self.name = name; self.url = 'about:srcdoc'
    def __bool__(self): return True
    def __eq__(self, o): return isinstance(o, VFrame) and o.name == self.name
    def __hash__(self): return hash(self.name)
    def _host(self): return self.page.locator('#' + self.name)
    def evaluate(self, expr, arg=None):
        return self.page.evaluate("([name, src, arg]) => { const vf = window.__vf.frames[name]; let v; try { v = vf.X.ev('(' + src + '\\n)'); } catch (e) { if (!(e instanceof SyntaxError)) throw e; v = vf.X.ev(src); } return typeof v === 'function' ? v.call(vf.W, arg) : v; }", [self.name, expr, arg])
    def evaluate_handle(self, expr, arg=None):
        return self.page.evaluate_handle("([name, src, arg]) => { const vf = window.__vf.frames[name]; let v; try { v = vf.X.ev('(' + src + '\\n)'); } catch (e) { if (!(e instanceof SyntaxError)) throw e; v = vf.X.ev(src); } return typeof v === 'function' ? v.call(vf.W, arg) : v; }", [self.name, expr, arg])
    def wait_for_function(self, expr, arg=None, **k):
        return self.page.wait_for_function("([name, src, arg]) => { const vf = window.__vf.frames[name]; if (!vf || !vf.X.ev) return false; let v; try { v = vf.X.ev('(' + src + '\\n)'); } catch (e) { if (!(e instanceof SyntaxError)) throw e; v = vf.X.ev(src); } return typeof v === 'function' ? v.call(vf.W, arg) : v; }", arg=[self.name, expr, arg], **k)
    def locator(self, sel, **k): return self._host().locator(fix_sel(sel), **k)
    def get_by_text(self, *a, **k): return self._host().get_by_text(*a, **k)
    def get_by_role(self, *a, **k): return self._host().get_by_role(*a, **k)
    def get_by_placeholder(self, *a, **k): return self._host().get_by_placeholder(*a, **k)
    def query_selector(self, sel):
        l = self.locator(sel)
        return l.first.element_handle() if l.count() else None
    def query_selector_all(self, sel): return self.locator(sel).element_handles()
    def wait_for_selector(self, sel, **k): l = self.locator(sel).first; l.wait_for(**k); return l.element_handle()
    def wait_for_timeout(self, ms): return self.page.wait_for_timeout(ms)
    def wait_for_load_state(self, *a, **k): return None
    def click(self, sel, **k): return self.locator(sel).first.click(**k)
    def dblclick(self, sel, **k): return self.locator(sel).first.dblclick(**k)
    def fill(self, sel, v, **k): return self.locator(sel).first.fill(v, **k)
    def type(self, sel, v, **k): return self.locator(sel).first.type(v, **k)
    def press(self, sel, key, **k): return self.locator(sel).first.press(key, **k)
    def hover(self, sel, **k): return self.locator(sel).first.hover(**k)
    def focus(self, sel, **k): return self.locator(sel).first.focus(**k)
    def check(self, sel, **k): return self.locator(sel).first.check(**k)
    def uncheck(self, sel, **k): return self.locator(sel).first.uncheck(**k)
    def select_option(self, sel, *a, **k): return self.locator(sel).first.select_option(*a, **k)
    def input_value(self, sel, **k): return self.locator(sel).first.input_value(**k)
    def inner_text(self, sel, **k): return self.locator(sel).first.inner_text(**k)
    def text_content(self, sel, **k): return self.locator(sel).first.text_content(**k)
    def get_attribute(self, sel, n, **k): return self.locator(sel).first.get_attribute(n, **k)
    def is_visible(self, sel, **k): return self.locator(sel).first.is_visible(**k)
    def dispatch_event(self, sel, t, *a, **k): return self.locator(sel).first.dispatch_event(t, *a, **k)
    def content(self): return self.evaluate("() => document.documentElement.outerHTML")
    @property
    def parent_frame(self): return self.page.main_frame
    def frame_element(self): return self._host().element_handle()

def is_v(page):
    c = getattr(page, '_vf_cache', None)
    if c: return c
    try: c = page.evaluate("() => !!(window.__vf && window.__vf.frames && Object.keys(window.__vf.frames).length)")
    except Exception: return False
    if c: page._vf_cache = True
    return c
# page-level selectors must not see inside the sections (they could not see inside the old embedded pages)
import re as _re
def _light(sel): return isinstance(sel, str) and not sel.lstrip().startswith(('#fDay', '#fDeals', 'iframe')) and '>>' not in sel and not _re.match(r'^\s*[\w:-]+=', sel)
_ploc = G.Page.locator
def plocator(self, sel, **k):
    if _light(sel) and is_v(self): return _ploc(self, 'css:light=' + sel, **k)
    return _ploc(self, sel, **k)
G.Page.locator = plocator
def _via(name):
    orig = getattr(G.Page, name)
    def f(self, sel, *a, **k):
        if _light(sel) and is_v(self): sel = 'css:light=' + sel
        return orig(self, sel, *a, **k)
    setattr(G.Page, name, f)
for _n in ('click', 'dblclick', 'fill', 'type', 'press', 'hover', 'check', 'uncheck', 'select_option', 'input_value', 'inner_text', 'inner_html', 'text_content', 'get_attribute', 'is_visible', 'is_hidden', 'is_checked', 'is_enabled', 'focus', 'dispatch_event', 'query_selector', 'query_selector_all', 'wait_for_selector', 'tap', 'set_input_files', 'eval_on_selector', 'eval_on_selector_all'):
    if hasattr(G.Page, _n): _via(_n)
_frame = G.Page.frame
def frame(self, name=None, url=None):
    f = _frame(self, name=name, url=url) if (name or url) else None
    if f: return f
    if name in ('fDay', 'fDeals') and is_v(self): return VFrame(self, name)
    return f
G.Page.frame = frame
_frames = G.Page.frames
def frames(self):
    fs = _frames.fget(self)
    if is_v(self): return list(fs) + [VFrame(self, 'fDay'), VFrame(self, 'fDeals')]
    return fs
G.Page.frames = property(frames)
_fl = G.Page.frame_locator
def frame_locator(self, sel):
    if sel in ('#fDay', '#fDeals', 'iframe#fDay', 'iframe#fDeals') and is_v(self): return self.locator(sel.replace('iframe', ''))
    return _fl(self, sel)
G.Page.frame_locator = frame_locator

os.chdir(os.path.dirname(TEST)); sys.path.insert(0, os.path.dirname(TEST)); sys.argv = [TEST]
runpy.run_path(TEST, run_name='__main__')
