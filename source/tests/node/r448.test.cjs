// R448: Hati: a stage change breaks the old form and builds the new one from the pieces (also in the sky and between any two stages), ice per goal hour, breath, prints, warm last hour, frost on cards, ice creak with its own switch
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');let bad=0;const ok=(n,v,g)=>{if(!g)bad++;console.log((g?'ok   ':'FAIL ')+n,JSON.stringify(v===undefined?null:v).slice(0,400));};
(async()=>{
const b=await H.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await H.context(b,{viewport:{width:390,height:844},deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});
await p.addInitScript(()=>{window.__r437soft=1;});await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async()=>{const G=hubGL,id='ast_aurora',W=240;for(let k=0;k<100&&!G.sheet(id);k++)await new Promise(q=>setTimeout(q,60));
 const px=(s,o)=>{const q=G.render(id,s,W,9.6,Object.assign({tr:0,hs:0,age:9},o),true);if(!q)return null;const e=document.createElement('canvas');e.width=e.height=W;const x=e.getContext('2d');x.drawImage(q.c,0,q.sy,q.w,q.h,0,0,W,W);return x.getImageData(0,0,W,W).data;},dif=(a,b,l)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>(l||40))n++;return n;};
 const A=px(4,{}),B=px(5,{});if(!A||!B)return{err:G.errors[id]};
 const edge=q=>{let m=0;for(let i=0;i<W;i++)for(const k of [i,(W-1)*W+i,i*W,i*W+W-1])m=Math.max(m,q[k*4+3]);return m;};
 const mid=[4.12,4.4,4.6,4.85].map(s=>px(s,{})),ex=(a,b,u)=>px(b,{ex:[0,0,u,a*10+b]});
 return{old:mid.map(q=>dif(q,A)),neu:mid.map(q=>dif(q,B)),edge:mid.map(edge),same:dif(px(4.4,{}),ex(4,5,.4)),start:dif(px(1,{}),ex(1,5,.002)),end:dif(B,ex(1,5,.998)),
  ice:[dif(px(3,{}),px(3,{tr:4})),dif(px(3,{tr:4}),px(3,{tr:8}))],warm:dif(B,px(5,{ex:[0,1,0,0]}),24),prints:dif(px(4,{}),px(4,{ex:[1,0,0,0]}),24)};});
ok('the change starts from the old form and ends in the new one',r,!r.err&&r.old[0]<r.neu[0]&&r.neu[3]<r.old[3]&&r.neu[3]<r.neu[0]&&   /* R450: the pieces are together by three quarters, so compare old against new at each end */ r.start<900&&r.end<900);
ok('it works between any two stages, the same way',r.same,r.same<900);
ok('nothing is cut at the edge while it breaks',r.edge,r.edge&&r.edge.every(v=>v<40));
ok('more goal hours, more ice',r.ice,r.ice&&r.ice.every(n=>n>250));
ok('last hour: warm light on the ice; prints lie in the snow',[r.warm,r.prints],r.warm>120&&r.prints>25);
const q=await p.evaluate(async()=>{const R=hubR442,d=(h,m)=>{const z=new Date();z.setHours(h,m,0,0);return R.lastHour(z)};const w=document.getElementById('fDay').contentWindow;w.eval("state.shiftStart='09:00';state.shiftEnd='17:00'");const off=hubOff.isOff,fx=hubHR.fixed;hubOff.isOff=()=>false;hubHR.fixed=()=>({on:false});const a=[d(12,0),d(16,30),d(16,59),d(17,30)];w.eval("state.shiftStart='18:00';state.shiftEnd='02:00'");const n=[d(1,30),d(20,0)];hubOff.isOff=()=>true;const o=d(1,30);hubOff.isOff=off;hubHR.fixed=fx;
 localStorage.setItem('hub_r126_cfg','{"creak":false}');const cr=R.creak();localStorage.removeItem('hub_r126_cfg');return{a,n,o,cr};});
ok('last hour follows the shift, also over midnight, not on a day off',q,q.a[0]===0&&q.a[1]>0&&q.a[2]>0&&q.a[3]===0&&q.n[0]>0&&q.n[1]===0&&q.o===0);ok('the creak can be switched off',q.cr,q.cr===false);
// in the sky: a new stage is not a jump, and frost lies on a card it passes
const s=await p.evaluate(async()=>{const S=hubR312.shop(),id='ast_aurora';S.own[id]={t:1};S.us=S.us||{};S.st=S.st||{};S.us[id]=5;S.st[id]=4;S.eq.ast=id;hubR312.shopSave(S);for(let k=0;k<200&&!hubGL.ready(id);k++)await new Promise(q=>setTimeout(q,60));
 const A=hubR349,f=A.frame,a=A.feedAst;A.frame=()=>{};A.feedAst=()=>{};const seen=[],r0=hubGL.render,real=performance.now.bind(performance);let n=real();performance.now=()=>n;const cv=()=>document.getElementById('r349Fx');
 const box=document.createElement('div');box.className='r118-box';box.style.cssText='position:fixed;left:40px;top:420px;width:300px;height:160px;z-index:5';document.body.appendChild(box);
 const step=(x,y,k)=>{for(let i=0;i<k;i++){n+=40;a({x:x+i*2,y,op:1,S:1,txt:'',lx:-.6,ly:-.6});f(n);}};step(90,500,30);const g=cv().getContext('2d'),dpr=cv().width/innerWidth,left=n;
 // the rock is far away now, the frost stays
 step(300,120,2);const im=g.getImageData(50*dpr,430*dpr,200*dpr,140*dpr).data;let fr=0;for(let i=3;i<im.length;i+=4)if(im[i]>10)fr++;n+=5000;step(300,120,2);const i2=g.getImageData(50*dpr,430*dpr,200*dpr,140*dpr).data;let f2=0;for(let i=3;i<i2.length;i+=4)if(i2[i]>10)f2++;
 performance.now=real;A.frame=f;A.feedAst=a;box.remove();return{fr,f2};});
ok('frost stays on the card, then melts',s,s.fr>300&&s.f2<20);
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
