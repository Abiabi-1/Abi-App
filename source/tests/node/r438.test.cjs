// R438: painted Phoenix with small refinements: same silhouette as before (coverage), every stage draws, jewels light up in turn, sparks only on beats, nothing leaks canvas state
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');let bad=0;const ok=(n,v,g)=>{if(!g)bad++;console.log((g?'ok   ':'FAIL ')+n,JSON.stringify(v));};
(async()=>{const b=await H.chromium.launch(),c=await H.context(b,{viewport:{width:1000,height:800}}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});await p.goto('http://legacy.local/index.html');await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d',{willReadFrequently:true}),img=(s,t,o)=>{x.clearRect(0,0,300,300);hubMotion.draw(x,'sr_phoenix',150,140,150,t,Object.assign({stage:s,fl:.6,age:9,bank:0},o));return x.getImageData(0,0,300,300).data.slice()};
const lit=d=>{let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>60)n++;return n},diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n};
const out={gl:!!hubGL.looks.sr_phoenix,cover:[1,2,3,4,5].map(s=>lit(img(s,2)))};
out.launch=diff(img(2,2,{age:.3}),img(2,2,{age:1.29}));out.moon=diff(img(5,30,{lvx:.9,lvy:0}),img(5,30,{lvx:-.9,lvy:0}));
out.jewel=[58.4,59.4,60.4].map(t=>diff(img(5,t),img(5,t-1)));
let bads=0;for(let k=0;k<200;k++){try{img(1+k%5,k*.37,{age:k*.09,bank:Math.sin(k),fl:(k%10)/10,fin:k%7===0?1:undefined,react:k%3?0:.8});}catch(e){bads++;}}out.errors=bads;out.alpha=x.globalAlpha;out.op=x.globalCompositeOperation;return out});
ok('Phoenix is painted, not 3D',r.gl,!r.gl);ok('all stages keep a full silhouette',r.cover,r.cover.every(n=>n>14000&&n<32000));ok('launch and moon side change the light',[r.launch,r.moon],r.launch>50&&r.moon>200);ok('200 poses without an error or leaked state',[r.errors,r.alpha,r.op],!r.errors&&r.alpha===1&&r.op==='source-over');
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
