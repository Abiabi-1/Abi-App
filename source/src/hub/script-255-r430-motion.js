// R430. Unified stage registry. All renderers use local coordinates (-50..50),
// seconds for phase and independent presentation state for locked previews.
(function (W) {
  'use strict';
  const A = W.hubR349, H = W.hubR312, L = W.hubR351l, G = W.hubMythicStages;
  const aliases = {rk_eclipse:'Sunlance',my_seed:'Tree of Life',ml_crown:'Winged Court',
    ml_seed:'Orbital Nursery',cg_m3:'Hands of Creation'};
  const oldNames = {};
  const extra = {
    rk_sail:['Golden foil: a folded sail and a single rib.', 'Light catcher: two masts deploy under acceleration.', 'Solar regatta: a triangular sail catches sunlight between the masts.'],
    rk_aurora:['Ice keel: cool light flows along a split hull.', 'Polar fins: translucent wings unfold.', 'Northern lights: two melting ribbons trail from the wingtips.']
  };
  const pool = W.hubR312crates.items;
  let state = H.shop(), changed = false;
  for (const item of H.items) {
    const id = item.id, stages = G[id] || extra[id];
    if (item.crate && !pool.some(q=>q.id === id)) pool.push(item);
    if (aliases[id]) {
      oldNames[id] = item.n;
      item.n = aliases[id];
      if (item.s === 'ttl') item.t = item.n;
    }
    if (stages) {
      L.stages[id] = stages;
      L.count[id] = stages.length;
      A.by[id] = item;
      if (item.r==='m' && W.hubR386 && !W.hubR386.mythics.includes(id)) W.hubR386.mythics.push(id);
    }
    if (L.count[id] && state.own[id]) {
      const unlocked = L.unlocked(id);
      if (unlocked > (state.us?.[id] || 1)) {
        state.us ||= {};
        state.us[id] = unlocked;
        changed = true;
      }
    }
  }
  if (changed) H.shopSave(state);

  const prefers = W.matchMedia('(prefers-reduced-motion: reduce)');
  let pressure=0, bad=0, last=0, slow=0, frames=0, start=0, stable=0;
  const painters = Object.create(null);
  const M = W.hubMotion = {
    painters, oldNames, reduced:()=>prefers.matches, quality:()=>W.__r348lean ? 2 : pressure,
    // Observe active frames only. This deliberately creates no independent RAF.
    sample(now) {
      const gap = now-last;
      if (gap < 4 || !Number.isFinite(gap)) return;
      last=now;
      if (gap > 1200 || document.hidden || !start) {
        start=now; stable=slow=frames=0; return;
      }
      frames++;
      if (gap>42) slow++;   // 30 fps (iPhone Low Power Mode) is a steady rate, not a slow phone
      if (now-start < 2000) return;
      bad = slow/frames > .1 ? bad+1 : 0;
      if (bad) pressure=Math.min(2,pressure+1);
      W.hubGL?.pace(bad, now);
      stable=slow/frames < .02 ? stable+1 : 0;
      if (stable>=5) { pressure=Math.max(0,pressure-1); stable=0; }
      start=now; frames=slow=0;
    }
  };
  const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const paths=new Map();
  // Only literal paths are cached. Geometry which changes every frame uses the context.
  function kit(x,stage,t,o,size) {
    const small = size<26 || o.lean || M.quality()===2;
    const hit = clamp(o.react||0);
    const detail = !small && !M.quality();
    const wave = (speed=1,offset=0)=>.5+.5*sin(t*speed+offset);
    function fill(path,color,line,width=1) {
      if(color){x.fillStyle=color;path?x.fill(path):x.fill();}
      if(line){x.strokeStyle=line;x.lineWidth=width;path?x.stroke(path):x.stroke();}
    }
    function shape(d,color,line,width){
      if(!paths.has(d)) paths.set(d,new Path2D(d));
      fill(paths.get(d),color,line,width);
    }
    function oval(a,b,r,h,color,line,width=1,angle=0) {
      x.beginPath();x.ellipse(a,b,Math.abs(r),Math.abs(h),angle,0,tau);fill(null,color,line,width);
    }
    function line(points,color,width=1,bg) {
      x.beginPath(); x.moveTo(points[0],points[1]);
      for(let j=2;j<points.length;j+=2) x.lineTo(points[j],points[j+1]);
      if(bg)x.closePath();fill(null,bg,color,width);
    }
    function metal(a,b,...colors) {
      let g=x.createLinearGradient(a,b,-a,-b);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    function shine(a,b,r,c,core='#fff') {
      if(!small){
        const g=x.createRadialGradient(a,b,0,a,b,r); g.addColorStop(0,c);g.addColorStop(1,c+'00');
        x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);
      }
      if(core)oval(a,b,r*.16,r*.16,core);
    }
    function ball(a,b,r,c,d='#080c23',light='#fff') {
      const g=x.createRadialGradient(a-r*.36,b-r*.45,0,a,b,r);
      g.addColorStop(0,light);g.addColorStop(.38,c);g.addColorStop(.91,d);g.addColorStop(1,c);
      oval(a,b,r,r,g);
    }
    function at(a,b,angle,fn,sx=1,sy=1) {
      x.save();x.translate(a,b);x.rotate(angle);x.scale(sx,sy);fn();x.restore();
    }
    function radial(n,phase,fn) {
      for(let i=0;i<n;i++) at(0,0,phase+tau*i/n,()=>fn(i));
    }
    function star(a,b,r,c) {
      at(a,b,0,()=>shape('M0 -1 Q.09 -.07 .75 0 Q.09 .07 0 1 Q-.09 .07 -.75 0 Q-.09 -.07 0 -1',c),r,r);
    }
    function stone(r,c,d,n=11,seed=0) {
      const pts=[];
      for(let i=0;i<n;i++){
        const a=i*tau/n, k=r*(.91+.09*sin(13.1*i+seed*3+i*i));
        pts.push(k*cos(a),k*sin(a));
      }
      line(pts,c,1,metal(-r/3,-r,d,c,d,'#080b18'));
      for(let j=0;j<n;j++) {
        const i=j*2,h=(i+2)%pts.length;
        line([pts[i],pts[i+1],pts[h],pts[h+1],r*.33*cos(j*3),r*.21*sin(j*2)],'#ffffff16',.6,j%2?'#ffffff17':'#00000038');
      }
    }
    const gold=metal(-19,-28,'#693719','#ffefab','#bd772c','#fff6c1','#9a4f1a');
    const silver=metal(-18,-31,'#303852','#f7fcff','#7f98bc','#e1f9ff','#364366');
    function pair(fn){for(const d of [-1,1])at(0,0,0,()=>fn(d),d,1);}
    function jewel(a,b,r,c,edge='#fff'){
      at(a,b,0,()=>{
        shape('M0 -1 L.82 -.23 L.5 .58 L0 1 L-.62 .6 L-.88 -.28Z',c,edge,.065);
        shape('M-.88 -.28 L0 -1 L-.2 -.12 L.82 -.23 L0 .21Z','#ffffff83');
        shape('M-.2 -.12 L.5 .58 L0 1Z','#13093270');
      },r,r);
    }
    function arc(a,b,r,from,to,c,w=1){
      x.beginPath();x.arc(a,b,r,from,to);x.strokeStyle=c;x.lineWidth=w;x.stroke();
    }
    function gear(a,b,r,ang,c=gold){
      at(a,b,ang,()=>{
        radial(8,0,()=>line([0,-r*.78,0,-r],c,r*.27));
        oval(0,0,r*.74,r*.74,'#201833',c,r*.2);
        line([0,-r*.65,0,r*.65],c,r*.17);line([-r*.65,0,r*.65,0],c,r*.17);
      });
    }
    return {x,s:stage,t,o,small,detail,hit,pair,jewel,gear,arc,wave,oval,line,shape,metal,shine,star,ball,at,radial,stone,gold,silver,clamp,sin,cos,pi,tau};
  }
  function draw(x,id,cx,cy,size,t,o={}) {
    const st=Math.min(L.count[id]||1,Math.max(1,Math.round(o.stage||o.st||L.cur(id))));
    const reduced=prefers.matches&&!!o.preview;   // owner rule: only shop previews honour Reduce Motion, never the live sky
    const asm=reduced||o.asm==null?1:clamp(o.asm);
    const scale=(size/50)*(.72+.28*(1-(1-asm)**3));
    if(W.hubGL&&W.hubGL.looks[id]&&!W.__r437off){   // R437: real 3D look; the painter below stays as the stand-in
      const g=reduced?{...o,rot:o.yaw||0,react:0,fl:.55,fin:0,fv:.4,bank:0,age:3}:o;
      if(W.hubGL.drawOn(x,id,cx,cy,size,reduced?1.28:t,g,H.byId[id].s,st,asm)){x.canvas.__gl437=1;return;}
      x.canvas.__gl437=0;
    }
    x.save();
    try {
      x.translate(cx,cy);
      const slot=H.byId[id].s, build=1-asm;
      const rotate=slot==='ast' ? build*.65 : slot==='mlt' ? build*-.32 : 0;
      x.rotate((reduced?0:o.rot||0)+rotate);
      if(slot==='liv') x.translate(0,build*size*.2);
      x.scale(scale*(slot==='gate'?(1-build*.7)*(reduced?1:o.open??1):1),scale);
      x.globalAlpha*=.4+.6*asm; x.lineJoin='round';x.lineCap='round';
      const p=kit(x,st,reduced?1.28:t,reduced?{...o,rot:0,asm:1,react:0,fl:.55,fin:0,fv:.4,bank:0,age:3}:o,size);
      painters[id](p);
    } finally {x.restore();}
  }
  M.draw=draw;
  const paint=A.paint, hull=A.hull, flame=A.flame, isNew=A.isNew, has=A.has;
  A.isNew=id=>!!painters[id] || isNew(id);
  A.has=i=>!!painters[i?.id] || has(i);
  A.paint=function(x,i,cx,cy,size,t,o) {
    if(!painters[i?.id])return paint.apply(this,arguments);
    const scale={liv:.5,ast:1.15,mlt:1.5,gun:1.14,gate:.64,ttl:1.32,thm:1.15,abl:1.24};
    const radius=size*(scale[i.s]||1);
    draw(x,i.id,cx,cy,radius,t,o);
  };
  A.hull=function(x,id,t,o){
    W.hubGLfx?.flown();
    if(!painters[id])return hull.apply(this,arguments);
    draw(x,id,23,42,46,t,o);
  };
  A.flame=function(x,id){
    if(W.hubGL&&painters[id]&&W.hubGL.shown(id))return;   // R437: the 3D ship brings its own engine flame
    if(id!=='sr_phoenix')return flame.apply(this,arguments);
  };
  const trail=A.trail;
  A.trail=function(x,id,points,t,h,o={}){
    if(id!=='sr_phoenix'&&id!=='my_weaver'&&id!=='rk_eclipse')return trail.apply(this,arguments);
    if(!points?.length||(M.reduced()&&o.preview))return;
    const s=o.stage||L.cur(id),bird=id==='sr_phoenix', n=Math.min(points.length,M.quality()?12:30);
    const solar=id==='rk_eclipse';
    const colors=solar?['#ffd683','#ffc859','#ff9d32','#ffcf8b','#fffbed']:bird?['#e69748','#ff5e16','#ffd763','#70bcff','#fff4ce']:['#bdeaff','#72ccff','#acd2ff','#88acff','#c8edff'];
    const strands=M.quality()?1:s>=3?3:1;
    x.save();
    const alpha=x.globalAlpha;
    x.lineCap='round';x.strokeStyle=colors[s-1];
    for(let j=0;j<strands;j++){
      const side=j===1?-1:j===2?1:0;
      let prev;
      for(let k=0;k<n;k++){
        const a=points[k],b=points[Math.min(k+1,n-1)],u=k/n,dx=b.x-a.x,dy=b.y-a.y;
        const width=bird?.09:solar?.12:.22;
        const section=side*h*width*(1-u)*(solar?1:sin(k*.34-t*3))/Math.max(.001,Math.hypot(dx,dy));
        const px=a.x+dy*section,py=a.y-dx*section;
        if(prev){x.globalAlpha=alpha*(1-u)*.62;x.lineWidth=Math.max(.5,h*(bird?.028:solar?.021:.012)*(1-u));
          x.beginPath();x.moveTo(prev.x,prev.y);x.lineTo(px,py);x.stroke();}
        prev={x:px,y:py};
      }
    }
    x.restore();
  };
  const gate=A.portal;
  A.portal=function(x,id,len,th,t,alpha,open,seed,c,rx,rp,T,passage) {
    if(!painters[id])return gate.apply(this,arguments);
    if(!(len>0&&th>0))return;
    x.save();
    try{
      W.hubR392?.rim(x,id,len,th,alpha,open);
      x.globalAlpha*=(alpha??1)*clamp(open??1);
      const side=W.__r383side==='n'?'in':W.__r383side==='x'?'out':'', c437=W.__r392c==='o'?[1.5,.55,.08]:W.__r392c?[.12,.55,1.6]:null;
      // R437: a real opening is tilted, not squashed; it carries the colour of its pair
      const gl=W.hubGL&&W.hubGL.looks[id]&&W.hubGL.drawOn(x,id,0,0,len*1.04,t,{react:rx,age:rx>0?(1-rx)*1.5:9,side,co:c437,tl:Math.acos(clamp(Math.max(.2,th/len),0,1))},'gate',Math.min(L.count[id]||1,L.cur(id)),1);
      x.scale(1,Math.max(.2,th/len));
      if(!gl)draw(x,id,0,0,len,t,{react:rx,side,T,stage:L.cur(id)});
      if(!passage||!side)return;
      const age=(t*1000-passage.time)/540;
      if(age<0||age>1)return;
      // Collapse inward on entry and lift from the same tangent at the exit.
      const u=side==='in'?Math.max(0,1-age*3):Math.min(1,age);
      x.globalAlpha*=side==='in'?u:1-age;
      x.translate(((passage.id%5)-2)*len*.16,(side==='in'?1:-1)*u*len*.5);
      x.scale(len/50,len/50);
      const mark=kit(x,1,t,{},len);
      if(id==='my_timekeeper')mark.oval(0,0,3,5,'#ffe499');
      else if(id==='my_mirror')mark.oval(0,0,8,3,null,'#dafcff',2);
      else if(id==='my_cosmos')mark.line([0,-9,4,4,-4,6,0,-9],'#fcfaff',1,'#b083ff');
      else mark.star(0,0,9,'#fff4bc');
    }finally{x.restore();}
  };
})(window);
