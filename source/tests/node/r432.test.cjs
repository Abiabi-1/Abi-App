// R432: phone shop clicked through by hand: category, filter, detail sheet, tools, tier chips, skill tree
process.env.LEGACY_DIST=process.argv[2];const H=require('./_h.cjs');let bad=0;
(async()=>{const b=await H.chromium.launch(),c=await H.context(b,{viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FAIL page error',e.message)});p.setDefaultTimeout(4000);
await p.goto('http://legacy.local/index.html');await p.waitForTimeout(3500);const sk=p.getByText('Use this device only for now');if(await sk.count())await sk.first().click().catch(()=>{});
await p.evaluate(()=>hubShow('day'));await p.waitForTimeout(2000);
await p.evaluate(()=>{document.querySelector('#fDay').contentWindow.__r300.points=()=>({total:100000});hubR312.open()});await p.waitForTimeout(1200);
const O=p.locator('#r312Shop');const step=async(n,f,good)=>{let v;try{v=await f();}catch(e){v='ERR '+e.message.split('\n')[0];}const okk=!String(v).startsWith('ERR')&&good(v);if(!okk)bad++;console.log((okk?'ok   ':'FAIL ')+n,JSON.stringify(v).slice(0,160));};
await step('category',async()=>{await O.locator('#cat430').selectOption('liv');await p.waitForTimeout(400);return p.evaluate(()=>[...document.querySelectorAll('#r312Shop .r312-cg [data-item]')].every(c=>hubR312.byId[c.dataset.item].s==='liv'))},v=>v===true);
await step('filter epic',async()=>{await O.locator('.filter430').click();await O.locator('.r312-fc[data-i=e]').click();await p.waitForTimeout(400);return p.evaluate(()=>[...document.querySelectorAll('#r312Shop .r312-cg [data-item]')].map(c=>c.dataset.rarity).join(''))},v=>/^e+$/.test(v));
await step('ast',async()=>{await O.locator('#cat430').selectOption('ast');await p.waitForTimeout(500);await O.locator('.r312-cg .r312-c .r312-v').first().click();await p.waitForTimeout(700);return p.evaluate(()=>[document.querySelector('#r312Shop').className,document.querySelector('.r349-disp').getBoundingClientRect().toJSON()])},v=>v[0]==='inspect430'&&v[1].height>300);
await step('tools',async()=>{await O.locator('.tools430 > summary').click();await p.waitForTimeout(500);return O.locator('.tools430 button:visible').allTextContents()},v=>['Pause','Slow','Full screen','Compare artwork','Hear it'].every(k=>v.includes(k)));
for(const n of ['Pause','Slow'])await step(n,async()=>{await O.locator('.r349-disp button:visible',{hasText:n}).first().click();await p.waitForTimeout(300);return p.evaluate(()=>hubR349s.view())},v=>n==='Pause'?v.pz===1:v.spd<1);
await step('tier',async()=>{await O.locator('.tier430 > summary').click();await p.waitForTimeout(300);await O.locator('.tier430 button:visible').nth(4).click();return O.locator('.tier430 button.on').allTextContents()},v=>v.includes('T4'));
await p.waitForTimeout(400);await step('tier still open',()=>p.evaluate(()=>document.querySelector('.tier430').open),v=>v===true);
await step('back',async()=>{await O.locator('.back430').click();await p.waitForTimeout(400);return p.evaluate(()=>document.querySelector('#r312Shop').className)},v=>v==='');
await step('tree',async()=>{await O.locator('.nav430').selectOption('tree');await p.waitForTimeout(900);return p.evaluate(()=>[document.querySelectorAll('#r312Shop .r312-nd').length,document.querySelector('#r312Shop .r312-tb.on')?.dataset.i])},v=>v[0]>20&&v[1]==='tree');
await step('tree buy',async()=>{await O.locator('.r312-nd:not(.soon):visible').nth(1).click();await p.waitForTimeout(400);return O.locator('[data-a=tr_buy]:visible').allTextContents()},v=>v.length===1);
await b.close();console.log(bad?bad+' FAIL':'ALL OK');process.exit(bad?1:0)})();
