// The real portal code owns placement, orientation and passage timing.
(function(W){
  'use strict';
  const M=W.hubMotion,P=M.painters;
  P.my_infobs=function({s,t,at,radial,star,oval,shape,metal,hit,gold,o,sin,cos}){
    oval(0,0,45,45,'#070920','#6e8bc2',2);
    for(let j=0;j<s;j++)at(0,0,t*.06*(j+1),()=>radial(5,j,i=>{
      const r=7+j*6;star(r,2+i,i===1?3:1.7,'#e9ebff');
    }));
    if(s>=2)oval(0,0,27,8,null,'#b096f0',3,t*.17);
    if(s>=3)radial(8,t*.09,()=>at(0,-40,hit*.7,()=>shape('M-18 0 Q0 -10 20 2 L7 11 L-6 13Z','#2f4167',gold,1)));
    if(s>=4)oval(0,0,13+hit*5,13+hit*5,'#05051c','#b3dfff',1);
    if(s===5)star(0,0,11+sin(t*2)*4,'white');
    if(hit)star((o.side==='in'?1:-1)*hit*23,0,hit*9,'#fff4c4');
  };
  P.my_cosmos=function({s,t,shape,at,star,line,metal,hit,sin,o}){
    at(0,0,.59,()=>{
      const glass=metal(-22,-33,'#ffc8ff','#55177f','#0e1843','#31cdff');
      shape('M0 -53 L12 -11 L5 -9 L17 8 L0 51 L-12 9 L-3 4 L-15 -23Z',glass,'#beabff',2);
      if(s>=2)line([0,-43,3,-13,-6,-10,8,5,0,43],'#fffffb',2);
      if(s>=3)for(let d of [-1,1])for(let j=0;j<s-2;j++)at(d*(18+7*j+hit*8),d*(j*19-21+sin(t+j)*3),d*(.24+hit*.4),()=>{
        shape('M0 -16 L7 11 L-5 16Z',glass,'#e3dfff',1);
        if(s>=4)star(0,4,4,'#fff6ff');
      });
    });
  };
  P.my_timekeeper=function({s,t,at,radial,shape,oval,line,star,gold,hit,sin,o}){
    shape('M-33 32 V-5 A33 33 0 0 1 33 -5 V32 H23 V-4 A23 23 0 0 0 -23 -4 V32Z','#4d2e1f',gold,3);
    shape('M-16 -20 H16 L-13 26 H13Z','#ffca6533','#ffd587',1.2);
    for(let j=0;j<6;j++)oval(0,(j*4+t*14)%23,1,1,'#ffe798');
    function gear(){
      oval(0,0,11,11,'#1a1424',gold,3);
      radial(8,0,()=>line([10,0,14,0],gold,4));
      line([0,-8,0,0,6,0],'#fff4bc',1.5);
    }
    if(s>=2)at(-30,-15,t,gear);
    if(s>=3)at(30,-15,-t,gear);
    if(s>=4)at(0,-33,sin(t*2)*.48,()=>{line([0,0,0,34],gold,2);oval(0,34,5,7,gold);});
    if(s===5)at(0,0,hit*3,()=>radial(12,0,()=>star(43,0,3,gold)));
  };
  P.my_mirror=function({s,t,at,oval,shape,star,metal,silver,hit,sin,o}){
    const pool=metal(-13,-32,'#173258','#eefcff','#4e8daf','#122142','#accbfc');
    oval(0,0,27,43,pool,silver,3);
    if(s>=2)for(let j=0;j<3;j++)oval(0,8+j*7,22-j*3,2+sin(t*2+j),null,'#ebffffa1',1.5);
    if(s>=3)for(let d of [-1,1])at(d*32,sin(t*2+d)*6,0,()=>oval(0,0,4,19,pool),d,1);
    if(s>=4)for(let d of [-1,1])at(0,0,0,()=>{shape('M-12 -18 Q-3 -7 3 -24 A10 10 0 1 1 -12 -18','#daffff');star(11,-12,5,'white');},1,d);
    if(s===5)for(let d of [-1,1])at(d*hit*12,0,0,()=>shape('M0 -40 L7 -31 L2 -1 L-5 30Z','#edffffcb'),d,1);
  };
  P.gn_void=function({s,t,o,at,line,shape,shine,oval,silver,hit,sin}){
    const c=o.beam||'#be84ff';
    at(-14-hit*4,0,0,()=>{
      shape('M6 -32 Q-49 0 6 32 Q-15 0 6 -32','#261545','#bf92ff',2);
      for(let d of [-1,1])at(0,0,0,()=>{
        if(s>=2)for(let j=0;j<3;j++)at(j*8,20-j*4+sin(t*3+j)*2,-.4,()=>shape('M-4 -5 L6 1 L-3 5Z',silver));
        if(s>=3)line([7,8,36,8,42,4],silver,3);
        if(s===5)line([4,13,29,12,35,9],c,1);
      },1,d);
      line([0,0,42,0],'#482774',10);line([0,0,42,0],c,2);
      oval(0,0,13,13,'#080818',silver,2);
      if(s>=4)oval(0,0,18,6,null,'#d478ff',2,t);
      shine(0,0,10,'#965aff');
    });
    oval(32,0,3,9,'#120721',c,2);if(hit)shine(32,0,hit*17,'#a783ff');
  };
  const gun=W.hubR352g, original=gun.body;
  gun.body=function(x,now,col,flash,id){
    if(id!=='gn_void'){
      const result=original.apply(this,arguments);
      if(id==='gn_solar' && !M.inPaint() && M.finishes?.[id] && W.hubR351l.cur(id)>1)M.draw(x,id,14,0,50,now/1000,{react:flash});
      return result;
    }
    M.draw(x,id,14,0,50,now/1000,{react:flash,beam:'rgb('+col.join(',')+')'});
  };
  P.ab_aurora=function({s,t,line,star,metal,hit,sin}){
    const colors=['#58ffbd','#67e5ff','#bd8cff','#f993cd','#f0ffea'];
    for(let j=0;j<s;j++){
      const pts=[];
      for(let i=-8;i<=8;i++)pts.push(i*5,j*7-9+8*sin(.45*i+t*1.6+j*.8));
      const g=metal(0,-33,colors[j]+'00',colors[j]+'99',colors[j]);
      line([...pts,40,-35,-40,-35],null,0,g);
      line(pts,colors[j],1.7);
    }
    if(s===5)for(let j=0;j<6;j++)star(-35+13*j,26+sin(t+j)*6,3,'white');
  };
  M.aurora=function(){
    const old=document.getElementById('aurora430');if(old)old.remove();
    const c=document.createElement('canvas');c.id='aurora430';c.width=400;c.height=120;
    c.style.cssText='position:fixed;left:0;bottom:0;width:100%;height:40%;z-index:6;pointer-events:none';
    document.body.appendChild(c);
    const x=c.getContext('2d');x.scale(4,1.2);M.draw(x,'ab_aurora',50,50,60,1.5);
    c.animate([{opacity:0,transform:'translateY(15%)'},{opacity:.35,transform:'none',offset:.35},{opacity:0,transform:'none'}],M.reduced()?1:2000).onfinish=()=>c.remove();
  };
  P.th_prism=function({s,t,line,shape,at,star,metal,sin}){
    const glass=metal(-35,-12,'#ffbd85','#88ffee','#727dff','#ffaacc');
    for(let j=s-1;j>=0;j--)at(j*3-5,6-j*4,0,()=>{
      shape('M-36 -17 H26 L36 -7 V18 H-36Z','#111933',glass,2);
      if(!j){line([-29,-8,-7,-8],glass,3);line([-29,2,11,2],'#abc2da',2);line([-29,10,0,10],'#abc2da',2);}
    });
    star(sin(t)*26,24,5,'white');
    if(s===5)shape('M12 23 L24 -6 L36 23Z',glass);
  };
  for(const id of ['ct_myth','cg_m3'])P[id]=function({x,s,t,line,gold,star,silver,at,shape,shine,ball,sin}){
    const sun=id==='cg_m3',word=sun?'Creation':'Myth',ink=sun?gold:silver;
    x.font='italic bold 20px Georgia, serif';x.textAlign='center';x.fillStyle=ink;x.fillText(word,0,8);
    if(sun){
      for(let d of [-1,1])at(0,0,0,()=>{
        if(s>1)shape('M-38 28 L-29 15 L-13 18 L-3 13 Q-6 24 -18 24Z',gold);
        if(s>=3)shape('M-18 -10 Q-31 -16 -16 -30 Q-21 -19 -11 -18Z','#ff7733');
      },d,1);
      if(s>=4)shine(0,-19,12,'#ff963c');
      if(s===5)ball(0,-22+sin(t)*3,8,'#ffda54','#ff6234');
    }else{
      for(let j=1;j<s;j++){star(-40+j*16,-14-j%2*8,4+sin(t+j),'#c0efff');if(j>1)line([-56+j*16,-22+j%2*8,-40+j*16,-14-j%2*8],silver,1);}
      if(s>=3)shape('M-30 15 Q0 25 30 15',null,silver,1.4);
      if(s===5)star(36,-13,9,'#fff');
    }
  };
})(window);
