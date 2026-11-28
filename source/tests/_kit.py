# test helper: sections now keep filters / extra tools behind a button; open the panel automatically when a test touches a hidden control
def autopen(pg):
    js = """sel => { const el = document.querySelector(sel); if (!el) return 0; const p = el.closest('.fk-panel'); if (!p || p.classList.contains('open')) return 0; const b = p.previousElementSibling && p.previousElementSibling.querySelector ? null : null; let row = p.previousElementSibling; while (row && !(row.classList && row.classList.contains('fk-row'))) row = row.previousElementSibling; const btn = row && row.querySelector('.fk-btn'); if (btn) { btn.click(); return 1; } return 0; }"""
    def wrap(name):
        orig = getattr(pg, name)
        def f(sel, *a, **k):
            try:
                if isinstance(sel, str) and not sel.startswith('text=') and ':has-text' not in sel and ':near' not in sel:
                    pg.wait_for_timeout(60)
                    if pg.evaluate(js, sel): pg.wait_for_timeout(180)
            except Exception: pass
            return orig(sel, *a, **k)
        setattr(pg, name, f)
    for n in ('click', 'select_option', 'check', 'uncheck', 'fill', 'input_value'): wrap(n)
    return pg
