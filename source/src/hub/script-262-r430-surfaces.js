// R433. Replace the legacy contact-only finish with a complete body at every level.
// Local axes span -50..50. A contact travels in local space even if the rock rolls.
(function(W){
  'use strict';
  const M=W.hubMotion,L=W.hubR351l;
  const ink='#101429',fire='#ff753f',ice='#95efff',ivory='#fff5c5';
  function rock(id,labels,material,paint){
    L.stages[id]=labels;
    M.painters[id]=p=>{
      paint(p);
      const {s,t,hit,o,at,star,line}=p;
      if(s!==3||!hit)return;
      const age=Math.min(1,o.age<1?o.age:1-hit);
      at(0,0,(o.ca??-.85)-(o.rot||0),()=>{
        for(let i=-2;i<=2;i++){
          const a=32+age*(14+i%2*6),b=i*(3+age*5);
          line([a-6,b*.6,a,b],material,hit*2);
          star(a,b,hit*(4+i%2),ivory);
        }
      });
    };
  }
  rock('ast_nova',['White dwarf: exposed stellar heart.','Rupture: plates part along hot seams.','Supernova: curved ejecta bridge the shell.'],ivory,
    ({s,t,radial,shape,at,hit,ball,shine,metal,star,line,wave})=>{
      const crust=metal(-18,-31,'#ffcf80','#882941','#1d1932');
      radial(6,t*.18,j=>at(0,-(s-1)*(4+j%2)-hit*5,0,()=>{
        shape('M-14 -23 L-10 -31 L4 -34 L16 -24 L7 -11 L-4 -14Z',crust,'#ff9964',1);
        line([-10,-25,1,-22,6,-12],fire,1.5);
        if(s===3)shape('M0 -16 Q-16 -49 6 -38 Q-9 -44 0 -16','#ffd272');
      }));
      if(s===3)radial(3,-t*.32,()=>shape('M2 -9 Q31 -29 40 -5 Q29 -21 2 -4','#ff7137',ivory,.8));
      const r=10+2*s+wave(4)*3+hit*5;
      shine(0,0,r*2,'#ff613c');ball(0,0,r,ivory,fire);star(0,0,r*1.4,'white');
    });
  rock('cx_solar',['Granulation: hot cells roll across the surface.','Sunspots: dark islands and magnetic loops.','Prominence: a crown of plasma reconnects on contact.'],fire,
    ({s,t,o,ball,oval,at,radial,shape,arc,sin,cos,hit,shine,small})=>{
      if(s===3)radial(5,t*.17,j=>at(0,-26,0,()=>{
        shape('M-10 0 C-23 -27 17 -21 6 -2 C11 -19 -17 -17 -6 0','#ff9247',ivory,1);
      },1,.88+sin(t*3+j)*.19));
      ball(0,0,32,'#ffb329','#e6370d',ivory);
      for(let k=0;k<(small?9:26);k++){
        const a=k*2.4+t*.38,r=6+23*((k*.61)%1);
        oval(cos(a)*r,sin(a)*r,2,3,'#fff75b77',null,1,a);
      }
      if(s>1)for(let j=0;j<3;j++)oval(13*sin(t+j),j*12-16,7-j,4,'#9a2917','#ff8842',1,j);
      if(s===3)at(0,0,(o.ca??t)-(o.rot||0),()=>{arc(29,0,10+hit*6,-2,2,ivory,3);shine(30,9,10,fire);});
    });
  rock('cx_pulsar',['Neutron core: blue light in broken armour.','Magnetic poles: opposing emitters.','Lighthouse: a pair of mechanical focusing lenses locks on.'],ice,
    ({s,t,o,at,radial,shape,metal,silver,ball,oval,line,hit,wave})=>{
      const alloy=metal(-22,0,'#1b2141','#397abd','#141633');
      radial(4,.25,()=>shape('M-22 -25 Q0 -43 22 -25 L9 -14 L-10 -14Z',alloy,silver,1.3));
      ball(0,0,17+2*wave(6),ice,'#273181');
      if(s>1)radial(2,hit>.45?(o.ca??0)-(o.rot||0):t*.86,()=>{
        shape('M11 -7 L28 -5 L32 0 L28 5 L11 7Z',silver,ice,1);
        line([15,0,47,0],ice,3);
        if(s===3){
          shape('M19 -6 L30 -15 L37 -13 L31 -6 L31 6 L37 13 L30 15 L19 6Z',alloy,silver,1.5);
          oval(36,0,4,12,ice,'white',1.3);
          shape('M37 -3 L49 -13 L49 13 L37 3Z','#8adfff99');
        }
      });
    });
  rock('set_c',['Tablet: a seal in violet slate.','Manuscripts: gold-edged pages lift from the stone.','Lost library: two scroll towers flank the rotating archive.'],'#dfacff',
    ({s,t,at,pair,gold,shape,line,oval,metal,hit,wave,jewel})=>{
      const slab=metal(-21,0,'#432d66','#8277b9','#221438');
      if(s===3)pair(()=>at(27,1,0,()=>{
        shape('M-10 -22 L0 -38 L10 -22 V25 L-10 30Z',slab,gold,2);
        for(let j=-1;j<=1;j++){
          line([-9,j*13+6,9,j*13+6],gold,2);
          for(let k=-1;k<=1;k++)line([k*5,j*13+3,k*5,j*13-5],k?'#ce937e':'#ddd5ff',3);
        }
      }));
      shape('M-19 -23 L-7 -32 L15 -32 L21 -24 V24 L12 32 H-17 L-21 25Z',slab,gold,2);
      for(let j=0;j<4;j++)line([-13,-20+j*11,-7,-15+j*11,1,-20+j*11,12,-17+j*11],gold,2);
      if(s>1)pair(d=>at(0,4-hit*6,.18+wave(2,d)*.25,()=>{
        shape('M0 -6 Q12 -18 28 -12 V11 Q14 5 0 15Z','#f7dcad',gold,1);
        for(let j=0;j<3;j++)line([5,j*4-5,22,j*4-9],'#88496a',1);
      },1,1));
      if(s===3)at(0,1,wave(2)*.35,()=>oval(0,0,40,12,null,'#ffdb79',1.5));
      jewel(0,9,9,'#bc55ea',ivory);
    });
  rock('cg_l1',['Nacre: an ivory pearl.','Filigree: silver clasps set with sapphires.','Imperial jewel: articulated platinum petals and cut diamonds.'],'#bcdaff',
    ({s,t,at,ball,radial,shape,jewel,metal,silver,arc,star,hit,sin})=>{
      const pearl=metal(-19,-8,'#64669d','#ffd9d5','#cffbff','#957eaa');
      if(s===3)radial(8,t*.23,j=>at(0,-hit*4,0,()=>{
        shape('M-9 -13 Q-18 -31 0 -43 Q17 -31 9 -13 L0 -21Z',pearl,silver,1.5);
        jewel(0,-35,6,j%2?'#ffefff':'#82ceff');
      }));
      ball(0,0,s===1?29:23,'#fff1d8','#b5a4ce');
      arc(0,0,19,.2,2.6,'#c6fbfa',2);star(-9+sin(t)*4,-9,8,'white');
      if(s>1)radial(4,-t*.25,()=>{
        shape('M-20 -19 Q-5 -33 0 -16 Q8 -30 20 -19 Q0 -42 -20 -19',silver,'white',1);
        jewel(0,-24,6,'#3155d3');
      });
    });
  rock('cg_l2',['Onyx: polished stone with gold seams.','Meridian: rotating engraved bands.','Imperial palace: a gilded skyline rises from the marble.'],ivory,
    ({s,t,at,gold,ball,line,oval,shape,jewel,wave,hit})=>{
      ball(0,6,30,'#30334b','#080719','#8d8694');
      for(let j=0;j<3;j++)at(0,6,j*1.87,()=>line([-20,-21,-8,-17,-2,0,7,6,15,25],gold,1.7));
      if(s>1){oval(0,5,39,13,null,gold,4,-.28);oval(0,5,9+wave(1)*15,32,null,gold,2);}
      if(s===3)for(let j=-2;j<=2;j++)at(j*13,-22+Math.abs(j)*7,0,()=>{
        shape('M-7 18 V-6 L0 -21 L7 -6 V18Z','#22172d',gold,1.8);
        shape('M-7 -6 L0 -21 L7 -6Z',gold);
        for(let k=0;k<3;k++)line([0,13-k*6,0,10-k*6],hit*4+wave(2,j)>k*.6?ivory:'#ad7946',3);
      });
      if(s===3)jewel(0,9,9,'#ee4949',gold);
    });
  rock('sr_solar',['Sanctum: a sealed amber shrine.','Sun lock: gears turn the outer seals.','Forbidden sun: twin guardians unveil a star.'],ivory,
    ({s,t,pair,at,shape,oval,gold,gear,ball,star,hit,wave})=>{
      oval(0,0,33,34,'#30192b',gold,4);
      ball(0,0,21,'#ffb743','#fd461a');star(0,0,18+hit*10,ivory);
      pair(d=>at(s===3?17+hit*4:3+s*3,0,0,()=>{
        shape('M0 -31 L10 -36 L24 -19 V19 L10 36 L0 31 L8 0Z','#541934',gold,3);
        shape('M8 -22 L19 -13 L14 18 L7 24 L12 0Z',gold);
        if(s>=2)gear(12,0,10,t*d);
        if(s===3){
          shape('M1 -23 L-2 -44 L8 -37 L16 -41 L13 -22 L7 -17Z',gold,ivory,1);
          oval(7,-28,5,2,'#582944');star(7,-28,3+wave(3)*2,'white');
        }
      }));
    });
  rock('sr_abyss',['Trench: blue fire under volcanic glass.','Coral: forked antlers reveal two eyes.','Deep king: jewel spires, living tendrils and an opening jaw.'],ice,
    ({s,t,hit,at,shape,line,stone,pair,metal,jewel,shine,oval,sin})=>{
      const c=metal(-12,-28,'#56c5ff','#234080','#300f58');
      stone(31,'#3876a5','#0a0827');
      pair(d=>{
        line([21,-19,12,-8,15,2,8,17],ice,2);
        if(s>1){
          shape('M1 7 L10 -24 L19 -15 L33 -38 L29 -19 L40 -26 L32 -4 L22 12Z',c,'#79cbff',1.8);
          oval(15,3,9,3,ice,null,1,-.32-hit*.5);
          if(s===3){
            jewel(28,-14,7,'#28a9ff');
            for(let j=0;j<3;j++){
              const a=12+j*9,q=sin(t*2+d+j)*6;
              line([a,9,a+q,16,a-3,23,a+q-8,39-3*j],'#45c7bd',3);
              shine(a+q-8,39-3*j,5,ice);
            }
          }
        }
      });
      if(s===3){jewel(0,-29,16,'#3152ff',ice);oval(0,14,10,2+hit*7,ink,ice);}
    });
  rock('sr_sentinel',['Permafrost: a face sealed in glacier ice.','Vigil: horns break the ice.','Frost guardian: shoulder plates brace around an ice beard.'],ice,
    ({s,t,shape,silver,pair,at,metal,hit,line,star,sin})=>{
      const frost=metal(-22,-10,'#497696','#e7ffff','#5393c4','#202857');
      shape('M-26 -18 L0 -33 L26 -18 L22 15 L0 34 L-22 15Z','#112342',frost,3);
      pair(()=>at(0,hit*6,0,()=>{
        shape('M0 -33 L26 -18 L21 -2 L4 -7 L0 13Z',frost,ice,1);
        line([6,0,17,-2],s>1?'#8dffff':silver,3);
        if(s>1)shape('M11 -18 L28 -24 L38 -42 L35 -12 L19 -4Z',frost,ice,1.4);
        if(s===3){
          shape('M19 10 L40 -2 L46 17 L26 32Z',frost,ice,1.4);
          for(let j=0;j<3;j++)at(j*6,10-j*2,0,()=>shape('M0 0 L8 -6 L4 26 L0 33Z',frost,ice),1,1-j*.17);
        }
      }));
      if(s===1)shape('M-23 -12 L0 -27 L25 -12 L16 17 L-4 27 L-18 20Z','#ade9ff83',ice);
      star(9+sin(t)*14,-17,5,ivory);
    });
  rock('sr_foundry',['Smelter: molten iron behind a grate.','Pressure: spinning valves and heat vents.','Hydraulics: piston banks compress the core.'],fire,
    ({s,t,shape,metal,radial,ball,line,at,gear,hit,wave,silver})=>{
      const iron=metal(0,-31,'#bc4a38','#432232','#242236');
      radial(6,0,()=>shape('M-15 -28 L0 -35 L15 -28 L8 -11 L-8 -11Z',iron,'#e87952',1));
      ball(0,0,20+hit*5,fire,'#cc1908',ivory);
      for(let j=-1;j<=1;j++)line([j*10,-20,j*10,20],iron,4);
      if(s>1)radial(3,0,()=>gear(0,-27,10,t*.9,silver));
      if(s===3)radial(3,Math.PI/3,j=>at(0,hit*9+wave(4,j)*4,0,()=>{
        shape('M-10 -46 H10 V-30 H4 V-16 H-4 V-30 H-10Z',iron,silver,1.7);
        for(let k=0;k<3;k++)line([-7,k*4-43,7,k*4-43],fire,1.8);
      }));
    });
})(window);
