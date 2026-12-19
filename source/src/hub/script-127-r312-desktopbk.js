// ===== Round 312 (stage 9): inside the Windows app only (window.abiDesktop): once a day the app writes its full backup page into Documents\AbiApp (the shell saves every download there; the file name is fixed, so it is rewritten, not piled up). In a normal browser this does nothing. =====
(function () {
  var W = window, K = 'hub_r327_deskbk'; if (W.hubR312dk) return;
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function run(force) {
    if (!W.abiDesktop) return false; var t = today(); try { if (!force && localStorage.getItem(K) === t) return false; } catch (e) {}
    try { if (W.hubCloudBackup && W.hubCloudBackup.download) { W.hubCloudBackup.download('html'); try { localStorage.setItem(K, t); } catch (e) {} return true; } } catch (e) {} return false;
  }
  // hourly local copy of the app's own data as JSON (no sign-in tokens), written next to the daily backup page
  var KJ = 'hub_r312_deskjson';
  function mirror(force) {
    if (!W.abiDesktop || !W.abiDesktop.save) return false; var now = Date.now(); try { if (!force && now - (+localStorage.getItem(KJ) || 0) < 3500000) return false; } catch (e) {}
    try { var o = { saved: new Date().toISOString(), keys: {} }, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (!/^(hub_|deals_|smartText|day|r\d)/i.test(k) || /sess|token|auth|preconnect|snaps|hourly/i.test(k)) continue; o.keys[k] = localStorage.getItem(k); } W.abiDesktop.save('abi-app-data.json', JSON.stringify(o)); localStorage.setItem(KJ, String(now)); return true; } catch (e) { return false; }
  }
  setTimeout(function () { mirror(false); }, 120000); setInterval(function () { mirror(false); }, 600000);
  setTimeout(function () { run(false); }, 90000); setInterval(function () { run(false); }, 600000);
  W.hubR312dk = { run: run, mirror: mirror };
})();
