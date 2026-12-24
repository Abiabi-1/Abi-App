// ===== Round 440: The World Within, one look = one file. The 3D planet (5 stages) and its OWN day tiers (T0-T8): the tier is the energy of this world, not a shared ring / copy / crown. See FEATURES_V440. =====
(function (W) {
  'use strict';
  const G = W.hubGL; if (!G) return;
  G.add({
    sr_world: { slot: 'ast', win: [0, 0, 1.45, 1.45], tiers: true, morph: 2600, fn: `
float Sg;
#define S Sg

#define t1 clamp(TR,0.,1.)
#define t2 clamp(TR-1.,0.,1.)
#define t3 clamp(TR-2.,0.,1.)
#define t4 clamp(TR-3.,0.,1.)
#define t5 clamp(TR-4.,0.,1.)
#define t6 clamp(TR-5.,0.,1.)
#define t7 clamp(TR-6.,0.,1.)
#define t8 clamp(TR-7.,0.,1.)
#define PK(c,f) k=dot(q,c);if(k>a){b=a;a=k;id=f;}else if(k>b)b=k;
vec3 l,v;float beat,wvf;vec3 wd;
// nine crust plates: x = distance to the nearest seam, y = plate number
vec2 plate(vec3 q){float a=-9.,b=-9.,id=0.,k;PK(vec3(0.350,0.889,0.295),0.)PK(vec3(-0.745,0.667,0.031),1.)PK(vec3(0.635,0.444,-0.632),2.)PK(vec3(-0.045,0.222,0.974),3.)PK(vec3(-0.641,0.000,-0.768),4.)PK(vec3(0.966,-0.222,0.130),5.)PK(vec3(-0.735,-0.444,0.512),6.)PK(vec3(0.163,-0.667,-0.727),7.)PK(vec3(0.228,-0.889,0.397),8.)return vec2(a-b,id);}
vec3 wob(vec3 q){return q+.16*(vec3(ns(q*4.),ns(q*4.+9.),ns(q*4.+17.))-.5)+.05*(vec3(ns(q*13.),ns(q*13.+5.),ns(q*13.+11.))-.5);}
float hgt(vec3 q){return fb(q*2.3+3.)+(fb(q*9.)-.5)*.10*(1.+G3)+.5-mix(mix(.60,.575,G2),.495,G3);}
vec3 SO=vec3(-.545,.297,.784);
float storm(vec3 q){vec3 e1=vec3(.821,0.,.571),e2=vec3(-.170,.955,-.243);vec2 p=vec2(dot(q,e1),dot(q,e2));float r=length(p)+step(dot(q,SO),0.)*9.;if(r>.62)return 0.;
 float a=atan(p.y,p.x),n=fb2(vec3(p*ro(r*5.-T*.25)*9.,2.));float arm=.5+.5*cos(2.*a+6.5*log(r+.04)+T*.5+n*1.6);
 float s=mix(arm*(.55+.9*n),.75+.5*n,smoothstep(.24,.09,r))*smoothstep(.60,.22,r);return s*smoothstep(.022,.062,r);}
float cloud(vec3 q){vec3 c=q;c.xz*=ro(CP);float w=1.+1.7*t2;float s=fb(c*vec3(2.6,4.6*w,2.6)+fb(c*4.)*1.4);float k=smoothstep(.55-.02*t2,.76,s);float g=G2*storm(q);return max(k*(1.-G2*smoothstep(.62,.35,distance(q,SO))),g);}
float wave(vec3 n,float a,float w){float x=acos(clamp(dot(n,wd),-1.,1.))-a;return exp(-x*x*w);}
vec3 crust(vec3 q,vec3 n,vec3 sq,float shade){
 float hg=hgt(q),e=.016,land=smoothstep(.487,.5,hg);vec3 a1=normalize(cross(q,vec3(0,1,.01))),a2=cross(q,a1);
 vec3 b=normalize(q-(a1*(hgt(q+a1*e)-hg)+a2*(hgt(q+a2*e)-hg))*(9.+13.*G3)*land);
 float dg=dot(q,l),day=smoothstep(-.10,.16,dg),df=sat(dot(b,l))*day,ni=1.-smoothstep(-.12,.10,dg);
 // sea: deep blue to clear shallows, swell (T3), foam on the beaches
 float dp=smoothstep(.36,.488,hg);vec3 sea=mix(vec3(.006,.035,.15),vec3(.01,.16,.32),smoothstep(0.,.55,dp));sea=mix(sea,vec3(.05,.55,.55),smoothstep(.60,1.,dp));
 float sw=fb2(q*17.+vec3(T*.25,0.,T*.17)),ro3=sin(q.y*30.+q.x*17.+sw*5.-T*2.6);vec3 sn=normalize(q+(sw-.5)*.10*a1+t3*.16*ro3*a2);
 float foam=smoothstep(.055,.0,abs(hg-.470-.010*sin(T*.9+sw*6.)))*smoothstep(.35,.6,sw)*(1.-land);foam=max(foam,(1.-land)*exp(-pow((.489-hg)*170.,2.))*.8);foam=max(foam,t3*(1.-land)*smoothstep(.72,1.,ro3)*smoothstep(.45,.7,sw)*.42);
 vec3 gr=mix(vec3(.80,.68,.42),vec3(.17,.40,.10),smoothstep(.503,.522,hg));float yr=.5+.5*sin(T*.14);gr=mix(gr,mix(vec3(.045,.20,.055),vec3(.55,.24,.05),yr*G5),smoothstep(.53,.57,hg)*smoothstep(.35,.55,ns(q*11.)+.12));
 gr=mix(gr,vec3(.33,.26,.21),smoothstep(.59,.63,hg));gr=mix(gr,vec3(1.),smoothstep(.65,.67,hg+.02*b.y)*G3);
 float rv=abs(ns(q*7.+2.)-.5)+.05*ns(q*24.);gr=mix(gr,vec3(.03,.30,.45),G3*smoothstep(.050,.022,rv)*smoothstep(.60,.57,hg)*smoothstep(.497,.505,hg));
 float ice=smoothstep(.925,.965,abs(q.y)+.17*(fb(q*5.)-.45)+.03*ns(q*30.));gr=mix(gr,vec3(.93,.97,1.),ice);land=max(land,ice);
 vec3 c=mix(sea,gr,land);c=mix(c,vec3(1.),foam*.85);c*=df*1.5*shade+.022+.05*(1.-ni)*vec3(.5,.7,1.);
 vec3 h=reflect(-l,sn);float gs=sat(dot(h,v));c+=(1.-land)*day*shade*(vec3(1.,.88,.66)*(pow(gs,60.)*.65*(.5+sw)+pow(gs,8.)*.12));
 // plate seams with lava (3) and a smoking volcano
 if(G3>.01){vec2 pl=plate(sq);float se=exp(-pl.x*pl.x*2600.)*smoothstep(.34,.62,ns(q*9.+4.));c+=G3*vec3(2.1,.42,.05)*(se+.18*exp(-pl.x*pl.x*260.)*ns(q*9.+4.))*(.45+.75*ni)*(.8+.2*sin(T*1.3+q.x*9.));
  vec3 vo=normalize(vec3(.30,.10,.95));float vd=distance(q,vo);c+=G3*vec3(3.4,.8,.12)*exp(-vd*vd*1500.)*(1.4+.6*sin(T*5.));vec3 sm=q-vo;float px=dot(sm,vec3(.5,.80,-.24)),py=dot(sm,vec3(-.84,.52,.1))+.05*sin(px*14.-T*1.4);float pl2=smoothstep(0.,.04,px)*smoothstep(.46,.05,px)*exp(-py*py/(.0006+px*px*.05))*smoothstep(.25,.6,ns(vec3(px*18.-T*1.6,py*22.,T*.3))+.15);c=mix(c,vec3(.20,.18,.19)*(df*1.5+.05)+vec3(.8,.2,.03)*exp(-px*20.),pl2*G3*.85);}
 // cities joined by roads (4): they go out where the sunrise passes
 float x1=dg+1.25-2.5*fract(T/15.),dawn=t1*exp(-x1*x1*260.);
 if(G4>.01){float ld=land*(1.-ice)*smoothstep(.64,.60,hg);vec3 ci=q*21.;float rn=ns(q*6.5+8.);float road=smoothstep(.030,.004,abs(rn-.5))+smoothstep(.030,.004,abs(ns(q*7.5+31.)-.5));vec3 cf=fract(ci)-.5;float cs=h3(floor(ci)+2.),town=step(.52,cs)*exp(-dot(cf,cf)*(22.-12.*cs));float gl2=town*(.35+1.5*smoothstep(.45,.75,ns(q*90.)));c+=G4*ni*ld*(1.-dawn)*(vec3(2.6,1.45,.50)*gl2*1.5+vec3(1.5,.62,.16)*road*smoothstep(.35,.6,ns(q*70.))*smoothstep(.40,.6,ns(q*5.+3.))*.8);}
 // T8: the sea sparkles blue-green and the forests glow. T5: a pulse under sea and land, along its veins
 float fl=ns(q*8.+vec3(T*.13,0.,-T*.1)),sp=pow(ns(q*46.+T*.35),7.)*5.;c+=t8*((1.-land)*(vec3(.02,.75,.95)*(pow(fl,3.)*1.3+sp*.9)*(.30+.9*ni)+vec3(.0,.10,.20))+land*(1.-ice)*smoothstep(.52,.56,hg)*vec3(.35,1.35,.32)*(.20+.65*ni)*(.4+.8*pow(ns(q*21.),2.)));
 float ve=smoothstep(.055,.0,abs(ns(q*4.6+13.)-.5))+.25*smoothstep(.05,.0,abs(ns(q*9.5+3.)-.5));c+=t5*(1.-.55*G5)*beat*mix(vec3(.10,1.,1.25),vec3(1.5,.80,.25),land)*(ve*1.05+.07);
 // clouds: height from the light, a shadow on the ground, lightning inside (2)
 float k=cloud(q),k2=cloud(normalize(q+l*.045));c*=1.-.5*cloud(normalize(q+l*.03))*day;
 float th=sat(.62+1.9*(k-k2));vec3 cc=mix(vec3(.42,.50,.66),vec3(1.30,1.27,1.22),th)*(sat(dg*1.1+.10)*shade)+vec3(.012,.018,.035);
 cc+=t8*vec3(.55,.50,.95)*(.10+.40*ni)*k+dawn*vec3(1.2,.45,.35);
 float eye=G2*smoothstep(.066,.02,distance(q,SO));c*=1.-.75*eye;
 float rn2=G2*smoothstep(.5,.3,distance(q,SO))*smoothstep(.14,.24,distance(q,SO))*(1.-k);c=mix(c,vec3(.10,.15,.24)*(day+.1),rn2*.45*(.5+.5*sin(dot(q,vec3(120.,60.,20.))+T*9.)));
 c=mix(c,cc,sat(k*1.15));
 float ft=floor(T*2.3),on=step(.55,h1(ft+3.))*exp(-fract(T*2.3)*5.)*(.6+.4*sin(fract(T*2.3)*50.));vec3 lp=normalize(SO+.30*vec3(h1(ft)-.5,h1(ft+7.)-.5,h1(ft+5.)-.5));float ls=distance(q,lp);c+=G2*on*vec3(.75,.85,1.7)*(exp(-ls*ls*70.)*2.6+exp(-ls*ls*9.)*.35)*(.25+k)*(1.-.6*day);
 c+=dawn*vec3(1.35,.62,.26)*(.35+.65*(1.-k))*.42;float tm2=dg-.03;c+=t1*(1.-.5*t8)*vec3(1.25,.50,.24)*exp(-tm2*tm2*70.)*.17*(.6+.7*k);
 // T6: the great wave runs round the globe
 float w1=wave(n,wvf,190.),w2=wave(n,wvf-.13,90.);float wo=t6*step(WV.x,2.6)*smoothstep(3.0,2.2,wvf);c+=wo*((1.-land*.55)*vec3(.75,1.05,1.15)*w1*(1.1+.8*sw)*(.35+day)+vec3(.02,.35,.55)*w2*.6);
 return c;}
vec3 atmc(){return mix(vec3(.25,.6,1.),vec3(.35,.85,1.),t8);}
// the small world inside (5): its own land and sea, lit from within
vec3 inner1(vec2 u,float r){float z=sqrt(max(r*r-dot(u,u),0.));vec3 n=vec3(u,z)/r,q=n;q.xz*=ro(-T*.5);float h=fb(q*2.8+20.),ld=smoothstep(.47,.50,h);vec3 c=mix(vec3(.10,.75,.95),mix(vec3(1.,.95,.45),vec3(.45,1.05,.30),smoothstep(.5,.6,h)),ld);
 c*=c*(.05+.40*n.z*n.z+.42*beat*t5);c=mix(c,vec3(.95,.90,.80),smoothstep(.55,.72,fb(q*vec3(3.,5.,3.)-T*.06))*.55*n.z);c=mix(c,vec3(1.7,.95,.30)*(.25+1.3*pow(fb(q*5.+T*.3)*1.5,2.)),t8*.75);c+=vec3(1.6,.95,.35)*pow(1.-n.z,2.2)*.9;return c;}`, scene: `
vec4 form(vec2 u){
 float RS=mix(.80,.70,G5),wake=1.-.30*clamp(1.-TR,0.,1.)*step(-.5,TR);float bt=fract(T*.62);beat=exp(-pow((bt-.10)*13.,2.))+.65*exp(-pow((bt-.30)*13.,2.));
 vec3 LQ=normalize(vec3(L.xy,mix(L.z,-.02,.85*G4)));wd=normalize(vec3(cos(WV.y),-sin(WV.y),.35));wvf=WV.x*1.35;
 l=Q*LQ;l.xz*=ro(T*.18);v=Q*vec3(0,0,1);v.xz*=ro(T*.18);
 float shut=smoothstep(0.,.10,HG)*(1.-smoothstep(.55,1.9,HG))*smoothstep(.55,.9,HS)*step(HG,1.95);float op=G5*(1.-shut)*(1.+.55*sin(sat(RT/4.)*PI)*step(RT,4.)+.10*sin(T*.8)+t3*.16*sin(T*1.7));
 vec3 c=vec3(0);float a=0.,d2=dot(u,u),d=sqrt(d2);vec3 dir=vec3(u/max(d,.001),0.);
 vec3 atm=atmc();float lit=sat(dot(normalize(vec3(u,.25)),LQ)*.8+mix(.45,.30,G4));
 // the moon's place first: it throws a real shadow (4)
 float mw=T*.5+2.2;vec2 m0=vec2(cos(mw)*1.13,sin(mw)*.27)*ro(-.4);vec3 MP=vec3(m0,-sin(mw)*1.1);
 // outline: swell and mountains stand out against the sky
 float r=RS;if(d>RS*.94&&d<RS*1.08&&G5<.5){vec3 lq=Q*dir;lq.xz*=ro(T*.18);float h=hgt(lq);r+=.13*G3*sat(h-.56)*(1.-2.*G5)+t3*.007*sin(atan(u.y,u.x)*17.-T*3.)*step(h,.5);r+=t6*step(WV.x,2.6)*.045*wave(dir,wvf,60.)*(1.-smoothstep(2.2,3.,wvf));}
 vec3 gl=atm*exp(-max(0.,d-RS*(1.+.14*op))*mix(13.,11.5,t8))*lit*.8*wake;gl+=t8*vec3(.25,.55,.75)*exp(-max(0.,d-RS)*11.)*.40;gl+=t1*vec3(1.3,.5,.18)*exp(-max(0.,d-RS)*20.)*exp(-pow(dot(normalize(vec3(u,.15)),LQ),2.)*30.)*.55;
 bool top=false;vec3 n=vec3(0,0,1);float edge=1.;
 if(G5<.01){if(d<r){n=vec3(u,sqrt(max(r*r-d2,0.)))/r;top=true;edge=smoothstep(r,r-.012,d);}}
 else{float hi=RS*(1.+.24*op+.02),lo=RS*(1.-.10),z0=sqrt(max(hi*hi-d2,0.)),z1=sqrt(max(lo*lo-d2,0.));
  if(d<hi){vec3 n0=normalize(vec3(u,z0));vec3 q0=Q*n0;q0.xz*=ro(T*.18);vec3 wq=wob(q0)-q0;bool hit=false;float f=0.,st=(z0-(d<lo?z1:-z0))/18.;
   for(int i=0;i<18;i++){vec3 p=vec3(u,z0-st*f);float rr=length(p);vec3 pn=p/rr,q=Q*pn;q.xz*=ro(T*.18);vec2 pl=plate(q+wq);float hh=RS*(1.+op*(.05+.17*h1(pl.y+4.))+t6*G5*.10*step(WV.x,2.6)*wave(pn,wvf,14.));
    if(pl.x>.155*op&&rr<hh&&rr>hh-.12-.02*op){n=pn;hit=true;top=f<.5||rr>hh-.012-st*max(pn.z,.12)*1.15;
     if(!top){float dk=sat((hh-rr)/.12);c=mix(vec3(.20,.15,.12),vec3(.10,.05,.04),dk)*(.25+.9*sat(dot(pn,LQ)))*(.4+1.2*fb(q*18.));c+=vec3(1.25,.40,.09)*(dk*dk*.5+.01)*(.55+.9*fb(q*14.))*(.75+.7*beat*t5+.15*t8);c+=vec3(1.9,.35,.04)*smoothstep(.06,.0,abs(fract(dk*3.+ns(q*9.))-.5)*.3)*.25;a=1.;}
     break;}f+=1.;}
   if(!hit){float ri=RS*.56*(1.+.05*beat*t5);
    if(d<ri){c=inner1(u,ri);a=1.;}
    else{vec3 bn=vec3(u,-sqrt(max(RS*RS-d2,0.)))/RS;vec3 q=Q*bn;q.xz*=ro(T*.18);vec2 pl=plate(q+wq);float gw=exp(-(d-ri)*5.)*smoothstep(RS*1.05,RS*.80,d);vec3 gc=vec3(1.3,.70,.24)*gw*(.60+.8*beat*t5+.35*t8);if(d<RS*.99&&pl.x>.155*op){c=vec3(.16,.11,.09)*(.5+fb(q*12.))+gc*.55*(.5+.8*fb(q*9.));a=1.;}else{c=gc;a=sat(gw*.9)*.95;}}
   }}
 }
 if(top){vec3 q=Q*n;q.xz*=ro(T*.18);vec3 p=n*RS;float sh=1.;if(G4>.01){vec3 w=MP-p;float tt=dot(w,LQ);sh=1.-.9*G4*smoothstep(.115,.05,length(w-tt*LQ))*step(0.,tt);}
  c=crust(q,n,G3>.01?wob(q):q,sh)*wake;c+=atm*pow(1.-n.z,2.6)*1.5*sat(dot(n,LQ)+.30)*wake;c+=G5*vec3(1.5,.7,.24)*pow(1.-n.z,4.)*exp(-pow(dot(n,LQ)-.08,2.)*30.);
  c=mix(gl,c,edge);a=max(edge,sat(max(gl.r,max(gl.g,gl.b))));}
 else c+=gl*(1.-a);
 // aurora (4): curtains of fine rays that stand up from an oval round each pole
 if(G4>.01){vec3 PO=vec3(0,1,0)*Q,e1=normalize(cross(PO,vec3(.3,.1,1.))),e2=cross(PO,e1);vec3 au=vec3(0);
  for(int i=0;i<11;i++){float h=(float(i)+h3(vec3(gl_FragCoord.xy,3.)))/11.,rr=RS*(1.015+.24*h);if(d<rr){float z=sqrt(rr*rr-d2);for(int j=0;j<2;j++){if(j==1){if(d<RS)break;z=-z;}vec3 k=vec3(u,z)/rr;float y=dot(k,PO),an=atan(dot(k,e2),dot(k,e1));float fo=.045*sin(an*3.+T*.5)+.025*sin(an*7.-T*.8);float x=(abs(y)-.80-fo+.09*h)/.040;float b=exp(-x*x);if(b>.02){float ry=pow(ns(vec3(cos(an)*17.,sin(an)*17.,T*.9+sign(y)*5.)),2.2)*2.4;b*=ry*(.45+.75*ns(vec3(cos(an)*2.,sin(an)*2.,T*.35)))*pow(1.-h,1.15);au+=b*mix(vec3(.10,1.5,.62),mix(vec3(.15,.65,1.3),vec3(.95,.22,1.25),smoothstep(.35,.95,h)),smoothstep(.10,.55,h));}}}}
  c+=au*G4*.42*(.35+.65*(1.-lit)+.45*t8)*(1.+.6*t8);a=max(a,sat(max(au.g,au.b)*.5*G4));}
 // ring of ice and rock (5), in the planet's shadow behind it
 if(G5>.01){vec2 q=u*ro(.42);q.y/=.24;float rr=length(q),an=atan(q.y,q.x)-T*.25/max(rr,.5);if(rr>1.0&&rr<1.42&&!(q.y>0.&&d<RS*(1.+.1*op)&&a>.6)){float bd=(.35+.65*smoothstep(.35,.6,ns(vec3(rr*46.,1.,2.))))*smoothstep(1.0,1.04,rr)*smoothstep(1.42,1.32,rr)*(1.-.85*smoothstep(.018,.008,abs(rr-1.215)));vec2 g=vec2(rr*52.+ns(vec3(an*6.,rr*9.,1.))*2.,an*26.+rr*31.),gi=floor(g),gf=fract(g)-.5;float gh=h3(vec3(gi.x,mod(gi.y,163.),3.));float ro2=smoothstep(.40,.12,length(gf-(vec2(h1(gh*91.),h1(gh*57.))-.5)*.4))*step(.35,gh);float tw=pow(.5+.5*sin(T*2.+gh*60.),12.)*step(.86,gh);vec3 rp=vec3(u,-q.y*.97);float sd=smoothstep(RS*.80,RS*1.02,length(rp-dot(rp,LQ)*LQ)+step(0.,dot(rp,LQ))*9.);vec3 rc=mix(vec3(.52,.44,.38),vec3(.85,.93,1.05),h1(gh*33.))*(.42+.95*ro2)*(.10+1.*sd)+tw*vec3(1.5,1.7,2.)*sd;float k=G5*bd*(.62+.35*ro2);c=mix(c,rc,k);a=max(a,k);}}
 // moons: craters, and dark while they pass behind the planet's shadow
 for(int i=0;i<2;i++){float f=float(i),g=i==0?G4:G5,w=T*(.5-.2*f)+2.2+f*2.6;vec2 m=i==0?m0:vec2(cos(w)*1.25,sin(w)*.27)*ro(.5);float R1=(.090-.03*f)*g,md=length(u-m);if(g>.01&&md<R1&&(sin(w)<0.||d>RS*(1.+.1*op))){vec3 k=vec3(u-m,sqrt(R1*R1-md*md))/R1;float cr=ns(k*5.+f*9.),cb=smoothstep(.62,.70,cr)-.6*smoothstep(.70,.78,cr);vec3 mp=vec3(m,-sin(w)*1.1);float es=dot(mp,LQ)>0.?1.:smoothstep(RS*.85,RS,length(mp-dot(mp,LQ)*LQ));c=mix(vec3(.86,.84,.80),vec3(.86,.50,.36),f)*(sat(dot(k,normalize(LQ+vec3(0,0,.35))))*1.9*(.25+.75*es)+.03)*(.55+.8*fb(k*4.+f)-.35*cb);a=1.;}}
 // T4: flocks of light. Under water as shoals in a young world, birds from stage 3 on
 if(t4>.01){float air=G3;for(int i=0;i<3;i++){float f=float(i),w=T*(.42+.07*f)+f*2.2,ti=.5-.55*f;float R2=RS*mix(.985,1.10+.05*f,air)+.10*op*RS;vec3 bz=vec3(cos(w)*R2,0.,sin(w)*R2),tg=vec3(-sin(w),0.,cos(w));bz.xy*=ro(ti);tg.xy*=ro(ti);bz.y+=.05*sin(w*2.+f);vec2 bd2=u-bz.xy;if(dot(bd2,bd2)<.13&&(bz.z>-.05||d>RS)){for(int j=0;j<11;j++){float jj=float(j),sd=mod(jj,2.)*2.-1.,k=floor((jj+1.)*.5);vec3 sp=normalize(cross(bz,tg));vec3 bp=bz-tg*k*.046+sp*sd*k*.036+sp*.006*sin(T*7.+jj);vec2 e=u-bp.xy;vec2 tt=normalize(tg.xy+.0001);float al=dot(e,tt),pe=dot(e,vec2(-tt.y,tt.x));pe=abs(pe)-.0;float fl=.6+.4*sin(T*9.+jj*1.7);float b=exp(-(al*al*15000.+pe*pe*mix(20000.,4200.,air*fl)))*1.3+.16*exp(-dot(e,e)*1500.)+.20*exp(-pe*pe*30000.)*smoothstep(-.06,.0,al)*step(al,0.);vec3 bc=mix(vec3(.25,1.25,1.15),vec3(1.5,1.2,.62),air);c+=t4*bc*b*1.15;a=max(a,sat(b*t4));}}}}
 // T7: seven stars that belong together. A hit scatters them, then they find their places again
 if(t7>.01){vec3 s=vec3(0);vec2 pr0=vec2(0);float bk=smoothstep(0.,.18,HG)*(1.-smoothstep(.8,2.2,HG))*step(HG,2.2)*smoothstep(.3,.8,HS);for(int i=0;i<7;i++){float f=float(i);float an=2.70-f*.345+.13*sin(f*2.9)+.05*sin(T*.4),rr=1.11+.10*sin(f*1.75+2.4)+.015*sin(T*.7+f);vec2 q=vec2(cos(an),sin(an))*rr*mix(1.,.94,G5);q+=bk*vec2(cos(f*2.3+HG),sin(f*3.1+HG*.7))*.30;q=clamp(q,-1.30,1.30);vec2 e=u-q;float ee=dot(e,e),br=.75+.35*sin(T*1.6+f*1.9)+.5*h1(f+1.);s+=mix(vec3(.75,.88,1.35),vec3(1.4,1.1,.70),h1(f+5.))*br*(exp(-ee*3200.)*2.6+exp(-ee*240.)*.30+.55*exp(-abs(e.x)*70.-abs(e.y)*400.)+.55*exp(-abs(e.y)*70.-abs(e.x)*400.));if(i>0){vec2 pa=u-pr0,ba=q-pr0;float h=sat(dot(pa,ba)/dot(ba,ba));float ds=length(pa-ba*h);s+=vec3(.45,.65,1.1)*exp(-ds*ds*26000.)*.55*(1.-bk)*smoothstep(0.,.12,h)*smoothstep(1.,.88,h)*(.6+.7*exp(-pow(h-fract(T*.5-f*.17)*1.6,2.)*30.));}pr0=q;}c+=s*t7;a=max(a,sat(max(s.r,s.b)*t7));}
 c+=vec3(.5,.7,1.)*H*gl*2.;return vec4(c,max(a,sat(max(gl.r,max(gl.g,gl.b)))));}
#undef S
vec4 scene(vec2 u){float fr=fract(S),sA=floor(S),sB=sA+1.;if(EX.z>0.){fr=EX.z;sA=floor(EX.w*.1+.01);sB=EX.w-10.*sA;}else if(fr<.004||fr>.996){Sg=floor(S+.5);return form(u);}
 // R450: a sunrise line sweeps over the planet and leaves the new stage behind it
 float d=dot(u,vec2(.94,.34))-mix(-1.55,1.55,fr*fr*(3.-2.*fr));Sg=d<0.?sB:sA;vec4 r=form(u);
 float dk=smoothstep(1.35,.82,length(u)),ln=(exp(-d*d*220.)+.30*exp(-d*d*16.))*dk*smoothstep(0.,.08,fr)*smoothstep(1.,.92,fr);
 r.rgb+=vec3(1.75,1.20,.58)*ln*(.25+.75*r.a);r.a=max(r.a,sat(ln*.65));return r;}` }
  });
  // ---------- the day tiers of this world, for the shared engine (script-153): texts, wave, tail ----------
  const TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // soft pieces of cloud and one drop of spray, painted once
  let PUFF = null, DROP = null;
  function puffs() {
    if (PUFF) return PUFF; const mk = f => { const c = document.createElement('canvas'); c.width = c.height = 96; f(c.getContext('2d')); return c; };
    PUFF = [0, 1, 2].map(k => mk(x => { for (let i = 0; i < 26; i++) { const h = v => { const q = Math.sin((i * 7 + k * 53 + v) * 127.1) * 43758.5453; return q - Math.floor(q); }, a = h(1) * TAU, d = 30 * Math.sqrt(h(2)), r = 8 + 13 * h(3), X = 48 + Math.cos(a) * d * 1.05, Y = 48 + Math.sin(a) * d * .55, g = x.createRadialGradient(X, Y - r * .25, 0, X, Y, r), u = Y < 48 ? '232,244,255' : '122,160,205'; g.addColorStop(0, 'rgba(' + u + ',.30)'); g.addColorStop(1, 'rgba(' + u + ',0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); } }));
    DROP = mk(x => { const g = x.createRadialGradient(48, 48, 0, 48, 48, 46); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(170,240,255,.75)'); g.addColorStop(1, 'rgba(40,170,230,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); }); return PUFF;
  }
  // sideways direction of every point taken from the path itself. The one kept by path() turns over where the path turns, which left a kink
  const straight = P0 => P0.map((p, i) => { const a = P0[Math.max(0, i - 3)], b = P0[Math.min(P0.length - 1, i + 3)], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; return { x: p.x, y: p.y, a: p.a, s: p.s, k: p.k, nx: (a.y - b.y) / d, ny: (b.x - a.x) / d }; });
  // R446: the wind of a living world: streaming clouds above, a band of torn sea with spray below, a breath of green light on the clouds.
  // P = path, newest first: {x, y, s = distance travelled there, a = age 0..1, nx, ny = up, k = 0..1 strength}
  function wind(x, P0, rr, now, al) {
    const P = straight(P0);
    if (P.length < 2 || al < .01) return; const F = puffs(), t = now / 1000, few = W.hubMotion && W.hubMotion.quality() ? 2 : 1; x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; const hs = n => { const v = Math.sin(n * 127.1 + 3.3) * 43758.5453; return v - Math.floor(v); };
    // the sea it drags along: one torn sheet of water that rolls and thins out, with foam on its crest
    x.globalCompositeOperation = 'lighter'; const N = few > 1 ? 5 : 11, roll = f => .5 + .5 * Math.sin(f * 1.15 + t * .9), edge = (p, v) => { const f = p.s / rr, w = Math.pow(1 - p.a, .8); return rr * (-.62 + (.15 + .62 * roll(f)) * (v - .5) * w + .14 * Math.sin(f * .8 + t * .5) - .22 * p.a); };
    for (let b = 0; b < 7; b++) { const i0 = Math.floor(P.length * b / 7), i1 = Math.min(P.length - 1, Math.floor(P.length * (b + 1) / 7)), m = (P[i0].a + P[i1].a) / 2; if (i1 <= i0) continue; x.beginPath(); for (let i = i0; i <= i1; i++) { const p = P[i], o = edge(p, 0); i === i0 ? x.moveTo(p.x + p.nx * o, p.y + p.ny * o) : x.lineTo(p.x + p.nx * o, p.y + p.ny * o); } for (let i = i1; i >= i0; i--) { const p = P[i], o = edge(p, 1); x.lineTo(p.x + p.nx * o, p.y + p.ny * o); } x.closePath(); x.globalAlpha = al * .42 * Math.pow(1 - m, 1.3) * Math.min(1, m * 9 + .3); x.fillStyle = b < 2 ? '#1c86c8' : '#155f9e'; x.fill(); }
    for (let j = 0; j < N; j++) { const v = Math.pow(j / (N - 1), 1.6), h = hs(j + 60), top = j === N - 1; let i = 0; for (let b = 0; b < 6 && i < P.length; b++) { x.beginPath(); let on = 0; for (; i < P.length; i++) { const p = P[i], o = edge(p, v) + rr * .03 * Math.sin(p.s / rr * 5 + j * 2 + t * 2); on++ ? x.lineTo(p.x + p.nx * o, p.y + p.ny * o) : x.moveTo(p.x + p.nx * o, p.y + p.ny * o); if (p.a > (b + 1) / 6 && on > 1) break; }
      if (on > 1) { const m = (b + .5) / 6; x.globalAlpha = al * (top ? .8 : .10 + .30 * h) * Math.min(1, m * 7) * Math.pow(1 - m, 1.5); x.strokeStyle = top ? '#dff9ff' : ['#1c7fd0', '#38c4e6', '#8fe9ff', '#1656a8'][(h * 4) | 0]; x.lineWidth = Math.max(.6, rr * (top ? .07 : .04 + .15 * (1 - h)) * (1.05 - m)); x.setLineDash(top ? [rr * .5, rr * .12, rr * .2, rr * .25] : [rr * (1 + 2 * h), rr * .3]); x.lineDashOffset = -t * rr * (.4 + h); x.stroke(); } } } x.setLineDash([]);
    // spray: drops leave the crest, rise and fall back
    for (let i = 1; i < P.length; i += few) { const p = P[i], k = Math.round(p.s / (rr * .13)); for (let j = 0; j < 2; j++) { const h = hs(k * 3 + j * 17), h2 = hs(k * 5 + j * 7); if (h2 > .55) continue; const u = cl(p.a * (1.6 + h), 0, 1), up = rr * (-.35 + (h - .3) * .6 + 1.3 * u * (1 - u) * h - .5 * u * u), z = rr * (.05 + .09 * h2) * (1 - .5 * u); x.globalAlpha = al * p.k * Math.sin(Math.PI * Math.min(1, u * 1.1 + .06)) * .95; x.drawImage(DROP, p.x + p.nx * up + (h - .5) * rr * .5 - z, p.y + p.ny * up - z, z * 2, z * 2); } }
    // clouds: two layers, the near one lower and faster, torn into longer pieces with age
    x.globalCompositeOperation = 'source-over'; for (let i = P.length - 1; i >= 0; i--) { const p = P[i], k = Math.round(p.s / (rr * .13)); if (k % (3 * few)) continue; const h = hs(k), h2 = hs(k + 91), up = rr * (.10 + .75 * h + .12 * Math.sin(t * .7 + k)), z = rr * (.55 + .55 * h2) * (.55 + .8 * p.a), q = al * p.k * Math.min(1, p.a * 8) * Math.pow(1 - p.a, 1.1) * .85, b = P[Math.min(P.length - 1, i + 3)], c = P[Math.max(0, i - 3)]; if (q < .02) continue; x.save(); x.translate(p.x + p.nx * up, p.y + p.ny * up); x.rotate(Math.atan2(c.y - b.y, c.x - b.x)); x.scale(1.25 + p.a * 1.1, .72); x.globalAlpha = q; x.drawImage(F[k % 3 < 0 ? 0 : (k / 3 | 0) % 3], -z, -z, z * 2, z * 2); x.restore(); }
    // a little northern light on the cloud tops, no curtains: those belong to Hati now
    x.globalCompositeOperation = 'lighter'; for (let i = 2; i < P.length; i += 6) { const p = P[i], X = p.x + p.nx * rr * .7, Y = p.y + p.ny * rr * .7, z = rr * 1.1, g = x.createRadialGradient(X, Y, 0, X, Y, z); g.addColorStop(0, 'rgba(70,255,190,.14)'); g.addColorStop(1, 'rgba(60,160,255,0)'); x.globalAlpha = al * p.k * (1 - p.a) * (.6 + .4 * Math.sin(t + i)); x.fillStyle = g; x.fillRect(X - z, Y - z, z * 2, z * 2); }
    x.restore();
  }
  // the tail remembers where the world was for 1.5 s, evenly spaced, so a slow and a fast phone show the same curtain
  function path(S, o, now) {
    const H = S.path || (S.path = []), rr = o.rr, L = H[0], stp = rr * .13; let sg = S.sg || 1;
    if (L && Math.hypot(o.cx - L.x, o.cy - L.y) > 180) H.length = 0;
    const p0 = H[0]; if (!p0) { H.unshift({ x: o.cx, y: o.cy, s: S.dist = S.dist || 0, t: now, nx: 0, ny: -1, k: 0 }); }
    else { const dx = o.cx - p0.x, dy = o.cy - p0.y, d = Math.hypot(dx, dy), n = Math.min(40, Math.floor(d / stp)); if (n) { let nx = -dy / d, ny = dx / d; if (ny * sg > .45) { sg = -sg; S.kk = 0; } S.sg = sg; nx *= sg; ny *= sg; const a = p0.nx * .8 + nx * .2, b = p0.ny * .8 + ny * .2;
      for (let i = 1; i <= n; i++) { const u = i / n; S.kk = Math.min(1, (S.kk || 0) + .035); let mx = p0.nx + (nx - p0.nx) * u, my = p0.ny + (ny - p0.ny) * u; const l = Math.hypot(mx, my); if (l < .2) { mx = nx; my = ny; } else { mx /= l; my /= l; } H.unshift({ x: p0.x + dx * (stp * i / d), y: p0.y + dy * (stp * i / d), s: S.dist += stp, t: p0.t + (now - p0.t) * u, nx: mx, ny: my, k: S.kk }); } } }
    // slow orbit: the light stays longer, so the tail is always about seven planet widths; a throw leaves it for 1.5 s
    const q = H[Math.min(H.length - 1, 12)], v = q ? (H[0].s - q.s) / Math.max(30, now - q.t) : 0, want = cl(rr * 7 / Math.max(v, 1e-4), 1500, 9000); S.life = S.life ? S.life + (want - S.life) * .04 : want;
    while (H.length && (now - H[H.length - 1].t > S.life || H.length > 150)) H.pop();
    H.forEach(p => { p.a = cl((now - p.t) / S.life, 0, 1); }); return H;
  }
  // R441: the same tiers over the finished picture, for phones without 3D. z = size (planet radius R), v = eased tier
  function flat(x, v, z, t, o) {
    const R = z * PR, on = n => cl(v - n + 1, 0, 1), dot = (a, b, r, c, al) => { x.globalAlpha = al; x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    x.save(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip();
    if (on(1)) { const u = (t / 15 % 1) * 2.6 - 1.3, g = x.createLinearGradient(R * (u - .28), 0, R * (u + .28), 0); g.addColorStop(0, 'rgba(255,120,60,0)'); g.addColorStop(.5, 'rgba(255,170,95,.75)'); g.addColorStop(1, 'rgba(255,120,60,0)'); x.globalAlpha = on(1); x.save(); x.rotate(.45); x.fillStyle = g; x.fillRect(-R, -R * 1.2, 2 * R, 2.4 * R); x.restore(); }
    if (on(2)) for (let i = 0; i < 5; i++) { const y = R * (-.62 + i * .31), s = ((t * (.09 + .02 * i) + i * .37) % 1) * 3 - 1.5; x.globalAlpha = .30 * on(2); x.strokeStyle = '#fff'; x.lineWidth = R * .07; x.beginPath(); x.moveTo(R * (s - .4), y); x.quadraticCurveTo(R * s, y - R * .09, R * (s + .4), y + R * .03); x.stroke(); }
    if (on(5)) { const b = Math.pow(.5 + .5 * Math.sin(t * 2.6), 3), g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(90,255,235,.55)'); g.addColorStop(1, 'rgba(40,140,255,.05)'); x.globalAlpha = on(5) * (.25 + .75 * b); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); }
    if (on(6) && o.wv > 0 && o.wv < 2.6) { const a = -(o.wa || 0), wx = Math.cos(a) * R, wy = -Math.sin(a) * R; x.globalAlpha = on(6) * (1 - o.wv / 2.6); x.strokeStyle = '#c9f4ff'; x.lineWidth = R * .12; x.beginPath(); x.arc(wx, wy, R * .85 * o.wv, 0, TAU); x.stroke(); }
    x.restore();
    if (on(3)) for (let i = 0; i < 2; i++) { const u = (t * .45 + i * .5) % 1; x.globalAlpha = on(3) * .55 * Math.sin(Math.PI * u); x.strokeStyle = '#7fe0ff'; x.lineWidth = R * .05; x.beginPath(); x.arc(0, 0, R * (.98 + .14 * u), 0, TAU); x.stroke(); }
    if (on(4)) for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const w = t * (.42 + .07 * i) + i * 2.2 - Math.ceil(j / 2) * .06, d = Math.sin(w); if (d < -.1) continue; const e = (.5 - .55 * i), a = Math.cos(w) * R * 1.12, b = d * R * .30 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * R * .045; dot(a * Math.cos(e) - b * Math.sin(e), a * Math.sin(e) + b * Math.cos(e), Math.max(.7, R * .045), '#fff3c8', on(4) * (.6 + .4 * Math.sin(t * 9 + j))); }
    if (on(7)) { const hit = o.wv > 0 && o.wv < 2.2 ? Math.sin(Math.PI * Math.min(1, o.wv / 2.2)) : 0, S = []; for (let i = 0; i < 7; i++) { const a = 2.7 - i * .345 + .13 * Math.sin(i * 2.9), r = R * (1.24 + .10 * Math.sin(i * 1.75 + 2.4)); S.push([Math.cos(a) * r + hit * R * .4 * Math.cos(i * 2.3), -Math.sin(a) * r + hit * R * .4 * Math.sin(i * 3.1)]); }
      x.globalAlpha = on(7) * .45 * (1 - hit); x.strokeStyle = '#bcd6ff'; x.lineWidth = Math.max(.5, R * .02); x.beginPath(); S.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); S.forEach((q, i) => { const k = .7 + .3 * Math.sin(t * 1.6 + i * 1.9); dot(q[0], q[1], R * .10, i % 3 ? '#8fb8ff' : '#ffd79a', on(7) * .35 * k); dot(q[0], q[1], Math.max(.7, R * .042), '#fff', on(7) * k); }); }
    if (on(8)) { const g = x.createRadialGradient(0, 0, R * .55, 0, 0, R * 1.45); g.addColorStop(0, 'rgba(40,255,190,.10)'); g.addColorStop(.35, 'rgba(60,255,200,.40)'); g.addColorStop(1, 'rgba(90,120,255,0)'); x.globalAlpha = on(8) * (.8 + .2 * Math.sin(t * 2)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.45, 0, TAU); x.fill(); }
  }
  const PR = .80;   // planet radius in look units, as in the shader
  const NAMES = ['Asleep', 'First light', 'Wind', 'High tide', 'Migration', 'Heartbeat', 'Great wave', 'Seven stars', 'Living world'];
  const TEXT = ['dim and calm, slow clouds', 'a warm sunrise line crosses the planet', 'clouds stream, and trail behind it in flight', '15% bigger, waves roll round it', 'flocks of light circle the planet', 'light pulses under sea and land', 'every hit sends a wave round the globe', 'seven stars join up; a hit scatters them', 'sea, forests and clouds glow, and a wind of clouds and sea spray follows it'];
  W.hubTierOwn = Object.assign(W.hubTierOwn || {}, { sr_world: {
    names: NAMES, text: TEXT, glow: [90, 180, 255],
    // what the tiers do differently per stage (item 15)
    note: (T, s) => T === 4 ? (s < 3 ? 'The flocks are shoals under the sea.' : 'The flocks are birds of light in the air.') : T === 5 && s === 5 ? 'The heartbeat comes from the world inside.' : T === 3 && s === 5 ? 'The plates rise and sink with the tide.' : T === 6 && s === 5 ? 'The plates lift as the wave passes.' : T === 1 && s > 3 ? 'City lights go out where the sun rises.' : T === 8 && s === 5 ? 'The world inside shines like a small sun.' : '',
    draw(I, x, o, now) {
      const T = o.T | 0, rr = o.rr; if (I.oT == null) I.oT = T >= 8 ? 1 : 0; const dt = Math.min(.1, (now - (I.oL || now)) / 1000); I.oL = now; I.oT += ((T >= 8 ? 1 : 0) - I.oT) * Math.min(1, dt * 2.5);
      I.S = I.S.filter(s => now - s.t0 < 3000); if (I.up && now - I.up.t0 > 1200) I.up = null;
      if (I.demo && T >= 6 && now - (I.oW || 0) > 5000) { I.oW = now; I.S.push({ x: o.cx, y: o.cy, t0: now, d: 1100, a: -2.5 }); }   // the shop shows the wave by itself
      if (I.demo) { if (I.oT > .01) { const P = [], n = 46, v = rr * .13; for (let i = 0; i < n; i++) { const u = i / n, d = rr * .7 + i * v, a = -.42 + .30 * Math.sin(u * 3 + now / 1700); P.push({ x: o.cx - Math.cos(a) * d, y: o.cy - Math.sin(a) * d * .8, s: now / 1000 * rr * 1.2 - i * v, a: .12 + u * .86, nx: -.18, ny: -.98, k: Math.min(1, u * 5) }); } x.save(); x.beginPath(); x.rect(o.cx - 900, o.cy - 900, 1800, 1800); x.arc(o.cx, o.cy, rr * (this.size || 1.0), 0, TAU, true); x.clip('evenodd'); wind(x, P, rr, now, I.oT * .9); x.restore(); } return; }
      const H = path(I, o, now); if (I.oT > .01) wind(x, H, rr, now, I.oT * (o.vis == null ? 1 : o.vis));
    },
    flat, wind, path, straight
  } });
})(window);
