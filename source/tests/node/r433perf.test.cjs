// A repeatable CPU smoke test. Canvas submission times exclude GPU compositing.
// The RAF gaps include the offline app and host. Do not infer a phone FPS from them.
process.env.LEGACY_DIST=process.argv[2];
const H=require('./_h.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await H.chromium.launch();
  try{
    const context=await H.context(browser,{hasTouch:true,viewport:{width:390,height:844}});
    const p=await context.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto('http://legacy.local/index.html',{waitUntil:'domcontentloaded'});
    await p.waitForTimeout(4000);
    const data=await p.evaluate(()=>{
      const x=document.createElement('canvas').getContext('2d');
      const a=hubR349,h=hubR312;
      const times=[];
      for(let k=0;k<210;k++){
        const t=k/60,start=performance.now();
        x.clearRect(0,0,300,150);
        a.paint(x,h.byId.sr_phoenix,65,72,110,t,{age:t,stage:5,fl:.75,bank:Math.sin(t)*.66});
        a.paint(x,h.byId.sr_world,173,72,33,t,{stage:5,react:k%50/50});
        a.paint(x,h.byId.ml_crown,240,72,19,t,{stage:5});
        if(k>=10)times.push(performance.now()-start);
      }
      for(let i=0;i<60;i++)a.hit('ast',4,false,70,99);
      times.sort((a,b)=>a-b);
      return {samples:times.length,median:times[99],p95:times[189],max:times[199]};
    });
    console.log('Phoenix, World, Court submission time in ms',data);
    await p.evaluate(()=>{hubR312.open();hubR312.tab('looks');});
    await p.waitForTimeout(950);
    const route=await p.evaluate(async()=>{
      const o=document.getElementById('r312Shop'),g=o.querySelector('.r312-g');
      const frame=()=>new Promise(requestAnimationFrame);
      const prior=JSON.stringify(hubR312.shop().eq);
      const gaps=[];let start=await frame();
      for(let k=0;k<65;k++){
        if(k<12)g.scrollTop=k*160;
        if(k===12||k===35)o.querySelector('[data-item=sr_world]').click();
        if((k>12&&k<18)||(k>35&&k<41))o.querySelectorAll('.r349-disp .r351-sc')[k>35?k-36:k-13].click();
        if(k===23||k===44)hubCatalog.close();
        if(k===27)g.scrollTop=0;
        if(k===52)hubR312.close();
        const end=await frame();gaps.push(end-start);start=end;
      }
      gaps.sort((a,b)=>a-b);
      return {median:gaps[32],p95:gaps[61],max:gaps[64],quality:hubMotion.quality(),closed:o.hidden&&!o.classList.contains('inspect430'),unchanged:prior===JSON.stringify(hubR312.shop().eq)};
    });
    console.log('65 RAF intervals in ms, scroll, inspect, change stages, close',route);
    assert.ok(route.closed&&route.unchanged);
    await p.emulateMedia({reducedMotion:'reduce'});
    const reduced=await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=c.height=150;
      const x=c.getContext('2d');
      function snap(i,t){
        x.clearRect(0,0,150,150);
        hubR349.paint(x,i,75,75,i.s==='liv'?112:42,t,{preview:true,stage:5,bank:t,react:t,rot:t,fl:t,asm:t});
        return c.toDataURL();
      }
      return hubR312.items.filter(i=>i.r==='m' && snap(i,.2)!==snap(i,1.5)).map(i=>i.id);
    });
    console.log('unstable reduced motion poses',reduced);
    assert.deepEqual(reduced,[]);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
