// R241: leak detector. Renders sections with one and two colours and reports own-colour pixels whose hue changed. Usage: node r241leak.test.cjs <build dir> [sections] [phone]. Made-up data only.
process.env.LEGACY_DIST=process.argv[2]; const H=require('/home/claude/abi-app/source/tests/node/_h.cjs');
const pad=n=>String(n).padStart(2,'0'), ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const ST=['Lead','Interested','Demo Completed','Going Live','Closed Won All','Closed Lost All','Churn','Overdue','No response'];
const L=n=>'https://app.hubspot.com/contacts/1/deal/88800'+n;
const seed=()=>{const k=ymd(new Date());const t=ST.map((s,i)=>({id:'t'+i,deal:'Deal '+s,number:L(i),notes:'note '+i,stage:s,plan:s==='Closed Won All'?'Starter':''}));return JSON.stringify({v:6,days:{[k]:{date:k,shiftStart:'00:00',shiftEnd:'23:00',hours:{'08:00':{tasks:t,calls:['Call one','Call two'],whatsapp:['WA one'],tickets:['Ticket one'],other:['Other one']},'09:00':{tasks:t.slice(0,3).map(x=>({...x,id:x.id+'b'})),calls:[],whatsapp:[],tickets:[],other:[]}}}}});};
const SECS=(process.argv[3]||'day,dealboard,tasks,dashboard,analytics').split(',');
const vp=process.argv[4]==='phone'?{width:390,height:844}:{width:1280,height:900};
(async()=>{const b=await H.chromium.launch();const shots={};
for(const mode of ['one','two']){
 const ctx=await H.context(b,{viewport:vp,supabase:H.fakeSupabase(),init:{fn:a=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');localStorage.setItem('dayEndReport_v6',a.d);},arg:{d:seed()}}});
 const p=await ctx.newPage();await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3000);try{await p.click('text=Use this device only for now',{timeout:1500});}catch(e){}await p.waitForTimeout(5000);
 await p.evaluate(m=>{hubPalette.custom.live('#ff1030',m==='two'?'#2060ff':'');hubPalette.custom.commit();},mode);await p.waitForTimeout(2500);
 await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'}).catch(()=>{});
 for(const s of SECS){await p.evaluate(x=>window.hubShow(x),s);await p.waitForTimeout(+(process.env.WAIT||1800));
  await p.evaluate(()=>{const f=document.getElementById('fDay');try{const d=f.contentDocument;const st=d.createElement('style');st.textContent='*{animation:none!important;transition:none!important}';d.head.appendChild(st);}catch(e){}});
  await p.waitForTimeout(300);
  shots[s+'|'+mode]=(await p.screenshot()).toString('base64');}
 await ctx.close();}
const ctx=await b.newContext();const q=await ctx.newPage();
for(const s of SECS){
 const r=await q.evaluate(async([a,c,W,Hh])=>{const ld=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+src;});const A=await ld(a),B=await ld(c);const cv=document.createElement('canvas');cv.width=A.width;cv.height=A.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(A,0,0);const da=x.getImageData(0,0,cv.width,cv.height).data;x.clearRect(0,0,cv.width,cv.height);x.drawImage(B,0,0);const db=x.getImageData(0,0,cv.width,cv.height).data;
  const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)return[0,0,l];const d=mx-mn,s=l>.5?d/(2-mx-mn):d/(mx+mn);let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,s,l];};
  const hd=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d;};const cell=24,cols=Math.ceil(cv.width/cell),cnt={};
  for(let y=0;y<cv.height;y++)for(let xx=0;xx<cv.width;xx++){const o=(y*cv.width+xx)*4;const A1=hsl(da[o],da[o+1],da[o+2]),B1=hsl(db[o],db[o+1],db[o+2]);if(A1[1]<.4||A1[2]<.12||A1[2]>.9)continue;if(hd(A1[0],351)<40)continue;if(B1[1]<.2){}if(hd(A1[0],B1[0])>18){const k=Math.floor(y/cell)*cols+Math.floor(xx/cell);cnt[k]=(cnt[k]||0)+1;}}
  const out=Object.entries(cnt).filter(e=>e[1]>=40).sort((u,v)=>v[1]-u[1]).slice(0,14).map(e=>({x:(e[0]%cols)*cell,y:Math.floor(e[0]/cols)*cell,n:e[1]}));return out;},[shots[s+'|one'],shots[s+'|two']]);
 console.log(s,JSON.stringify(r));}
require('fs').writeFileSync('/tmp/leak_shots.json',JSON.stringify(Object.keys(shots)));
for(const k of Object.keys(shots))require('fs').writeFileSync('/tmp/lk_'+k.replace('|','_')+'.png',Buffer.from(shots[k],'base64'));
await b.close();})();
