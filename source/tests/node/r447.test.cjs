// R447: Hati's ice, rock, sky and snow: every stage compiles and differs, a hard hit breaks the crystal tips and they grow back, no hard round edge at the window, and both wolf versions carry the same rock and crystals
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs'),fs=require('fs'),path=require('path');let bad=0;const ok=(n,v,g)=>{if(!g)bad++;console.log((g?'ok   ':'FAIL ')+n,JSON.stringify(v).slice(0,400));};
(async()=>{
const R=path.join(__dirname,'../..'),part=f=>{const s=fs.readFileSync(path.join(R,f),'utf8'),a=s.indexOf('// ===== R447: ice and stone'),b=s.indexOf('vec3 icelit('),c=s.indexOf(' // ---- ice crystals in clusters'),d=s.indexOf(' // ---- 4: the ice is open');return [s.slice(a,b),s.slice(c,d)]};
const A=part('src/hub/script-274-r442-gl-revontulet.js'),B=part('tools/wolf2d/script-274-hati2d.js');ok('both wolf versions share the rock and the crystals',A.map(q=>q.length),A[0].length>4000&&A[1].length>1500&&A[0]===B[0]&&A[1]===B[1]);
const b=await H.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await H.context(b,{viewport:{width:390,height:844},deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});
await p.addInitScript(()=>{window.__r437soft=1;});await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async()=>{const G=hubGL,id='ast_aurora';for(let k=0;k<100&&!G.sheet(id);k++)await new Promise(q=>setTimeout(q,60));
 const px=(s,o)=>{const q=G.render(id,s,240,9.6,Object.assign({tr:0,hs:0,age:9},o),true);if(!q)return null;const e=document.createElement('canvas');e.width=e.height=240;const x=e.getContext('2d');x.drawImage(q.c,0,q.sy,q.w,q.h,0,0,240,240);return x.getImageData(0,0,240,240).data;},dif=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n;};
 const S=[1,2,3,4,5].map(s=>px(s,{}));if(S.some(q=>!q))return{err:G.errors[id]};
 const edge=q=>{let m=0;for(let i=0;i<240;i++)for(const k of [i,239*240+i,i*240,i*240+239])m=Math.max(m,q[k*4+3]);return m;};
 return{pairs:[0,1,2,3].map(i=>dif(S[i],S[i+1])),hit:dif(S[2],px(3,{hs:1,age:1.3})),healed:dif(S[2],px(3,{hs:1,age:6})),edge:[4,5].map(s=>edge(px(s,{tr:8})))};});
ok('five stages, all different',r,!r.err&&r.pairs.every(n=>n>4000));
ok('a hard hit breaks the tips, later they are whole again',[r.hit,r.healed],r.hit>60&&r.healed===0);
ok('nothing is cut at the edge of the picture',r.edge,r.edge&&r.edge.every(v=>v<40));
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
