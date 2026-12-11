process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');
let fails=0;const ck=(n,v)=>{console.log((v?'ok   ':'FAIL ')+n);if(!v)fails++};
(async()=>{const b=await H.chromium.launch();const sb=H.fakeSupabase();
const ctx=await H.context(b,{supabase:sb,viewport:{width:390,height:844},device:{hasTouch:true,isMobile:true,deviceScaleFactor:2}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://legacy.local/index.html');await p.waitForTimeout(9000);
await p.evaluate(()=>{const l=document.getElementById('cloudLogin');if(l)l.remove();window.hubShow('day')});await p.waitForTimeout(2500);
const probe=`(()=>{const rec=[];const f=d=>d.addEventListener('focusin',e=>rec.push(e.target.tagName+':'+(e.target.type||'')),true);f(document);const fd=document.getElementById('fDay');try{f(fd.contentDocument)}catch(e){}window.__foc=rec;})()`;
await p.evaluate(probe);
// 1 clock sheet
await p.evaluate(()=>document.querySelector('#r191Moon').click());await p.waitForTimeout(900);
const center=async sel=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},sel);return r};
const open=()=>p.evaluate(()=>!!document.__r92p);
const close=async()=>{await p.evaluate(()=>window.hubR92&&window.hubR92.close());await p.waitForTimeout(250)};
for(const [nm,sel] of [['shift start','#r191Clk [data-w=shiftStart]'],['shift end','#r191Clk [data-w=shiftEnd]'],['add time','#r191Clk [data-r=addt]']]){
 const c=await center(sel);ck(nm+' box found',!!c);if(!c)continue;
 await p.touchscreen.tap(c.x,c.y);await p.waitForTimeout(500);
 ck(nm+': app picker opens',await open());
 const foc=await p.evaluate(()=>window.__foc.filter(x=>/INPUT:(time|date)|SELECT/.test(x)));ck(nm+': native control never focused ('+foc.join(',')+')',foc.length===0);
 await close();await p.evaluate(()=>{window.__foc.length=0});}
// tap on the caption area of the tile
{const c=await p.evaluate(()=>{const e=document.querySelector('#r191Clk .r191-sf>span');const r=e.getBoundingClientRect();return {x:r.left+4,y:r.top+4}});await p.touchscreen.tap(c.x,c.y);await p.waitForTimeout(500);ck('caption tap opens app picker',await open());ck('caption tap: no native focus',(await p.evaluate(()=>window.__foc.filter(x=>/INPUT:time/.test(x)))).length===0);await close();}
await p.evaluate(()=>document.querySelector('#r191Clk [data-r=x]').click());await p.waitForTimeout(400);
// 2 hub select (Owner) on Tasks
await p.evaluate(()=>window.hubShow('tasks'));await p.waitForTimeout(1500);
{const c=await center('#tasksView .vw-owner');ck('owner select found',!!c);if(c){await p.touchscreen.tap(c.x,c.y);await p.waitForTimeout(500);ck('owner: app list opens',await open());ck('owner: not focused',(await p.evaluate(()=>window.__foc.filter(x=>/SELECT/.test(x)))).length===0);await close();}}
// 3 Day End deal stage select in the frame
await p.evaluate(()=>window.hubShow('day'));await p.waitForTimeout(2000);
const fr=await p.evaluate(()=>{const f=document.getElementById('fDay');const d=f.contentDocument;const s=[...d.querySelectorAll('select')].filter(x=>x.getClientRects().length&&!/shift/i.test(x.id));const o=f.getBoundingClientRect();return s.slice(0,6).map(x=>{const r=x.getBoundingClientRect();return {id:x.id,cls:String(x.className).slice(0,20),x:o.left+r.left+r.width/2,y:o.top+r.top+r.height/2}})});
console.log('frame selects',JSON.stringify(fr));
for(const s of fr.slice(0,3)){await p.evaluate(()=>{window.__foc.length=0});await p.touchscreen.tap(s.x,s.y);await p.waitForTimeout(500);
 const o=await p.evaluate(()=>!!document.getElementById('fDay').contentDocument.__r92p||!!document.__r92p);ck('frame select '+(s.id||s.cls)+': app list opens',o);
 ck('frame select '+(s.id||s.cls)+': not focused',(await p.evaluate(()=>window.__foc.filter(x=>/SELECT|INPUT:time|INPUT:date/.test(x)))).length===0);
 await p.evaluate(()=>{try{document.getElementById('fDay').contentWindow.hubR92&&0}catch(e){} window.hubR92.close();try{const d=document.getElementById('fDay').contentDocument;const el=d.querySelector('.r92-pop,.r92-list,.r92-time,.r92-cal');if(el)el.remove();d.__r92p=null}catch(e){}});await p.waitForTimeout(250);}
console.log('errors',errs.slice(0,3));console.log('FAILS',fails);await b.close()})()
