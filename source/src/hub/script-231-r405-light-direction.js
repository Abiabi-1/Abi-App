// ===== Round 405e: shop effects brief 124. An equipped shop asteroid is lit from the side facing the moon like the default asteroid: a soft shade on the far side and a faint rim on the near side, drawn through A.post. The engine passes the unit vector towards the moon as ast.lx / ast.ly (script-115 feedAst). `off` flag switches it. Drawing only. =====
(function () {
  var W = window, A = W.hubR349; if (W.hubR405l || !A) return; var api = W.hubR405l = { off: false, n: 0 }, prev = A.post;
  function eqId() { try { return W.hubR312 && W.hubR312.eqId('ast') || null; } catch (e) { return null; } }
  function lean() { return !!(W.__r348lean || document.documentElement.classList.contains('r348lean')); }
  // shade a round object of radius R at (x, y); (lx, ly) = unit vector towards the light
  api.shade = function (cx, x, y, R, lx, ly, k) {
    if (!(R > 2) || !isFinite(lx) || !isFinite(ly)) return false; k = k == null ? 1 : k; cx.save(); cx.beginPath(); cx.arc(x, y, R * 0.97, 0, 6.2832); cx.clip();
    var g = cx.createLinearGradient(x + lx * R, y + ly * R, x - lx * R, y - ly * R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (0.42 * k).toFixed(3) + ')');
    cx.fillStyle = g; cx.fillRect(x - R, y - R, R * 2, R * 2);
    if (!lean()) { cx.strokeStyle = 'rgba(255,255,255,' + (0.16 * k).toFixed(3) + ')'; cx.lineWidth = Math.max(1, R * 0.07); cx.beginPath(); cx.arc(x, y, R * 0.93, Math.atan2(ly, lx) - 0.9, Math.atan2(ly, lx) + 0.9); cx.stroke(); }
    cx.restore(); api.n++; return true;
  };
  A.post = function (cx, ast, ml, now, R) {
    if (prev) prev(cx, ast, ml, now, R); if (api.off || !ast || ast.gone || !(ast.op > 0.05) || ast.lx == null || !eqId()) return;
    try { api.shade(cx, ast.x, ast.y, R, ast.lx, ast.ly, Math.min(1, ast.op)); } catch (e) {}
  };
})();
