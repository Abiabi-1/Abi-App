// Shop presentation only. This controller never equips, spends or increments progress.
(function(W,D){
  'use strict';
  const H=W.hubR312, M=W.hubMotion, L=W.hubR351l;
  const mobile=W.matchMedia('(max-width:820px)');
  const root=()=>D.getElementById('r312Shop');
  const slots={ast:'Asteroids',liv:'Rockets',mlt:'Moonlets',gate:'Portal skins',ttl:'Titles',gun:'Gun skins',abl:'Abilities',thm:'Themes'};
  const types=['Living','Mechanical','Crystal','Ancient','Cosmic'];
  let returnTo=null,poseAt=null,bank=0,press=0,dist=0,designer='',filterTimer,showTools=false;
  function style(i){
    const name=i.id+' '+i.n;
    if(/emberphoenix|forge|chrono|keeper|clock|weaver|sovereign|observatory|cannon|harrier|engine|foundry/i.test(name))return types[1];
    if(/phoenix|titan|seed|court|garden|tide|leaf|moss|tree|bloom|heart|lotus/i.test(name))return types[0];
    if(/prism|ice|shard|geode|garnet|mirror|glass|frost|jewel|crystal/i.test(name))return types[2];
    if(/lapis|legend|gold|crown|myth|ancient|stone|iron|bronze|sentinel/i.test(name))return types[3];
    return types[4];
  }
  function matches(i,q){
    return [i.n,M.oldNames[i.id],slots[i.s]].some(v=>v&&v.toLowerCase().includes(q.trim().toLowerCase()));
  }
  function el(tag,cls,txt){
    const e=D.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;
  }
  function bar(tab,cats,base,cat,rf,q,filter,co){
    const b=el('div','bar430');
    if(tab==='looks'){
      const search=el('input');search.type='search';search.id='find430';search.placeholder='Search all looks';search.setAttribute('aria-label',search.placeholder);search.setAttribute('value',q);b.append(search);
    }
    const pick=el('select');pick.setAttribute('aria-label','Category');pick.id='cat430';
    const choices=tab==='looks'&&!q?cats:[['all','All categories'],...cats];
    choices.forEach(([id,label])=>{
      const n=id==='all'?base.length:base.filter(i=>i.s===id).length;
      const opt=new Option(label+' · '+n,id,q?id==='all':cat===id);pick.add(opt);
    });
    const toggle=el('button','r312-b filter430','Filters'+(rf||filter||!co?' · '+[rf,filter,!co].filter(Boolean).length:''));
    toggle.setAttribute('aria-expanded',String(root()?.classList.contains('filters430')));
    b.append(pick,toggle);
    return b.outerHTML;
  }
  function validOffer(b){
    const api=W.hubR336d,day=api.state().day,stock=api.offers(day);
    const item=b.dataset.a==='dl_item';
    const q=(item?stock.items:stock.crates).find(row=>(item?row.id:row.k)===b.dataset.i);
    return !!q && day+'|'+q.p===b.dataset.offer;
  }
  function decorate(o){
    const tab=o.dataset.section, nav=o.querySelector('.r312-tabs'), menu=el('select','nav430');
    menu.setAttribute('aria-label','More shop sections');menu.add(new Option('More',''));
    nav.querySelectorAll('.r312-tb').forEach((b,k)=>{
      if(k>=3)menu.add(new Option(b.textContent,b.dataset.i,tab===b.dataset.i,tab===b.dataset.i));
    });
    if(menu.value)menu.classList.add('on');nav.append(menu);
    const filters=o.querySelector('.r312-flt');
    if(filters&&tab==='looks'){
      const choice=el('select');choice.id='style430';choice.setAttribute('aria-label','Style');
      choice.add(new Option('All styles',''));
      types.forEach(v=>choice.add(new Option(v+' · '+H.items.filter(i=>style(i)===v).length,v,false,v===designer)));
      filters.append(choice);
      const clear=el('button','r312-b clear430','Clear');filters.append(clear);
    }
    const grp=o.querySelector('.r312-g');
    grp.querySelectorAll('.r312-tl i').forEach(day=>day.setAttribute('aria-label',day.title));
    if(tab==='tree')branchList(grp);
    if(tab==='looks')spotlight(grp);
    if(tab==='looks'&&o.querySelector('#find430')?.value)grp.querySelectorAll('[data-item]').forEach(c=>{
      const i=H.byId[c.dataset.item];c.querySelector('.r312-r').append(' · '+slots[i.s]);
    });
    const title=o.querySelector('.r312-hd small'), id=H.shop().eq.ttl;
    if(title&&id) {title.dataset.ink=id;title.dataset.evolution=L.cur(id);}
    grp.querySelectorAll('.r312-k .r312-w').forEach(b=>{
      b.setAttribute('aria-label','Favourite '+H.byId[b.dataset.i].n);b.setAttribute('aria-pressed',String(b.classList.contains('on')));
    });
  }
  const rarity={m:'Mythic',l:'Legendary',e:'Epic',r:'Rare',c:'Common'};
  function sections(g,how,state){
    const grid=g.querySelector('.r312-cg');
    if(!grid)return;
    grid.querySelectorAll('[data-group430]').forEach(b=>b.remove());
    const cards=Array.from(grid.querySelectorAll('[data-rarity]'));
    cards.forEach(c=>c.classList.remove('fold430'));
    if(how!=='rarity')return;
    const grouped=new Map();
    for(const c of cards){
      const r=c.dataset.rarity;
      if(!grouped.has(r))grouped.set(r,[]);
      grouped.get(r).push(c);
    }
    const results=root().querySelector('#find430')?.value;
    for(const [r,list] of grouped){
      const total=list.filter(c=>state.own[c.dataset.item]).length;
      const b=el('button','group430',rarity[r]+' · '+total+' / '+list.length+' owned');
      const key='hub430.fold.'+r;
      b.dataset.group430=r;
      list[0].before(b);
      const fold=closed=>{
        list.forEach(c=>c.classList.toggle('fold430',closed));
        b.setAttribute('aria-expanded',String(!closed));
      };
      try{fold(!results && grouped.size>1 && localStorage.getItem(key)==='1');}catch(_){fold(false);}
      b.onclick=()=>{
        const closed=b.getAttribute('aria-expanded')==='true';
        fold(closed);
        try{localStorage.setItem(key,closed?'1':'0');}catch(_){}
      };
    }
  }
  function spotlight(group){
    const state=H.shop(),mythics=Array.from(group.querySelectorAll('[data-rarity=m]'));
    if(!mythics.length||group.querySelector('#find430')?.value)return;
    const equipped=new Set(Object.values(state.eq));
    function score(c,index){
      const id=c.dataset.item,n=state.ep?.[id]||0;
      if(equipped.has(id)&&n<800)return 1e14+n%200;
      if(state.own[id]?.t)return 1e13+state.own[id].t;
      if(state.wish.includes(id))return 1e12;
      return (Math.floor(Date.now()/86400000)+index)%mythics.length;
    }
    const card=mythics.map((c,k)=>[c,score(c,k)]).sort((a,b)=>b[1]-a[1])[0][0];
    const i=H.byId[card.dataset.item];
    const feature=el('details','feature430');
    feature.append(el('summary',null,'Featured · '+i.n));
    const b=el('button','r312-b','Inspect '+i.n);
    const detail=el('p',null,L.stages[i.id][L.cur(i.id)-1]);
    b.onclick=()=>{feature.open=false;W.hubR349s.select(i.id);open(card);};
    feature.append(detail,b);
    group.querySelector('.r312-cg').before(feature);
  }
  function branchList(group){
    const tree=W.hubR312tree, list=el('details','branches430 r118-box');
    list.append(el('summary',null,'Browse skills by branch'));
    const names={ast:'Asteroid',rkt:'Rocket',moon:'Moon',por:'Portals',eco:'Economy',col:'Collection'};
    for(const id of new Set(tree.nodes.map(n=>n.br))){
      const box=el('details');box.append(el('summary',null,names[id]||id));
      tree.nodes.filter(n=>n.br===id).forEach(n=>{
        const lv=tree.lv(n.id),req=tree.need(n.id);
        const label=lv>=3?'Complete':req?'Requires '+(tree.byId[req]?.n||req):tree.cost(n,lv+1)+' skill points';
        const b=el('button','r312-b',n.n+' · '+label);
        b.dataset.a='tr_sel';b.dataset.i=n.id;box.append(b);
      });
      list.append(box);
    }
    group.prepend(list);
  }
  function reset(){bank=0;poseAt=null;press=0;dist=0;}
  function open(c){
    const o=root(),panel=o.querySelector('.r349-disp');if(!panel)return;
    returnTo=c;
    const r=c.getBoundingClientRect();
    panel.scrollTop=0;
    if(!mobile.matches){panel.querySelector('canvas')?.focus({preventScroll:true});return;}
    o.classList.add('inspect430');
    o.querySelectorAll('.r312-g > :not(.r349-disp),.r312-tabs,.r312-h,.r312-f').forEach(n=>{if(!n.inert){n.inert=true;n.dataset.inert430='';}});
    if(!M.reduced()&&M.quality()<2)panel.animate([{transform:'translateY('+Math.min(innerHeight*.7,Math.max(45,r.top-50))+'px) scale(.78)',opacity:.15},{transform:'none',opacity:1}],{duration:215,easing:'cubic-bezier(.2,.8,.2,1)'});
    panel.querySelector('.back430').focus({preventScroll:true});
  }
  function close(){
    const o=root();if(!o)return;
    o.classList.remove('inspect430');
    o.querySelectorAll('[data-inert430]').forEach(n=>{n.inert=false;delete n.dataset.inert430;});
    const id=W.hubR349s?.sel();if(id)L.clearView(id);showTools=false;
    if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
    returnTo=null; reset();clearTimeout(filterTimer);
  }
  // Keep the visible canvas, focus, scrub position and stage thumbnails alive.
  // Changing the viewed stage must never rebuild the catalog or the full sheet.
  function changeStage(d,i){
    if(!d||!i)return;
    const n=L.view(i.id),view=d.querySelector('.r349-meta');
    for(const b of view.querySelectorAll('.r351-sc')){
      const selected=Number(b.dataset.n)===n;
      b.classList.toggle('on',selected);
      b.setAttribute('aria-pressed',String(selected));
    }
    const copy=el('div');
    copy.innerHTML=L.gallery(i);
    const txt=view.querySelector('.r351-sd');
    txt.replaceChildren(...copy.querySelector('.r351-sd').childNodes);
    formatDescription(txt,i);
    view.querySelectorAll('.threshold430,[data-a=r351_use]').forEach(b=>b.remove());
    const action=copy.querySelector('.threshold430,[data-a=r351_use]');
    if(action)(view.querySelector('[data-a=r351_cut]')||txt).after(action);
  }
  function formatDescription(txt,i){
    if(txt.textContent.length<=205)return;
    const more=el('details','story430');
    const description=L.stages[i.id][L.view(i.id)-1];
    const heading=el('summary',null,(L.view(i.id)>L.unlocked(i.id)||!H.shop().own[i.id]?'Preview · ':'')+description.split(':')[0]);
    more.append(heading,el('span',null,description.slice(description.indexOf(':')+1).trim()));
    txt.replaceChildren(more);
  }
  function panel(d,i){
    const header=el('button','back430','‹  Back to shop');d.prepend(header);
    const view=d.querySelector('.r349-meta'),tools=el('details','tools430');tools.open=showTools;
    const ctl=d.querySelector('.r349-ctl');
    tools.append(el('summary',null,'Tools & backdrop'));
    if(ctl)tools.append(ctl);
    const tr=view.querySelector('.r354-tr');
    if(tr){const tier=el('details','tier430');tier.append(el('summary',null,'Tier preview · T0–T8'),tr);view.append(tier);}
    const stg=view.querySelector('.r351-stg');
    if(i.crate&&!H.shop().own[i.id]){
      const action=d.querySelector('[data-crates430]');
      if(action)view.querySelector('.r349-st').replaceWith(action);
    }
    if(stg){
      for(const b of stg.children){
        const n=Number(b.dataset.n);
        b.setAttribute('aria-label','Stage '+n+' '+L.stages[i.id][n-1].split(':')[0]+' · '+b.lastChild.textContent);
        b.setAttribute('aria-pressed',String(b.classList.contains('on')));
        if(!M.painters[i.id])continue;
        const c=el('canvas');c.width=172;c.height=132;c.getContext('2d').scale(2,2);
        c.redraw=()=>{c.getContext('2d').clearRect(0,0,86,66);W.hubR349.paint(c.getContext('2d'),i,43,33,({liv:55,mlt:18,gate:38})[i.s]||21,1.2,{stage:n,lean:true,pic:true,bank:(n-3)*.26,rot:i.s==='liv'?[0,-.47,-.16,0,.55,.05][n]:0,age:n*.5});};c.redraw();
        b.prepend(c);
      }
      const txt=view.querySelector('.r351-sd');
      if(txt){
        txt.before(stg);
        formatDescription(txt,i);
      }
    }
    if(d.querySelector('.r349-big')){
      const flight=i.s==='liv', test=el('div','test430');
      const controls=flight?['Launch','Glide','Bank left','Bank right','Land']:({ast:['Gentle flick','Strong flick'],mlt:['Near pass'],gate:['Test crossing'],gun:['Test shot']})[i.s]||[];
      controls.forEach((v,j)=>{const b=el('button','r312-b',v);b.dataset.pose=j;test.append(b);});
      if(flight){
        const r=el('input');r.type='range';r.min=0;r.max=500;r.value=poseAt==null?0:poseAt*100;r.setAttribute('aria-label','Flight time');test.append(r);
      }
      if(controls.length)(view.querySelector('.r351-sd')||view.querySelector('p')).after(test);
      const compare=el('button','r312-b art430',/^(sr_phoenix|lg_emberphoenix)$/.test(i.id)?'Compare firebirds':'Compare artwork');
      tools.append(compare);d.append(tools);
    }
  }
  function pose(i,o,t){
    const elapsed=(performance.now()-press)/1000;
    if(press && elapsed<1.4){
      o.react=dist*Math.max(0,1-elapsed/1.4);
      o.fv=o.react;
      if(i.s==='ast')o.rot+=dist*4*Math.sin(elapsed*Math.PI/1.4);
      if(i.s==='mlt')o.rot+=Math.sin(elapsed*4)*.45;
      if(i.s==='gate'){o.side=elapsed<.7?'in':'out';o.open=Math.min(1,.2+elapsed*3);}
    }
    if(i.s==='liv'&&poseAt!==null){
      o.bank=bank;o.rot=bank*.68;o.age=poseAt;o.fin=Math.max(0,poseAt-4);o.fl=1-o.fin;
      return poseAt;
    }
    return t;
  }
  function art(i){
    const dialog=el('dialog','atlas430 r118-box'),row=el('div','artrow430'),close=el('button','r312-b','Done');
    D.body.append(dialog);close.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
    const mode=el('select');mode.setAttribute('aria-label','Appearance');
    ['Colour','Silhouette','With effects'].forEach((v,k)=>mode.add(new Option(v,k)));
    dialog.append(close,mode,row);
    const picks=[i.id,i.id==='sr_phoenix'?'lg_emberphoenix':i.id==='lg_emberphoenix'?'sr_phoenix':H.eqId(i.s),''];
    const items=H.items.filter(q=>q.s===i.s);
    for(let k=0;k<3;k++){
      const col=el('div'),pick=el('select');pick.setAttribute('aria-label','Look '+(k+1));
      pick.add(new Option('Choose look',''));items.forEach(q=>pick.add(new Option(q.n,q.id)));
      pick.value=picks[k]||'';row.append(col);col.append(pick);
    }
    function render(){
      for(const col of row.children){
        const pick=col.firstChild,q=H.byId[pick.value];col.replaceChildren(pick);
        if(!q)continue;
        const c=el('canvas');c.width=260;c.height=224;
        const s=q.id===i.id?L.view(i.id):L.cur(q.id);
        const x=c.getContext('2d');
        W.hubR349.paint(x,q,130,103,({liv:172,ast:66,mlt:49,gate:104})[q.s]||61,1.38,{stage:s,react:mode.value==='2'?.85:0,bank:.32,lean:mode.value!=='2'});
        if(mode.value==='1')c.style.filter='brightness(0) invert(1)';
        const name=({m:'Mythic',l:'Legendary',e:'Epic',r:'Rare',c:'Common'})[q.r];
        col.append(c,el('div',null,name+' · '+s+' / '+(L.count[q.id]||1)),el('small',null,H.shop().own[q.id]?'Owned':q.crate?'Crates':q.earn?q.txt:q.p+' pts'));
      }
    }
    dialog.onchange=render;render();dialog.showModal();
  }
  D.addEventListener('change',e=>{
    const b=e.target,o=root();if(!o?.contains(b))return;
    if(b.matches('.nav430')&&b.value)o.querySelector('[data-a="tab"][data-i="'+b.value+'"]').click();
    if(b.id==='cat430')o.querySelector('[data-a="cat"][data-i="'+b.value+'"]')?.click();
    if(b.id==='style430'){designer=b.value;H.filter430(o.querySelector('#find430').value,designer);}
  });
  D.addEventListener('input',e=>{
    const b=e.target;
    if(b.id==='find430'){
      clearTimeout(filterTimer);filterTimer=setTimeout(()=>{
        if(!b.isConnected)return;
        const q=b.value,p=b.selectionStart;
        H.filter430(q,designer);
        const next=D.getElementById('find430');next.focus({preventScroll:true});next.setSelectionRange(p,p);
        root().querySelector('.r312-g').scrollTop=0;
      },180);
    }
    if(b.matches('[data-compare430]'))b.parentNode.style.setProperty('--divider',b.value+'%');
    if(b.matches('.test430 input'))poseAt=b.value/100;
  });
  D.addEventListener('click',e=>{
    const o=root();
    if(!o?.classList.contains('inspect430')||!mobile.matches||e.target!==o.querySelector('.r312-g'))return;
    e.preventDefault();e.stopPropagation();close();
  },true);
  D.addEventListener('click',e=>{
    const b=e.target.closest('button,[role=button]'),o=root();if(!b||!o?.contains(b))return;
    if(b.matches('.filter430'))b.setAttribute('aria-expanded',String(o.classList.toggle('filters430')));
    if(b.matches('.clear430')){designer='';H.filter430('','',o.querySelector('#cat430').value==='all'?'ast':o.querySelector('#cat430').value);}
    if(b.matches('.back430')&&!ignoreBack)close();
    if(b.matches('.r312-tb'))designer='';
    if(b.matches('[data-a=cat],[data-a=rf]'))o.classList.remove('filters430');
    if(b.matches('[data-crates430]')){
      e.stopPropagation();const i=H.byId[b.dataset.crates430];H.tab('crates');
      const odds=W.hubR312crates.odds;
      const idx='crelm'.indexOf(i.r);
      o.querySelectorAll('[data-a=cr_open]').forEach(btn=>{
        const p=odds[btn.dataset.i]?.[idx];if(!p)return;
        btn.closest('.r312-c').prepend(el('strong','eligible430',i.n+' · eligible'));
      });
    }
    if(b.matches('[data-map430]')){designer='';H.filter430('','',...b.dataset.map430.split(' '));}
    if(b.matches('.r312-tl i')){D.getElementById('day430').textContent=b.title;}
    if(b.matches('.art430'))art(H.byId[W.hubR349s.sel()]);
    if(b.matches('[data-a=r349_reset]'))reset();
    if(b.matches('[data-pose]')){
      const j=+b.dataset.pose,r=b.parentNode.querySelector('input');
      if(r){poseAt=[.27,2,2.76,2.76,4.96][j];r.value=poseAt*100;bank=j===2?-.76:j===3?.76:0;}
      else {press=performance.now();dist=b.textContent==='Gentle flick'?.38:1;W.hubR349s.tryFx();}
    }
  },true);
  D.addEventListener('keydown',e=>{
    const o=root();if(!o||o.hidden)return;
    if(D.querySelector('.atlas430[open]')){if(e.key==='Escape')e.stopPropagation();return;}
    if(e.key==='Escape'&&o.classList.contains('inspect430')&&!o.querySelector('.r395-fs')){
      e.stopImmediatePropagation();close();return;
    }
    if((e.key==='Enter'||e.key===' ')&&o.contains(e.target)&&e.target.matches('.r312-c[data-r349],[data-map430],.r312-tl i')){e.preventDefault();e.target.click();}
  },true);
  mobile.addEventListener('change',close);
  // A touch that becomes a scroll must never open a card.
  let hold=null;
  function release(){if(hold)clearTimeout(hold.timer);hold=null;}
  D.addEventListener('pointerdown',e=>{
    const c=e.target.closest('#r312Shop .r312-c[data-item] .r312-v');
    if(e.pointerType!=='touch'||!c)return;
    release();hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
      if(c.isConnected&&!root().hidden){c.click();root().querySelector('[data-a=r349_zin]')?.click();}
      release();
    },500)};
  });
  D.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>7)release();},{passive:true});
  D.addEventListener('pointercancel',release);D.addEventListener('pointerup',release);
  D.addEventListener('scroll',release,true);
  let swipe=null,ignoreBack=false;
  D.addEventListener('pointerdown',e=>{
    if(!e.target.matches('.back430'))return;
    swipe={y:e.clientY,p:e.pointerId,d:e.target.parentNode};e.target.setPointerCapture(e.pointerId);
  });
  D.addEventListener('pointermove',e=>{
    if(!swipe||e.pointerId!==swipe.p)return;
    swipe.d.style.transform='translateY('+Math.max(0,e.clientY-swipe.y)+'px)';
  });
  function end(e){
    if(!swipe||e.pointerId!==swipe.p)return;
    const d=swipe.d,dy=e.clientY-swipe.y;d.style.transform='';swipe=null;
    if(Math.abs(dy)>4){ignoreBack=true;setTimeout(()=>ignoreBack=false,100);}
    if(dy>72&&e.type==='pointerup')close();
    else if(dy>4&&!M.reduced())d.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:190,easing:'ease-out'});
  }
  D.addEventListener('pointerup',end);D.addEventListener('pointercancel',end);
  const toolsOpen=c=>!!c&&!D.hidden&&!!c.closest('.tools430[open]')&&!!c.getClientRects().length;
  // The comparison pictures draw only while the section is open: start them when it opens.
  D.addEventListener('toggle',e=>{
    if(!e.target.matches?.('.tools430')||!e.target.isConnected)return;
    showTools=e.target.open;
    if(showTools)for(const k of ['hubR362','hubR356l','hubR386'])W[k]?.kick?.();
  },true);
  function visible(c){
    if(!c||D.hidden || !c.closest('.tools430[open]'))return false;
    const r=c.getBoundingClientRect();return !!r.width&&r.bottom>0&&r.top<innerHeight;
  }
  W.hubCatalog={changeStage,sections,visible,toolsOpen,bar,open,close,reset,pose,panel,decorate,matches,style,validOffer};
})(window,document);
