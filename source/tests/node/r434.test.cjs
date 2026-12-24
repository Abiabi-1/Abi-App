// R434: Reduce Motion and a slow phone never remove the asteroid's impact sparks or trail; 30 fps is not "slow"
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');let bad=0;const ok=(n,v,g)=>{if(!g)bad++;console.log((g?'ok   ':'FAIL ')+n,JSON.stringify(v));};
(async()=>{const b=await H.chromium.launch(),c=await H.context(b,{viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});
await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{const A=hubR349,s=hubR312.shop();s.own.my_core={t:1};s.eq.ast='my_core';hubR312.shopSave(s);
const feed=(ms,n,t0)=>{for(let k=0;k<n;k++)hubMotion.sample(t0+k*ms);return t0+n*ms;};
let T=performance.now()+1e5;T=feed(33.3,900,T);const q30=hubMotion.quality();T=feed(100,120,T+2000);const q10=hubMotion.quality();
const P=CanvasRenderingContext2D.prototype,arc=P.arc,stroke=P.stroke;let n=0,on=0;P.arc=function(){if(on)n++;return arc.apply(this,arguments)};P.stroke=function(){if(on)n++;return stroke.apply(this,arguments)};
const feedA=A.feedAst;const run=hit=>{let t=performance.now(),tot=0;for(let k=0;k<12;k++){const now=t+k*16;feedA({x:60+k*14,y:300,S:1,op:1,at:now,gone:false,txt:''});if(k===6&&hit)A.hit('ast',2,false,60+k*14,300);n=0;on=1;A.frame(now);on=0;tot=n;}return tot;};
let out={q30,q10,quiet:run(false),hit:run(true),lean:!!window.__r348lean};P.arc=arc;P.stroke=stroke;return out;});
ok('30 fps keeps full detail',r.q30,r.q30===0);ok('10 fps lowers detail',r.q10,r.q10===2);ok('impact still throws sparks',r,!r.lean&&r.hit>=r.quiet+3);
const img=await p.evaluate(()=>{const f=(o)=>{const c=document.createElement('canvas');c.width=c.height=120;const x=c.getContext('2d');hubR349.paint(x,hubR312.byId.sr_shard,60,60,40,2,Object.assign({lx:1,ly:0},o));return c.toDataURL()};return f({fv:0})!==f({fv:1})});
ok('Shard rock leans into its flight',img,img);
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
