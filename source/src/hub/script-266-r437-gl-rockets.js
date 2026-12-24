// ===== Round 437: Mythic and Legendary rockets in 3D (items 28-32, 64-69). Nose = +y. FL = engine power, FN = landing fold, BK = bank.
(function () {
  if (!window.hubGL) return;
  const SH = `
vec3 shp(vec3 p){p.y-=.02*sin(T*1.7);p.yz*=ro(.30);p.xz*=ro(BK*2.4+.16*sin(T*.8));return p;}
float opn(){return mix(.55,1.,sat(FL*1.6))*(1.-.6*FN);}
float eng(vec3 p,float r,float h){return max(abs(length(p.xz)-r+.35*r*sat(p.y/h+.2))-.16*r,abs(p.y)-h);}
// lathe body: max radius r, from y=a (tail) to y=b (nose), fat point at m
float bod(vec3 p,float r,float a,float b,float m){float t=p.y>m?sat((p.y-m)/(b-m)):sat((m-p.y)/(m-a));float k=p.y>m?r*sqrt(max(1.-t*t,0.)):r*(1.-.45*t*t);k=p.y>m?r*(1.-pow(t,2.1)):k;return max(length(p.xz)-k,max(a-p.y,p.y-b))*.72;}
// swept wing plate: root at origin along +x, l span, c chord, sw sweep back
float wing(vec3 p,float l,float c,float sw,float th){float t=sat(p.x/l);p.y+=sw*t*l;float k=c*(1.-.82*t);return max(max(abs(p.z)-th*(1.2-t)*(1.-.8*sat(abs(p.y)/k)),abs(p.y)-k),max(-p.x-.02,p.x-l))*.62;}
`;
  // feathered bird, shared by Phoenix, Ember Phoenix, Winged Court and the silver swallow
  const BIRD = `
vec2 bird(vec3 p,float n,float fl,float sp,float tl,float wd){vec2 r=vec2(9,20);vec3 a=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,-.02,0),vec3(.15,.36,.15));d=U(d,ell(p-vec3(0,.36,.05),vec3(.085,.17,.09)),.10);float h=ell(p-vec3(0,.52,.09),vec3(.085,.10,.085));d=U(d,h,.05);A(r,d,20.);
 A(r,cap(p,vec3(0,.60,.10),vec3(0,.725,.13),.036,.004),24.);A(r,sph(a-vec3(.055,.55,.145),.017),25.);
 for(int i=0;i<3;i++){float f=float(i)-1.;vec3 b=p-vec3(0,.56,.02);b.xy*=ro(f*.45);b.yz*=ro(-.55);A(r,leaf(b,.24,.022,.007,-.3),22.);}
 vec3 w=a-vec3(.09,.16,.02);w.xz*=ro(fl);
 float bend=w.x;w.z-=.22*fl*bend*bend;
 for(int i=0;i<9;i++){float f=float(i);if(f>=n)break;float u=f/(n-1.);vec3 o=vec3(mix(.40,.02,u)*sp,mix(.20,.05,u),-.012*f);float an=mix(1.18,2.75,u);vec3 b=w-o;b.xy*=ro(an);float l=mix(.72,.40,u)*sp;A(r,leaf(b,l,wd*(1.+.15*sin(f*2.)),.010,.05),21.+.01*f);}
 for(int i=0;i<5;i++){float f=float(i),u=f/4.;vec3 b=w-vec3(mix(.44,.04,u)*sp,mix(.23,.10,u),.03);b.xy*=ro(mix(1.25,2.6,u));A(r,leaf(b,.30*sp,wd*.85,.012,.05),22.);}
 A(r,cap(w,vec3(0),vec3(.42*sp,.20,0),.060,.035),20.);
 for(int i=0;i<4;i++){float f=float(i);vec3 b=a-vec3(.02,-.28,-.01*f);b.xy*=ro(PI-.10-.17*f-.05*sin(T*2.2+f));b.x+=.05*sin(b.y*5.-T*3.+f)*sat(b.y);float l=tl*(1.-.13*f);A(r,leaf(b,l,.055,.009,.08*sin(T*1.5+f)),23.+.01*f);}
 return r;}
`;
  hubGL.add({
    my_sovereign: { slot: 'liv', sf: '.85', br: '1.4', fn: SH + `float fea(vec3 k,float L1,float w){float t=sat(k.x/L1);k.y+=.16*t*t*L1;return bx(k-vec3(L1*.5,0,0),vec3(L1*.5,max(w*(1.-t*t*.96),.003),.012+.02*(1.-t)),.005)*.6;}
vec2 mini(vec3 p,float s){vec2 r=vec2(9,20);p/=s;A(r,bod(p,.16,-.6,.9,-.1),20.);vec3 a=vec3(abs(p.x),p.yz);A(r,wing(a-vec3(.1,-.2,0),.5,.22,.7,.05),23.);A(r,eng(p-vec3(0,-.66,0),.12,.12),1.);r.x*=s;return r;}`,
      map: `vec2 map(vec3 p){vec3 e0=p;p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float op=opn();float lg=1.+.0*G5;
 float hull=bod(p,.155,-.70,1.02,-.05);hull=U(hull,ell(p-vec3(0,-.30,0),vec3(.215+.03*G5,.48,.17)),.10);A(r,hull,20.);
 A(r,ell(p-vec3(0,.30,.105),vec3(.062,.23,.075)),21.);A(r,max(hull-.006,-(p.y-.80)),1.);
 for(int i=0;i<3;i++){float f=float(i);A(r,max(abs(hull-.008)-.012,abs(p.y-.62+.50*f+.35*q.x)-.018),1.);}
 if(G2>.01){A(r,bx(p-vec3(0,-.36,.185),vec3(.010,.34,.028)*G2,.012),1.);A(r,bx(q-vec3(.215,-.38,0),vec3(.012,.26,.03)*G2,.008),1.);}
 float wn=mix(2.,6.,G3);for(int i=0;i<6;i++){float f=float(i);if(f>=wn)break;vec3 k=q-vec3(.13+.012*f,-.12-.075*f,.03-.022*f);k.xy*=ro(mix(1.15,-(.52-.25*f),mix(.0,op,mix(.25,1.,G3))));k.xz*=ro(.14);float LL=mix(.40,.94-.085*f,G3)*mix(.6,1.,G2);A(r,fea(k,LL,.058),mod(f,2.)<.5?23.:22.);vec3 g=k;float t=sat(g.x/LL);g.y+=.16*t*t*LL-.058*(1.-t*t*.96);A(r,bx(g-vec3(LL*.5,0,0),vec3(LL*.5,.006,.020*(1.2-t)),.004)*.6,G5>.5?24.:1.);}
 if(G5>.01){for(int i=0;i<3;i++){float f=float(i);vec3 k=q-vec3(.055*f,-.10,.21-.02*f);k.xy*=ro(.32*f);A(r,ell(k-vec3(0,.12,0),vec3(.022,.13-.02*f,.018)*G5),1.);}A(r,sph(p-vec3(0,-.11,.225),.045*G5),24.);}
 A(r,eng(q-vec3(.15,-.80,0),.066,.12),1.);A(r,eng(p-vec3(0,-.84,0),.10,.15),1.);A(r,min(cyl(q-vec3(.15,-.84,0),.05,.02),cyl(p-vec3(0,-.90,0),.08,.02)),25.);
 if(G4>.01){float tt=mod(T,46.),ci=tt<6.?tt*1.047*G5:0.;vec3 k=e0;vec3 m=vec3(abs(k.x),k.yz);if(ci>0.){k.xz*=ro(ci);m=vec3(abs(k.x),k.yz);}A(r,1.*mini(m-vec3(.98,-.18+.04*sin(T*1.3),0),.24*G4).x,23.);if(G5>.01)A(r,mini(m-vec3(.72,-.72+.04*sin(T*1.1+1.),.0),.19*G5).x,23.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<20.5){M=Mt(vec3(.86,.84,.80),.25,.16,vec3(0),0.,vec3(1));float l=smoothstep(.010,.0,abs(fract(q.y*4.)-.5)*.25)+smoothstep(.006,.0,abs(abs(q.x)-.07))*step(q.y,.05);M.c*=1.-.5*sat(l);M.c*=.92+.12*ns(q*vec3(30.,90.,30.));}
 else if(m<21.5)M=Mt(vec3(.01,.05,.14),0.,.03,vec3(.02,.16,.40)*smoothstep(.05,.5,q.y),0.,vec3(1));
 else if(m<22.5)M=Mt(vec3(.04,.10,.38),.7,.2,vec3(0),0.,vec3(1));else if(m<23.5)M=Mt(vec3(.92,.91,.90),.45,.16,vec3(0),0.,vec3(1));
 else if(m<24.5)M=Mt(vec3(1),0.,.2,vec3(2.4,1.6,.7),0.,vec3(1));else M=Mt(vec3(0),0.,1.,vec3(3.2,2.4,1.3)*(.3+FL),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){vec2 b=vec2(.15*cos(BK*2.4),0);r=jet(r,u,vec2(0,-.98),.085,.35+.75*FL,vec3(1.6,1.4,1.),vec3(1.2,.55,.08));r=jet(r,u,vec2(b.x,-.90),.052,.2+.55*FL,vec3(1.6,1.4,1.),vec3(1.2,.55,.08));r=jet(r,u,vec2(-b.x,-.90),.052,.2+.55*FL,vec3(1.6,1.4,1.),vec3(1.2,.55,.08));if(G4>0.){r=jet(r,u,vec2(.98,-.37),.03,.1+.2*FL,vec3(1.5),vec3(1.,.5,.1));r=jet(r,u,vec2(-.98,-.37),.03,.1+.2*FL,vec3(1.5),vec3(1.,.5,.1));}return r;}` },
    my_weaver: { slot: 'liv', sf: '.85', br: '1.4', fn: SH, map: `vec2 map(vec3 p){vec3 e0=p;p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);
 float d=bod(p,.115,-.78,1.05,-.1);float ey=length((p-vec3(0,.12,0)).xy*vec2(1.,.36))-.050;d=max(d,-max(ey,abs(p.z)-.5));A(r,d,2.);A(r,max(abs(ey)-.014,abs(p.z)-.115)*.7,1.);glow(max(ey,abs(p.z)-.02),vec3(.35,.8,1.4),.010);A(r,max(ey+.012,abs(p.z)-.01)*.7,21.);
 for(int i=0;i<2;i++){float f=float(i);A(r,max(abs(d-.004)-.008,abs(p.y+.40+.2*f)-.012),1.);}
 if(G2>.01){vec3 b=p-vec3(0,-.42,0);b.xz*=ro(T*2.);float s=ring(b,.205,.018,.05*G2);A(r,s,1.);vec3 t=b;t.y=mod(t.y+.013,.026)-.013;A(r,max(tor(t,.17,.011),abs(b.y)-.10)*.8+(1.-G2),22.);vec2 k=pr(b.xz,5.);A(r,bx(vec3(k.x-.14,b.y,k.y),vec3(.07,.012,.008),.004)+(1.-G2),2.);}
 if(G3>.01)for(int i=0;i<3;i++){float f=float(i);vec3 o=i==0?vec3(0,-.78,.30):vec3((f*2.-3.)*.62*opn(),-.30+.05*sin(T*1.4+f*2.),.05);vec3 b=p-o;b.xy*=ro((i==0?0.:(f*2.-3.))*.28);A(r,ell(b,vec3(.045,.22,.045)*G3),2.);A(r,max(abs(length(b.xz)-.052*G3)-.008,abs(b.y+.03)-.03),1.);A(r,sph(b-vec3(0,-.20,0),.022*G3),21.);if(i>0&&G4>.0)A(r,cap(p,vec3(0,-.42,0),o,.010,.008),1.);}
 A(r,eng(p-vec3(0,-.84,0),.075,.10),1.);
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<21.5)M=Mt(vec3(0),0.,1.,vec3(1.1,2.0,3.0)*(.8+.3*sin(T*3.)),0.,vec3(1));else M=Mt(vec3(.3,.6,1.),.3,.25,vec3(.18,.5,1.1),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){float k=1.-r.a;float y=-(u.y+.35);if(G3>0.&&y>0.){vec3 c=vec3(0);float w=.60*(1.+.25*y);
 for(int i=0;i<7;i++){float f=float(i)-3.;if(G4<.01&&abs(f)!=3.&&f!=0.)continue;float x=f/3.*w+.06*sin(y*6.-T*4.+f*1.3)*(.2+y)-BK*y*y*.7;float dd=abs(u.x-x);c+=vec3(.45,.85,1.5)*(smoothstep(.011,.0,dd)+.16*smoothstep(.05,.0,dd));}
 if(G4>0.){float yy=y*7.-T*1.2;float dg=abs(fract(yy+u.x*3.5/w)-.5),d2=abs(fract(yy-u.x*3.5/w)-.5);float in_=smoothstep(w+.02,w-.02,abs(u.x+BK*y*y*.7));c+=vec3(.35,.7,1.4)*(smoothstep(.06,.0,dg)+smoothstep(.06,.0,d2))*.35*in_*G4;}
 if(G5>0.){float in_=smoothstep(w+.05,w-.1,abs(u.x+BK*y*y*.7));float fold=.5+.5*sin(u.x*14.+sin(y*5.-T*2.5)*1.6);c+=mix(vec3(.10,.25,.9),vec3(.6,.35,1.2),fold)*in_*(.20+.30*fold)*G5;vec2 g=vec2(u.x*6.,y*6.-T*1.0);vec2 ce=floor(g);float h=h3(vec3(ce,1.));vec2 fr=fract(g)-.5;c+=vec3(1.5,1.4,1.2)*step(.72,h)*exp(-dot(fr,fr)*90.)*in_*G5;}
 r.rgb+=c*k*smoothstep(1.55,.5,y)*smoothstep(0.,.18,y);}
 r=jet(r,u,vec2(0,-.94),.065,.25+.75*FL,vec3(1.3,1.6,1.9),vec3(.12,.45,1.4));return r;}` },
    my_eclipse: { slot: 'liv', sf: '.8', br: '1.45', fn: SH, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float op=opn();
 float d=bx(vec3(q.x,p.y,p.z),vec3(.0),.0);float hw=.27*(1.-sat((p.y+.75)/1.80))+.012;d=max(max(abs(p.z)-.11*(1.-q.x/(hw+.02))-.012,q.x-hw),max(-p.y-.75-.35*q.x,p.y-1.05))*.55;A(r,d,20.);
 A(r,max(max(abs(q.x-hw)-.010,abs(p.z)-.022),abs(p.y-.14)-.88)*.6,21.);
 if(G2>.01){float R1=mix(.21,.44,G5)*G2;vec3 c=p-vec3(0,-.08,.10+.10*G5);A(r,max(length(c.xy)-R1,abs(c.z+.02)-.02),22.);float sh=.10*(1.-G5)*sin(T*.5);vec3 k=c-vec3(sh,sh*.4,.05);A(r,ell(k,vec3(R1*.985,R1*.985,.06)),23.);A(r,max(abs(length(c.xy)-R1-.035)-.018,abs(c.z)-.035),2.);}
 if(G3>.01)for(int i=0;i<4;i++){float f=float(i);vec3 k=q-vec3(.16,-.02-.13*f,-.02*f);k.xy*=ro(mix(1.2,.05+.22*f,op));A(r,wing(k,(.88-.12*f)*G3,.12,-.32+.20*f,.045),p.x>0.?24.:25.);}
 if(G4>.01){vec3 c=p-vec3(0,-.08,-.10);float a=atan(c.y,c.x);float h=ring(c.xzy,.98,.055*G4*(.35+.65*sat(sin(a)*.5+.5)),.022);h=max(h,-c.y-.42);A(r,h*.8,26.);}
 A(r,eng(q-vec3(.13,-.84,0),.06,.09),3.);A(r,cyl(q-vec3(.13,-.88,0),.045,.012),21.);
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){M=Mt(vec3(.018,.018,.026),.55,.28,vec3(0),0.,vec3(1));}else if(m<21.5)M=Mt(vec3(.2,.08,.02),0.,.4,vec3(2.3,.95,.22)*(.6+.8*FL),0.,vec3(1));
 else if(m<22.5)M=Mt(vec3(0),0.,1.,vec3(4.,2.4,.9),0.,vec3(1));else if(m<23.5){M=Mt(vec3(.004),0.,.35,vec3(0),0.,vec3(1));}
 else if(m<24.5)M=Mt(vec3(1.,.62,.24),1.,.2,vec3(.10,.04,0),0.,vec3(1));else if(m<25.5)M=Mt(vec3(.80,.86,1.),1.,.18,vec3(0,.01,.05),0.,vec3(1));else M=Mt(vec3(.88,.92,1.),1.,.22,vec3(.10,.12,.2),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){if(G2>0.){vec2 c=u-vec2(0,-.10);float d=length(c),R1=mix(.21,.44,G5),a=atan(c.y,c.x);float e=max(0.,d-R1);float ray=.35+1.1*pow(ns(vec3(cos(a)*3.,sin(a)*3.,T*.25)),2.)+.5*G5*ns(vec3(cos(a)*9.,sin(a)*9.,T*.3-e*3.));vec3 co=mix(vec3(1.5,.75,.22),vec3(1.3,1.25,1.4),G5);float k=exp(-e*mix(16.,7.,G5))*step(R1*.96,d);r.rgb+=co*k*ray*(.7+.8*G5+.5*FL)*G2;if(G5>0.){float t=mod(T,46.);float br=.35+.65*smoothstep(4.,0.,abs(t-4.));vec2 b=vec2(cos(.9),sin(.9))*R1;r.rgb+=stars4(c-b,.42)*vec3(1.2,1.1,1.)*br*G5;}}
 r=jet(r,u,vec2(.13,-.95),.050,.25+.7*FL,vec3(1.8,1.5,1.1),vec3(1.1,.35,.05));r=jet(r,u,vec2(-.13,-.95),.050,.25+.7*FL,vec3(1.8,1.5,1.1),vec3(1.1,.35,.05));return r;}` },
    rk_eclipse: { slot: 'liv', sf: '.75', br: '1.45', steps: 92, fn: SH + `
vec3 spn(float t){return vec3(.10*sin(t*4.2-T*2.2)*(1.-.6*t)*G3+.0,mix(-1.0,.62,t),.05*sin(t*5.-T*1.7)*G3);}`,
      map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);float op=opn();
 if(G3<.99){float d=max(max(abs(p.x)+abs(p.z)*1.2-.17*(1.-sat((p.y-.1)/.95))*(1.-.5*sat((-p.y-.2)/.7)),p.y-1.03),-p.y-.78)*.6;A(r,d+G3*.4,20.);}
 vec3 b0=p-vec3(0,-.02,.12);A(r,sph(b0,.105),22.);A(r,tor(b0.xzy,.125,.022),1.);
 if(G2>.01&&G4<.99){vec3 q=vec3(abs(p.x),p.yz);float h=9.;vec3 pv=vec3(.10,-.50,0);for(int i=1;i<6;i++){float f=float(i)/5.*G2;vec3 k=vec3(.10+.36*sin(f*2.5),-.50+1.10*f,.06*sin(f*3.));h=min(h,cap(q,pv,k,.070*(1.05-f),.070*(1.-f)+.004));pv=k;}A(r,h+G4*.5,1.);}
 if(G3>.01){float d=9.,sc=0.;vec3 pv=spn(0.);for(int i=1;i<9;i++){float t=float(i)/8.;vec3 k=spn(t);float r0=mix(.015,.17,sin(min(t-.125,.62)/.62*1.57)),r1=mix(.015,.17,sin(min(t,.62)/.62*1.57));if(t>.7){r1=.105;}if(t>.80){r0=.105;}vec3 pa=p-pv,ba=k-pv;float h=sat(dot(pa,ba)/dot(ba,ba));float e=length(pa-ba*h)-mix(r0,r1,h);if(e<d)sc=t+h*.125;d=U(d,e,.04);pv=k;}
  float ph=atan(p.x,p.z);d-=.013*smoothstep(-.2,1.,sin(sc*75.)*.6+sin(ph*8.+floor(sc*12.)*3.14)*.4);A(r,d*.8+(1.-G3)*.3,21.);
  vec3 hd=p-spn(1.)-vec3(0,.10,.02);vec3 a=vec3(abs(hd.x),hd.yz);float h=ell(hd,vec3(.135,.16,.125));float jaw=.18*(.5+.5*sin(T*1.2))*G5+.25*FL*G4;h=U(h,cap(hd,vec3(0,.08,.03),vec3(0,.31,.02),.090,.050),.05);vec3 jv=hd;jv.yz*=ro(jaw);h=min(h,cap(jv,vec3(0,.06,-.045),vec3(0,.27,-.05),.062,.034));h=U(h,cap(a,vec3(.05,.10,.09),vec3(.085,-.02,.115),.034,.03),.03);A(r,h,21.);
  for(int i=0;i<2;i++){float f=float(i);vec3 o=vec3(.075+.03*f,-.06,.03-.05*f),k=o+vec3(.06+.08*f,-.20+.03*f,.05-.05*f),k2=k+vec3(.09,-.13+.12*f,.0);A(r,min(cap(a,o,k,.034,.024),cap(a,k,k2,.024,.003)),24.);}
  A(r,sph(a-vec3(.078,.075,.082),.026),G4>.5?25.:24.);
  for(int i=0;i<4;i++){float f=float(i);vec3 s=spn(.42+.12*f)+vec3(0,0,.17);vec3 k=p-s;k.yz*=ro(-.5);A(r,ell(k,vec3(.010,.075,.055)),24.);}}
 if(G4>.01){float fl=.30*sin(T*2.6)*(1.-.4*FL)+.15;vec3 w=vec3(abs(p.x),p.yz)-vec3(.13,.20,-.03);w.xz*=ro(fl);w.xy*=ro(mix(-.9,0.,op));w.z-=.25*fl*w.x*w.x;float a=atan(w.y,w.x),R1=length(w.xy);float sp=mix(.86,1.06,G5)*G4;
  float bn=9.;vec3 el=vec3(.36,.26,0)*sp;bn=cap(w,vec3(0),el,.040,.028);float mb=9.;for(int i=0;i<5;i++){float f=float(i);float an=.62-.48*f;vec3 tp=el+vec3(cos(an),sin(an),0)*(.68-.05*f)*sp;if(i==4)tp=vec3(.05,-.62,0)*sp;bn=min(bn,cap(w,el,tp,.020,.005));}
  // membrane: inside the fan, scalloped edge
  vec2 k=w.xy-el.xy;float ka=atan(k.y,k.x),kr=length(k);float sg=(.62-ka)/.48;float sc=.62*sp*(1.-.18*sin(sat(fract(sg))*PI));float m1=max(kr-sc,max(ka-.62,-1.46-ka)*max(kr,.05));float m2=max(max(-w.y*.0-w.x-.02,-(w.y+.60*sp+.35*w.x*0.)),max(dot(w.xy-el.xy,normalize(vec2(.55,-.0)+vec2(0,.0))) ,dot(w.xy,normalize(vec2(-.26,.36)))));m2=max(m2,-(length(w.xy-vec2(.20,-.72)*sp)-.17*sp));mb=max(min(m1,m2),abs(w.z)-.008);A(r,mb*.6,23.);A(r,bn,1.);}
 if(G3<.99)A(r,eng(p-vec3(0,-.84,0),.085,.10)+G3*.4,1.);
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<20.5){M=Mt(vec3(1.,.62,.22),1.,.22,vec3(0),0.,vec3(1));float k=abs(fract(q.y*3.-T*.6)-.5);M.e=vec3(2.,.8,.1)*smoothstep(.06,.0,k)*G2*.5;M.c*=1.-.4*smoothstep(.02,.0,abs(q.x));}
 else if(m<21.5){float g=smoothstep(.0,-.12,n.z*.0+(-abs(q.x)+.06));M=Mt(mix(vec3(1.,.55,.16),vec3(.75,.18,.05),smoothstep(.2,-.9,q.y)),.9,.24,vec3(0),0.,vec3(1));M.e=vec3(1.4,.5,.05)*pow(sat(sin(q.y*5.-T*3.)),12.)*(.25+.5*G5);}
 else if(m<22.5)M=Mt(vec3(0),0.,1.,vec3(3.4,1.7,.35)*(.75+.35*fb(q*14.+T*.5)+H),0.,vec3(1));
 else if(m<23.5){float v=ns(q*vec3(8.,8.,2.));M=Mt(vec3(.85,.16,.03),0.,.35,vec3(1.15,.33,.04)*(.35+.5*v)*(.6+.5*sat(L.z+.5)),0.,vec3(1));M.e+=vec3(1.,.5,.1)*smoothstep(.75,.2,length(q.xy))*.35;}
 else if(m<24.5)M=Mt(vec3(.95,.85,.62),.3,.25,vec3(0),0.,vec3(1));else M=Mt(vec3(0),0.,1.,vec3(3.5,2.,.4),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){r=jet(r,u,vec2(G3*.02*sin(T*2.),-.94),mix(.08,.045,G3),.25+.85*FL,vec3(1.8,1.4,.7),vec3(1.2,.42,.05));if(G5>0.){vec2 c=u-vec2(0,-.02);float a=atan(c.y,c.x),d=length(c);r.rgb+=vec3(1.,.6,.2)*exp(-d*2.6)*(.25+.5*pow(ns(vec3(cos(a)*4.,sin(a)*4.,T*.2)),2.))*(1.-r.a)*G5;}r.rgb+=motes(u,4.*G4,.4,vec3(1.4,.7,.15))*(1.-r.a);return r;}` },
    sr_phoenix: { slot: 'liv', sf: '.8', br: '1.5', steps: 92, fn: SH + BIRD, map: `vec2 map(vec3 p){p=shp(p);p.y-=.12;float fr=mix(2.2,4.6,smoothstep(.75,1.,FL));float gl=mix(.10,.55,mix(.35,1.,smoothstep(.75,1.,FL)));float t=mod(T,46.);vec2 r=bird(p,mix(6.,9.,G2),gl*sin(T*fr)*(1.-FN)+FN*1.1,1.+.12*G3+.08*G5,mix(.40,mix(.62,.92,G3),G2),.060);
 if(G5>.01){vec3 w=vec3(abs(p.x),p.yz)-vec3(.08,.02,-.10);w.xz*=ro(gl*sin(T*fr-.6)-.12);for(int i=0;i<5;i++){float f=float(i),u=f/4.;vec3 b=w-vec3(mix(.25,.02,u),0,-.01*f);b.xy*=ro(mix(1.45,2.55,u));A(r,leaf(b,mix(.72,.40,u)*G5,.055,.008,.05),26.);}}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);float d=length(vec2(q.x,q.y-.1));float as=1.-G2;float fi=fb(vec3(q.xy*6.,q.z*6.-T*1.2));vec3 ho=mix(vec3(1.9,.95,.18),vec3(.55,1.25,2.6),G4*(1.-G5)),co=mix(vec3(.85,.09,.02),vec3(.04,.12,.85),G4*(1.-G5));ho=mix(ho,vec3(2.1,1.75,1.1),G5);co=mix(co,vec3(1.1,.30,.05),G5);
 float edge=mix(.25,1.,smoothstep(.25,.85,d));float k=m>25.5?.4:m>23.9?0.:m>22.9?sat((-q.y-.2)*1.2):m<20.5?.12:m<21.5?smoothstep(.95,.25,d):.22;vec3 b=mix(co,ho,sat(1.-k*0.+(fi-.6)*1.2-edge*.55));M=Mt(b*.35,.15,.45,b*(.32+.55*fi)*(.7+.35*FL+H),0.,vec3(1));
 float ba=smoothstep(.02,.0,abs(fract(length(q.xy)*26.)-.5)*.1);M.e*=.82+.30*ba;vec3 ash=vec3(.16,.145,.14)*(.6+.8*ns(q*30.));M.c=mix(M.c,ash,as);M.e=mix(M.e,vec3(1.5,.35,.03)*smoothstep(.55,.72,fi+.12*sin(T*2.)),as);M.ro=mix(M.ro,.9,as);
 if(m>22.9&&m<23.9&&G5>.0){vec2 e=q.xy;float j=smoothstep(.10,.0,abs(q.y+.98+.10*abs(q.x)*0.));M.e+=vec3(.4,1.6,1.4)*j*G5;}
 if(m>23.9&&m<24.5)M=Mt(vec3(1.,.75,.35),.8,.25,vec3(.1,.05,0),0.,vec3(1));if(m>24.5&&m<25.5)M=Mt(vec3(0),0.,.1,mix(vec3(2.5,1.8,.6),vec3(1.,2.,3.),G4),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){vec3 c=mix(vec3(1.5,.5,.06),vec3(.25,.7,1.8),G4*(1.-G5));c=mix(c,vec3(1.7,1.,.35),G5);float k=1.-r.a*.8;float y=-(u.y+.25);if(y>0.){float w=(.16+.24*y)*(1.-.5*sat(y/1.4));float x=u.x+.10*sin(y*5.-T*5.);float f=exp(-x*x/(w*w))*smoothstep(1.55,.1,y)*smoothstep(0.,.2,y);f*=pow(ns(vec3(x*7.,y*4.-T*-4.5+T*0.,T*.6)),1.6)*1.9;r.rgb+=c*f*(.18+.65*FL)*(.35+.65*G2)*k;}
 r.rgb+=motes(u-vec2(0,-.3),3.+7.*G3,.5,c)*k;r.rgb+=c*exp(-dot(u,u)*3.2)*.10*(1.+3.*G5)*k;if(G5>0.){float t=mod(T,46.);if(t<2.){float q=t/2.;r.rgb+=vec3(2.,1.2,.4)*exp(-abs(length(u)-q*1.3)*14.)*(1.-q)*1.2;r.rgb+=motes(u,12.,2.,vec3(1.5,.7,.1))*(1.-q);}}return r;}` },
    lg_emberphoenix: { slot: 'liv', n: 3, sf: '.8', br: '1.5', fn: SH + BIRD, map: `vec2 map(vec3 p){p=shp(p);p.y-=.12;float ap=G3*sat(FL*2.-1.)*.05+FN*.08*G3;vec3 q=p;q-=sign(p)*vec3(ap,ap,0);vec2 r=bird(q,mix(5.,9.,G2),.16+.12*sin(T*1.8)+.3*FN,1.+.10*G3,mix(.5,.66,G2),.062);
 if(G2>.01){vec3 a=vec3(abs(p.x),p.yz);vec3 g=(a-vec3(.12,.16,.13)).xzy;g.xz*=ro(T*1.2);A(r,gear(g,.115*G2,.022,10.),26.);if(G3>.01){vec3 g2=(a-vec3(.46,.36,.06)).xzy;g2.xz*=ro(-T*1.5);A(r,gear(g2,.10*G3,.02,9.),26.);A(r,sph(a-vec3(.46,.36,.09),.040*G3),25.);A(r,sph(p-vec3(0,.02,.15),.05*G3),25.);}}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m>24.5&&m<25.5){M=Mt(vec3(0),0.,1.,vec3(3.2,1.2,.15)*(.7+.3*sin(T*4.)+FL),0.,vec3(1));return;}if(m>25.5){M=Mt(vec3(.35,.38,.42),1.,.28,vec3(0),0.,vec3(1));return;}
 vec3 b=m<20.5?vec3(.72,.36,.15):m<21.9?mix(vec3(1.,.62,.22),vec3(.80,.32,.10),sat(length(q.xy)*1.0-.1)):m<22.9?vec3(1.,.70,.32):m<23.9?vec3(.78,.26,.10):vec3(1.,.8,.45);M=Mt(b,1.,.24+.12*ns(q*20.),vec3(0),0.,vec3(1));if(m<20.5){float h=ns(q*24.);M.c*=.8+.35*h;M.e=vec3(1.4,.35,.03)*smoothstep(.012,.0,abs(fract(q.y*6.)-.5)*.16)*.8;}M.e+=vec3(1.3,.35,.03)*smoothstep(.45,.10,length(q.xy-vec2(0,.1)))*(m>20.9&&m<22.9?.35:0.)*(.6+G3);}`,
      over: `vec4 over(vec2 u,vec4 r){r=jet(r,u,vec2(.10,-.62),.05,.25+.9*FL,vec3(1.8,1.2,.5),vec3(1.2,.30,.03));r=jet(r,u,vec2(-.10,-.62),.05,.25+.9*FL,vec3(1.8,1.2,.5),vec3(1.2,.30,.03));r.rgb+=motes(u,4.+5.*G3,.6,vec3(1.4,.5,.06))*(1.-r.a);return r;}` },
    lg_harrier: { slot: 'liv', n: 3, sf: '.85', br: '1.4', fn: SH, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float da=smoothstep(.8,1.,FL)*G3*.7+FN*.5;
 float d=bod(p,.12,-.72,1.08,-.15);d=U(d,bx(q-vec3(.10,-.35,-.01),vec3(.07,.34,.05),.03),.08);A(r,d,20.);A(r,ell(p-vec3(0,.34,.085),vec3(.058,.25,.070)),21.);A(r,max(d-.006,-(p.y-.86)),1.);
 vec3 w=q-vec3(.14,-.12,0);w.xz*=ro(.10);vec3 w1=w;w1.xy*=ro(da*.7);A(r,wing(w1,.72,.27,.62,.035),20.);A(r,max(wing(w1,.735,.285,.62,.020),-wing(w1,.72,.25,.62,.2)),1.);
 vec3 fi=q-vec3(.17,-.55,.06);fi.xz*=ro(-1.15);A(r,wing(fi,.30,.14,.7,.025),22.);
 if(G2>.01){vec3 k=q-vec3(.34,-.38,-.03);k.xy*=ro(mix(1.6,.15,G2)+da);float t=sat(k.x/.62);k.y-=.32*t*t;A(r,max(max(abs(k.z)-.022*(1.1-t),abs(k.y)-.075*(1.-t)-.003),max(-k.x,k.x-.62))*.7,1.);}
 if(G3>.01){vec3 k=q-vec3(.15,.12,.02);k.xy*=ro(mix(1.5,-.10,G3)+da*1.3);A(r,wing(k,.60*G3,.11,.42,.025),22.);A(r,wing(k-vec3(0,-.12,-.03),.50*G3,.085,.42,.022),20.);}
 A(r,eng(q-vec3(.10,-.80,0),.07,.10),3.);A(r,cyl(q-vec3(.10,-.84,0),.055,.015),25.);return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<20.5){M=Mt(vec3(.88,.88,.90),.2,.13,vec3(0),0.,vec3(1));float l=smoothstep(.008,.0,abs(fract(q.y*3.3+abs(q.x)*1.2)-.5)*.3);M.c*=1.-.5*l;M.c=mix(M.c,vec3(1.,.62,.22),smoothstep(.012,.0,abs(abs(q.x)-.035-.02*q.y))*step(q.y,.1));}else if(m<21.5)M=Mt(vec3(.01,.04,.10),0.,.03,vec3(.03,.14,.32),0.,vec3(1));else if(m<22.5)M=Mt(vec3(.05,.10,.24),.7,.2,vec3(0),0.,vec3(1));else M=Mt(vec3(0),0.,1.,vec3(1.4,2.2,3.4)*(.3+FL),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){r=jet(r,u,vec2(.10*cos(BK*2.4),-.92),.062,.25+.95*FL,vec3(1.5,1.7,2.),vec3(.12,.42,1.5));return jet(r,u,vec2(-.10*cos(BK*2.4),-.92),.062,.25+.95*FL,vec3(1.5,1.7,2.),vec3(.12,.42,1.5));}` },
    lg_starbreaker: { slot: 'liv', n: 3, sf: '.85', br: '1.4', fn: SH, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float li=G3*(.02+.07*sat(FL*1.5-.5))*(1.-FN);
 float ns_=G3*.10*sat(FL*1.4);vec3 nq=q;nq.x-=ns_*sat((p.y-.35)*2.);float hw=.25*(1.-pow(sat((p.y-.05)/.93),1.6));float d=max(max(max(nq.x-hw,abs(p.z)-.16*(1.-.7*sat((p.y-.1)/.9))),(nq.x+abs(p.z))*.7-.23*(1.-.6*sat(p.y))),max(-p.y-.72,p.y-.98))*.8;if(G3>.01)d=max(d,-(max(abs(p.x)-ns_*.7*sat((p.y-.3)*2.),.3-p.y)));A(r,d,20.);
 if(G3>.01){vec3 c=p-vec3(0,.55,0);A(r,cyl(c,.032,.30*G3),25.);glow(cyl(c,.03,.28),vec3(.4,.8,1.5),.008*G3*(.3+FL));}
 for(int i=0;i<4;i++){float f=float(i);vec3 k=q-vec3(.235+li-.012*f,-.52+.24*f,.02);k.xz*=ro(-.35);A(r,bx(k,vec3(.045,.105,.13-.018*f),.015),21.);}
 vec3 w=q-vec3(.22+li,-.42,-.02);A(r,wing(w,mix(.36,.50,G3),.28,.55,.07),21.);A(r,bx(w-vec3(mix(.36,.50,G3),-.20,0),vec3(.022,.20,.03),.012),3.);
 if(G2>.01){A(r,bx(q-vec3(.115,.16+.18*G3,.135),vec3(.020,.44+.12*G3,.020)*G2,.008),2.);for(int i=0;i<4;i++){float f=float(i);A(r,bx(q-vec3(.115,-.16+.22*f,.16),vec3(.034,.028,.018)*G2,.006),3.);}A(r,bx(q-vec3(.085,.16+.18*G3,.150),vec3(.004,.42+.12*G3,.006)*G2,.003),25.);}
 A(r,ell(p-vec3(0,-.02,.155),vec3(.055,.14,.04)),22.);A(r,eng(q-vec3(.13,-.80,0),.10,.12),3.);A(r,cyl(q-vec3(.13,-.85,0),.08,.015),25.);return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<21.5){float sc=smoothstep(.70,.74,ns(vec3(q.x*70.,q.y*6.,q.z*70.)))*smoothstep(.45,.6,ns(q*6.));M=Mt(m<20.5?vec3(.20,.30,.44):vec3(.09,.15,.27),.85,.30,vec3(0),0.,vec3(1));M.c=mix(M.c,vec3(.65,.72,.8),sc*.6);M.ro+=.2*ns(q*9.);float l=smoothstep(.008,.0,abs(fract(q.y*4.17)-.5)*.24);M.c*=1.-.6*l;if(m>20.5)M.e=vec3(.10,.55,1.2)*smoothstep(.27,.20,abs(q.x))*G3*(.4+FL);}else if(m<22.5)M=Mt(vec3(.01,.03,.05),0.,.04,vec3(.05,.5,.8),0.,vec3(1));else M=Mt(vec3(0),0.,1.,vec3(.8,2.,3.4)*(.35+FL+.4*pow(sat(sin(q.y*9.-T*9.)),4.)),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){if(G3>0.){float b=smoothstep(.75,1.,FL);r.rgb+=vec3(.6,1.,1.7)*exp(-u.x*u.x*900.)*smoothstep(.7,.95,u.y)*b*1.6;}r=jet(r,u,vec2(.13*cos(BK*2.4),-.95),.085,.25+.85*FL,vec3(1.5,1.8,2.),vec3(.06,.40,1.4));return jet(r,u,vec2(-.13*cos(BK*2.4),-.95),.085,.25+.85*FL,vec3(1.5,1.8,2.),vec3(.06,.40,1.4));}` },
    rk_sail: { slot: 'liv', n: 3, sf: '.8', br: '1.5', fn: SH + `float sail(vec3 p,vec2 a,vec2 b,vec2 c,float bl){vec2 m=(a+b+c)/3.;float e1=dot(p.xy-a,normalize(vec2(a.y-b.y,b.x-a.x))),e2=dot(p.xy-b,normalize(vec2(b.y-c.y,c.x-b.x))),e3=dot(p.xy-c,normalize(vec2(c.y-a.y,a.x-c.x)));float d=max(e1,max(e2,e3));p.z-=bl*(1.-exp(d*5.))+.010*sin(p.x*34.+p.y*21.)*sat(-d*9.)+.006*sin(p.y*47.-p.x*13.);return max(d,abs(p.z)-.007)*.6;}`, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float d=bod(p,.095,-.78,1.0,-.2);A(r,d,20.);for(int i=0;i<4;i++){float f=float(i);A(r,max(abs(d-.004)-.010,abs(p.y+.55-.36*f)-.014),1.);}
 float bl=.10+.10*FL+.02*sin(T*2.);float o=mix(.22,1.,G2)*(1.-.5*FN);
 float s1=mix(.86,.98,G3)*o;vec3 k=q;A(r,sail(k,vec2(.07,.66),vec2(s1,.02+.10*G3),vec2(.07,-.10+.20*G3),bl),21.);A(r,cap(q,vec3(.06,-.10+.20*G3,0),vec3(s1,.02+.10*G3,.0),.016,.009),4.);A(r,cap(q,vec3(.04,.68,0),vec3(s1,.02+.10*G3,0),.005,.004),1.);
 if(G2>.01&&G3<.99||G3>.01){float s2=mix(.62,.80,G3)*G2;A(r,sail(k,vec2(.07,-.02),vec2(s2,-.50),vec2(.07,-.62),bl*.8),21.);A(r,cap(q,vec3(.06,-.62,0),vec3(s2,-.50,0),.014,.008),4.);}
 if(G3>.01){vec3 c=(p-vec3(0,.02,.13)).xzy;A(r,ring(c,.12*G3,.016,.02),1.);A(r,cyl(c+vec3(0,.01,0),.11*G3,.006),22.);vec3 n1=p-vec3(0,.02,.15);n1.xy*=ro(atan(L.y,L.x)-1.57);A(r,bx(n1,vec3(.012,.085,.004)*G3,.003),2.);}
 A(r,eng(p-vec3(0,-.86,0),.065,.09),1.);return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<20.5){float g=ns(vec3(q.x*40.,q.y*5.,q.z*40.));M=Mt(mix(vec3(.20,.085,.035),vec3(.36,.17,.07),g),0.,.22,vec3(0),0.,vec3(1));}else if(m<21.5){float c=smoothstep(.02,.0,abs(fract((q.x*.8+q.y)*5.)-.5)*.2);M=Mt(vec3(1.,.72,.30),.9,.24,vec3(.55,.28,.05)*(.45+.55*FL)*(.7+.5*ns(q*7.)),0.,vec3(1));M.c*=1.-.4*c;}else M=Mt(vec3(.9,.86,.75),0.,.2,vec3(.1),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){r.rgb+=vec3(1.3,.9,.35)*pow(sat(sin(u.x*2.-u.y*2.+T*1.2)),30.)*r.a*.35;return jet(r,u,vec2(0,-.94),.05,.2+.75*FL,vec3(1.8,1.5,.9),vec3(1.1,.55,.10));}` },
    rk_aurora: { slot: 'liv', n: 3, sf: '.7', br: '1.5', fn: SH, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float fl=.10*sin(q.x*3.6-T*2.4)*q.x*(1.+.6*G2);p.z-=fl;q.z-=fl;float w=mix(.26,mix(.72,1.02,G3),G2)*(1.-.35*FN);
 float d=ell(p-vec3(0,.10,0),vec3(.20,.66,.13));A(r,d,20.);
 float t=sat(q.x/w);float c=mix(.30,.36,G2);float mid=.12-.52*t*t;float k=c*(1.-t)*(1.05)+.015;float wn=max(max(abs(q.y-mid)-k,q.x-w),abs(p.z)-.030*(1.-t)-.004)*.55;A(r,wn+(1.-max(G2,.35))*.02,21.);
 float hn=cap(q,vec3(.08,.68,.02),vec3(.15,.95,.05+.03*sin(T*2.)),.040,.008);A(r,hn,21.);A(r,ell(p-vec3(0,.38,.095),vec3(.075,.17,.055)),22.);
 float ta=9.;vec3 pv=vec3(0,-.50,0);for(int i=1;i<6;i++){float f=float(i)/5.;vec3 e=vec3(.09*sin(f*4.-T*2.6)*f,-.50-.50*f,.0);ta=min(ta,cap(p,pv,e,.040*(1.08-f),.040*(1.-f)+.004));pv=e;}A(r,ta,20.);
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);float fw=pow(sat(sin(abs(q.x)*7.+q.y*3.-T*3.)),3.);vec3 c=mix(vec3(.08,1.2,.75),vec3(.55,.25,1.5),sat(abs(q.x)*1.1+.15*sin(T)));if(m<20.5){M=Mt(vec3(.02,.10,.14),.0,.06,c*.10,.55,vec3(.35,.9,.85));M.e+=c*exp(-abs(q.x)*22.)*(.7+.4*sin(q.y*12.-T*4.));}else if(m<21.5){float v=smoothstep(.10,.0,abs(fract(abs(q.x)*7.-q.y*2.)-.5));M=Mt(vec3(.02,.09,.13),0.,.08,c*(.14+.55*fw*(.4+FL)+.35*v),.35,vec3(.4,.9,.9));}else M=Mt(vec3(.01,.05,.06),0.,.03,vec3(.10,.9,.75)*.7,0.,vec3(1));}`,
      inner: `vec3 inner(vec3 p,vec3 d){return vec3(.03,.5,.4)*exp(-dot(p.xz,p.xz)*20.)*(.7+.4*sin(p.y*9.-T*4.));}`,
      over: `vec4 over(vec2 u,vec4 r){float y=-(u.y+.15);if(y>0.){float s=0.;vec3 c=vec3(0);for(int i=0;i<3;i++){float f=float(i)-1.;float x0=f*.62*G3+.12*sin(y*3.-T*1.7+f*2.)-BK*y;float x=u.x-x0;float w=.05+.13*G3;float ra=.5+.8*ns(vec3((u.x-x0)*22.,T*.8+f,1.));float k=exp(-x*x/(w*w))*smoothstep(1.5,.2,y)*smoothstep(0.,.3,y)*ra*(i==1?1.:G3);c+=mix(vec3(.10,1.3,.75),vec3(.6,.3,1.5),sat(y*.8+.2*f))*k;}r.rgb+=c*(.25+.45*FL)*(.45+.55*G3)*(1.-r.a);}return r;}` },
    lv_violet: { slot: 'liv', n: 3, sf: '.85', br: '1.4', fn: SH, map: `vec2 map(vec3 p){p=shp(p);vec2 r=vec2(9,20);vec3 q=vec3(abs(p.x),p.yz);float d=bod(p,.17,-.72,1.02,-.12);A(r,d,20.);A(r,max(d-.007,-(p.y-.78)),2.);A(r,ell(p-vec3(0,.28,.135),vec3(.06,.20,.06)),21.);A(r,max(abs(d-.004)-.010,abs(p.y+.56)-.02),2.);
 vec3 w=q-vec3(.13,-.40,0);A(r,wing(w,mix(.36,.46,G3),.26,.75,.045),20.);A(r,max(wing(w,mix(.37,.47,G3),.275,.75,.026),-wing(w,.46,.24,.75,.2)),2.);
 if(G2>.01){vec3 k=q-vec3(.215+.05*sat(FL)*G2,-.05,0);k.xy*=ro(.05);A(r,bx(k,vec3(.014,.34,.085)*G2,.012),20.);A(r,bx(q-vec3(.185,-.05,0),vec3(.004,.32,.06)*G2,.004),25.);}
 if(G3>.01){vec3 k=q-vec3(.42,-.40,.02);A(r,bod(k,.085*G3,-.30,.36,-.05),20.);A(r,max(bod(k,.085*G3,-.30,.36,-.05)-.006,-(k.y-.20)),2.);A(r,eng(k-vec3(0,-.34,0),.055,.07),2.);A(r,cap(q,vec3(.16,-.38,0),vec3(.40,-.38,.02),.03,.02),3.);}
 A(r,eng(p-vec3(0,-.80,0),.115,.12),2.);A(r,cyl(p-vec3(0,-.86,0),.09,.015),25.);return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=shp(p);if(m<20.5){float fl=pow(ns(q*120.),9.)*3.;float nv=sat(n.z);M=Mt(mix(vec3(.10,.012,.30),vec3(.34,.05,.62),nv*nv),.45,.09,vec3(0),0.,vec3(1));M.c+=vec3(.8,.6,1.)*fl;M.c*=1.-.45*smoothstep(.008,.0,abs(fract(q.y*3.)-.5)*.33);}else if(m<21.5)M=Mt(vec3(.02,.01,.05),0.,.03,vec3(.18,.08,.45),0.,vec3(1));else M=Mt(vec3(0),0.,1.,vec3(1.7,.7,3.4)*(.35+FL)*(.7+.4*sin(q.y*14.-T*8.)),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){r=jet(r,u,vec2(0,-.94),.095,.3+.9*FL,vec3(1.8,1.4,2.1),vec3(.55,.10,1.4));if(G3>0.){r=jet(r,u,vec2(.42*cos(BK*2.4),-.83),.05,(.2+.6*FL)*G3,vec3(1.8,1.4,2.1),vec3(.55,.10,1.4));r=jet(r,u,vec2(-.42*cos(BK*2.4),-.83),.05,(.2+.6*FL)*G3,vec3(1.8,1.4,2.1),vec3(.55,.10,1.4));}return r;}` }
  });
  hubGL.SH = SH; hubGL.BIRD = BIRD;
})();
