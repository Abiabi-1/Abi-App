// Companions. Phase derives from the orbit sample, not a timer per moonlet.
(function(W){
  'use strict';
  const P=W.hubMotion.painters;
  function impulse(event){return event?Math.max(0,1-(performance.now()-event)/800):0;}
  P.my_observatory=function({s,t,shape,at,line,oval,star,shine,gold,silver,hit,wave}){
    if(s>1){
      oval(0,0,27,24,'#435889',gold,2);
      shape('M-26 3 V21 L-16 31 H16 L26 21 V3Z','#1b2446',gold,1.6);
      for(let j=-2;j<=2;j++)line([j*9,6,j*9,16],j%2?'#ffda93':'#8de6ff',4);
      if(s>=3)for(const d of [-1,1])at(27*d,6,0,()=>{
        shape('M-9 16 V-7 L0 -17 L9 -7 V16Z',silver,gold,1);
        oval(0,-7,7,4,'#39518a');line([0,-7,0,-18],gold,2);
        if(s>=4){line([0,14,d*13,8,d*13,-23],gold,2);oval(d*13,-23,7,3,'#9cebff',silver,2,d*.7);}
      });
      if(s===5){
        shape('M-27 19 H27 L13 34 H-13Z',silver,gold,2);
        for(let j=-2;j<=2;j++)line([j*6,23,j*6,29],'#121935',3);
        at(0,-20,t*.5,()=>oval(0,0,41,10,null,'#a4e2fe',2));
      }
    }
    const tilt=-.8+wave(1.6)*.44-hit*.28;
    for(let i=0;i<Math.min(3,s);i++)oval(0,19-i*6,24+i*4,6,'#162349',i%2?silver:gold,2);
    line([-15,13,0,-11,15,13],gold,4);
    at(-5,-7,tilt,()=>{
      shape('M-23 -4 L23 -10 L23 10 L-23 4Z',silver,gold,1);
      oval(23,0,5,10,'#286b90',gold,2);shine(24,-1,6,'#90edff');
      if(s>1)shape('M-11 -7 L-1 -9 V9 L-11 7Z',gold);
      if(s===5)star(45,0,7,'#fff1b3');
    });
    if(s>=4){line([-34,-8,-28,-25,-14,-31],'#8ccaff',1);star(-28,-25,5,'white');star(-14,-31,4,'white');}
  };
  P.my_garden=function({s,t,at,shape,oval,ball,line,metal,star,wave,sin,hit}){
    function island(n){
      shape('M-30 1 L-16 17 L-7 18 L0 29 L13 13 L19 14 L30 1Z',metal(-18,0,'#392539','#986541','#291f31'),'#987443');
      oval(0,0,31,8,'#6aac47','#c3ef7b',2);
      for(let j=-1;j<=1;j++){
        const a=j*13;
        line([a,0,a+sin(t+j)*2,-14], '#673c24',3);
        at(a,-15+3*j,.09*sin(2*t+j),()=>{
          shape('M-2 14 L-1 -8 L4 -14 L2 -3 L9 -7 L2 3 L3 14Z','#95402d');
          shape('M-13 0 Q-17 -8 -9 -8 Q-8 -18 2 -14 Q11 -16 10 -7 Q18 -3 11 2 L2 0 L-4 5Z',s>=4&&j!==0?'#ff8e72':'#57be72','#acfc92',1);
          shape('M-9 -6 Q-5 -16 6 -11 L1 -8Z','#eaf781');
        });
      }
      if(s>=2)shape('M-12 1 Q-2 -4 3 2 L2 12 L-5 37 L-6 8Z','#7debffaf','#beffff',1);
    }
    if(s>=3)for(let d of [-1,1]){
      line([0,-3,d*18,8,d*35,6],'#edbe71',4);
      line([0,-10,d*18,1,d*35,-1],'#ffde9a',1.4);
      if(s>=4)at(d*29,-14,0,()=>{
        shape('M-8 10 V-4 L0 -15 L9 -4 V10Z','#fed880','#742f24',1);
        shape('M-13 -1 L0 -17 L12 -1Z','#c13843');
        line([0,9,0,3],'#512c34',4);
      });
    }
    if(s>=3)for(let d of [-1,1])at(d*30,8+sin(t+d)*5-hit*6,0,island,.46,.49);
    at(0,s>=3?-6:0,0,island,s>=3?.8:1,1);
    if(s===5)for(let d of [-1,1])at(d*31,10,0,()=>{
      shape('M-6 1 H6 L0 30Z','#62d8ff','#97f3ff');
      shape('M-17 -40 Q-10 -42 -9 -37 Q-3 -43 0 -42 L-9 -34Z','#fffcc2');
    });
    if(s===5)for(let j=0;j<5;j++)star(28-j*12,-36+wave(2,j)*15,3,'#fff8fd');
  };
  P.my_crown=function({s,t,shape,oval,at,line,gold,star,shine,hit,wave}){
    if(s>2)for(let d of [-1,1])at(0,0,0,()=>{
      if(s>=4){
        shape('M0 4 L20 1 L13 27 L0 40Z','#4778b8ad','#afeaff',1.6);
        line([4,12,12,10],'#d6fcff',3);
        shape('M1 20 L12 14 L5 37 L1 45Z','#80c3ee');
      }
      if(s===5)at(hit*8,hit*4,0,()=>shape('M10 22 L29 8 L43 12 L39 30 L12 39Z','#425585',gold,2));
      at(29+hit*7,1+wave(3,d)*5,0,()=>shape('M0 -7 L6 0 L0 7 L-6 0Z','#fc6493',gold));
    },d,1);
    for(let d of [-1,1])at(d*(s>=4?0:6),0,d*(.08+wave(2)*.1)*(1-hit),()=>{
      shape('M0 9 L-21 13 L-32 -19 L-18 -9 L-14 -28 L-7 -9 L0 -16Z',gold,'#fff5bb',1);
      shape('M-21 4 L-25 -10 L-16 -4 L-8 -5 L-4 1Z','#541344');
      if(s>=3)for(let j=1;j<=3;j++)star(-j*6,6,2,'white');
      if(s===5)star(-14,-27,8,'#fff0a6');
    },d,1);
    if(s>=2){const y=s>=4?3:23-hit*12;line([0,6,0,y],gold,2);at(0,y,0,()=>shape('M0 -11 L7 0 L0 11 L-7 0Z','#ed3473',gold,2));shine(-2,y-3,5,'#ffb6ee');}
    if(s===5)shape('M-6 -7 L0 -37 L6 -7Z',gold);
  };
  P.my_seed=function({s,t,at,line,star,shape,shine,metal,hit,sin,ball}){
    const growth=W.hubR343m?.goals()||0, n=s===5?12:Math.max(s*2,growth);   // one branch per goal hour, whatever the stage
    if(s>=3){
      shape('M-4 -19 Q12 -1 -10 18 L-25 22 Q-1 32 25 20 Q0 18 6 -9Z',metal(-11,0,'#542d47','#d39b52','#624239'));
      for(let j=-2;j<=2;j++)line([0,9,j*9,22,j*12+sin(t+j)*3,37-Math.abs(j)*4],'#c99459',3);
    }
    if(s>=4)shape('M-38 17 H37 L8 41 L-14 34Z','#334d62','#6eb4b4',1.3);
    if(s===5){
      shape('M-39 -9 Q-49 -25 -28 -27 Q-22 -45 -7 -38 Q12 -51 20 -34 Q43 -35 41 -10 L24 -18 L0 -8 L-25 -14Z','#0f8063','#a3f5ac',1.8);
      line([-28,-24,-14,-32,4,-23,18,-32,32,-19],'#dffaff',1);
      for(let j=-2;j<=2;j++)star(j*13,-24+(j%2)*7,4,'#fff0a5');
    }
    ball(0,19,13,'#68c46a','#412458','#ffe99d');
    if(s>1)shape('M-8 22 Q7 0 -4 -18 Q8 -9 6 22Z',metal(-6,1,'#654029','#f9d66e','#416c51'));
    for(let j=0;j<n;j++){
      let k=j>>1, d=j%2?1:-1, r=12+k*4, h=3-k*6;
      at(0,h,.06*sin(t+j)-hit*.1,()=>{
        line([0,2,r*.5,-9,r,-5],j<growth?'#ffed91':'#62d897',2.2);
        shape('M2 -1 Q6 -17 17 -14 Q17 -5 2 -1','#87ed98');
        if(s>=3)star(r,-5,4,'#fff9ca');
        if(s>=4){const y=s===5?18+sin(t+j)*6:1;line([r,-5,r+2,y],'#c2e889',1);shine(r+2,y,5,'#ffac41');}
      },d,1);
    }
  };
  P.ml_crown=function({s,t,at,shape,gold,silver,oval,sin,star,hit,wave,jewel}){
    const n=[1,2,3,5,7][s-1];
    const plumage=[gold,silver,'#fff1db','#796ea9','#8beafa','#86b0fc','#ffa359'];
    function bird(i){
      const col=plumage[i],stroke=sin(t*(4+i*.09)-i*.72);
      for(let d of [-1,1])at(0,-3,.43*stroke+hit*.4,()=>{
        shape('M0 0 Q14 -14 29 -16 L23 -7 L28 -9 L21 0 L24 -1 L13 7 L4 6Z',col,'#fff1cb',1);
        shape('M6 1 L23 -6 L9 5Z','#413858');
      },d,1);
      shape('M-4 -9 Q-7 -23 5 -18 L10 -13 L5 -12 L6 2 L2 8 L9 20 L0 16 L-8 20 L-3 8Z',col,'#fff2cf',1.2);
      oval(2,-15,1.7,1.7,'#1a1843');
      if(i===0)shape('M-4 -16 L-10 -24 L-3 -21 L0 -26 L3 -18Z',gold);
    }
    const fan=s===5?wave(1.1):0;
    for(let j=n-1;j>=0;j--){
      const i=Math.ceil(j/2),d=j%2?1:-1,k=i?(s===5?.34:.48):1.31-s*.13;
      at(d*i*(s===5?13:17)*(1+.12*hit),(i-1)*14-7+sin(t+j)*3-fan*i*i*4,hit*d*.6,()=>bird(j),k,k);
    }
    if(s===5)jewel(0,14,10,'#58ddff',gold);
  };
  P.ml_mirror=function({s,t,at,shape,silver,line,star,hit,metal,sin}){
    if(s===5){
      shape('M0 -22 Q14 -18 6 8 L19 40 L0 25 L-19 40 L-5 7Z',silver,'#d6fcff',1.4);
      shape('M-4 -12 Q-10 -29 10 -26 L17 -21 L6 -20 L5 -9Z',silver);
      for(let j=0;j<5;j++)at(26*sin(j*3),10+j*6+hit*6,0,()=>star(0,0,4+hit*4,'#b5e5ff'));
    }
    for(let d of [-1,1]){
      if(d<0&&s===1)continue;
      at(d*2,0,d*(s===5?.79+sin(t*3)*.17:.06+hit*.23),()=>{
        shape('M0 -39 Q43 -3 0 37 Q-6 1 0 -39',silver,'#e7faff',1.6);
        if(s>2)shape('M2 27 Q3 3 16 -8 L3 12 L14 3Z','#102549');
        if(s>=4)shape('M2 -30 Q19 -9 17 -4 L2 -8Z',d<0?'#90cefc':'#e4c2ff');
        star(7,sin(t*2)*14,5,'white');
      },d,1);
    }
  };
  P.ml_seed=function({s,t,at,shape,ball,oval,line,hit,metal,sin,cos}){
    at(0,0,-.6,()=>{
      shape('M-36 7 Q-17 -31 38 -12 Q22 29 -36 7',metal(-7,-17,'#beff94','#299a72','#063c40'),'#bbff89',1.6);
      if(s>=2)shape('M-32 4 Q-5 -17 34 -10 Q2 11 -32 4','#103534','#85e374',2);
      for(let i=0;i<(s===5?6:s-1);i++){
        const a=t+i*2.4,r=s>=4&&i>1?32+hit*9:0;
        at(r?cos(a)*r:-14+17*i,r?sin(a)*r:-2-i*3,a*.4,()=>{
          ball(0,0,7,['#ff7842','#57bddd','#bcf7ff','#98db4c','#ffb56f','#a979f9'][i],'#323061');
          if(i===4)oval(0,0,12,3,null,'#ffdb92',2);
          else line([-6,-1,0,2,6,0],i?'#edffff':'#fcce54',1.5);
        });
      }
      if(s===5)oval(0,0,33,29,null,'#a0fadc84',1);
    });
  };
  P.ml_tide=function({s,t,o,at,shape,oval,ball,line,star,hit,metal,wave,sin,cos}){
    const swell=Math.max(o.preview?0:impulse(W.hubR426?.waveAt),hit);
    const sea=metal(0,-32,'#f2ffff','#19cacf','#154da9','#09123c');
    ball(0,9,24,'#39e9e8','#1d3883');
    if(s>=2)for(let j=0;j<6;j++)oval(sin(t+j)*13,21-wave(2,j)*28,2,2,null,'#aaf9ff',1);
    if(s>=3)at(-3,2,-.22+.32*wave(2),()=>{
      shape('M-36 15 C-16 0 -34 -46 9 -37 Q30 -36 22 -15 Q14 -29 6 -16 Q-11 1 33 15Z',sea,'#e0ffff',2);
      shape('M-18 -20 Q-3 -54 22 -30 Q12 -33 17 -23 Q6 -31 0 -26 L-5 -31Z','#caffff');
    });
    if(s>=4)at(0,-swell*12,swell*-.4,()=>{
      for(let j=11;j>=0;j--){
        const a=j*.38,drift=sin(t*4-a*1.8);
        at(24*cos(a)+drift*4,21*sin(a)-7-.8*j,1.57+a,()=>{
          if(j===11)shape('M0 0 L21 -12 L16 1 L22 14Z',sea,'#8ff6ff');
          if(j===2||j===5)shape('M0 -4 Q11 -26 24 -18 L6 3Z',sea,'#bcfcff');
          ball(0,0,10-j*.5,s===5?'#2bc3c9':'#276693','#062566','#85ffff');
          if(s===5)line([-4,0,-1,-6,3,-2],'#a2ffff',1.4);
        });
      }
      at(24+sin(t*4)*4,-7,.18*sin(t*3),()=>{
        shape('M-9 -6 L-14 -23 L-3 -14 L10 -16 L12 11 L6 19 L-6 15Z',sea,'#baffff',1.5);
        oval(5,-4,3,2,'#ffeb79');line([1,10,11,9],'#082951',2);
        if(s===5)line([7,6,18,14,16,-2,20,-9+sin(t*5)*5],'#b4ffff',1.5);
      });
    });
    if(s>=3)shape('M-34 14 Q-20 23 -9 12 T14 16 L31 12 Q14 36 -13 31Z',sea,'#dbffff',1.8);
    if(s===5)for(let j=0;j<7;j++)star(13*j-39,21-wave(3,j)*(9+22*swell),3,'#ddffff');
  };
  P.ml_lantern=function({s,t,at,shape,star,line,oval,gold,metal,shine,wave,hit}){
    at(0,-3,wave(2)*.18-.09,()=>{
      if(s>=4)for(let i=-2;i<=2;i++)at(0,24,i*.68,()=>shape('M0 3 Q-14 -9 0 -24 Q14 -9 0 3','#ed4874',gold,1));
      oval(0,0,20,24,metal(-19,0,'#a5154a','#ffb04f','#ffec9b','#c62e48'),gold,2);
      for(let d of [-1,1]){
        oval(0,d*22,12,4,gold);
        if(s>1)oval(0,0,10,23,null,'#ab3756',1);
      }
      if(s>2)shape('M4 -11 Q-13 1 6 10 Q-15 12 -11 -3 Q-8 -12 4 -11','#a02343');
      line([0,24,0,37],gold,2);shine(0,37,6+hit*4,'#ff933c');
      if(s>=3){
        shape('M-16 10 L-8 1 L-1 9 L8 -2 L17 12Z','#7c2f46');
        line([-8,14,5,13,-2,17],'#fff4a8',1);
      }
      if(s===5){
        shape('M-34 -14 L-12 -26 L0 -40 L13 -26 L35 -14 L10 -18 L0 -23 L-10 -18Z','#792448',gold,2);
        for(let d of [-1,1])at(d*29,13,wave(2,d)*.34,()=>oval(0,0,6,10,'#eb7531',gold));
      }
      if(s===5)for(let d of [-1,1]){line([d*9,-24,d*28,-6,d*28,13],gold,1);star(d*28,15,7,'#ffdf7a');}
    });
  };
  P.ml_echo=function({s,t,at,shape,oval,gold,silver,line,shine,sin,hit,o}){
    const pulse=Math.max(o.preview?0:impulse(W.hubR426?.echoAt),hit),swing=sin(t*5)*(.13+pulse*.35);
    if(s>1)for(let d of [-1,1])at(d*17,0,d*swing*.45,()=>{
      line([0,-14,0,13,-17,27],silver,4);
      if(s>2)line([0,-14,0,-32],silver,5);
      if(s>=4)line([12,-24,12,8,0,16],gold,3);
      if(s===5)oval(12,-26,5,8,'#7adbff',silver,1);
    },d,1);
    if(s===5){
      shape('M-35 -19 L-15 -32 L0 -45 L15 -32 L35 -19 H-35Z','#424a75',gold,2);
      for(let d of [-1,1])at(d*31,-8,-swing,()=>{
        shape('M-7 16 Q-4 -11 0 -7 Q5 -7 8 16Z',gold,silver);
        oval(0,18,3,4,'#9fecff');
      });
    }
    at(0,-10,swing,()=>{
      line([0,-9,6*swing,25],silver,2);oval(6*swing,24,4,5,gold);
      shape('M-15 18 Q-10 13 -10 0 Q0 -18 10 0 Q10 13 15 18Z',gold,'#ffefd2',1);
      shine(0,21,8+pulse*7,'#94efff');
    });
  };
})(window);
