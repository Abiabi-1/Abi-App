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
    // All ribbons share a fixed root. Their free ends lag the hips during a bank.
    for(let i=0;i<tailCount;i++){
      const u=i-(tailCount-1)/2,k=Math.abs(u),reach=17+5*s-3*k;
      const drift=sin(t*3.4-u*.6)*3+bank*9;
      const bend=u*(s===3?7:5)*(1+.65*brake)+drift;
      const base=10+lift*1.1;
      x.beginPath();x.moveTo(0,base);
      x.bezierCurveTo(u*4-4,base+8,bend-6,base+reach*.65,bend+drift,base+reach);
      x.bezierCurveTo(bend-2,base+reach*.72,u*5+5,base+12,0,base);
      x.fillStyle=metal(0,base+8+reach,dark,mid,hot,tip);x.fill();
      x.strokeStyle=tip;x.lineWidth=.46;x.stroke();
      if(s===5&&i===3){
        x.beginPath();x.moveTo(1,base);x.quadraticCurveTo(bend-3,base+reach*.6,bend+drift,base+reach);
        x.strokeStyle='#687de7';x.lineWidth=1.25;x.stroke();
      }
      if(s===5)at(bend+drift*.7,base+reach-5,-bend*.018,()=>{
        oval(0,0,1.2,2.6,mid,tip,.45);star(0,0,1.3,tip);
      });
      if(s>1 && !small) shine(bend+drift,base+reach,2.2,hot);
    }
    // Flight feathers have a pointed tip, a curved leading edge and a separate shaft.
    function feather(len,w,color,edge){
      x.save();x.scale(len,w);
      shape('M0 0 Q.39 -1 1 -.36 Q.55 .88 0 .23Z',color,edge,.029);
      if(detail)shape('M.07 .09 Q.61 -.06 .94 -.32',null,edge,.021);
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
            at(4,z*6-3,angle,()=>feather(len,small?8:6.7,z>.52?mid:hot,tip));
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
    at(0,1.2*lift,bank*.1,()=>{
      shape('M0 -21 C-3 -10 -14 -12 -6 6 L0 18 L6 6 C13 -12 4 -12 0 -21',breast,dark,.6);
      for(let i=0;i<5;i++)shapeFeather(i);
      function shapeFeather(i){line([-5+i*.55,-5+i*3,0,i*3,5-i*.55,-5+i*3],tip,.6, i%2?mid:hot);}
      shine(0,-5,6,'#ff9921');star(0,-5,3,'#fff2a3');
    });
    // Stable head and an offset hooked bill, independent of the wing cycle.
    at(0,-15,bank*.45,()=>{
      for(let j=0;j<=s;j++)at(-1,-3,-2.8+j*.21+sin(t*3-j*.7)*.13,()=>feather(9+s*1.3-j*.7,3.2,j%2?hot:mid,tip));
      shape('M-5 3 Q-7 -9 3 -9 Q8 -9 7 -4 L3 2 L0 9Z',breast,dark,.6);
      shape('M4 -7 Q10 -12 11 -5 L8 -6 L5 -3Z',gold,dark,.65);
      line([-1,-5,4,-6,2,-4],dark,1,dark);
      oval(2.5,-5,1.1,.88,'#ffbd44');oval(2.9,-5,.45,.58,'#130818');
      if(!small)star(2,-5.5,.58,'white');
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
    if(s===5)at(0,3+sin(t*2),0,()=>{
      shape('M-10 2 L-12 -9 L-4 -4 L0 -16 L4 -4 L12 -9 L10 2 L0 5Z',gold,'#fff3bd',.8);
      star(0,-4,4,'#4acedf');shine(0,-41,6,'#faaf45');
    });
  };
  P.my_weaver=function(p) {
    const {x,s,t,o,at,shape,line,oval,star,shine,silver,sin,cos}=p;
    const span=s<3?6:(s===5?37:22)*(1-.68*(o.fin||0)), slack=(1-(o.fl||.5))*7;
    for(const side of [-1,1])at(0,0,0,()=>{
      const end=7+side*(o.bank||0)*13+sin(t*2+side)*3;
      if(s>=3){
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
      if(s>=3)at(0,0,s>=4?.25*f:0,()=>{
        shape('M0 -25 Q12 0 45 19 Q25 16 29 29 Q8 19 0 34Z',side<0?gold:silver,'#dde5ff',1);
        for(let j=0;j<4;j++)at(0,0,j*.23,()=>shape('M3 -4 Q19 14 36 17 Q15 17 3 6Z',side<0?'#682f13':'#273454',null));
      });
    },side,1);
    shape('M0 -40 Q6 -5 19 29 L0 21 L-19 29 Q-6 -5 0 -40','#10131f',silver,1.4);
    if(s===1){shape('M0 -16 L3 15 L0 7 L-3 15Z',gold);return;}
    shine(0,0,23,'#efae53');oval(0,0,12,12,'#ffd477');
    oval(8*(1-phase),-1,11.6,11.6,'#070814',s===5?'#fffeef':silver,.8);
    if(s===5)star(-11,2,4+2*phase,'white');
  };
  P.rk_eclipse=function(p){
    const {s,t,at,o,shape,gold,shine,star,sin}=p;
    for(const side of [-1,1])if(s>=3 || s===2&&side===-1)at(side*(6+s*2),s>=4?side*7*(o.fin||0):0,side*(o.bank||0)*.23,()=>{
      shape('M0 -33 Q33 0 0 33 Q20 0 0 -33',gold,'#ffb955',.75);
      if(s>=4)shape('M2 -30 Q18 -15 17 0 L30 -14 Q19 8 3 26 Q18 0 2 -30',gold,'#ffce59',.7);
      if(s===5){shine(13,sin(t*3)*14,10,'#ff7816');star(24,-11,6,'#fff2be');}
    },side,1);
    shape('M0 -46 Q13 -3 6 30 L0 24 L-6 30 Q-13 -3 0 -46',gold,'#fff0ce',1);
    shape('M0 -35 L4 11 L0 21 L-4 11Z','#391811',gold,1);star(0,-8,5,'#ffb742');
    if(s===5 && o.fin>.3)shine(0,28,19*o.fin,'#ffa43a');
  };
  for (const id of ['rk_sail','rk_aurora']) P[id]=function(p) {
    const {s,t,at,line,shape,silver,gold,sin}=p;
    for(const side of [-1,1])at(0,0,0,()=>{
      if(s>1)line([1,-15,14*s,20,1,16],silver,1.5,s===3?(id==='rk_sail'?gold:'#39e3c687'):'#52698b');
      if(s===3)for(let j=1;j<6;j++)line([0,-15,7*j,19],id==='rk_sail'?'#653012':'#9cffe9',.65);
      if(s===3 && id==='rk_aurora')line([22,19,24+sin(t*5)*3,30,17,42],'#69ffd998',4);
    },side,1);
    at(0,-4,0,()=>shuttle(p,8),1.1,1.5);
    if(id==='rk_aurora')shape('M0 -36 L4 10 L0 24 L-4 10Z','#61fff3');
  };
})(window);
