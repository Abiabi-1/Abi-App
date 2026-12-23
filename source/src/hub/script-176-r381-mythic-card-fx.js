// ===== Round 381: Legendary / Mythic, first slice. Every Mythic shop card icon gets its OWN moving effect (before: 4 shared variants chosen by a hash of the id). Cards only (Looks, Daily, Wishlist, Collection cards share the markup); the in-app look is unchanged. Only transform / opacity animations, so the cost stays small; lean mode (`html.r348lean`) shows the same effects still. Cosmetic only, nothing saved. =====
(function () {
  var W = window, D = document; if (W.hubR381) return;
  var IDS = ['sr_world', 'sr_void', 'sr_forge', 'sr_titan', 'sr_prism', 'my_sovereign', 'my_weaver', 'my_eclipse', 'my_observatory', 'my_garden', 'my_crown', 'my_infobs', 'my_cosmos', 'my_timekeeper', 'my_pulsar', 'my_seed', 'my_mirror'];
  var P = '#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid="', Q = '"]', B = '::before', A = '::after';
  var css = '#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::before,#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::after{animation:none;-webkit-mask:none;mask:none;background:none;box-shadow:none;border-radius:0;width:0;height:0;margin:0;opacity:1;transform:none;filter:none}#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]{animation:none;position:relative}#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::before,#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::after{content:"";position:absolute;left:50%;top:50%;pointer-events:none}';
  function r(id, pe, body) { css += P + id + Q + pe + '{' + body + '}'; }
  var C = 'rgba(var(--c),', R = 'rgb(var(--c))';
  // world: drifting cloud band + a small moon circling inside the shell
  r('sr_world', B, 'width:56px;height:56px;margin:-28px;border-radius:50%;background:linear-gradient(100deg,transparent 30%,' + C + '.35) 50%,transparent 70%);animation:r381spin 9s linear infinite');
  r('sr_world', A, 'width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#e8f0ff;box-shadow:0 0 6px #9cf;animation:r381orb14 3.4s linear infinite');
  // void: ring pulling inward, shards turning the other way
  r('sr_void', B, 'width:64px;height:64px;margin:-32px;border-radius:50%;border:2px solid ' + C + '.85);animation:r381in 2.2s ease-in infinite');
  r('sr_void', A, 'width:52px;height:52px;margin:-26px;border-radius:50%;background:repeating-conic-gradient(' + C + '.8) 0 8deg,transparent 8deg 60deg);-webkit-mask:radial-gradient(circle,transparent 20px,#000 21px,transparent 26px);mask:radial-gradient(circle,transparent 20px,#000 21px,transparent 26px);animation:r381spin 6s linear infinite reverse');
  // forge: flickering ember glow + sparks rising
  r('sr_forge', B, 'width:58px;height:58px;margin:-29px;border-radius:50%;background:radial-gradient(circle,rgba(255,140,40,.5),transparent 68%);animation:r381flick .9s steps(6,end) infinite');
  r('sr_forge', A, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#ffd27a;box-shadow:-14px 8px 0 #ff9a3c,12px 10px 0 #ffb25c,0 14px 0 #ff7a2c;animation:r381rise 1.4s linear infinite');
  // titan: slow heavy breathing + a crack of light sweeping across
  r('sr_titan', B, 'width:62px;height:62px;margin:-31px;border-radius:50%;border:3px solid ' + C + '.55);animation:r381breath 3.6s ease-in-out infinite');
  r('sr_titan', A, 'width:2px;height:48px;margin:-24px 0 0 -1px;background:linear-gradient(transparent,#ffe9c0,transparent);transform:rotate(35deg);animation:r381fade 3.6s ease-in-out infinite');
  // prism: spectrum ring turning + a white glint
  r('sr_prism', B, 'width:62px;height:62px;margin:-31px;border-radius:50%;background:conic-gradient(#f66,#fd6,#6f8,#6cf,#a6f,#f66);-webkit-mask:radial-gradient(circle,transparent 25px,#000 26px,#000 30px,transparent 31px);mask:radial-gradient(circle,transparent 25px,#000 26px,#000 30px,transparent 31px);animation:r381spin 3.4s linear infinite');
  r('sr_prism', A, 'width:56px;height:56px;margin:-28px;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.5) 50%,transparent 58%);clip-path:circle(28px);animation:r381shine 2.6s ease-in-out infinite');
  // sovereign: two crown points orbiting at different speeds + a soft halo
  r('my_sovereign', B, 'width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#e9dcff;box-shadow:0 0 8px ' + R + ';animation:r381orb26 2.4s linear infinite');
  r('my_sovereign', A, 'width:4px;height:4px;margin:-2px;border-radius:50%;background:#fff;box-shadow:0 0 8px ' + R + ';animation:r381orb18 1.6s linear infinite reverse');
  // weaver: threads criss-crossing, one node hopping
  r('my_weaver', B, 'width:60px;height:60px;margin:-30px;background:repeating-linear-gradient(60deg,' + C + '.45) 0 1px,transparent 1px 9px),repeating-linear-gradient(-60deg,' + C + '.45) 0 1px,transparent 1px 9px);clip-path:circle(29px);animation:r381drift 3s linear infinite');
  r('my_weaver', A, 'width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#fff;box-shadow:0 0 8px ' + R + ';animation:r381hop 2.8s steps(4,end) infinite');
  // eclipse: dark disc with a flaring corona + a thin crescent turning
  r('my_eclipse', B, 'width:30px;height:30px;margin:-15px;border-radius:50%;background:#000;box-shadow:0 0 0 3px rgba(220,225,255,.55),0 0 18px 6px ' + C + '.55);animation:r381pulse 3s ease-in-out infinite');
  r('my_eclipse', A, 'width:46px;height:46px;margin:-23px;border-radius:50%;background:conic-gradient(rgba(255,255,255,.9) 0 50deg,transparent 50deg);-webkit-mask:radial-gradient(circle,transparent 21px,#000 22px);mask:radial-gradient(circle,transparent 21px,#000 22px);animation:r381spin 7s linear infinite');
  // observatory: slow beam wedge + twinkling stars
  r('my_observatory', B, 'width:66px;height:66px;margin:-33px;border-radius:50%;background:conic-gradient(rgba(225,235,255,.55) 0 22deg,transparent 22deg);animation:r381spin 5s linear infinite');
  r('my_observatory', A, 'width:2px;height:2px;margin:-1px;background:#fff;border-radius:50%;box-shadow:-22px -14px 0 #fff,18px -20px 0 #cfe,22px 12px 0 #fff,-16px 20px 0 #bdf;animation:r381twink 2.2s ease-in-out infinite');
  // garden: green breathing glow + drifting petals
  r('my_garden', B, 'width:60px;height:60px;margin:-30px;border-radius:50%;background:radial-gradient(circle,rgba(120,255,160,.4),transparent 66%);animation:r381breath 3s ease-in-out infinite');
  r('my_garden', A, 'width:4px;height:4px;margin:-2px;border-radius:50% 0;background:#ffc6e8;box-shadow:-12px 10px 0 #fff0a8,13px 6px 0 #ffc6e8,2px 16px 0 #b8ffcf;animation:r381rise 2.8s linear infinite');
  // crown: five points lighting one after another + gold shimmer
  r('my_crown', B, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#ffe9a0;box-shadow:-22px -12px 0 #ffe9a0,-11px -20px 0 #ffe9a0,0 -23px 0 #ffe9a0,11px -20px 0 #ffe9a0,22px -12px 0 #ffe9a0;animation:r381twink 1.5s steps(5,end) infinite');
  r('my_crown', A, 'width:56px;height:56px;margin:-28px;background:linear-gradient(80deg,transparent 44%,rgba(255,225,140,.55) 50%,transparent 56%);clip-path:circle(28px);animation:r381shine 3s ease-in-out infinite');
  // infinite observatory: three rings that take turns + dots passing across
  r('my_infobs', B, 'width:64px;height:64px;margin:-32px;border-radius:50%;background:radial-gradient(circle,transparent 18px,' + C + '.5) 19px,transparent 21px,transparent 27px,' + C + '.35) 28px,transparent 30px);animation:r381breath 4s ease-in-out infinite alternate');
  r('my_infobs', A, 'width:4px;height:4px;margin:-2px;border-radius:50%;background:#fff;box-shadow:0 0 6px ' + R + ',0 12px 0 #cdf,0 -12px 0 #cdf;animation:r381across 2.6s linear infinite');
  // cosmos: starfield turning slowly + a shard circling the gate
  r('my_cosmos', B, 'width:64px;height:64px;margin:-32px;border-radius:50%;background:radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 75% 25%,#cdf 0 1px,transparent 2px),radial-gradient(circle at 60% 78%,#fff 0 1px,transparent 2px),radial-gradient(circle at 28% 70%,#fdc 0 1px,transparent 2px);animation:r381spin 14s linear infinite');
  r('my_cosmos', A, 'width:7px;height:2px;margin:-1px -3.5px;background:#fff;box-shadow:0 0 6px ' + R + ';animation:r381orb26 3.2s linear infinite');
  // timekeeper: ticking ring (steps) + a sweeping hand
  r('my_timekeeper', B, 'width:62px;height:62px;margin:-31px;border-radius:50%;background:repeating-conic-gradient(' + C + '.8) 0 2deg,transparent 2deg 30deg);-webkit-mask:radial-gradient(circle,transparent 27px,#000 28px);mask:radial-gradient(circle,transparent 27px,#000 28px);animation:r381spin 12s steps(12,end) infinite');
  r('my_timekeeper', A, 'width:2px;height:24px;margin:-24px 0 0 -1px;background:linear-gradient(#fff,transparent);transform-origin:50% 100%;animation:r381spin 6s linear infinite');
  // pulsar: two narrow beams spinning fast + a ring leaving the core
  r('my_pulsar', B, 'width:70px;height:70px;margin:-35px;border-radius:50%;background:conic-gradient(rgba(255,255,255,.8) 0 5deg,transparent 5deg 175deg,rgba(255,255,255,.8) 175deg 180deg,transparent 180deg);animation:r381spin 1.2s linear infinite');
  r('my_pulsar', A, 'width:20px;height:20px;margin:-10px;border-radius:50%;border:1.5px solid ' + C + '.9);animation:r381out 1.6s ease-out infinite');
  // seed: soft glow breathing + a sprout of light rising
  r('my_seed', B, 'width:46px;height:46px;margin:-23px;border-radius:50%;background:radial-gradient(circle,rgba(170,255,170,.5),transparent 66%);animation:r381breath 2.6s ease-in-out infinite');
  r('my_seed', A, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#dfffd0;box-shadow:-5px 6px 0 #bfffa8,6px 3px 0 #dfffd0;animation:r381rise 2.2s ease-out infinite');
  // mirror: a bright diagonal sheen + two dots that swap sides
  r('my_mirror', B, 'width:56px;height:56px;margin:-28px;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 49%,rgba(255,255,255,.1) 52%,transparent 60%);clip-path:circle(28px);animation:r381shine 2.4s ease-in-out infinite');
  r('my_mirror', A, 'width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#fff;box-shadow:0 0 8px ' + R + ',0 0 0 0 #fff;animation:r381swap 2.4s ease-in-out infinite');
  css += '@keyframes r381spin{to{transform:rotate(360deg)}}@keyframes r381orb14{from{transform:rotate(0) translateX(14px)}to{transform:rotate(360deg) translateX(14px)}}@keyframes r381orb18{from{transform:rotate(0) translateX(18px)}to{transform:rotate(360deg) translateX(18px)}}@keyframes r381orb26{from{transform:rotate(0) translateX(26px)}to{transform:rotate(360deg) translateX(26px)}}' +
    '@keyframes r381in{from{transform:scale(1.25);opacity:0}30%{opacity:1}to{transform:scale(.45);opacity:0}}@keyframes r381out{from{transform:scale(.6);opacity:1}to{transform:scale(3);opacity:0}}' +
    '@keyframes r381flick{0%,100%{opacity:.5;transform:scale(.92)}35%{opacity:1;transform:scale(1.08)}60%{opacity:.65;transform:scale(1)}}@keyframes r381rise{from{transform:translateY(8px);opacity:0}25%{opacity:1}to{transform:translateY(-18px);opacity:0}}' +
    '@keyframes r381breath{0%,100%{transform:scale(.92);opacity:.6}50%{transform:scale(1.08);opacity:1}}@keyframes r381fade{0%,100%{opacity:0}50%{opacity:1}}@keyframes r381shine{0%,30%{transform:rotate(-40deg);opacity:0}55%{opacity:1}100%{transform:rotate(50deg);opacity:0}}' +
    '@keyframes r381pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}@keyframes r381twink{0%,100%{opacity:.25}50%{opacity:1}}@keyframes r381drift{from{transform:translate(0,0)}to{transform:translate(9px,5px)}}@keyframes r381hop{0%{transform:translate(-14px,-10px)}25%{transform:translate(12px,-6px)}50%{transform:translate(8px,12px)}75%{transform:translate(-12px,8px)}100%{transform:translate(-14px,-10px)}}' +
    '@keyframes r381across{from{transform:translateX(-30px);opacity:0}20%,80%{opacity:1}to{transform:translateX(30px);opacity:0}}@keyframes r381swap{0%,100%{transform:translateX(-16px)}50%{transform:translateX(16px)}}' +
    'html.r348lean #r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::before,html.r348lean #r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid]::after{animation-duration:0s;animation-play-state:paused}';
  var st = D.createElement('style'); st.id = 'hubR381st'; st.textContent = css; (D.head || D.documentElement).appendChild(st);
  var ov = null, busy = false;
  function run() {
    if (!ov) return; var vs = ov.querySelectorAll('.r312-c[data-r349] .r312-v'), i;
    for (i = 0; i < vs.length; i++) { var c = vs[i].closest('.r312-c'), id = c && c.getAttribute('data-r349'); if (id && !W.hubMotion?.painters[id] && IDS.indexOf(id) >= 0 && vs[i].getAttribute('data-fxid') !== id) vs[i].setAttribute('data-fxid', id); }
  }
  function find() {
    var o = D.getElementById('r312Shop'); if (!o) { setTimeout(find, 500); return; }
    if (ov === o) return; ov = o;
    new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; try { run(); } catch (e) {} }, 60); }).observe(ov, { childList: true, subtree: true });
    try { run(); } catch (e) {}
  }
  find();
  W.hubR381 = { ids: IDS, run: run, version: 1 };
})();
