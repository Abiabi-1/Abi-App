// Round 97: changeable shortcuts, no white focus pill, themed default controls. Usage: node r97.test.cjs <build dir>   (made-up data only)
const dist = process.argv[2]; process.env.LEGACY_DIST = dist;
const H = require('./_h.cjs'); let fails = 0; const check = (n, ok, i) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || !i ? '' : ' :: ' + String(i).slice(0, 300))); if (!ok) fails++; };
(async () => {
  const b = await H.chromium.launch();
  for (const [name, vp, touch] of [['PC', { width: 1280, height: 860 }, false], ['phone', { width: 390, height: 820 }, true]]) {
    const ctx = await H.context(b, { viewport: vp, device: touch ? { hasTouch: true } : undefined });
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', e => p.__e.push(String(e && (e.stack || e.message || e)).slice(0, 200)));
    await p.goto('http://legacy.local/index.html'); await p.waitForTimeout(2500); const skip = p.getByText('Use this device only for now'); if (await skip.count()) { await skip.first().click().catch(() => {}); await p.waitForTimeout(2200); }
    await p.waitForFunction(() => window.hubShow && window.hubR97 && window.hubR93, null, { timeout: 25000 }); await p.waitForTimeout(2500);
    if (!touch) {
      await p.evaluate(() => { try { if (window.hubRecord && window.hubRecord.close) window.hubRecord.close(); document.activeElement.blur(); } catch (e) {} }); await p.keyboard.press('?'); await p.waitForTimeout(300);
      check('PC: ? opens the shortcut panel (old list hidden)', await p.evaluate(() => !!document.querySelector('.r97-kp') && getComputedStyle(document.getElementById('wfHelp') || document.body).display !== undefined && (!document.getElementById('wfHelp') || getComputedStyle(document.getElementById('wfHelp')).display === 'none')));
      const rows = await p.evaluate(() => document.querySelectorAll('.r97-row').length); check('PC: panel lists the shortcuts', rows >= 20, rows);
      await p.click('[data-r97="newtask"]'); await p.keyboard.press('y'); await p.waitForTimeout(200);
      check('PC: click a key, press y → New task = Y, saved', await p.evaluate(() => JSON.parse(localStorage.getItem('hub_r97_keys')).newtask === 'y'));
      await p.click('[data-r97="focus"]'); await p.keyboard.press('y'); await p.waitForTimeout(200);
      check('PC: a key already in use is refused and named', await p.evaluate(() => /already used by New task/.test(document.getElementById('r97Msg').textContent) && !(JSON.parse(localStorage.getItem('hub_r97_keys')).focus)));
      await p.keyboard.press('1'); await p.waitForTimeout(200);
      check('PC: a reserved key (1) is refused', await p.evaluate(() => /already used by Section 1/.test(document.getElementById('r97Msg').textContent)));
      await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      await p.click('[data-r97="search"]').catch(() => {});
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      check('PC: Esc closes the panel', await p.evaluate(() => !document.querySelector('.r97-ov')));
      await p.evaluate(() => { try { if (window.hubRecord && window.hubRecord.close) window.hubRecord.close(); document.activeElement.blur(); } catch (e) {} }); await p.keyboard.press('y'); await p.waitForTimeout(500);
      check('PC: the new key runs the action (New task form opens)', await p.evaluate(() => !!document.querySelector('.fu-card,.tc-ov,[class*=fu-]')));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      // rebind Search away from "/": "/" must do nothing, the new key must work
      await p.evaluate(() => localStorage.setItem('hub_r97_keys', JSON.stringify({ search: 'j' }))); await p.evaluate(() => { try { if (window.hubRecord && window.hubRecord.close) window.hubRecord.close(); document.activeElement.blur(); } catch (e) {} });
      await p.keyboard.press('/'); await p.waitForTimeout(300); const slash = await p.evaluate(() => !!document.getElementById('gsQ'));
      await p.keyboard.press('j'); await p.waitForTimeout(400); const jj = await p.evaluate(() => !!document.getElementById('gsQ'));
      check('PC: after moving Search to J, "/" does nothing and J opens it', !slash && jj, JSON.stringify([slash, jj]));
      await p.keyboard.press('Escape'); await p.evaluate(() => { localStorage.removeItem('hub_r97_keys'); window.hubR97.close(); }); await p.waitForTimeout(200);
      // white pill: focus a tab by keyboard, change section, no outline anywhere
      await p.evaluate(() => { const t = document.querySelector('.tab[data-t=analytics]'); t.focus(); });
      await p.keyboard.press('Tab'); await p.evaluate(() => window.hubShow('tasks')); await p.waitForTimeout(700);
      check('PC: after a section change nothing carries a browser focus outline', await p.evaluate(() => { const a = document.activeElement; return !a || getComputedStyle(a).outlineStyle === 'none' || getComputedStyle(a).outlineWidth === '0px'; }));
      // tooltip
      const tp = await p.evaluate(() => { const e = [...document.querySelectorAll('#bar [title]')].filter(x => x.getClientRects().length && x.getBoundingClientRect().width > 10)[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: e.getAttribute('title') }; });
      if (tp) { await p.mouse.move(tp.x, tp.y); await p.mouse.move(tp.x + 1, tp.y + 1); await p.waitForTimeout(800); check('PC: hover label is our glass tooltip', await p.evaluate(() => !!document.querySelector('.r97-tip')), JSON.stringify(tp)); }
    }
    // default browser controls on theme (hub)
    await p.evaluate(() => { const w = document.createElement('div'); w.id = 'tb2'; w.style.cssText = 'position:fixed;left:10px;top:120px;z-index:9999;background:#000;padding:10px'; w.innerHTML = '<input type="checkbox" id="c1" checked><input type="radio" id="r1" checked><label class="r86-sw"><input type="checkbox" id="sw1" checked> on</label><input type="range" id="rg1"><input type="file" id="f1"><input type="color" id="co1"><progress id="pg1" value="40" max="100"></progress><details><summary id="sm1">More</summary>x</details><hr id="hr1">'; document.body.appendChild(w); });
    const d = await p.evaluate(() => { const g = (id, pr) => getComputedStyle(document.getElementById(id))[pr]; return { cbApp: g('c1', 'appearance'), cbSh: g('c1', 'boxShadow') !== 'none', rdApp: g('r1', 'appearance'), swW: g('sw1', 'width'), rgApp: g('rg1', 'appearance'), coApp: g('co1', 'appearance'), pgApp: g('pg1', 'appearance'), mark: getComputedStyle(document.getElementById('sm1'), '::before').content, hr: g('hr1', 'height') }; });
    check(name + ': checkbox, radio, switch, slider, colour, progress, summary, rule are our own look', d.cbApp === 'none' && d.cbSh && d.rdApp === 'none' && d.swW === '34px' && d.rgApp === 'none' && d.coApp === 'none' && d.pgApp === 'none' && /▸/.test(d.mark) && d.hr === '1px', JSON.stringify(d));
    await p.evaluate(() => document.getElementById('tb2').remove());
    check(name + ': no page errors', !p.__e.length, p.__e.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
