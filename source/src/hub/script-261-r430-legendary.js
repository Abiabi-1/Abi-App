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
        if(s>1)at(5,-8,.24-lift*.26+d*(o.bank||0)*.4,()=>{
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
        if(s===3)at(25,20,((o.fin||0)-.6)*.4+d*(o.bank||0)*.5,()=>{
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
  define('lg_emberphoenix',['Copper fledgling: a bronze firebird.','Pinions: copper blades slide past each other.','Reassembly: turbine hubs retract and the blades lock on landing.'],
    ({s,o,t,hit,at,pair,line,gear,metal,shape,gold,silver,oval,shine,sin})=>{
      const wing=metal(0,-14,'#ffedb3','#ca602b','#452037','#982f22');
      const fin=o.fin||0,beat=sin(t*5)*.17,bank=o.bank||0;
      pair(d=>{
        at(6,-5,.18+beat+d*bank*.42+fin*.82,()=>{
          shape('M0 0 L14 -15 L36 -24 L25 -8 L8 8Z',wing,gold,1.5);
          for(let j=0;j<2+s*2;j++)at(9+j*2,-6-j*1.4,.16*j-.45,()=>{
            shape('M0 0 L25 -7 L19 3 L0 6Z',wing,'#ffad5f',1.3);
            if(s>1)line([4,2,18,-3],'#ffcf77',.9);
          });
          line([0,5,12,-4,23,-15],silver,2);
          if(s===3){gear(13,-5,9,t*4*(1-fin),gold);shine(13,-5,7,'#32caff');}
        });
        at(4,12,-.2-fin*.36,()=>shape('M-4 -2 L7 2 L11 24 L4 17 L0 31Z',wing,gold,1.5));
        shape('M6 9 L11 16 L8 23 L7 17 L4 22Z',gold);
      });
      shape('M-7 -22 L-11 3 L0 21 L11 3 L7 -17 L14 -26 L6 -25 L2 -38 L-7 -31Z',wing,gold,1.7);
      for(let j=0;j<s;j++)at(0,1+j*5,0,()=>shape('M-9 -6 L0 -2 L9 -6 L0 3Z',gold));
      shape('M4 -34 Q16 -35 14 -24 L9 -29 L4 -27Z',gold);
      oval(2,-31,3,1.7,'#99faff');shine(0,-6,6+hit*4,'#52baff');
    });
  define('lg_starbreaker',['Siege craft: layered cobalt armour.','Rails: parallel capacitor banks.','Star piercer: retractable acceleration rails and fins.'],
    ({s,o,pair,at,shape,line,silver,metal,shine,hit,wave})=>{
      const steel=metal(-22,0,'#5683b0','#12325b','#5e82aa','#091427');
      const thrust=(o.fl??.7)*(1-(o.fin||0));
      pair(()=>at(0,0,0,()=>{
        shape('M3 -30 L21 -5 L32 24 L17 19 L8 33 L2 24Z',steel,silver,1.5);
        if(s>1)at(14,8-thrust*9+hit*6,0,()=>{
          shape('M-5 -25 L3 -33 L7 28 L-5 24Z',steel,silver,2);
          for(let i=0;i<4;i++)line([-2,i*7+1,3,i*7-1],'#72efff',1+wave(6,i)*2);
          if(s===3){
            shape('M-3 -19 V-42 L2 -49 L4 -19Z',silver);line([0,-20,0,-41],'#42e7ff',2);
            shape('M8 1 L28 23 L28 31 L6 19Z',steel,silver,1);
          }
        });
      }));
      shape('M0 -42 L10 -10 L8 32 L-8 32 L-10 -10Z',silver);
      shape('M0 -27 L6 4 L0 15 L-6 4Z',steel);
      shine(0,15,10+thrust*4,'#23d9ff');
    });
  define('lg_clockwork',['Orrery: a gilded sun and its moon.','Escapement: two geared planetary arms.','Clockwork eclipse: the satellite passes across the sun.'],
    ({s,t,gear,ball,gold,oval,line,radial,at,hit,sin,cos})=>{
      oval(0,0,28,28,'#1c1633',gold,3);radial(12,0,()=>line([0,-22,0,-26],gold,2));
      if(s>1){gear(-23,16,15,t+hit,gold);gear(20,-19,12,-t-hit,gold);}
      if(s===3)at(0,0,-.44,()=>{oval(0,0,46,15,null,gold,2);oval(0,0,13,44,null,gold,2);});
      const a=t*1.6,x=cos(a)*33,y=sin(a)*(s===3?2:16);
      line([0,0,x,y],gold,2);ball(0,0,15,'#ffc462','#bf4927');
      ball(x,y,s===3?14:8,'#928396','#1c152e','#fcde95');
    });
  define('lg_halo',['Diamond: a refracting inclusion.','Corolla: six individual petals.','Lotus: a double row unfolds on impact.'],
    ({s,t,radial,shape,jewel,at,metal,star,hit,sin})=>{
      const quartz=metal(-18,-13,'#e9ffff','#789aff','#deafff','#afffff');
      for(let j=1;j<s;j++)radial(6,t*.24+j*.52,()=>at(0,-hit*5,0,()=>{
        shape('M-9 -10 Q-13 -24 0 -38 L11 -19 L6 -8Z',quartz,'#dfffff',1);
        shape('M0 -38 L5 -17 L-4 -10Z','#4239ae88');
      },1,j===2?1.14:.86));
      jewel(0,0,s===1?31:21,quartz);jewel(0,0,9,'#47eaff');star(-6,-5,6+sin(t*3)*3,'white');
    });
  define('gn_solar',['Sun bow: a brass focusing lens.','Collectors: heat chambers open.','Solar bloom: petals flare around the barrel on firing.'],
    ({s,t,pair,shape,at,radial,ball,gold,oval,line,hit,metal,shine})=>{
      const brass=metal(0,-9,'#ffec9d','#cd802d','#632234');
      at(-12-hit*5,0,0,()=>{
        if(s===3)radial(10,t*.33,()=>at(0,-hit*5,0,()=>{
          shape('M-6 -9 Q-13 -23 0 -35 Q13 -23 6 -9Z',gold,'#ff8c30');
          line([0,-12,0,-26],'#b46013',1.6);
        }));
        if(s>1)pair(()=>at(0,0,0,()=>shape('M-9 -12 L21 -23 L12 -7Z',brass,gold),1,1));
        shape('M0 -10 L47 -6 V6 L0 10Z',brass,gold);
        if(s>=2)for(let j=0;j<3;j++)line([19+j*6,-8,19+j*6,8],'#542030',3);
        ball(0,0,15,'#ffbf3c','#d74623');oval(48,0,5,s===3?16:10,'#ffa21c',gold,2);
        shine(48,0,6+hit*17,'#ff951e');
      });
    });
})(window);
