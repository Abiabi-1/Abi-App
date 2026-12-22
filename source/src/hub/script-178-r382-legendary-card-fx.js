// ===== Round 382: Legendary, first slice. Every Legendary shop card icon gets its OWN moving effect (same method as the Mythic cards of R381: `data-fxid` on `.r312-v`, shared keyframes `r381*`). Cards only; cosmetic. =====
(function () {
  var W = window, D = document; if (W.hubR382l) return;
  var IDS = ['sr_solar', 'sr_abyss', 'sr_sentinel', 'sr_foundry', 'lg_harrier', 'lg_starbreaker', 'lg_emberphoenix', 'sr_phoenix', 'lg_clockwork', 'lg_halo', 'lg_gilded', 'lg_ashen', 'lg_frost'];
  var P = '#r312Shop .r312-v[data-fxid][data-fxid][data-fxid][data-fxid][data-fxid="', Q = '"]', B = '::before', A = '::after', C = 'rgba(var(--c),', R = 'rgb(var(--c))', css = '';
  function r(id, pe, body) { css += P + id + Q + pe + '{' + body + '}'; }
  // solar reliquary: slow sun rays + breathing warm core
  r('sr_solar', B, 'width:62px;height:62px;margin:-31px;border-radius:50%;background:repeating-conic-gradient(rgba(255,215,120,.5) 0 5deg,transparent 5deg 30deg);-webkit-mask:radial-gradient(circle,transparent 20px,#000 22px,#000 30px,transparent 31px);mask:radial-gradient(circle,transparent 20px,#000 22px,#000 30px,transparent 31px);animation:r381spin 14s linear infinite');
  r('sr_solar', A, 'width:36px;height:36px;margin:-18px;border-radius:50%;background:radial-gradient(circle,rgba(255,200,90,.45),transparent 70%);animation:r381breath 3.2s ease-in-out infinite');
  // abyssal crown: ring pulled inward + four spire points blinking in turn
  r('sr_abyss', B, 'width:60px;height:60px;margin:-30px;border-radius:50%;border:1.5px solid rgba(110,150,255,.8);animation:r381in 2.8s ease-in infinite');
  r('sr_abyss', A, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#bcd;box-shadow:0 -24px 0 #9bf,24px 0 0 #9bf,0 24px 0 #9bf,-24px 0 0 #9bf;animation:r381twink 2s steps(4,end) infinite');
  // frozen sentinel: frost specks drifting up + an icy glint
  r('sr_sentinel', B, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff;box-shadow:-18px 10px 0 #cfe8ff,16px 14px 0 #fff,4px 20px 0 #bfe0ff,-8px -8px 0 #fff;animation:r381rise 3.4s linear infinite');
  r('sr_sentinel', A, 'width:56px;height:56px;margin:-28px;background:linear-gradient(110deg,transparent 42%,rgba(200,235,255,.6) 50%,transparent 58%);clip-path:circle(27px);animation:r381shine 3.4s ease-in-out infinite');
  // crimson foundry: ticking gear ring + furnace flicker
  r('sr_foundry', B, 'width:60px;height:60px;margin:-30px;border-radius:50%;background:repeating-conic-gradient(rgba(255,110,50,.75) 0 12deg,transparent 12deg 45deg);-webkit-mask:radial-gradient(circle,transparent 26px,#000 27px);mask:radial-gradient(circle,transparent 26px,#000 27px);animation:r381spin 8s steps(8,end) infinite');
  r('sr_foundry', A, 'width:44px;height:44px;margin:-22px;border-radius:50%;background:radial-gradient(circle,rgba(255,90,30,.45),transparent 68%);animation:r381flick 1.1s steps(5,end) infinite');
  // celestial harrier: two light dots trailing behind + a gold wing sweep
  r('lg_harrier', B, 'width:4px;height:4px;margin:-2px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 8px #ffd070,0 9px 0 #ffe9a0;animation:r381across 1.8s linear infinite');
  r('lg_harrier', A, 'width:56px;height:56px;margin:-28px;background:linear-gradient(80deg,transparent 44%,rgba(255,225,140,.6) 50%,transparent 56%);clip-path:circle(27px);animation:r381shine 2.8s ease-in-out infinite');
  // starbreaker: fast blue streaks + a steady glow
  r('lg_starbreaker', B, 'width:8px;height:1.5px;margin:-1px -4px;background:#9cf;box-shadow:0 -10px 0 #6af,0 10px 0 #6af;animation:r381across 1s linear infinite');
  r('lg_starbreaker', A, 'width:50px;height:50px;margin:-25px;border-radius:50%;background:radial-gradient(circle,rgba(90,170,255,.38),transparent 68%);animation:r381pulse 1.8s ease-in-out infinite');
  // ember phoenix: embers rising + warm flicker
  r('lg_emberphoenix', B, 'width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#ffb060;box-shadow:-14px 10px 0 #ff7a30,12px 12px 0 #ffd080,0 16px 0 #ff9040;animation:r381rise 1.6s linear infinite');
  r('lg_emberphoenix', A, 'width:52px;height:52px;margin:-26px;border-radius:50%;background:radial-gradient(circle,rgba(255,130,50,.4),transparent 68%);animation:r381flick 1.3s steps(6,end) infinite');
  // phoenix (older rocket): wing flap, wide to narrow
  r('sr_phoenix', B, 'width:62px;height:24px;margin:-12px -31px;border-radius:50%;border:1.5px solid ' + C + '.8);animation:r381flap 1.4s ease-in-out infinite');
  r('sr_phoenix', A, 'width:30px;height:30px;margin:-15px;border-radius:50%;background:radial-gradient(circle,' + C + '.4),transparent 70%);animation:r381breath 1.4s ease-in-out infinite');
  // clockwork eclipse: ticking ring + a slow hand
  r('lg_clockwork', B, 'width:58px;height:58px;margin:-29px;border-radius:50%;background:repeating-conic-gradient(rgba(235,185,80,.9) 0 2deg,transparent 2deg 30deg);-webkit-mask:radial-gradient(circle,transparent 25px,#000 26px);mask:radial-gradient(circle,transparent 25px,#000 26px);animation:r381spin 24s steps(12,end) infinite reverse');
  r('lg_clockwork', A, 'width:2px;height:22px;margin:-22px 0 0 -1px;background:linear-gradient(#ffe9b0,transparent);transform-origin:50% 100%;animation:r381spin 10s steps(40,end) infinite');
  // crystal halo: turning crystal ring + twinkling points
  r('lg_halo', B, 'width:60px;height:60px;margin:-30px;border-radius:50%;background:conic-gradient(rgba(200,235,255,.8),transparent 40%,rgba(200,235,255,.5) 60%,transparent);-webkit-mask:radial-gradient(circle,transparent 24px,#000 25px,#000 29px,transparent 30px);mask:radial-gradient(circle,transparent 24px,#000 25px,#000 29px,transparent 30px);animation:r381spin 5s linear infinite reverse');
  r('lg_halo', A, 'width:2px;height:2px;margin:-1px;border-radius:50%;background:#fff;box-shadow:-24px -4px 0 #fff,22px 8px 0 #cdf,2px -26px 0 #fff;animation:r381twink 1.8s ease-in-out infinite');
  // gilded threshold: a gold arc running round the gate + a shimmer
  r('lg_gilded', B, 'width:62px;height:62px;margin:-31px;border-radius:50%;background:conic-gradient(rgba(255,225,130,.95) 0 70deg,transparent 70deg);-webkit-mask:radial-gradient(circle,transparent 27px,#000 28px,#000 31px);mask:radial-gradient(circle,transparent 27px,#000 28px,#000 31px);animation:r381spin 3s linear infinite');
  r('lg_gilded', A, 'width:56px;height:56px;margin:-28px;background:linear-gradient(95deg,transparent 44%,rgba(255,240,180,.5) 50%,transparent 56%);clip-path:circle(27px);animation:r381shine 3.6s ease-in-out infinite');
  // ashen door: grey ash specks rising + a dim breathing glow
  r('lg_ashen', B, 'width:2.5px;height:2.5px;margin:-1.25px;border-radius:50%;background:#bbb;box-shadow:-12px 12px 0 #999,14px 8px 0 #d0d0d0,3px 18px 0 #888;animation:r381rise 3s linear infinite');
  r('lg_ashen', A, 'width:48px;height:48px;margin:-24px;border-radius:50%;background:radial-gradient(circle,rgba(255,110,40,.3),transparent 66%);animation:r381breath 4s ease-in-out infinite');
  // frost mirror: cold glint across + sparkles
  r('lg_frost', B, 'width:56px;height:56px;margin:-28px;background:linear-gradient(120deg,transparent 40%,rgba(210,240,255,.7) 49%,transparent 58%);clip-path:circle(27px);animation:r381shine 2.2s ease-in-out infinite');
  r('lg_frost', A, 'width:2px;height:2px;margin:-1px;border-radius:50%;background:#fff;box-shadow:-20px -12px 0 #dff,18px -16px 0 #fff,16px 16px 0 #cef,-14px 18px 0 #fff;animation:r381twink 1.6s steps(4,end) infinite');
  css += '@keyframes r381flap{0%,100%{transform:scaleY(1) scaleX(1)}50%{transform:scaleY(.25) scaleX(1.12)}}';
  var st = D.createElement('style'); st.id = 'hubR382st'; st.textContent = css; (D.head || D.documentElement).appendChild(st);
  function join() { var h = W.hubR381; if (!h) return false; IDS.forEach(function (i) { if (h.ids.indexOf(i) < 0) h.ids.push(i); }); try { h.run(); } catch (e) {} return true; }
  if (!join()) { var n = 0, iv = setInterval(function () { if (join() || ++n > 40) clearInterval(iv); }, 250); }
  W.hubR382l = { ids: IDS, join: join, version: 1 };
})();
