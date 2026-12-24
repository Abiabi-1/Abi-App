// Offline only. Optional R430_PROOF directory captures the same canvases used by the app.
process.env.LEGACY_DIST = process.argv[2];
const H = require('./_h.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const proof = process.env.R430_PROOF;

async function audit(p) {
  const report = await p.evaluate(() => {
    const h=hubR312, a=hubR349, l=hubR351l, result={l:0,m:0,stages:0,issues:[],same:[],blank:[],duplicate:[]};
    const c=document.createElement('canvas'); c.width=c.height=148;
    const x=c.getContext('2d',{willReadFrequently:true});
    const seen=new Map();
    for (const i of h.items.filter(i=>i.r==='l'||i.r==='m')) {
      result[i.r]++;
      const n=i.r==='l'?3:5;
      if(l.count[i.id]!==n || l.stages[i.id]?.length!==n || !a.has(i))result.issues.push(i.id);
      if(i.crate && !hubR312crates.items.some(q=>q.id===i.id && q.r===i.r))result.issues.push('missing acquisition '+i.id);
      const signatures=new Set();
      for (let stage=1; stage<=n;stage++) {
        result.stages++;
        const hashes=[];
        for(const lean of [false,true]){
          x.clearRect(0,0,148,148);
          a.paint(x,i,74,74,({liv:106,ast:46,gate:72,mlt:32})[i.s]||41,1.23,{stage,react:.4,age:.38,fl:.69,fv:.8,lean});
          const px=x.getImageData(0,0,148,148).data;
          let hash=5381,count=0;
          for(let k=0;k<px.length;k++){
            hash=(Math.imul(hash,33)^px[k])>>>0;
            if(k%4===3&&px[k]>30)count++;
          }
          if(count<16)result.blank.push([i.id,stage,lean]);
          hashes.push(hash);
        }
        const sig=hashes.join('/');
        if(seen.has(sig)&&seen.get(sig)!==i.id)result.duplicate.push([i.id,seen.get(sig)]);
        seen.set(sig,i.id); signatures.add(sig);
      }
      if(signatures.size!==n)result.same.push(i.id);
    }
    return result;
  });
  console.log('stage audit',JSON.stringify(report));
  assert.deepEqual([report.m,report.l,report.stages],[40,27,281]);
  for(const k of ['issues','blank','duplicate','same'])assert.deepEqual(report[k],[],k);
}
async function exportSheets(p) {
  if(!proof)return;
  for(const slot of ['ast','liv','mlt','gate','other','legendary']){
    const data=await p.evaluate(slot=>{
      const c=document.createElement('canvas');
      const list=hubR312.items.filter(i=>slot==='legendary'?i.r==='l':i.r==='m'&&(slot==='other'?!['ast','liv','mlt','gate'].includes(i.s):slot===i.s));
      const n=slot==='legendary'?3:5;
      c.width=n*210;c.height=list.length*172;
      const x=c.getContext('2d');x.fillStyle='#050615';x.fillRect(0,0,c.width,c.height);
      list.forEach((i,j)=>{
        for(let s=1;s<=n;s++){
          const z=(s-.5)*210,y=j*172+71;
          hubR349.paint(x,i,z,y,({liv:122,mlt:38,ast:53,gate:91})[i.s]||49,1.42,{stage:s,age:1.42,react:.28,fv:.8,fl:.66});
          x.font='13px system-ui';x.textAlign='center';x.fillStyle='#eeefff';
          x.fillText(i.n+'  ·  '+s,z,y+74,202);
          x.fillStyle='#b4b6d2';x.font='11px system-ui';x.fillText(hubR351l.stages[i.id][s-1].split(':')[0],z,y+90,195);
        }
      });
      return c.toDataURL().split(',')[1];
    },slot);
    fs.writeFileSync(proof+'/'+slot+'.png',Buffer.from(data,'base64'));
  }
}
async function shop(p,width) {
  const o=p.locator('#r312Shop');
  await p.evaluate(()=>{hubR312.open();hubR312.tab('looks');});
  await o.locator('.r349-disp').first().waitFor({state:'attached'});
  await p.waitForTimeout(500);
  const stats=await o.evaluate(o=>{
    const cards=Array.from(o.querySelectorAll('.r312-cg [data-item]'));
    const rank=cards.map(c=>'mlerc'.indexOf(c.dataset.rarity));
    const g=o.querySelector('.r312-g');
    return [rank.every((r,j)=>!j||r>=rank[j-1]),rank[0],cards[1].getBoundingClientRect().bottom<innerHeight,
      g.scrollWidth<=g.clientWidth+1,!!o.querySelector('.r349-disp').offsetWidth];
  });
  console.log(width,'order, first, two cards, fits, detail',stats);
  assert.deepEqual(stats,[true,0,true,true,width>820]);
  if(proof)await p.screenshot({path:proof+'/'+width+'-catalog.png'});
  const cat=o.locator('#cat430');
  await cat.selectOption('liv');
  const phoenix=o.locator('.r312-c[data-item=sr_phoenix]');
  await phoenix.waitFor({state:'visible'});
  await phoenix.locator('.r312-v').click({timeout:8000});
  await o.locator('[data-r349d=sr_phoenix]').waitFor({state:'visible',timeout:6000});
  const scroll=await o.locator('.r312-g').evaluate(g=>g.scrollTop);
  const pick=o.locator('[data-r349d=sr_phoenix] .r351-sc');
  assert.equal(await pick.count(),5);
  const original=await o.locator('canvas.r349-big').elementHandle();
  for(let n=1;n<=5;n++) {
    await pick.nth(n-1).click({timeout:8000});
    assert.equal(await p.evaluate(()=>hubR351l.view('sr_phoenix')),n);
  }
  assert.ok(await original.evaluate(c=>c.isConnected),'Stage navigation kept the preview canvas');
  assert.ok((await o.locator('.r351-sd').textContent()).includes('Dawn Reborn'));
  await p.waitForTimeout(950);
  if(proof)await p.screenshot({path:proof+'/'+width+'-phoenix.png'});
  assert.deepEqual(await p.evaluate(()=>[hubR351l.cur('sr_phoenix'),hubR351l.setStage('sr_phoenix',5),hubR312.shop().eq.liv||'']),[1,false,'']);
  const pair=await p.evaluate(()=>{
    const tools=document.querySelector('#r312Shop .tools430');
    tools.open=true;
    tools.querySelector('.art430').click();
    const d=document.querySelector('dialog.atlas430[open]');
    const ids=Array.from(d.querySelectorAll('.artrow430 select'),s=>s.value);
    d.close();tools.open=false;
    return ids;
  });
  assert.deepEqual(pair.slice(0,2),['sr_phoenix','lg_emberphoenix']);
  if(width<=820){
    await o.locator('.back430').click();
    assert.equal(await o.locator('.r312-g').evaluate(g=>g.scrollTop),scroll);
    assert.equal(await p.evaluate(()=>hubR351l.view('sr_phoenix')),1);
  }
  await o.locator('#find430').fill('Pulsar');
  await p.waitForTimeout(600);
  const names=await o.locator('.r312-cg .r312-t b').allTextContents();
  assert.ok(names.length>1 && names.every(n=>/pulsar/i.test(n)),JSON.stringify(names));
  await p.evaluate(()=>hubR312.tab('daily'));
  await p.waitForTimeout(600);
  assert.equal(await o.locator('.r312-cg [data-a=dl_item]').count(),6);
  assert.equal(await o.locator('.r312-cg [data-item] .r373-sv[data-s=cr]').count(),0);
  const valid=await o.locator('.r312-cg [data-a=dl_item]').first().evaluate(b=>{
    const exact=hubCatalog.validOffer(b);
    b.dataset.offer='expired|1';
    return [exact,hubCatalog.validOffer(b)];
  });
  assert.deepEqual(valid,[true,false]);
  await p.evaluate(()=>hubR312.close());
  console.log(width,'preview, five stages, search, Daily OK');
}
async function progression(p){
  const stats=await p.evaluate(()=>{
    const h=hubR312,l=hubR351l,P=hubR352p,s=h.shop();
    hubR424.off=true;
    localStorage.setItem('hub_r312_tree',JSON.stringify({f1:1}));
    s.eq={ast:'sr_world',mlt:'my_seed',liv:'sr_phoenix',gate:'my_mirror',ttl:'cg_m3',thm:'th_prism',gun:'gn_void',abl:'ab_aurora',abl2:'ab_storm'};
    const ids=Object.values(s.eq);
    s.ep={};s.us={};s.st={sr_phoenix:2};
    for(const id of ids){s.own[id]={p:0,t:1};s.ep[id]=id==='sr_phoenix'?799:199;}
    h.shopSave(s);
    const before=[l.cur('sr_phoenix'),l.unlocked('sr_phoenix')];
    const calls=[P.entry('unique-r430'),P.entry('unique-r430')];
    const grouped=document.querySelectorAll('#r352Rv [data-play]').length;
    document.querySelector('#r352Rv [data-play=skip]')?.click();
    const counts=ids.map(id=>P.count(id));
    const after=[l.cur('sr_phoenix'),l.unlocked('sr_phoenix')];
    const state=h.shop();delete state.eq.liv;h.shopSave(state);P.entry('second-r430');
    return {before,after,calls,counts,grouped,off:P.count('sr_phoenix')};
  });
  console.log('equipped credit',stats);
  assert.deepEqual(stats,{before:[2,4],after:[2,5],calls:[9,0],counts:[200,200,800,200,200,200,200,200,200],grouped:11,off:800});
}
(async()=>{
  const b=await H.chromium.launch();
  try {
    for(const width of [390,1366]){
      const ctx=await H.context(b,{viewport:{width,height:844},hasTouch:width===390});
      const p=await ctx.newPage(),errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
      await p.goto('http://legacy.local/index.html',{waitUntil:'domcontentloaded'});
      await p.waitForTimeout(4000);
      const skip=p.getByText('Use this device only for now');
      if(await skip.count())await skip.first().click({timeout:2000}).catch(()=>{});
      if(width===390){await exportSheets(p);await audit(p);}
      await shop(p,width);
      await progression(p);
      assert.deepEqual(errors,[]);
      await ctx.close();
    }
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
