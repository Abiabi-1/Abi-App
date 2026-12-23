const fs=require('fs'),vm=require('vm');
const path=require('path')
const dir=path.join(__dirname,'../../src/hub')
const src=['script-129-r312-lib.js','script-250-r426-rockets-mythics.js'].map(n=>fs.readFileSync(path.join(dir,n),'utf8')).join('\n')
for (const mode of ['miss','hit','hit+echo','hit+lateEquip','hit+remove']){
 let queued=null,clears=0,echoes=0,now=1000,hit=mode!=='miss',a={x:hit?5:200,y:0,rr:10,mode:'fly'},equip={ast:'my_geode',mlt:['hit+echo','hit+remove'].includes(mode)?'ml_echo':null},ms=[{x:100,y:50,mode:'orbit'}];
 let w={hubR349:{by:{},x:{}},hubR312:{eqId:k=>equip[k],addItems(){}},hubR269a:{b:()=>a,raw:()=>ms,disc:()=>({x:0,y:0,R:40}),launch(){echoes++}}};
 vm.runInNewContext(src,{window:w,document:{},innerWidth:390,innerHeight:844,performance:{now:()=>now},setInterval:()=>1,requestAnimationFrame:f=>{queued=f;return 1}});
 w.hubR312u.canvas=()=>({getContext:()=>({clearRect(){clears++}})});
 w.hubR426.watch();
 for(let i=0;i<601;i++){now=1000+i*1000/60;if(i===1)a.mode='idle';if(i===10&&mode==='hit+remove')equip.mlt=null; if(i===300 && mode==='hit+lateEquip')equip.mlt='ml_echo';if(queued){let f=queued;queued=null;f(now)}}
 if((clears>0 || queued || echoes!==(mode==='hit+echo'?1:0) || w.hubR426.hits!==Number(hit)))process.exitCode=1;
 console.log({mode,hits:w.hubR426.hits,clears,scheduled:!!queued,echoes})
}
