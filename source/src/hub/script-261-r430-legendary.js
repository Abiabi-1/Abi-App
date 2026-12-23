// Legendary mechanisms. All stages must read even when paused. Local geometry
// stays within the object so tiny previews never paint over neighbouring items.
(function(W){
  'use strict';
  const P=W.hubMotion.painters, L=W.hubR351l;
  function define(id,names,draw){
    P[id]=draw;
    L.stages[id]=names;
  }
  define('lg_harrier',['Interceptor: gold-edged swept fins.','Talon: two hooked blades rotate out.','Falcon: a second set of split wing blades opens at speed.'],
    ({s,t,at,shape,gold,silver,line,shine,o,sin})=>{
      const lift=(o.fl??.6)*(1-(o.fin||0));
      for(const d of [-1,1])at(0,0,0,()=>{
        if(s>1)at(5,-8,.24-lift*.26,()=>{
          shape('M0 0 L30 19 L32 31 L19 25 L23 21 L0 13Z',gold,'#ffe1a1',1);
          if(s===3)shape('M1 4 Q26 11 38 -9 L35 7 L25 14 L6 15Z',silver,gold,1.5);
        });
        shape('M3 -10 L20 29 L4 20Z','#172033',gold,2);
        if(s===3)shine(17,23,6,'#ffaf27');
      },d,1);
      shape('M0 -44 L9 16 L0 29 L-9 16Z',gold,'#fff9d1',1.2);
      shape('M0 -19 L5 4 L0 11 L-5 4Z','#15345c','#a3daf6',1);
      shine(0,26,6+sin(t*6),'#ffa62c');
    });
  define('lv_violet',['Amethyst: narrow plated hull.','Violet current: side panels separate from the keel.','Afterglow: three articulated nacelles shed violet light.'],
    ({s,t,at,shape,metal,shine,silver,oval,sin,o})=>{
      const coat=metal(-17,-21,'#dcb9ff','#663493','#251337','#c48dff');
      for(const d of [-1,1])at(d*(s>1?3:0),0,0,()=>{
        shape('M1 -18 L16 5 L20 28 L2 18Z',coat,'#e8bdff',1);
        if(s>1)shape('M14 -9 L22 4 L25 26 L16 15Z','#56298a',silver,1.5);
        if(s===3)at(25,20,((o.fin||0)-.6)*.4,()=>{
          oval(0,0,6,13,coat,silver,1);shine(0,11,8,'#c450ff');
        });
      },d,1);
      shape('M0 -45 Q19 -7 5 25 L0 29 L-5 25 Q-19 -7 0 -45',coat,silver,1);
      shape('M0 -26 L5 -7 L0 6 L-5 -7Z','#d9c6ff');shine(0,24,7+sin(t*5),'#c96bff');
    });
  define('lg_gilded',['Archway: a pointed royal arch.','Keyholder: twin geared hinges turn in the frame.','Audience: engraved doors fold back on passage.'],
    ({s,t,at,shape,oval,line,gold,star,hit,sin})=>{
      shape('M-29 37 V-15 Q-25 -29 0 -43 Q25 -29 29 -15 V37Z','#141024',gold,5);
      for(const d of [-1,1])at(0,0,0,()=>{
        line([26,33,36,33,36,-12,21,-26],gold,3);
        if(s===3)at(26,0,0,()=>{
          shape('M0 -19 L-24 -35 V34 H0Z','#67391f',gold,1.6);
          shape('M-4 -16 L-12 -23 L-21 -13 L-13 23Z',gold);
        },1-.88*hit,1);
        if(s>=2)at(30,0,t*.8,()=>{
          oval(0,0,7,7,'#372326',gold,2);star(0,0,10,gold);
        });
      },d,1);
      star(0,-37,6+sin(t*3),'#fff4c2');
    });
  define('lg_ashen',['Basalt: cracked stone lintel.','Cinder: hot channels and rising ash.','Crucible: split shutters slide into the stone.'],
    ({s,t,at,shape,line,stone,shine,metal,hit})=>{
      const basalt=metal(-32,-21,'#8a6560','#291e2b','#76423b');
      shape('M-39 34 L-35 -38 L34 -36 L40 32Z','#1a0c13');
      for(const d of [-1,1])at(0,0,0,()=>{
        shape('M24 -32 L41 -25 L36 0 L43 14 L38 39 H21Z',basalt,'#b05b36',1.4);
        if(s>=2){
          line([28,35,34,14,26,8,36,-12,31,-26],'#ff6834',2.6);
          for(let j=0;j<4;j++)shine(21-j*4,33-(j*13+t*16)%58,4,'#ff6034');
        }
        if(s===3)at(5+hit*16,0,0,()=>{
          shape('M0 -29 L18 -21 L19 33 L3 29 L9 14 L0 0Z',basalt,'#fe8447',1.8);
        });
      },d,1);
      shape('M-45 -29 L-39 -40 H34 L45 -23 L4 -18 L-9 -23 L-36 -16Z',basalt,'#c9815d',1.5);
      if(s>=2)shine(0,-26,9,'#ff591e');
    });
  define('lg_frost',['Looking glass: frozen hexagonal pane.','Rime: six crystals grow at the corners.','Refreeze: branching veins join across the glass on passage.'],
    ({s,t,radial,shape,line,star,metal,hit,sin})=>{
      const ice=metal(-29,-27,'#c7f4ff','#364975','#aadfff','#162647');
      shape('M0 -39 L33 -20 V20 L0 39 L-33 20 V-20Z',ice,'#ebffff',3);
      radial(6,0,i=>{
        if(s>=2)shape('M0 -48 L8 -32 L0 -19 L-8 -32Z',ice,'#affaff',1);
        if(s===3){line([0,-31,7,-19,-4,-14,0,-8+hit*8],'white',1.3);line([7,-19,14,-16],'white',1);}
        if(i===1)star(0,-28,5+sin(t*3),'#fff');
      });
    });
  define('th_gothic',['Vault: a dark lancet window.','Vigil: candles reveal the tracery.','Rose window: stained glass turns in the vaulted arch.'],
    ({s,t,shape,at,radial,gold,metal,line,shine,oval,star,sin})=>{
      shape('M-33 34 V-5 Q-31 -27 0 -43 Q31 -27 33 -5 V34Z',metal(-28,-24,'#341942','#942239','#170f2c'),gold,3);
      for(let d of [-1,1])at(0,0,0,()=>{
        shape('M3 31 V-8 L13 -18 L23 -7 V31Z','#191124',gold,2);
        if(s>=2){line([13,28,13,12],gold,4);shine(13,10,9+sin(t*7),'#ffad38');}
      },d,1);
      if(s===3)at(0,-11,t*.15,()=>{oval(0,0,18,18,'#441745',gold,2);radial(8,0,i=>oval(0,-10,3,7,i%2?'#d74f68':'#746cde',gold,1));star(0,0,7,'#fff');});
    });
  define('ab_crown',['Coronet: a gold crest on the landing edge.','Jewels: rubies light in sequence.','Crownfall: the base locks to the surface and sparks run outward.'],
    ({s,t,shape,at,gold,line,shine,hit,wave})=>{
      line([-40,25,40,25],gold,2);
      at(0,-4*hit,0,()=>{
        shape('M-24 20 L-34 -19 L-15 -7 L0 -30 L15 -7 L34 -19 L24 20Z',gold,'#ffe9a3',1);
        shape('M-22 14 H22 V5 H-22Z','#421532');
        if(s>=2)for(let j=-1;j<=1;j++)shine(j*15,9,5+wave(4,j)*5,'#ff375f');
        if(s===3)for(let d of [-1,1])at(0,0,0,()=>{
          line([22,20,38,8-hit*20],gold,2);line([28,23,46,18-hit*8],gold,2);
        },d,1);
      });
    });
  define('ab_storm',['Hard hitter: a single bolt strikes the surface.','Charge: branching electric channels.','Storm: forked bolts run along the contact edge.'],
    ({s,t,shape,line,shine,hit,wave})=>{
      shape('M7 -41 L-23 1 H-4 L-16 30 L24 -9 H8 L21 -41Z','#73aaff','#e5fcff',2);
      if(s>1)line([2,-3,33,4,25,11,37,21],'#cdceff',2.4);
      if(s===3)for(let d of [-1,1])line([-14,26,9*d,31,20*d,25,40*d,28-hit*6],'#86d6ff',3);
      shine(-12,24,9+wave(6)*6+hit*11,'#7699ff');
    });
  for(const id of ['ttl_legend','ct_legend']){
    const clock=id==='ttl_legend';
    define(id,clock?['Hour legend: engraved lettering.','Minute marks: gold ticks rise over the name.','Time crest: the clock hand turns.']:['Living legend: embossed gold letters.','Engraving: filigree grows beneath the name.','Laurel: two branches embrace the title.'],
      ({x,s,t,gold,at,oval,line,shape,star,radial,sin})=>{
        x.textAlign='center';x.font='bold 19px Georgia, serif';x.fillStyle=gold;x.fillText(clock?'Hour':'Living',0,-5);x.fillText('Legend',0,13);
        if(s>=2&&clock)at(0,-27,0,()=>{
          radial(8,0,()=>line([0,-10,0,-13],gold,1.5));
          if(s===3){oval(0,0,11,11,null,gold,1);at(0,0,t,()=>line([0,-8,0,0,5,0],gold,1.5));}
        });
        if(!clock&&s>=2)for(let d of [-1,1])at(0,0,0,()=>{
          shape('M0 28 Q25 27 38 7',null,gold,1.4);
          if(s===3)for(let j=0;j<5;j++)oval(8+j*7,26-j*j,3,6,gold,null,1,-.6);
        },d,1);
        star(0,clock?24:-26,5+sin(t*2)*2,'#ffdb83');
      });
  }
})(window);
