// Articulated flight. Origin at centre of mass, forward = -Y. Both the shop
// and the Day End renderer feed the same rig, with its own phase per joint.
(function (W) {
  'use strict';
  const P=W.hubMotion.painters;
  const palettes=[
    ['#19192c','#5e2b30','#e97535','#ffcb71'],
    ['#630e24','#d62721','#ff7836','#fff083'],
    ['#871216','#d33b0e','#ef9731','#fff2a4'],
    ['#100c43','#492584','#536bf4','#83faff'],
    ['#901524','#d33223','#ffe2a0','#fffff5']
  ];
  P.sr_phoenix=function({x,s,t,o,sin,cos,tau,clamp,metal,at,oval,line,shape,shine,star,small,detail,gold}){
    const [dark,mid,hot,tip]=palettes[s-1], ice=s===4;
    const age=o.age??t, brake=clamp(o.fin??(1-(o.fl??.7)*2.5));
    const bank=o.bank??sin(t*1.45)*.26;
    // Flight phase stays continuous at the end of the second launch stroke.
    const phase=(o.preview&&age===99?t:age)*tau/.6;
    const beat=u=>sin(u-.19*sin(u));
    const glide=age<1.2?0:clamp((age-1.2)*4)*clamp(.8+sin(t*1.91)*.65);
    const flap=u=>beat(u)*(1-.9*glide)*(1-brake);
    const lift=flap(phase), open=1-clamp((.45-(o.asm??1))*2);
    const fire=metal(0,19,tip,hot,mid,dark), breast=metal(-6,-5,dark,hot,tip,hot,dark);
    const tailCount=[2,3,5,5,7][s-1];
    const jt=t%58, jewel=s===5&&jt<4&&(o.preview||!W.hubGL?.typing())?jt:-9;
    const heat=s===2&&age<1.3?clamp(1.3-age):0;   // P13: edges glow at launch
    const tf=x.getTransform(), la=Math.atan2(tf.b,tf.a), lx=Number.isFinite(o.lvx)?o.lvx:-.62, ly=Number.isFinite(o.lvy)?-o.lvy:-.62;
    const mx=lx*cos(la)+ly*sin(la), my=-lx*sin(la)+ly*cos(la);   // P3: towards the moon, in the bird's own axes
    if(s===3&&detail){   // P14: warm air behind the tail
      x.save();x.lineCap='round';x.globalCompositeOperation='lighter';
      for(let i=0;i<4;i++){const u=(i-1.5)*5.5;x.beginPath();for(let k=0;k<=7;k++){const y=33+k*2.6,q=u*(1+k*.06)+sin(t*7-k*.95+i*1.7)*(.7+k*.22);k?x.lineTo(q,y):x.moveTo(q,y);}
        const g=x.createLinearGradient(0,33,0,51);g.addColorStop(0,'#ffb86000');g.addColorStop(.3,'#ffb8602c');g.addColorStop(1,'#ffb86000');x.strokeStyle=g;x.lineWidth=4.2;x.stroke();x.lineWidth=1.6;x.stroke();}
      x.restore();
    }
    // All ribbons share a fixed root. Their free ends lag the hips during a bank.
    for(let i=0;i<tailCount;i++){
      const u=i-(tailCount-1)/2,k=Math.abs(u),reach=17+5*s-3*k;
      const drift=sin(t*3.4-u*.6-1.15)*3.6+bank*9, mid9=sin(t*3.4-u*.6-.35)*1.6+bank*3.5;   // P9: the wave starts at the body, the tips come last
      const bend=u*(s===3?7:5)*(1+.65*brake)+drift;
      const base=10+lift*1.1;
      x.beginPath();x.moveTo(0,base);
      x.bezierCurveTo(u*4-4+mid9*.4,base+8,bend-6+mid9,base+reach*.65,bend+drift,base+reach);
      x.bezierCurveTo(bend-2+mid9,base+reach*.72,u*5+5+mid9*.4,base+12,0,base);
      const melt=x.createLinearGradient(0,base+reach,0,base), rim=x.createLinearGradient(0,base+reach,0,base);   // P7: tips melt into fire
      melt.addColorStop(0,hot+'00');melt.addColorStop(.10,hot+'b0');melt.addColorStop(.30,mid);melt.addColorStop(.62,s===1?'#46282f':mid);melt.addColorStop(1,hot);
      rim.addColorStop(0,tip+'00');rim.addColorStop(.25,tip+'c0');rim.addColorStop(1,tip);
      x.fillStyle=melt;x.fill();
      x.strokeStyle=rim;x.lineWidth=.32;x.stroke();   // P1
      if(s===5&&i===3){
        x.beginPath();x.moveTo(1,base);x.quadraticCurveTo(bend-3,base+reach*.6,bend+drift,base+reach);
        x.strokeStyle='#687de7';x.lineWidth=1.25;x.stroke();
      }
      if(s===5)at(bend+drift*.7,base+reach-5,-bend*.018,()=>{
        const on=clamp(1-Math.abs(jewel-i*.38-.5)*2.6);   // P16: lit one after another
        oval(0,0,1.2+on*.35,2.6+on*.5,on>.3?hot:mid,tip,.45);star(0,0,1.3+on*2.6,on>.2?'#ffffff':tip);if(on)shine(0,0,9*on,'#ffd98a',null);
      });
      if(s>1 && !small) shine(bend+drift,base+reach,2.2,hot);
    }
    // Flight feathers have a pointed tip, a curved leading edge and a separate shaft.
    function feather(len,w,color,edge,tipBend=0){
      x.save();x.scale(len,w);
      if(tipBend){   // P8: the free end follows late
        x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(.39,-1,1,-.36+tipBend);x.quadraticCurveTo(.55,.88+tipBend*.3,0,.23);
        x.fillStyle=color;x.fill();x.strokeStyle=edge;x.lineWidth=.024+.03*heat;x.stroke();
      }else shape('M0 0 Q.39 -1 1 -.36 Q.55 .88 0 .23Z',color,edge,.024+.03*heat);
      if(detail)shape('M.07 .09 Q.61 -.06 .94 -.32',null,edge,.021);
      if(detail){x.globalAlpha*=.42+.4*heat;x.beginPath();x.moveTo(.16,-.26);x.quadraticCurveTo(.45,-.62,.86,-.34+tipBend*.8);x.strokeStyle='#fffdf0';x.lineWidth=.035;x.stroke();}   // P2
      x.restore();
    }
    for(const side of [-1,1]){
      const d=side*bank, wrist=flap(phase-.61), up=cos(phase)*(1-glide);
      // Forearm is foreshortened on upstroke. Roll the inner shoulder separately.
      at(0,-5+lift*1.3,-side*(.15+.42*lift+d*.5+brake*.4),()=>{
        const radius=.78+s*.045, fold=.25*Math.max(0,up);
        at(14,-4, .18-.42*wrist+fold+(.6-open*.6)*1.8,()=>{
          const n=small?5:8;
          for(let i=n-1;i>=0;i--){
            const z=i/(n-1), len=(28-10*z+3*sin(z*4))*(1-fold);
            const angle=-.34+1.28*z-.1*flap(phase-.36-z*.4);
            at(4,z*6-3,angle,()=>feather(len,small?8:6.7,z>.52?mid:hot,tip,small?0:-.62*(1-z*.55)*flap(phase-1.25)));
          }
          for(let i=4;i>=0;i--)at(1,i*1.4-4,i*.25-.3,()=>feather(16-i,6,i>2?mid:tip,hot));
        },radius,1);
        // Inner secondaries fill the gap between the elbow and body.
        for(let i=6;i>=0;i--)at(1,i*1.45-4,.13*i-.35,()=>feather(21-i*.9,7,i>3?dark:mid,hot));
        for(let i=3;i>=0;i--)at(0,i*1.5-5,.22*i-.45,()=>feather(18-i,6,i===0?tip:hot,tip));
        shape('M1 -5 Q10 -14 22 -9 Q14 -9 4 1Z',breast);
        if(s>=3)shine(11+7*sin(t*2),-7,4,tip);
      },side*(1-.24*Math.max(0,-d))*(.32+.68*open),.86+.12*lift);
      if(brake>.25 || s===1)at(side*3,8,side*.2,()=>{
        line([0,0,0,3+6*brake,2,5+6*brake],gold,1.3);
        for(let i=-1;i<=1;i++)line([0,3+6*brake,i*2,6+6*brake,i*1.6,7+6*brake],tip,.55);
      });
    }
    if(!small)for(const side of [-1,1]){   // P4: wings sit behind the body
      const g=x.createRadialGradient(side*7,-4,1,side*7,-4,10);g.addColorStop(0,'#08030a8c');g.addColorStop(1,'#08030a00');x.fillStyle=g;x.beginPath();x.ellipse(side*7.5,-3,6,10,0,0,tau);x.fill();
    }
    at(0,1.2*lift,bank*.1,()=>{
      shape('M0 -21 C-3 -10 -14 -12 -6 6 L0 18 L6 6 C13 -12 4 -12 0 -21',breast,dark,.36);
      for(let i=0;i<5;i++)shapeFeather(i);
      function shapeFeather(i){line([-5+i*.55,-5+i*3,0,i*3,5-i*.55,-5+i*3],tip,.6, i%2?mid:hot);}
      const ember=.5+.5*sin(t*1.7+.6*sin(t*.73));   // P6
      if(!small){x.save();x.globalAlpha*=.16+.34*ember;x.globalCompositeOperation='lighter';shine(0,3,9+2*ember,ice?'#58a8ff':'#ff8a2a',null);x.restore();}
      shine(0,-5,5+2*ember,'#ff9921');star(0,-5,2.7+.6*ember,'#fff2a3');
      if(!small){   // P3 moon side, P4 shadow under the head
        const body='M0 -21 C-3 -10 -14 -12 -6 6 L0 18 L6 6 C13 -12 4 -12 0 -21';
        const m=x.createLinearGradient(mx*9,my*14,-mx*9,-my*14);m.addColorStop(0,'#ffe9c83c');m.addColorStop(.38,'#fffaf000');m.addColorStop(.62,'#0a031000');m.addColorStop(1,'#0a031055');shape(body,m);
        const h=x.createRadialGradient(0,-13,2,0,-11,10);h.addColorStop(0,'#0a031078');h.addColorStop(1,'#0a031000');shape(body,h);
      }
    });
    if(!small||s===1){   // P11 sparks after a strong beat, P12 ash, P15 cold slow sparks
      const beatN=Math.floor(phase/tau), keep=ice?4:2;
      if(s>1)for(let b=0;b<keep;b++){
        const born=(beatN-b)*tau, was=(born/tau*.6), at0=o.preview&&age===99?0:was;
        if(!(o.preview&&age===99)&&at0>1.45)continue;   // gliding: no strong beats
        if(at0<0)continue;
        const u=(phase-born)/tau/keep;
        for(const side of [-1,1])for(let j=0;j<(b%2?1:2);j++){
          const r=Math.abs(sin((beatN-b)*12.9+j*7.7+side*3.1))%1, px=side*(37+7*r+u*(5+4*j)), py=-7+u*(26+12*r)+sin(u*7+j)*1.5;
          x.save();x.globalAlpha*=(1-u)*(1-u)*(u<.06?u/.06:1);shine(px,py,(ice?3.4:2.8)*(1-.4*u),ice?'#7fd0ff':hot,ice?'#eaffff':'#fff3c4');x.restore();
        }
      }
      if(s===1)for(let j=0;j<6;j++){
        const u=(t*.42+j*.171)%1, side=j%2?1:-1, r=Math.abs(sin(j*5.3+Math.floor(t*.42+j*.171)*2.1));
        at(side*(12+24*r)+sin(t*1.6+j)*2,-2+u*36,t*(j%2?1.1:-.9)+j,()=>{x.globalAlpha*=.75*sin(u*Math.PI);shape('M-1 -.4 L.3 -.8 L1 .1 L.1 .7Z',j%3?'#8d8790':'#c9b8ae');},1.1,1.1);
      }
    }
    // Stable head and an offset hooked bill, independent of the wing cycle.
    at(bank*2.2,-15,bank*.7,()=>{   // P10: looks into the turn, the wing beat does not move it
      for(let j=0;j<=s;j++)at(-1,-3,-2.8+j*.21+sin(t*3-j*.7)*.13,()=>feather(9+s*1.3-j*.7,3.2,j%2?hot:mid,tip));
      shape('M-5 3 Q-7 -9 3 -9 Q8 -9 7 -4 L3 2 L0 9Z',breast,dark,.38);
      if(!small){const m=x.createLinearGradient(mx*8,my*9,-mx*8,-my*9);m.addColorStop(0,'#ffe9c838');m.addColorStop(.45,'#fffaf000');m.addColorStop(1,'#0a031040');shape('M-5 3 Q-7 -9 3 -9 Q8 -9 7 -4 L3 2 L0 9Z',m);}
      shape('M4 -7 Q10 -12 11 -5 L8 -6 L5 -3Z',gold,dark,.45);
      line([-1,-5,4,-6,2,-4],dark,1,dark);
      oval(2.5,-5,1.1,.88,'#ffbd44');oval(2.9,-5,.45,.58,'#130818');
      const bk=t%8.3, shut=bk<.17?sin(bk/.17*Math.PI):0;   // P5: a rare blink
      if(shut>.15)oval(2.4,-5-.9*(1-shut),1.7,1.25*shut,hot,dark,.3);
      else if(!small){star(2,-5.5,.62+.14*sin(t*2.3),'white');oval(3.15,-4.75,.14,.14,'#ffffffb0');}
      if(s>2)shine(-5,-9,2.6,ice?'#81bfff':'#ffce55');
    });
  };

  function shuttle({shape,gold,silver,shine},heat){
    shape('M0 -24 L4 -4 L8 9 L4 14 L0 10 L-4 14 L-8 9 L-4 -4Z',silver,gold,.8);
    shape('M0 -14 L2 1 L0 8 L-2 1Z','#132846',gold,.65);
    shine(0,12,heat,'#fcba42');
  }
  P.my_sovereign=function(p){
    const {s,t,o,at,shape,metal,shine,line,star,clamp,gold,silver,sin}=p;
    const f=clamp(o.fl??.65),d=1-(o.fin??0),b=o.bank||0;
    for(const side of [-1,1])at(0,0,0,()=>{
      if(s>=3)at(5,-12,.38*f+.2*(1-d),()=>{
        for(let j=2;j>=0;j--)at(0,j*4,.16*j,()=>{
          shape('M0 0 L9 6 L25 24 L31 38 L10 29 L0 20Z',silver,gold,1.4);
          line([1,8,13,18,27,34],gold,1.6);
        });
      });
      if(s>=2){
        at(9,12,-.16,()=>shuttle(p,7*f),.63,.8);
        line([2,-16,10,0,10,16],gold,1.1);
      }
      if(s>=4)at(10+23*d-side*b*4,10+d*(7+5*sin(t*2+side)+side*b*12),side*b*.4,()=>shuttle(p,7),.46,.46);
    },side,1);
    at(0,-6,0,()=>shuttle(p,10*f),1.45,1.48);
    if(s>=4)for(const d of [-1,1])at(0,0,0,()=>{
      shape('M7 -19 L18 -5 L21 23 L11 26Z','#182549',gold,1.6);
      for(let i=0;i<4;i++)line([12,i*5,17,i*5+1],'#c5eeff',1.6);
      if(s===5)at(22,-13+sin(t+d)*3,.3,()=>shuttle(p,5),.36,.5);
    },d,1);
    if(s===5)at(0,3+sin(t*2),0,()=>{
      shape('M-10 2 L-12 -9 L-4 -4 L0 -16 L4 -4 L12 -9 L10 2 L0 5Z',gold,'#fff3bd',.8);
      star(0,-4,4,'#4acedf');shine(0,-41,6,'#faaf45');
    });
  };
  P.my_weaver=function(p) {
    const {x,s,t,o,at,shape,line,oval,star,shine,silver,sin,cos}=p;
    const span=s<3?6:(s===5?37:s===4?32:22)*(1-.68*(o.fin||0)), slack=(1-(o.fl||.5))*7;
    for(const side of [-1,1])at(0,0,0,()=>{
      const end=7+side*(o.bank||0)*13+sin(t*2+side)*3;
      if(s>=3){
        if(s>=4){
          line([2,16,span*.66,27+end*.4,span,end],silver,3);
          oval(span*.66,27+end*.4,4,4,'#174274',silver,1.5);
          if(s===5)line([0,-25,12,-8,23,-16,span,end,11,18,0,10],'#fff1c4',1.3);
        }
        if(s===5)line([0,-34,span,end,0,29],'#a7dfff',.65,'#5c99fb30');
        for(let j=0;j<(s===5?9:3);j++){
          const y=-28+j*(s===5?7:24);
          x.beginPath(); x.moveTo(0,y); x.quadraticCurveTo(span*.5,y+slack,span,end); x.strokeStyle='#96d9ffc0';x.lineWidth=.5;x.stroke();
          if(s>=4 && j%3===0)star(span*.5,y*.75+slack*.5+end*.25,2,'#efffff');
        }
        at(span,end,.19,()=>shuttle(p,5),.55,.68);
      }
      if(s>=2)at(6,16,t*2,()=>{oval(0,0,5,5,'#182345',silver,1);line([-4,0,4,0],'#b2efff',1);});
    },side,1);
    shape('M0 -43 Q13 0 0 30 Q-13 0 0 -43',silver,'#b3e6ff',1);
    shape('M0 -30 L3 1 L0 19 L-3 1Z','#174274');shine(0,8,7,'#86eaff');
  };
  P.my_eclipse=function({s,t,o,at,oval,shape,shine,silver,gold,star,clamp,sin}){
    const f=clamp(o.fl??.65),phase=o.totality??(s===5?.55+.45*sin(t*1.2):f);
    for(const side of [-1,1])at(0,-4,0,()=>{
      if(s>=4)at(0,0,0,()=>{
        shape('M2 -35 Q43 -28 43 18 L31 6 Q32 -13 2 -35',silver,'#bccdfa',1);
        if(s===5)shape('M38 12 Q26 40 3 40 Q28 27 31 6Z',silver);
      });
      if(s>=3)at(s>=4?7:0,0,s>=4?.25*f:0,()=>{
        shape('M0 -25 Q12 0 45 19 Q25 16 29 29 Q8 19 0 34Z',side<0?gold:silver,'#dde5ff',1);
        for(let j=0;j<4;j++)at(0,0,j*.23,()=>shape('M3 -4 Q19 14 36 17 Q15 17 3 6Z',side<0?'#682f13':'#273454',null));
      });
    },side,1);
    shape('M0 -40 Q6 -5 19 29 L0 21 L-19 29 Q-6 -5 0 -40','#10131f',silver,1.4);
    if(s===1){shape('M0 -16 L3 15 L0 7 L-3 15Z',gold);return;}
    shine(0,0,23,'#efae53');oval(0,0,12,12,'#ffd477');
    oval(8*(1-phase),-1,11.6,11.6,'#070814',s===5?'#fffeef':silver,.8);
    if(s===5){
      oval(0,0,21,21,'#050515','#e6dbff',1.4);
      shape('M-19 -8 Q-3 -40 24 1 Q11 -22 -19 -8','#faf5ff');star(-19,2,4+2*phase,'white');
    }
  };
  const L=W.hubR351l;
  L.stages.rk_eclipse=['Sun Pin: a reactor inside a folded lance.','Daybreak: collectors open from the keel.','Twin Horizons: a horned prow and overlapping scales.','Solar Shears: a segmented dragon extends its spars.','Crown of Day: a living solar engine banks, exhales and folds its wings.'];
  P.rk_eclipse=function({s,t,o,at,pair,gold,metal,shine,star,sin,cos,clamp,oval,ball,shape,line,small}){
    const bank=o.bank||0,age=o.age??99,land=clamp(o.fin||0),fast=clamp(((o.fl??.58)-.72)*3);
    const beat=sin((age===99?t:age)*9)*(age<1.25?1:.33),heat=clamp(1-Math.abs(age-.48)*3);
    const ember=metal(0,-22,'#fffab2','#ffb330','#dc3611','#621e2c');
    if(s>1)pair(d=>at(4,-8,.12+land*.91+fast*.47+beat*.18+d*bank*.32,()=>{
      if(s<4)shape('M1 -21 Q26 -6 15 29 L9 15 Q17 -7 1 -21',gold,'#ffe7a1',1);
      else {
        const f=s===5?1:.73;
        at(0,0,0,()=>{
          shape('M0 9 L15 -11 L43 -21 Q33 -6 39 7 Q25 1 25 21 Q14 11 10 29Z',ember,gold,1.6);
          for(const [i,j] of [[43,-21],[39,7],[25,21],[10,29]])line([2,9,15,-11,i,j],gold,1.8);
          shape('M0 10 L13 -15 L44 -23 L17 -8 L4 18Z','#432039',gold,1.4);
          ball(15,-11,4,'#ffa023','#602316');
          if(s===5){line([14,-13,21,-22,20,-13],gold,2);star(13+sin(t*3)*6,-10,4,'#fffcc8');}
        },f*(1-d*bank*.23),f);
      }
    }));
    if(s>=4){
      const count=s===4?8:small?9:15;
      for(let j=count-1;j>=0;j--){
        const u=j/(count-1),a=(t*3-5*u),curl=land*u*2.1;
        at(6*u*sin(a)-bank*u*19+21*sin(curl),7+35*u*cos(curl),.29*u*sin(a-1)+bank*u+curl,()=>{
          shape('M-8 -6 L0 -8 L8 -6 L7 1 L0 7 L-7 1Z','#40132b',gold,1.4);
          shape('M0 -6 L5 -2 L0 5 L-5 -2Z',ember);
          if(j===count-1)shape('M-6 0 L0 21 L6 0 L0 6Z',gold);
        },1-.7*u,1-.55*u);
      }
    }
    shape('M0 -43 L10 -8 L7 21 L0 29 L-7 21 L-10 -8Z','#381427',gold,2);
    if(s>=3){
      for(let j=0;j<4;j++)at(0,j*6-15,0,()=>shape('M-10 -4 L0 1 L10 -4 L7 3 L0 7 L-7 3Z',gold));
      at(bank*8,-25,bank*.52+sin(t*2)*.08,()=>{
        pair(()=>{shape('M3 -6 L16 10 L11 7 L10 13 L3 5Z',gold);
          if(s>=4)shape('M4 1 Q12 11 21 7 Q13 16 4 6',ember);
          if(s===5)line([3,-12,15,-14+sin(t*4)*2,21,-7,23,3+cos(t*4)*3],'#fff495',1.3);
        });
        shape('M-4 -15 L0 -18 L5 -15 L10 1 L0 8 L-10 1Z',gold,'#ffdfa2');
        pair(()=>shape('M1 -7 L8 -4 L4 -2Z','#42182b'));
        star(0,0,4,'#fffed4');
        if(s===5&&heat>0)at(0,-16,0,()=>shape('M-3 0 L-5 -10 L0 -20 L5 -10 L3 0Z',ember),1,heat);
      });
    }
    ball(0,3,6+s,'#ffbe36','#ab211d');shine(0,3,7+heat*8,'#ffb124');
    if(s===5)pair(()=>at(8,13,.28+land*.65,()=>shape('M-3 0 L3 -6 L8 4 L5 12 L4 5 L1 13 L1 6Z',gold)));
  };
  L.stages.rk_sail=['Voyager: folded foil on a brass keel.','Twin masts: two tensioned triangular sails.','Regatta: four sails and a working compass.'];
  P.rk_sail=function({s,t,o,pair,at,line,gold,shape,oval,gear,metal,clamp,sin}){
    const open=clamp((o.age??99)*1.45)*(1-.82*(o.fin||0));
    const foil=metal(-26,4,'#833716','#ffd771','#fffee0','#b85e19');
    pair(d=>at(3,0,(o.bank||0)*d*.14,()=>{
      const pieces=s===3?2:1;
      for(let j=0;j<pieces;j++)at(0,j*36-9*(s===3?1:0),0,()=>{
        const tip=sin(t*3+d)*3+7*d*(o.bank||0);
        line([0,-26,41,7+tip,0,27],gold,1.2);
        shape('M0 -26 Q14 -8 40 6 Q22 12 0 25 Q6 -2 0 -26',foil,'#fff0a6',1.3);
        for(let k=1;k<5;k++)line([0,-26+10*k,14,-13+6*k,40,6],'#85441588',1);
        oval(40,6,2,2,gold);
      },s===1?.19:.14+open*(.84-j*.21),s===3?.65:1);
    }));
    shape('M0 -43 L7 -15 L6 29 L0 38 L-6 29 L-7 -15Z','#603d3e',gold,2);
    gear(0,0,s===3?10:5,t,gold);if(s===3)at(0,0,-t*.7,()=>shape('M0 -9 L3 0 L0 9 L-3 0Z','#ff6251'));
  };
  L.stages.rk_aurora=['Ice keel: bioluminescent cockpit.','Ray: folding dorsal fins catch the current.','Northern spirit: flexible wings trail a polar curtain.'];
  P.rk_aurora=function({s,t,o,at,pair,metal,shape,line,oval,shine,sin}){
    const shell=metal(-12,-24,'#b9f8ff','#415ea2','#172150','#7035a6');
    const f=sin(t*3),bank=o.bank||0;
    line([0,7,3,24,bank*8+f*4,36,7*sin(t*3-1),48],'#56ffe1',2);
    pair(d=>at(0,-6,.17*f+d*bank*.29,()=>{
      if(s>=2){
        shape('M3 0 Q20 -2 44 -17 C50 9 31 10 22 24 Q16 33 3 30Z',shell,'#80ffe8',1.3);
        shape('M5 3 Q30 0 42 -12 Q37 4 15 8 L6 24Z','#5ee7fc66');
        line([6,2,22,6,40,-7],'#9dfcfc',1.2);
        if(s===3)for(let k=0;k<3;k++){
          const a=30-k*6,b=sin(t*4+k)*6;
          line([a,13+k*5,a+b,25+k*4,a-b,36+k*3],['#78ffbf97','#54dfff89','#c485ff82'][k],5);
        }
      }
    },(s===2?.61:.98)*(1-.52*(o.fin||0)-bank*d*.2),1));
    shape('M-12 -29 Q0 -39 12 -29 Q21 -4 0 26 Q-21 -4 -12 -29',shell,'#8cfff8',1.6);
    pair(()=>shape('M4 -26 Q9 -44 19 -38 Q8 -39 10 -18Z','#8bffe9'));
    oval(0,-18,6,10,'#122040','#7affd4',1.5);shine(0,1,9,'#48ffd4');
  };
})(window);
