// R450: the seven transition ideas: own break per stage, light wolf, leap, sound, moonlight, frost ring, arrival (no. 59 was declined and taken out)
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');let bad=0;const ok=(n,v,g)=>{if(!g)bad++;console.log((g?'ok   ':'FAIL ')+n,JSON.stringify(v===undefined?null:v).slice(0,400));};
(async()=>{const b=await H.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']}),c=await H.context(b,{viewport:{width:390,height:844},deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});
await p.addInitScript(()=>{window.__r437soft=1;});await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async()=>{const G=hubGL,W=160,ids=['ast_aurora','sr_void','sr_world'];for(const id of ids)for(let i=0;i<200&&!(G.ready(id)&&(!G.looks[id].sheet||G.sheet(id)))&&!G.errors[id];i++)await new Promise(q=>setTimeout(q,60));
 const px=(id,s,o)=>{const q=G.render(id,s,W,9.6,Object.assign({tr:0,hs:0,age:9},o),true);if(!q)return null;const e=document.createElement('canvas');e.width=e.height=W;const x=e.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,W);x.drawImage(q.c,0,q.sy,q.w,q.h,0,0,W,W);return x.getImageData(0,0,W,W).data;},d=(a,z)=>{let n=0;for(let i=0;i<a.length;i+=4)n+=Math.abs(a[i]-z[i])+Math.abs(a[i+1]-z[i+1])+Math.abs(a[i+2]-z[i+2]);return Math.round(n/1000);},white=a=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]>140&&a[i+1]>190&&a[i+2]>200)n++;return n;};
 const out={err:Object.assign({},G.errors),morph:ids.map(i=>G.looks[i].morph)};
 const mid=(id,from,to,q)=>px(id,to,{ex:[0,0,q,from*10+to]});
 out.change={};for(const [id,a,z] of [['ast_aurora',1,2],['ast_aurora',2,3],['ast_aurora',3,4],['ast_aurora',4,5]]){const m=mid(id,a,z,.4),A=px(id,a),B=px(id,z);out.change[id+a+z]=m&&A&&B?[d(m,A),d(m,B)]:null;}
 out.frost=[white(mid('ast_aurora',1,2,.36)),white(px('ast_aurora',1))];
 const rest=px('ast_aurora',5);out.arrive=[d(px('ast_aurora',5,{ex:[0,0,0,-.05]}),rest),d(px('ast_aurora',5,{ex:[0,0,0,-.999]}),rest)];out.ring=d(px('ast_aurora',4,{ex:[0,0,0,.4]}),px('ast_aurora',4));
 // the app is told once when the stage changes in the sky, and Hati is heard
 let told=[];const o0=G.onMorph;G.onMorph=(...a)=>{told.push(a.slice(0,3));return o0.apply(G,a);};const e=document.createElement('canvas');e.width=e.height=300;const x=e.getContext('2d'),draw=s=>G.drawOn(x,'ast_aurora',150,150,60,performance.now()/1000,{lvx:.5,lvy:.5,tr:0},'ast',s,1);draw(3);draw(4);draw(4);out.told=told;out.lit=!!hubGLfx.lit();
 await new Promise(q=>setTimeout(q,5200));out.snd=hubR442.stage(5);localStorage.setItem('hub_r126_cfg',JSON.stringify({sound:false}));await new Promise(q=>setTimeout(q,5100));out.off=hubR442.stage(5);localStorage.removeItem('hub_r126_cfg');
 // pose: the arrival once, then a ring when the day tier goes up
 let tier=2;const t0=hubR349.tierNow;hubR349.tierNow=()=>tier;const o1={},o2={},o3={};hubR442.pose('ast_aurora',o1,10,10,'1');await new Promise(q=>setTimeout(q,3800));hubR442.pose('ast_aurora',o2,10,10,'1');tier=3;hubR442.pose('ast_aurora',o3,10,10,'1');hubR349.tierNow=t0;out.pose=[o1.ex&&o1.ex[3],o2.ex&&o2.ex[3],o3.ex&&o3.ex[3]];
 return out;});
ok('the three looks compile',r.err,!Object.keys(r.err).length);ok('only Hati has its own stage change (59 declined: Void and World have none)',r.morph,r.morph[0]>2000&&!r.morph[1]&&!r.morph[2]);
ok('every change looks like neither end',r.change,Object.values(r.change).every(v=>v&&v[0]>40&&v[1]>40));
ok('to stage 2: frost covers it',r.frost,r.frost[0]>r.frost[1]+800);ok('arrival: not there yet, then there',r.arrive,r.arrive[0]>r.arrive[1]+20);ok('new day tier: a ring of frost',r.ring,r.ring>15);
ok('told once, moon lit',[r.told,r.lit],r.told.length===1&&r.told[0][1]===3&&r.told[0][2]===4&&r.lit);ok('sound plays, and is silent when Sound is off',[r.snd,r.off],r.snd===true&&r.off===false);
ok('pose: arrival first, nothing after, ring on a new tier',r.pose,r.pose[0]<0&&r.pose[1]===0&&r.pose[2]>0);
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
