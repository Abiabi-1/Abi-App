// World geometry is drawn from the centre out. No timers or screen-space particles.
(function(W){
  'use strict';
  const P=W.hubMotion.painters;
  P.sr_world=function({s,t,o,oval,at,radial,ball,metal,shine,shape,star,hit,sin,cos,line}){
    const a=t*.9, n=s-3, lift=o.cut?14:s>=3?4+hit*8:0;
    const moon=i=>ball(cos(a+i*3)*44,sin(a+i*3)*19,5,'#c6ccee');
    for(let i=0;i<n;i++)if(sin(a+i*3)<0)moon(i);
    if(s===5){shine(16,-32,22,'#ffb240');star(16,-32,10,'#fff2ad');}
    ball(0,0,34+lift*.4,'#239ed2','#142348','#a1ffff');
    radial(3,t*.15,i=>at(0,-lift,0,()=>{
      shape('M-29 -18 L-20 -32 L-7 -35 L4 -37 L22 -28 L31 -17 L17 -10 L13 -15 L2 -9 L-8 -12 L-5 -5 L-14 -2Z',metal(-12,-32,'#ffc875','#795536','#272231'),'#c89b61',1);
      shape('M-22 -27 L-8 -32 L7 -29 L18 -23 L14 -17 L-12 -16Z','#7a9849');
      if(s>=3)line([2,-10,4,-5+hit*5,6,-4+hit*5],'#b2f6ff',1.6);
    }));
    if(s===1&&!o.cut)shape('M-29 9 L5 -10 L27 3 L22 25 L6 32 L-13 27Z','#544136');
    if(s>=2)at(10,7,t,()=>{shape('M-8 -1 C-9 9 8 8 7 0 Q7 -5 0 -3 Q9 -2 2 2 Q-6 5 -8 -1','#e0fbff');if(hit>.4)line([0,0,7,6,5,8,13,12],'white',2);});
    at(sin(t*.5)*13,-16,0,()=>shape('M-16 0 Q-5 -6 7 -2 L17 0 Q2 4 -16 0','#ecffffce'));
    if(n>0){oval(cos(a)*22,11,6,4,'#070c246e');shape('M-24 -26 Q-4 -45 23 -30 Q2 -37 -24 -26','#5ffbc6');}
    for(let i=0;i<n;i++)if(sin(a+i*3)>=0)moon(i);
  };
  P.sr_void=function({s,t,o,at,oval,shape,radial,stone,star,line,shine,hit}){
    at(0,0,-.32,()=>{
      if(s>=4)radial(2,0,()=>{line([-4,-12,0,-36-11*(o.fv||0),4,-12],null,0,'#bc9bff');star(35,12,4,'#ffe9ff');});
      shine(0,0,39,'#7234ff',null);
      if(s===5)shape('M-31 0 C-27 -46 27 -46 31 0 Q0 -51 -31 0','#ffc7fc','#da7fff',1);
      if(s>=2)oval(0,0,45,10,'#924bd5','#fec2ff',1);
      if(s>=3)at(0,0,0,()=>radial(7,t*.54,i=>at(35+i%2*6,0,t,()=>stone(5+i%3,'#997bcc','#120d30',6,i))),1,.51);
      oval(-2,0,19,19,'#01020a','#e8a7ff',1.5);
      at(0,0,0,()=>{
        shape('M-43 -1 Q-17 15 45 0 Q11 20 -27 9 Q-45 5 -43 -1','#ffadfb','#fff7ff',1);
        star(30*Math.sin(t*2),7,4,'white');
      },s===5?1-hit*.85:s===1?.63:1,s/4);
    });
  };
  P.sr_forge=function({s,t,hit,radial,at,shape,oval,shine,ball,metal,gold,star,wave}){
    const stroke=t%3, press=Math.max(hit,Math.max(0,1-Math.abs(stroke-.32)*7)*.4,Math.max(0,1-Math.abs(stroke-.72)*7)*.55,Math.max(0,1-Math.abs(stroke-1.32)*3));
    const iron=metal(-15,-35,'#333b55','#947661','#130f1a','#ee6d1d');
    if(s===3)radial(3,0,()=>shape('M-6 -28 L0 -45 L6 -28Z',gold));
    if(s===5)radial(6,t*.26,()=>star(0,-32,14,'#ffd773'));
    radial(3,0,i=>at(0,-(i===0||s>=3?10*(1-press):4),0,()=>{
      shape('M-15 -27 L-9 -35 H9 L15 -27 L11 -17 H-11Z',iron,gold,1);
      if(s>=2)for(let j=0;j<3;j++)oval(0,-29+j*4,9-j,1.1,'#fb7b35');
      if(s>=4)shape('M-7 -18 H7 L12 -11 H-12Z',gold,'#fff4b1',.8);
    }));
    const r=6+s*1.7+wave(5)*2;
    shine(0,0,r*2,'#ed4512');ball(0,0,r,'#ffba35','#d13107','#ffffea');
    if(s===5)star(0,0,r*1.45,'#fffbed');
  };
  P.sr_titan=function({s,t,hit,o,at,shape,oval,stone,shine,metal,line,cos,sin}){
    const gaze=Math.max(-1,Math.min(1,(o.lx||0)*.1)),blink=Math.min(1,Math.abs(t%4-3.6)*9);
    const horn=metal(-4,-22,'#fff0c1','#a17d60','#362538');
    stone(32,'#706070','#222039',13,5);
    for(const d of [-1,1])at(0,0,0,()=>{
      if(s>=3)at(18,-10,-hit*.35,()=>shape('M-7 -3 Q10 -12 16 -32 Q22 -8 6 7Z',horn,'#ffe0a7',1));
      if(s===5)for(let j=0;j<3;j++)line([13+j*5,8,20+j*5,25,10+j*8+sin(t*3+j)*5,45-j*3],horn,4-j);
      shape('M0 -9 L12 -23 L32 -8 L25 9 L11 21 L4 35 L0 28Z','#473948','#aa8571',1);
      shape('M0 -8 L13 -22 L28 -10 L8 -3Z',horn);
      if(s>=4)for(let j=0;j<2;j++)oval(15+j*6,11-j*7,3,2,'#ffe25e');
    },d,1);
    oval(0,2,16,9,'#180c1e');
    if(s>1){oval(gaze*4,2,12,7*blink,'#ff992d');oval(gaze*4,2,2,6*blink,'#190d21');if(blink>.8)shine(gaze*4-4,0,4,'#fff284');}
    else line([-14,1,0,3,15,0],'#cf8550',2);
  };
  const spectrum=['#ff6375','#ffbd6a','#fffeac','#87ffc1','#7fcdff','#bf8aff'];
  P.sr_prism=function({s,t,at,line,star,hit,sin}){
    function plane(r,hue){
      line([0,-r,.88*r,.6*r,-.88*r,.6*r,0,-r],hue,2,'#4146a434');
      line([0,-r,0,0,-.88*r,.6*r,0,0,.88*r,.6*r],hue,1);
    }
    for(let i=0;i<s;i++)at(0,0,i*1.05+t*(i%2?-.22:.22),()=>{
      plane(41-i*6,spectrum[5-i]);
      if(s>2)line([0,-41,13+hit*7,-40,9,-25,0,-41],'#a4f2ff',1,'#55e5ff55');
    });
    if(s>=4)star(0,0,6+sin(t*4)*3,'white');
  };
  P.my_pulsar=function({s,t,at,oval,radial,line,shine,ball,star,sin,pi}){
    const phase=t*(W.hubR343m?.bpm()||60)/60%1, beat=Math.max(0,1-Math.abs(phase-.2)*8,.68-Math.abs(phase-.45)*7);
    at(0,0,.34+sin(t)*.16,()=>{
      for(let d of [-1,1])for(let j=0;j<s-1;j++)oval(d*(14+j*3),0,13+j*2-4*beat,26-j*3,null,d<0?'#7baffb':'#ff85ed',1,.21*d);
      if(s>=4)radial(2,0,()=>line([-4,0,0,-42-beat*7,4,0],null,0,'#bafaff'));
      if(s===5)radial(4,t*pi,()=>star(28,0,6,'white'));
      shine(0,0,32,'#547cff');ball(0,0,19-beat*5,'#92fcff','#536bff');
    });
  };
  P.cx_prism=function({s,t,oval,at,line,shape,star,metal,hit,sin}){
    if(s>=4)for(let j=0;j<(s===5?6:2);j++)line([3,0,46,6+j*6],spectrum[j],2);
    function cut(){
      shape('M-24 -13 L-12 -29 L15 -26 L25 -8 L1 34Z',metal(-20,-20,'#fff9fe','#52c7ff','#653fc0','#ff91ab'),'#ddfaff',1.4);
      shape('M-24 -13 L-6 -8 L1 34 L11 -9 L25 -8 L-6 -8 L-12 -29 L11 -9 L15 -26','#fafaff52','#ddfbff',1.3);
    }
    if(s>=3)for(const d of [-1,1])at(d*19,10,d*(.74+hit*.3),cut,.54,.68);
    at(0,0,.08*sin(t),cut); if(s>1){oval(-6,-8,6,8,'#9633c2','#ffc1fc',1);star(-6,-8,9+sin(t*3)*2,'white');}
  };
  P.cg_m1=function({s,t,at,radial,line,stone,oval,gold,star,hit}){
    stone(34,'#2355b5','#071543',13,3);
    radial(11,.3,i=>star(9+(i*11)%21,2,1+i%3,'#ffd974'));
    if(s>=2)oval(0,0,31,31,null,gold,2);
    if(s>=3){line([-19,-8,-3,-15,3,6,18,13,19,-4],'#e3fbfc',1);radial(4,0,()=>star(0,-33,6,gold));}
    if(s>=4)at(0,0,t*.46+hit,()=>{line([-34,0,36,0,25,-5],gold,3);oval(0,0,6,6,gold);});
    if(s===5)radial(12,0,i=>line([0,-36,0,i%3?-39:-45],gold,2));
  };
  P.cg_m2=function({s,t,radial,stone,line,at,shine,shape,metal,hit,wave}){
    const ruby=metal(-22,-17,'#ff5164','#5d142d','#220d1e','#ea3249');
    if(s>=3)radial(7,.12,i=>at(0,-21-hit*6,0,()=>shape('M-9 2 Q-4 -16 10 -22 L4 5Z',ruby,'#ff6371',1)));
    stone(31,'#c31945','#3e0a29',9,4);
    if(s>=2)line([-10,-26,2,-10,-6,4,7,8,13,24],'#ff954a',2+hit*2);
    if(s>=4)radial(4,t*.65,()=>at(40,0,t,()=>stone(5,'#fa4d57','#5f001b',5)));
    if(s===5)radial(5,.3,()=>line([0,0,8,-11,2,-23],'#ffc65c',1.6));
    shine(-3,3,9+wave(4)*s*2,'#ff5024');
  };
  P.my_core=function({s,t,at,radial,shape,stone,oval,shine,hit,line,o}){
    if(s>=4)radial(3,t*.52,()=>{line([0,-38,10,-35,19,-30],'#ce96ff',2);oval(0,-38,3,3,'#fff0ff');});
    radial(3,.2,i=>at(0,(i<s?hit*9:0)-(s===1?0:5),0,()=>{
      shape('M-22 -19 L0 -32 L24 -19 L14 -7 L4 -12 L-12 -8Z','#39225c','#aa72ff',1.4);
      if(i<Math.min(s,3)&&s>1)shape('M-7 -23 L7 -23 L0 -7Z','#d9adff');
    }));
    shine(0,0,17,'#ab43ff');oval(0,0,9,9,'#110721','#f9bcff',1);
    if(s===5)radial(6,-t,()=>line([0,-19,2,-13,0,-1],'#fcc8ff',1));
  };
  P.my_geode=function({s,t,at,radial,shape,stone,oval,metal,hit,shine,star,o}){
    stone(36,'#796685','#382642',13,7);
    oval(0,3,27,23,'#091932','#458995',2);
    const n=Math.min(8,o.hits??W.hubR426?.hits??0), crystal=metal(-9,-11,'#edffed','#44ffdb','#10605e');
    radial(3+s*2,.24,i=>at(0,-22,(i%3-1)*.19,()=>{
      shape('M-5 0 L-4 13 L0 18 L5 11 L5 0Z',crystal,'#a4fbed',.7);
      shape('M0 18 L0 7 L5 0 L5 11Z','#00445955');
      if(i===n%(3+s*2))shine(0,16,5+hit*8,'#4ef8c9');
    },1,.44+.13*(i%4)+(i<n?.24:0)+(i===n?hit*.35:0)));
    if(s>=4)for(let i=-1;i<=1;i++)at(i*9,-29,.21*i,()=>shape('M-4 1 V-9 L0 -16 L5 -9 V1Z',crystal),1,s===5?1:.5);
  };
  P.my_heart=function({s,t,shape,metal,at,star,shine,line,sin,hit}){
    for(let i=0;i<s;i++)at((i-(s-1)/2)*6,0,(i-(s-1)/2)*.16,()=>{
      line([-5,6,sin(t*4+i)*4,-24-4*s+3*(i%2),6,5],null,0,i%2?'#539aff':'#89edff');
    });
    shape('M-22 0 L0 -26 L22 0 L0 41Z',metal(-21,-6,'#0554aa','#dfffff','#46acf8','#122578'),'#daffff',1);
    if(s>=2)shape('M-12 -4 L0 -21 L10 -6 L0 30Z','#043570');
    shape('M0 17 Q-19 3 0 -18 Q3 -8 9 -7 Q14 4 0 17','#fc6229','#ffd36b',1);
    shine(0,4,9+hit*9,'#ffd733');if(s===5)star(0,15,11,'#fff0ad');
  };
  P.my_twin=function({s,t,at,ball,oval,star,shine,shape,hit,sin,cos}){
    const d=17+4*sin(t*1.3)-hit*5;
    at(0,0,t*.64,()=>{
      if(s>=3)shape('M-25 -6 Q0 12 24 -4 Q3 15 -25 0','#ffecb2');
      for(const k of [-1,1])at(k*d,k*7,0,()=>{
        const r=k>0&&s===1?7:15,c=k>0?'#ff931f':'#4cafff';
        shine(0,0,r*1.65,c);ball(0,0,r,k>0?'#ffe566':'#c3faff',c);
        if(s>=4)shape('M-5 -16 Q23 -29 21 11 Q15 -14 -5 -16',c,'#ffedc7',1);
        if(s===5)star(0,0,19,'white');
      });
    });
  };
  P.my_chrono=function({s,t,at,shape,metal,line,star,sin,hit}){
    for(let i=s-1;i>=0;i--)at((i-(s-1)*.5)*(7+hit*3),-i*4+6+sin(t*2-i),-.22,()=>{
      shape('M-21 -18 L7 -28 L21 -13 L16 21 L-9 29 L-23 11Z',metal(-16,-22,'#acfaff','#146ea1','#081437'),'#98ffff',1.5);
      for(let j=0;j<4;j++)line([10-j*6,-18+j*2,12-j*6,-14+j*2],'#caffff',1);
      if(i===0)line([0,-13,0,3,11,10],'#fffad4',2);
    });
  };
  P.my_pearl=function({s,t,ball,oval,at,shape,metal,shine,hit,wave}){
    const shell=metal(-16,-23,'#a179ae','#fffecf','#c7e6ff','#8c87bf','#ffe3dc');
    if(s>1)for(let i=0;i<s-1;i++)at(0,0,(i%2?1:-1)*(.4+hit*.52+wave(2)*.12+Math.floor(i/2)*1.25),()=>{
      shape('M0 30 Q-52 22 -21 -29 Q-19 15 0 30',shell,'#fff7f7',1);
      if(s>=4)oval(-33,6,3,6,shell);if(s===5)shape('M-32 6 L-44 0 L-38 17 L-21 21Z',shell);
    },i%2?-1:1,1);
    ball(0,0,19,'#fff3e7','#9884ba');shine(-6,-8,8,'#fffbea');
  };
})(window);
