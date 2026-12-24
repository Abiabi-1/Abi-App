// Finishing details for the original Legendary bodies. Preserve their existing
// contact traces, hull physics and sound triggers. Paint in normalised units.
(function(W){
  'use strict';
  const M=W.hubMotion, G=W.hubR351l;
  const parts=M.finishes=Object.create(null);
  function detail(id,titles,fn){
    const copy=G.stages[id];
    if(!copy)return;
    G.stages[id]=titles.map((title,j)=>title+': '+copy[j].replace(/^[^:]{1,28}: /,''));
    parts[id]=fn;
  }
  detail('sr_solar',['Reliquary','Sun lock','Solar array'],({s,t,hit,radial,shape,gold,line})=>{
    radial(4,t*.32,()=>{
      if(s===3)shape('M-9 -35 L0 -44 L10 -36 L6 -28 L-5 -27Z',gold,'#fce6a9',1);
      else line([-8,-33,0,-37,8,-33],gold,2);
    });
  });
  detail('sr_abyss',['Deep stone','Lure','Leviathan'],({s,t,hit,sin,line,shine})=>{
    for(let j=-2;j<=2;j++){
      const a=j*10,b=sin(t*3+j)*5;
      if(s===3)line([a,-17,a+b,-28,a-b,-34-hit*6,a+b*1.6,-41],'#4e9bf4',2.2);
      shine(a+b*1.6,s===3?-41:-19,4,'#58f6fb');
    }
  });
  detail('sr_sentinel',['Ice plate','Frost guard','Sentinel'],({s,t,at,hit,shape,silver,star})=>{
    for(const d of [-1,1])at(d*(13+hit*4),-2,.18*d,()=>{
      shape('M-3 -13 L8 -24 L15 -7 L6 11 L-5 3Z','#89caf474',silver,1.5);
      if(s===3)shape('M-5 2 L11 -7 L8 14 L-6 27Z','#5688c2bb','#c5efff',1);
    },d,1);
    if(s===3)star(0,-6,7,'#dffaff');
  });
  detail('sr_foundry',['Raw iron','Ventilation','Drop forge'],({s,t,hit,radial,at,line,shape,sin})=>{
    radial(4,.4,j=>at(0,hit*7+sin(t*3+j)*2,0,()=>{
      if(s===3)shape('M-4 -40 H4 V-31 H10 V-23 H-10 V-31 H-4Z','#451924','#ff9c73',1);
      for(let k=0;k<3;k++)line([-5,-25-k*3,5,-25-k*3],'#ffb16c',1);
    }));
  });
  detail('ast_nova',['Young star','Prominence','Supernova'],({s,o,t,at,shape,hit,star})=>{
    at(0,0,o.ca??t*.4,()=>{
      shape('M12 -15 Q41 -25 28 1 Q35 -16 13 -11','#ffb441');
      if(s===3)star(28+hit*8,1,8+hit*9,'#fff8cb');
    });
  });
  detail('cx_solar',['Photosphere','Sunspots','Plasma arc'],({s,t,sin,oval,at,shape})=>{
    for(let j=0;j<s;j++)oval(19*sin(t*.8+j*2),j*10-9,5,3,'#793910b8');
    if(s===3)at(0,0,t*.35,()=>shape('M-22 -23 C-23 -54 22 -54 22 -23 Q-2 -56 -22 -23','#ffb44e','#fff4b6',1));
  });
  detail('cx_pulsar',['Neutron star','Lighthouse','Lock on'],({s,o,t,radial,line,star})=>{
    radial(2,s===3&&o.ca!=null?o.ca:t*.78,()=>{
      line([9,-3,42,0,9,3],null,0,'#a7d7ff99');
      if(s===3)star(38,0,8,'white');
    });
  });
  detail('set_c',['Archive stone','Inscriptions','Witness tablets'],({s,t,radial,shape,line,silver,hit})=>{
    radial(3,t*.57,()=>{
      if(s===3)shape('M-6 -41 H6 V-26 H-6Z','#24273e',silver,1);
      line([-3,-36,3,-36,1,-29,-2,-34],'#ffd98e',1+hit);
    });
  });
  detail('cg_l1',['Natural pearl','Iridescence','Open nacre'],({s,t,at,shape,metal,sin,hit})=>{
    for(const d of [-1,1])at(0,0,-d*(hit*.45+.12*sin(t)),()=>{
      if(s===3)shape('M-1 33 Q-39 33 -36 -9 L-27 7 L-24 5 Q-12 27 -1 27Z',metal(-27,16,'#fff5e3','#8f86ca','#f5c1db'),'#fff',1);
      else shape('M-22 -7 Q-17 -28 4 -21 Q-13 -17 -22 -7','#f4e6ff98');
    },d,1);
  });
  detail('cg_l2',['Sovereign marble','Gold veins','Regalia'],({s,shape,gold,star})=>{
    if(s===3)shape('M-24 -30 L-9 -23 L0 -41 L9 -23 L24 -30 L15 -14 L-13 -14Z',gold,'#ffec94',1);
    star(0,s===3?-23:-16,6,gold);
  });
  detail('lg_clockwork',['Clock face','Escapement','Eclipse'],({s,t,at,oval,radial,line,gold})=>{
    at(17,15,t,()=>{
      oval(0,0,9,9,'#21192c',gold,2);
      radial(8,0,()=>line([8,0,13,0],gold,3));
    });
    if(s===3)oval(8*Math.sin(t),-7,14,14,'#030619','#ffdf83',2);
  });
  detail('lg_halo',['Satellite','Facets','Crystal flower'],({s,t,radial,shape,silver,hit,at})=>{
    radial(s===3?8:4,t*.37,()=>at(0,hit*7,0,()=>{
      shape('M0 -42 L6 -27 L0 -15 L-6 -27Z','#97c5ff99',silver,1.5);
      if(s===3)shape('M0 -36 L0 -19 L5 -27Z','#effcff');
    }));
  });
  // Hull additions use the same centre for free flight and the showroom.
  detail('lg_starbreaker',['Siege craft','Ion rails','Star piercer'],({s,at,shape,line,silver,shine,o})=>{
    for(const d of [-1,1])at(0,0,0,()=>{
      line([9,-18,12,19],'#73e4ff',2);
      if(s===3){shape('M11 17 L15 -28 L20 8 L28 23Z','#203857',silver,1.2);shine(15,-21,6,'#81ceff');}
    },d,1);
  });
  detail('lg_emberphoenix',['Ember chassis','Copper pinions','Mechanical rebirth'],({s,t,at,shape,gold,shine,o,sin})=>{
    for(const d of [-1,1])at(0,0,0,()=>{
      for(let j=0;j<s;j++)at(5,2+j*4,-.66+j*.35+.14*sin(t*3),()=>{
        shape('M0 0 L28 -6 L34 -4 L6 5Z','#bc4c22',gold,1);
        if(s===3)shine(30,-4,6,'#ff6330');
      });
    },d,1);
  });
  detail('gn_solar',['Sun bow','Fins','Solar bloom'],({s,t,at,radial,oval,gold,hit})=>{
    at(-13,0,0,()=>radial(s===3?8:4,t*.24,()=>oval(0,14+hit*5,2.6,7,'#ee871a',gold,1)));
  });
})(window);
