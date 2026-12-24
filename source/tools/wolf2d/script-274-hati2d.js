// ===== Round 442 / 443 / 444: Hati (was "Aurora rock", then "Revontulet"; id ast_aurora kept so nobody loses it). A Mythic: polar-night ice with a wolf of the northern lights asleep inside (from stage 3 real pictures of a rendered animal, see tools/wolf and FEATURES_V444). 5 stages, its OWN day tiers, a wolf-tail trail, paw prints, ice chips; it looks at the finger, yawns, leaps ahead on a hard throw and falls asleep. See FEATURES_V443. =====
(function (W) {
  'use strict';
  const G = W.hubGL, ID = 'ast_aurora'; if (!G) return;
  const SHEET = W.__hubSheet || 'art/hati2d.webp?v=1';
  G.add({
    ast_aurora: { slot: 'ast', win: [0, 0.06, 1.45, 1.45], tiers: true, pic: 9.6, sheet: SHEET, lit: [.25, 1.1, .75], fn: `
#define t1 clamp(TR,0.,1.)
#define t2 clamp(TR-1.,0.,1.)
#define t3 clamp(TR-2.,0.,1.)
#define t4 clamp(TR-3.,0.,1.)
#define t5 clamp(TR-4.,0.,1.)
#define t6 clamp(TR-5.,0.,1.)
#define t7 clamp(TR-6.,0.,1.)
#define t8 clamp(TR-7.,0.,1.)
float hv,wake,snws,G5s;
float hs(float n){return fract(sin(n*12.9898+4.1)*4375.85);}
// aurora light: h = height 0..1. Green foot, blue-green body, violet top; T5 drifts it to teal / violet / pink, T8 burns the top red
vec3 pal(float h){vec3 a=mix(vec3(.08,1.45,.55),vec3(.20,.85,1.45),hv),b=mix(vec3(.10,.80,1.05),vec3(.95,.30,1.35),hv),c=mix(vec3(.60,.25,1.35),vec3(1.5,.28,.75),max(hv*.8,t8));c=mix(c,vec3(1.8,.12,.22),t8*.6);return h<.5?mix(a,b,h*2.):mix(b,c,h*2.-1.);}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;vec2 q0=v0-e0*sat(dot(v0,e0)/dot(e0,e0)),q1=v1-e1*sat(dot(v1,e1)/dot(e1,e1)),q2=v2-e2*sat(dot(v2,e2)/dot(e2,e2));float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));return -sqrt(d.x)*sign(d.y);}
float cp2(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float el2(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-3);}
// light that hangs inside the ice
vec3 deep(vec3 p){float f=p.x+.22*sin(p.z*4.+T*.45)+.10*sin(p.y*5.-T*.6+p.z*7.),g=p.x*.8+.45+.20*sin(p.z*3.-T*.35+2.);float r1=pow(ns(vec3(p.x*13.,p.z*13.,T*.7)),1.6),r2=pow(ns(vec3(p.z*11.,p.x*11.,T*.6+7.)),1.6);float h=sat(p.y*1.05+.52);float s=exp(-f*f*95.)*(.15+2.4*r1)+.8*exp(-g*g*80.)*(.12+2.3*r2);return pal(h)*s*smoothstep(-.02,.14,h)*pow(1.-h,.55);}
// a curtain that stands on an oval round the rock. sg: 1 = the near half, -1 = the far half. hd = where the wolf is, ln = how far the tail reaches
vec3 curt(vec2 u,float R1,float y0,float k,float hg,float sg,float hd,float ln,float bush){float c=u.x/R1;if(abs(c)>.999)return vec3(0);float s=sqrt(1.-c*c)*sg,a=atan(s,c);float b=mod(hd-a,6.28318)/ln;if(b>1.)return vec3(0);
 float fo=.035*sin(a*5.+T*1.1)+.022*sin(a*9.-T*1.6);float base=y0-s*R1*k+fo*(1.-bush*.6);float hh=hg*mix(1.,.16+1.30*pow(max(sin(PI*pow(b,.72)),0.),.8),bush);if(bush>.5)base-=hh*.34;float h=(u.y-base)/hh;if(h<-.08||h>1.)return vec3(0);
 float ry=pow(ns(vec3(cos(a)*9.,sin(a)*9.,T*.8)),1.7)*1.5+.55*pow(ns(vec3(cos(a)*26.,sin(a)*26.,T*1.5)),2.);float fur=.45+1.1*ns(vec3(h*13.+sin(a*4.+T)*1.2,a*2.2+T*2.2,3.));ry=mix(ry,fur,bush*smoothstep(.75,.15,b));
 float v=mix(smoothstep(-.06,.05,h)*pow(max(1.-h,0.),1.35),smoothstep(-.08,.25,h)*smoothstep(1.,.62,h),bush*smoothstep(.85,.2,b));return pal(mix(h,sat(h*.55+b*.6),bush))*ry*v*(1.-b*b)*min(mix(1.6,1.,bush),.75/max(abs(s),.42))*(sg>0.?1.:.62)*smoothstep(.999,.93,abs(c));}
// one ice crystal (six sides, three-sided tip): returns depth, sets normal and distance to the nearest edge
float xt(vec2 u,vec3 b,vec3 ax,float r,float hh,out vec3 n,out float ed){vec3 e1=normalize(cross(ax,vec3(.31,.2,.93))),e2=cross(ax,e1),o=vec3(u,0.)-b;float zn=-9.,zf=9.;n=vec3(0,0,1);ed=9.;vec3 m;float q;
 for(int i=0;i<10;i++){float f=float(i),h=r;if(i<6){float a=f*1.0472;m=cos(a)*e1+sin(a)*e2;}else if(i<9){float a=(f-6.)*2.0944+.52;m=normalize((cos(a)*e1+sin(a)*e2)*.86+ax*.50);h=hh*.50;}else{m=-ax;h=hh*.06;}
  q=dot(o,m);if(abs(m.z)<1e-3){if(q>h)return -9.;continue;}float z=(h-q)/m.z;if(m.z>0.){if(z<zf){zf=z;n=m;}}else zn=max(zn,z);}
 if(zf<zn)return -9.;vec3 p=o+vec3(0,0,zf);float s1=9.;
 for(int i=0;i<9;i++){float f=float(i),h=r;if(i<6){float a=f*1.0472;m=cos(a)*e1+sin(a)*e2;}else{float a=(f-6.)*2.0944+.52;m=normalize((cos(a)*e1+sin(a)*e2)*.86+ax*.50);h=hh*.50;}if(dot(m,n)<.999)s1=min(s1,(h-dot(p,m))/sqrt(max(1.-dot(m,n)*dot(m,n),.02)));}
 ed=s1;return b.z+zf;}
vec3 ice(vec3 n,float ed,vec3 p,float clear,float shade){vec3 rf=reflect(vec3(0,0,-1),n);float nv=sat(n.z),fr=.05+.95*pow(1.-nv,4.),df=sat(dot(n,L));vec3 rd=refract(vec3(0,0,-1),n,.76);
 vec3 bd=mix(vec3(.004,.006,.014),vec3(.016,.050,.095),clear);vec3 c=bd*(.35+1.1*df)*shade+env(rf,.10)*(fr*.8+.035+.05*clear)*.85*shade;c+=clear*env(rd,.25)*vec3(.16,.40,.52)*.15;
 float fz=fb2(p*15.);float fst=smoothstep(.060+.025*clear,.0,ed+(fz-.5)*.10);c=mix(c,vec3(.62,.80,.96)*(.05+.62*df*shade+.05*n.y),fst*(.60+.2*clear));c+=vec3(.55,.8,1.)*exp(-ed*ed*6000.)*(.10+.75*df)*shade;c+=vec3(1.6,1.7,1.8)*pow(sat(dot(rf,L)),90.)*shade;return c;}
// ===== R446: the wolf is one painted head (2D), cut into parts by tools/wolf2d. TX = 3 cells side by side: head with shut eyes and no jaw, jaw, maps (red eyes, green sway, blue nearness). =====
// screen colour -> the light value that comes out as this colour after the film curve in main
vec3 lin(vec3 c){vec3 y=min(pow(c,vec3(2.2)),vec3(.965)),A=2.43*y-2.51,B=.59*y-.03;return (-B-sqrt(max(B*B-.56*A*y,0.)))/(2.*A);}
vec4 cel1(float i,vec2 q){if(max(abs(q.x),abs(q.y))>.495)return vec4(0);return texture2D(TX,vec2((i+q.x+.5)/3.,q.y+.5));}
vec4 cel(float i,vec2 q,float px){vec2 e=vec2(px*.25,-px*.25);return .25*(cel1(i,q+e.xx)+cel1(i,q+e.xy)+cel1(i,q+e.yx)+cel1(i,q+e.yy));}
// what it looks at by itself: a quick turn of the head, then it holds still
float idle(float o){float t=T/3.1+o,i=floor(t),a=floor(h1(i*1.7+o)*3.)-1.,b=floor(h1((i-1.)*1.7+o)*3.)-1.;return mix(b,a,smoothstep(0.,.16,t-i))*.5;}
float blink(float o){float t=mod(T+o,5.3);return smoothstep(0.,.06,t)*smoothstep(.20,.10,t);}
// the living wolf. g = where it looks (-1..1), lid 0 open .. 1 shut, jw = jaw (0 as painted, + wider, - closed), st = the mane streams (-1..1), al = the hour goal is reached, fl = how much the mane burns
vec4 hati(vec2 q,float px,vec2 g,float lid,float jw,float st,float al,float fl,out vec3 gl){
 gl=vec3(0);if(max(abs(q.x),abs(q.y))>.62)return vec4(0);vec2 q0=q;
 vec2 e1=q-vec2(-.225,.27),e2=q-vec2(.222,.27);float ea=exp(-dot(e1,e1)*55.),eb=exp(-dot(e2,e2)*55.);q.x+=.030*V*(ea+eb);q.y+=.014*abs(V)*(V>0.?eb:ea);
 vec3 m=cel1(2.,clamp(q,-.49,.49)).rgb;float sw=m.g;
 q+=sw*(vec2(ns(vec3(q*6.,T*.8)),ns(vec3(q*6.+7.,T*.8+3.)))-.5)*(.045+.05*abs(st));float bh=max(smoothstep(.02,.34,-q.x*sign(-st)),smoothstep(.20,.42,q.y)*.8)*(1.-ea)*(1.-eb);q.x-=sw*(st*.085*bh*(.6+.5*sin(q.y*19.+T*9.)*.5)+.010*sin(q.y*24.-T*2.6));q.y+=sw*abs(st)*bh*.030*sin(q.x*17.*sign(st+.001)-T*12.);
 float nr=cel1(2.,clamp(q-g*vec2(.050,.036)*m.b,-.49,.49)).b;q-=g*vec2(.050,.036)*nr;q.x+=g.x*.012;
 vec4 h=cel(0.,q,px),j=cel(1.,q+vec2(-g.x*.004,jw),px);h=j+h*(1.-j.a);if(h.a<.004&&fl<.01)return vec4(0);
 float y=dot(h.rgb,vec3(.333))/max(h.a,.004);y=mix(y,pow(y,.62)*1.12,SD);vec3 c=mix(vec3(.006,.010,.022),mix(vec3(.62,.80,1.),vec3(1),smoothstep(.5,.85,y)),pow(y,1.15)*1.28);
 // moonlight on the edge that faces it, northern light on the other
 float r1=h.a-cel1(0.,q+LL.xy*.022).a*.98,r2=h.a-cel1(0.,q-LL.xy*.018).a*.98;float rk=(1.-j.a)*smoothstep(.02,.16,y);c+=(vec3(.34,.50,.62)*sat(r1)*.8+pal(.35)*sat(r2)*.40*wake)*rk;
 // eyes: light, not lines
 vec2 b1=q-vec2(-.106,.010),b2=q-vec2(.106,.010);float op=smoothstep(.0,-.016,q.y-(.048-.092*lid)-.35*abs(abs(q.x)-.106)),ey=cel1(2.,clamp(q,-.49,.49)).r*op;vec3 bl=mix(vec3(.02,.62,1.),vec3(.35,.85,1.),SD);c=mix(c,mix(bl,vec3(.92,1.,1.),smoothstep(.55,.85,ey)),sat(ey*2.));
 float ha=(exp(-dot(b1,b1)*420.)+exp(-dot(b2,b2)*420.))*(1.-lid);c+=bl*ha*(.34+.30*al+.05*sin(T*2.2));vec3 o=lin(clamp(c,0.,1.));o+=o*sat(ey*2.)*(.5+1.1*al);gl=bl*(exp(-dot(b1,b1)*70.)+exp(-dot(b2,b2)*70.))*(1.-lid)*(.05+.10*al);
 // stage 5: the hair ends burn into northern light
 if(fl>.01){float f=0.;for(int i=1;i<5;i++){float k=(float(i)-.7)*.052*(.45+1.1*ns(vec3(q.x*26.+st*3.,q.y*5.-T*1.4,T*.4)));vec2 p=q+vec2(-st*k*1.8+.09*(ns(vec3(q.x*8.,q.y*8.-T*.9,2.))-.5),-k);f+=cel1(0.,p).a*(1.-float(i)*.2);}float n=ns(vec3(q.x*15.+st*4.,q.y*7.-T*1.5,T*.35));f*=smoothstep(.36,.80,n)*smoothstep(-.10,.16,q.y);gl+=pal(sat(.15+q.y*1.5))*f*.42*fl*(1.-h.a);}
 return vec4(o,h.a);}
void put(inout vec3 c,inout float a,vec4 w,float k){c=mix(c,w.rgb,w.a*k);a=max(a,w.a*k);}
// cold breath from the mouth at m, drifting along d
vec3 breath(vec2 u,vec2 m,vec2 d,float k){vec3 s=vec3(0);for(int i=0;i<3;i++){float f=float(i),t=fract(T*.42+f*.09),z=.05+.20*t;vec2 p=u-m-d*(.04+.42*t)-vec2(.03*f,.06*t*f);float n=ns(vec3(p*9.-d*t*3.,T*.7+f*3.));s+=vec3(.55,.75,.85)*exp(-dot(p,p)/(z*z))*smoothstep(.25,.75,n)*smoothstep(0.,.12,t)*pow(1.-t,1.7);}return s*k*.15;}
// northern light turning in slow whirls behind the wolf, like brush strokes
vec3 whirl(vec2 u){vec2 p=u;for(int i=0;i<3;i++){float f=float(i);vec2 o=i==0?vec2(-.62,.42):i==1?vec2(.66,.78):vec2(.55,-.10);vec2 d=p-o;float r=dot(d,d);p=o+d*ro((i==1?-1.:1.)*(2.9-.5*f)*exp(-r*(2.6+f*.6))+.10*sin(T*.23+f*2.));}
 float w=ns(vec3(p.x*1.3+T*.05,p.y*3.2-T*.04,1.)),b=ns(vec3(p.x*2.1-T*.10,p.y*11.+w*3.,T*.09)),h=ns(vec3(p.x*4.-T*.16,p.y*30.+w*7.,T*.12+4.));float m=smoothstep(.40,.74,w*.55+b*.45)*(.30+1.15*h*h+.45*b);float r=length(u-vec2(0,.16));return pal(sat(.12+.95*w*w+.30*u.y))*m*smoothstep(1.32,.45,r);}
`, scene: `
vec4 scene(vec2 u){hv=t5*(.42+.42*sin(T*.45+u.x*1.6+u.y*1.2));if(EN>.5)hv=max(hv,.40+.40*sin(T));float px=W0.w*2./R.y;if(TL<-.5){wake=1.;vec3 x;vec4 w=hati((u-vec2(0,-.04))/2.4,px/2.4,vec2(0,1.3),.9,.055,0.,0.,0.,x);return vec4(w.rgb,w.a);}float slp=smoothstep(.5,1.,TL);wake=(.42+.58*(TR<-.5?1.:t1))*(1.-.55*slp)*(1.+.15*step(CO.z,1.5)*sat(CO.z));float al=CO.z<1.5?sat(CO.z):0.,shk=CO.z<1.5?0.:sat(CO.z-2.),snw=sat(TL-1.),runs=G5*sat(-FL),lea=sat(FN);float pl5=1.+t5*.28*sin(T*2.1);
 vec3 c=vec3(0);float a=0.;vec3 gz=vec3(0);
 float hwl=RT<4.?smoothstep(.2,1.3,RT)*smoothstep(4.,3.,RT)*(1.-slp)*(1.-runs):0.,sweep=RT<4.?sin(sat(RT/4.)*PI):0.;
 float R0=mix(mix(mix(.86,.82,G2),.60,G3),mix(.68,.70-.14*runs,G5),G4);float cy=mix(mix(0.,-.30,G3),mix(-.30,-.76-.18*runs,G5),G4);
 vec2 k0=(u-vec2(0,cy))*vec2(1.,mix(1.,1.55,G5));float up=step(.01,G3);
 // the light behind everything
 float lm=max(0.,length(k0)-R0);gz+=pal(sat(.25+u.y*.5))*exp(-lm*8.)*(.085+.03*G2+.10*t8)*wake;
 // curtains: far half first. T3 for every stage, the crown (3), the tail wrapped round the rock (4), the running tail (5)
 float cu=max(t3*.75,G3*(1.-G4)),hc=mix(.62,.80,G3*(1.-G4))*(1.+.45*t8)*(1.+.12*t3);float R1=mix(R0*1.10,.70,G3*(1.-G4)),y1=cy+mix(.10,.36,G3*(1.-G4));
 if(G4>.01){vec2 wd=(u-vec2(.05,mix(.02,.30,G5)))*vec2(1.,mix(1.,.8,G5));c+=whirl(u)*(1.-.62*exp(-dot(wd,wd)*3.2))*G4*(.42+.10*t3+.22*t8+.35*sweep)*wake*pl5;}
 vec3 bk=vec3(0);if(cu>.01)bk+=curt(u,R1,y1,.26,hc,-1.,0.,6.2832,0.)*cu*(1.-.7*G4);c+=bk*wake*pl5;
 // ---- the ice core: a cut stone of twenty faces
 if(length(k0)<R0*1.25){mat3 M=Q;float yw=T*.16;vec3 ro3=M*vec3(k0,0),rd=M*vec3(0,0,1);if(up>.5){ro3=vec3(k0,0);rd=vec3(0,0,1);ro3.xz*=ro(yw);rd.xz*=ro(yw);}
  float zf=9.,zn=-9.;vec3 no=vec3(0,0,1);bool ot=false;for(int i=0;i<20;i++){float f=float(i),y=1.-2.*(f+.5)/20.,q=sqrt(1.-y*y),an=f*2.39996;vec3 m=vec3(q*cos(an),y,q*sin(an));float h=R0*(.84+.15*h1(f*1.7+2.)),b=dot(ro3,m),e=dot(rd,m);if(e>1e-3){float z=(h-b)/e;if(z<zf){zf=z;no=m;}}else if(e<-1e-3)zn=max(zn,(h-b)/e);}
  if(zf>zn){vec3 p=ro3+rd*zf;float ed=9.;for(int i=0;i<20;i++){float f=float(i),y=1.-2.*(f+.5)/20.,q=sqrt(1.-y*y),an=f*2.39996;vec3 m=vec3(q*cos(an),y,q*sin(an));float dn=dot(m,no);if(dn<.999)ed=min(ed,(R0*(.84+.15*h1(f*1.7+2.))-dot(p,m))/sqrt(max(1.-dn*dn,.02)));}
   vec3 n;if(up>.5){n=no;n.xz*=ro(-yw);}else n=no*M;vec3 P=vec3(k0,zf);float clr=mix(.0,1.,G2);
   vec3 ic=ice(n,ed,p*1.3,clr,1.);vec3 g=refract(vec3(0,0,-1),n,.74);vec3 dl=vec3(0);float hsh=hs(dot(floor(no*9.),vec3(1.,7.,31.)));float win=mix(.10+1.05*smoothstep(.45,.75,hsh),1.,G2);for(int i=0;i<8;i++){vec3 x=P/R0+g*(.10+float(i)*.20);x.xz*=ro(hsh*6.28*G2*(1.-G3));x.y+=(hs(hsh*9.)-.5)*.5*G2*(1.-G3);if(dot(x,x)<1.05)dl+=deep(x*.92)*(1.-float(i)*.07);}
   ic+=dl*win*mix(.44,.62,G2)*wake*pl5*(1.-.55*smoothstep(.05,.0,ed))*(1.-.80*G4);
   ic+=G2*(1.-.6*G3)*wake*pal(sat(P.y/R0*.5+.45))*exp(-ed*ed*4500.)*.55;
   // from stage 4: dark stone under snow, so the wolf stands out
   if(G4>.01){float gr=fb2(p*7.),sno=smoothstep(.12,.40,n.y+.45*(gr-.5)+.16*P.y/R0);vec3 sto=(vec3(.018,.022,.032)+vec3(.10,.115,.14)*sat(dot(n,L))*(.35+gr))*(1.-.6*smoothstep(.03,.0,ed))+env(reflect(vec3(0,0,-1),n),.35)*.035;sto=mix(sto,vec3(.55,.70,.88)*(.10+.80*sat(dot(n,L)))*(.75+.5*fb2(p*22.)),sno);sto+=pal(.15)*exp(-ed*ed*2600.)*.22*wake;ic=mix(ic,sto,G4*.92);}
   // stage 3: the sleeper, curled up in the ice, breathing
   if(G3>.01&&G4<.99){float zz=G3*(1.-G4);vec2 q=(k0+g.xy*.04-vec2(0,.02+.008*sin(T*1.3)))/1.42;vec3 x;vec4 h=hati(q,px/1.42,vec2(0,-.4),1.,-.050,0.,0.,0.,x);ic*=1.-.72*zz*smoothstep(.62,.30,length(q));ic=mix(ic,h.rgb*vec3(.85,1.15,1.15)*1.9,h.a*zz*.95*(1.-.5*smoothstep(.03,.0,ed)));ic+=zz*pal(.15)*exp(-dot(q-vec2(0,-.24),q-vec2(0,-.24))*60.)*(.10+.12*sin(T*1.3));}
   // T1: green light wakes along the frost edges
   float rn=pow(.5+.5*sin(dot(p,vec3(5.,3.,4.))-T*1.9),3.);ic+=t1*pal(.12)*exp(-ed*ed*1500.)*(.35+1.7*rn);
   // T6: a hit cracks the ice with light, then it freezes again
   vec3 wd=normalize(vec3(cos(WV.y),-sin(WV.y),.55));float far=acos(clamp(dot(normalize(P),wd),-1.,1.)),op=smoothstep(0.,.25,WV.x*5.-far)*smoothstep(2.4,.7,WV.x+far*.25);vec3 c1=normalize(cross(wd,vec3(.2,1.,.3))),c2=cross(wd,c1),pn=normalize(P);float ba=atan(dot(pn,c2),dot(pn,c1))+.55*(ns(p*3.2)-.5)+.22*(ns(p*9.)-.5);float cs=ba/6.28318*7.,cw=abs(fract(cs)-.5)*2.,dr=.45+.55*hs(floor(cs)+3.);float ck=(1.-cw)*(.30+far)*.42+max(far-dr*2.4,0.)*.4;float cb=abs(fract(cs*2.+far*1.3)-.5)*far*.5+step(far,.5)+step(hs(floor(cs*2.)),.45);ck=min(ck,cb+.01);ic+=t6*op*(mix(vec3(.9,1.6,1.4),pal(.2)*1.6,sat(WV.x))*smoothstep(.028,.0,ck)*1.8+pal(.2)*smoothstep(.12,.0,ck)*.45+vec3(1.,1.3,1.25)*exp(-far*7.));
   c=mix(c,ic*(1.-.45*G5),1.);a=1.;}
 }
 if(G2>.01&&G3<.99){float bz=-9.,be=9.;vec3 bn=vec3(0),bp=bn;for(int i=0;i<7;i++){float f=float(i),y=1.-2.*(f+.5)/7.,q=sqrt(1.-y*y);vec3 ax=vec3(q*cos(f*2.4+.8),y,q*sin(f*2.4+.8))*Q;vec3 b=ax*R0*.60;b.y+=cy;float hh=(.62+.22*hs(f))*G2*(1.-G3);if(length(u-b.xy)>hh+.15)continue;vec3 n;float ed;float z=xt(u,b,ax,.105+.05*hs(f+3.),hh,n,ed);if(z>bz&&(z>0.||a<.5)){float zc=sqrt(max(R0*R0*.80-dot(k0,k0),0.));if(a>.5&&z<zc)continue;bz=z;bn=n;be=ed;bp=vec3(u-b.xy,z);}}
  if(bz>-8.){vec3 ic=ice(bn,be,bp*2.+3.,.8,bz>0.?1.:.6);ic+=pal(sat(u.y*.5+.45))*(.10+.45*pow(1.-sat(bn.z),2.)+.25*exp(-be*be*2600.))*wake;c=mix(c,ic,.92*(1.-G3));a=max(a,1.-G3);}}
 // ---- ice spires: a crown (3), pushed apart (4), free splinters round the core (5)
 if(G3>.01){float bz=-9.;vec3 bn=vec3(0),bp=bn;float be=9.;for(int i=0;i<7;i++){float f=float(i),an=f*.8976+T*.16*(1.-G5)+.3,hh=(.62+.34*h1(f+2.))*mix(1.,.34,G5)*G3;float til=mix(.30,.62,G4);vec3 dr=vec3(cos(an),0.,sin(an)),ax=normalize(vec3(0,1,0)+dr*til);vec3 b=vec3(0,cy+R0*.30,0)+dr*R0*mix(.62,.86,G4);if(G5>.01){ax=normalize(mix(ax,vec3(dr.x*.75,1.,dr.z*.5),G5));b=mix(b,vec3(0,cy+R0*.24,0)+dr*vec3(R0*.92,0.,R0*.6)+vec3(0,-dr.z*.10,0),G5);}
   if(f>5.5&&i==6){hh*=1.;}vec2 q=u-b.xy;float t=dot(q,normalize(ax.xy+1e-4));if(t<-.12||t>hh*1.15+.1||abs(q.x*ax.y-q.y*ax.x)>.24)continue;vec3 n;float ed;float z=xt(u,b,ax,mix(.105,.062,G5)*(.8+.4*h1(f+7.)),hh,n,ed);if(z>bz&&(z>0.||a<.5||length(k0)>R0*.96)){bz=z;bn=n;be=ed;bp=vec3(u-b.xy,z);}}
  if(bz>-8.){vec3 ic=ice(bn,be,bp*2.+3.,.8,bz>0.?1.:.55);float hy=sat((u.y-cy-R0*.2)*1.25);ic+=pal(hy*.95)*(.05+.40*exp(-hy*2.6)+.26*pow(1.-sat(bn.z),2.)+.30*pow(ns(vec3(bp.x*14.,bp.y*2.5-T*.7,bp.z*9.)),2.5))*wake*(1.+t8*.6)+t1*pal(.12)*exp(-be*be*2600.)*.9;float k=.86;c=mix(c,ic,k);a=1.;}}
 // ---- 4: the ice is open and the wolf looks out
 if(G4>.01&&G5<.99){float aw=G4*(1.-G5);vec2 f=(u-vec2(.02*sin(T*.7),cy+.06+.012*sin(T*1.7)))/.86;f*=ro(.05*sin(T*.5));vec2 cu2=u-vec2(0,cy);float ca=atan(cu2.y,cu2.x)/6.28318*9.+.35,ci=floor(ca),cf=fract(ca);float rm=length(cu2)-R0*mix(.62+.34*hs(mod(ci,9.)+2.),.62+.34*hs(mod(ci+1.,9.)+2.),cf);float ho=smoothstep(.02,-.02,rm);c=mix(c,vec3(.001,.005,.008)+pal(.2)*.045*exp(rm*9.)+vec3(.35,.60,.72)*smoothstep(.028,.0,abs(rm))*(.35+.65*hs(mod(ci,9.)+5.)),ho*aw*a);
  // the head: looks, yawns (FL), snarls after a hit (HG), howls, sleeps
  float yn=sat(FL)*(1.-hwl),sn=smoothstep(0.,.08,HG)*smoothstep(1.1,.6,HG)*step(.3,H+t6);vec2 wu=u-vec2(.010*sin(T*.7),cy+.44+.012*sin(T*1.7)-.05*slp+.05*sin(PI*lea)+.07*hwl);wu*=ro(.04*sin(T*.5)-.05*CO.x);wu/=1.86*(1.+.14*sin(PI*lea)+.05*sn);wu.x+=.012*shk*sin(T*46.);
  vec2 g=CO.xy*(1.-slp);g.x+=idle(0.)*(1.-slp)*step(abs(CO.x),.12);g.y=mix(g.y,1.5,hwl);g.y-=.5*slp;vec3 gg;
  vec4 w=hati(wu,px/1.86,g,max(max(slp,blink(0.)*step(abs(CO.x),.5)),max(yn*.8,hwl*.75)),.004*sin(T*1.7)+.050*max(yn,hwl)+.022*sn-.052*slp,CO.x*lea*(1.-lea)*2.,sat(al+sn),0.,gg);
  if(snw>.01)w.rgb=mix(w.rgb,vec3(.62,.80,.95)*(.4+.8*ns(vec3(wu*60.,1.))),snw*.8*smoothstep(.06,.30,wu.y-.10+.26*(ns(vec3(wu*16.,2.))-.5)));put(c,a,w,smoothstep(-.44,-.30,wu.y-.25*wu.x*wu.x)*aw);c+=gg*aw*wake;
  c+=breath(u,vec2(g.x*.10,cy+.44-.62),vec2(g.x*.7+.18,-.45),aw*(.55+.9*sat(BK))*(1.-hwl));
  if(hwl>.01){for(int i=0;i<3;i++){float f=fract(RT*.55+float(i)/3.),rr=length(u-vec2(0,cy+.25))-f*1.3;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*hwl*.30*(1.-a*.6);}}}
 // near halves
 vec3 nr=vec3(0);if(cu>.01)nr+=curt(u,R1,y1,.26,hc,1.,0.,6.2832,0.)*cu*mix(.75,.55,G3*(1.-G4))*(1.-.92*G4);c+=nr*wake*pl5;
 // ---- 5: the wolf has left the stone. FL < 0 = fast flight, CO.x = which way; FN = leap; TL = sleep, above 1 = snow falls on it
 if(G5>.01){float up=1.-runs,sg=CO.x<0.?-1.:1.,jp=lea>.001?sin(PI*lea):0.,yn=sat(FL)*(1.-hwl),sn=smoothstep(0.,.08,HG)*smoothstep(1.1,.6,HG)*step(.3,H+t6);
  // two young wolves at T8, a little behind
  if(t8>.01&&slp<.5){for(int i=0;i<2;i++){float f=float(i),d=f*2.-1.,hk=smoothstep(.25*f,.6+.25*f,hwl);vec2 o=mix(vec2(d*.84,-.42-.06*f),vec2(-sg*(.55+.36*f),-.40+.62*f),runs);vec2 q=(u-o-vec2(0,.02*sin(T*1.5+f*2.)))*ro(d*.12-sg*.10*runs)/.92;vec3 x;vec4 w=hati(vec2(q.x*d,q.y),px/.92,vec2((runs>.5?sg*.7:CO.x)*d+idle(5.+f*3.),mix(CO.y,1.5,hk)),max(blink(1.7+f),hk*.75),.050*hk-.030*(1.-hk),-sg*d*runs,al,0.,x);put(c,a,vec4(w.rgb*vec3(.62,.70,.80),w.a),t8*G5);c+=x*t8*.5;}}
  vec2 o=vec2(sg*.10*runs+CO.x*.36*jp,.17+.012*sin(T*1.5)-.10*slp+.06*hwl+CO.y*.30*jp);float sc=2.22*(1.+.16*jp+.04*sn-.05*slp+.012*sin(T*1.5));vec2 q=(u-o)*ro(sg*-.14*runs+.03*sin(T*.5)*up-.05*CO.x*up)/sc;q.x+=.010*shk*sin(T*46.);
  vec2 g=mix(CO.xy,vec2(sg*.8,0.),runs);g.x+=idle(2.)*step(abs(CO.x),.12)*(1.-slp);g.y=mix(g.y,1.5,hwl)-.5*slp;float bi=jp*step(.5,lea)*step(lea,.8);vec3 gg;
  vec4 w=hati(q,px/sc,g,max(max(slp,blink(0.)*up),max(yn*.8,hwl*.75)),.004*sin(T*1.5)+.050*max(yn,hwl)+.024*sn+.040*jp-.080*bi-.052*slp+.010*runs*sin(T*9.),-sg*max(runs,jp*.8),sat(al+sn),G5*(1.-slp)*(.55+.45*t3+.5*t8),gg);
  if(snw>.01)w.rgb=mix(w.rgb,vec3(.62,.80,.95)*(.4+.8*ns(vec3(q*60.,1.))),snw*.8*smoothstep(.06,.30,q.y-.10+.26*(ns(vec3(q*16.,2.))-.5)));put(c,a,w,G5);c+=gg*G5*wake;
  c+=breath(u,o+vec2(g.x*.10,-.29*sc),mix(vec2(g.x*.7+.18,-.45),vec2(-sg*1.2,-.2),runs),G5*(.45+1.*sat(BK)+.4*runs)*(1.-hwl)*(1.-.6*slp));
  if(hwl>.01){for(int i=0;i<3;i++){float f=fract(RT*.55+float(i)/3.),rr=length(u-vec2(0,-.35))-f*1.6;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*hwl*.28*(1.-a*.7);}}}
 // the snow it shakes off
 if(shk>.01){for(int i=0;i<10;i++){float f=float(i),t=fract(T*1.6+h1(f+2.)),an=f*2.4;vec2 e=u-vec2(0,.35*G5-.05)-vec2(cos(an),sin(an)*.8+.3)*(.35+.65*t)+vec2(0,.7*t*t);c+=vec3(.85,.95,1.)*exp(-dot(e,e)*1500.)*(1.-t)*shk*G4;}}
 c+=gz*(1.-a);
 // snow that drifts round it (from 2), more with T2
 float sn=max(G2,t2);if(sn>.01){for(int i=0;i<12;i++){float f=float(i);if(f>5.+7.*t2)break;float t=fract(T*(.07+.05*h1(f+3.))+h1(f+9.)),an=f*2.4+T*.25;vec2 q=vec2(cos(an)*(.75+.5*h1(f+1.))+.05*sin(T+f),1.15-2.2*t);vec2 e=u-q;float d2=dot(e,e),sz=mix(1700.,4200.,h1(f+5.));c+=sn*vec3(.85,.95,1.05)*(exp(-d2*sz)+.6*exp(-abs(e.x)*90.-abs(e.y)*300.)+.6*exp(-abs(e.y)*90.-abs(e.x)*300.))*sin(t*PI)*(.5+.5*sin(T*2.+f*3.));}}
 // T4 in the picture itself: glowing marks circle under the rock (frost stars while the wolf sleeps, paws once it is awake)
 if(t4>.01){for(int i=0;i<5;i++){float f=float(i),an=f*1.2566-floor(T*1.6)*.0+T*.0,ag=fract(T*.32+f*.2),wv=an+.6;vec2 q=vec2(cos(wv+f*0.)*1.12,-.62-sin(wv)*.42);vec2 e=(u-q)*ro(wv*.6)*1.;float m=0.;if(S>3.5){m=smoothstep(.012,-.004,el2(e,vec2(.034,.027)));for(int j=0;j<4;j++){float b=(float(j)-1.5)*.55;m=max(m,smoothstep(.008,-.004,length(e-vec2(sin(b),cos(b))*.058)-.013));}}else{float r=length(e),b=atan(e.y,e.x);m=smoothstep(.010,.0,abs(sin(b*3.))*r)*smoothstep(.075,.05,r);}c+=t4*pal(.15)*m*pow(1.-ag,1.4)*1.5*(1.-a);}}
 // T7: the polar star and a halo of ice light
 if(t7>.01){vec2 q=u-vec2(0,1.23);c+=t7*stars4(q,.24)*vec3(.9,1.05,1.3)*(1.+.25*sin(T*1.7));float r=length(u-vec2(0,-.02)),h=exp(-pow((r-1.24)*60.,2.))*.13+exp(-pow((r-1.24)*13.,2.))*.03;float dg=exp(-dot(vec2(abs(u.x)-1.22,(u.y+.02)*.55),vec2(abs(u.x)-1.22,(u.y+.02)*.55))*170.);c+=t7*(1.-a)*(h*mix(vec3(1.2,.75,.5),vec3(.6,.9,1.4),smoothstep(1.21,1.27,r))+dg*vec3(1.2,1.05,.85)*.13);}
 // T8: solar storm, red and violet fans
 if(t8>.01){float an=atan(k0.x,k0.y);float ry=pow(ns(vec3(cos(an)*7.,sin(an)*7.,T*.7)),2.6)*2.2+.5*pow(ns(vec3(cos(an)*19.,sin(an)*19.,T*1.3)),3.);float rr=length(k0);c+=t8*(1.-a)*mix(vec3(.10,1.1,.6),mix(vec3(1.5,.12,.30),vec3(.75,.18,1.4),ns(vec3(cos(an)*2.,sin(an)*2.,T*.3))),smoothstep(R0,R0+.35,rr))*ry*exp(-max(rr-R0,0.)*3.6)*smoothstep(1.38,.95,rr)*.55;}
 return vec4(c,max(a,sat(max(c.r,max(c.g,c.b)))));}` }
  });
  // ---------- the item: same id, now Mythic with five stages (script-116 holds its row in the shop list) ----------
  const L = W.hubR351l, A = W.hubR349, H = W.hubR312, M = W.hubMotion, TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const STAGES = ['Night Stone: black polished ice with frost edges. Real northern light moves deep inside.', 'Frozen Sky: the stone clears. Every face shows another part of the aurora, and snow drifts round it.', 'Crown of Lights: tall ice spires with curtains between them. A wolf sleeps deep in the ice.', 'The Stirring: the ice is open. A wolf looks out, dark as the night, with burning blue eyes. It watches your finger, and snarls at every hit.', 'Moon Chaser: the wolf has left the stone. Its hair ends burn into northern light, and in fast flight the mane streams behind it. Now and then it howls, and the sky answers.'];
  if (L && H && M) {
    const it = H.byId[ID]; L.stages[ID] = STAGES; L.count[ID] = 5; const st0 = H.shop(), un = L.unlocked ? L.unlocked(ID) : 1; if (st0.own[ID] && un > ((st0.us || {})[ID] || 1)) { (st0.us = st0.us || {})[ID] = un; H.shopSave(st0); } if (A.by) A.by[ID] = it; M.oldNames[ID] = 'Aurora rock Revontulet';
    if (W.hubR386 && !W.hubR386.mythics.includes(ID)) W.hubR386.mythics.push(ID);
    const pool = W.hubR312crates && W.hubR312crates.items; if (pool && !pool.some(q => q.id === ID)) pool.push(it);
    // only until the finished picture has loaded
    M.painters[ID] = p => { p.stone(40, '#9fe9ff', '#12283c', 9, 2); p.oval(0, 2, 26, 7, null, '#59ffc0', 3); p.oval(0, -8, 22, 6, null, '#8f7bff', 2);
      if (p.s >= 2) for (const d of [-1, 1]) p.line([d * 30, -24, d * 42, -38, d * 38, -20], '#bfefff', 1, '#2a6f8a');
      if (p.s >= 3) for (const d of [-20, -7, 7, 20]) p.line([d - 5, -26, d * 1.25, -50, d + 5, -26], '#dff8ff', 1, '#2b7f92');
      if (p.s >= 4) { p.line([-19, 8, -21, -22, -8, -10, 8, -10, 21, -22, 19, 8, 0, 25], '#9fffe0', 1, '#17866c'); for (const d of [-8, 8]) p.oval(d, 1, 3, 1.8, '#fff3a0'); }
      if (p.s >= 5) p.oval(0, 14, 47, 13, null, '#59ffc0', 5); };
    // everyone who had already earned the old rock keeps it, also when it was never claimed: three different tiers reached before it became a crate item
    const keep = () => { try { const t = JSON.parse(localStorage.getItem('hub_r312_tiers') || '{}') || {}, n = Object.keys(t).filter(k => /^\d/.test(k) && String(t[k]).slice(0, 10) <= '2026-12-25').length; if (n >= 3 && !H.shop().own[ID]) H.grant(ID); } catch (e) {} };
    setTimeout(keep, 9000); setInterval(keep, 60000);
    // matching set: with an Aurora rocket or the Aurora ability worn, all of them run through the same colours together
    const mate = () => { try { return ['rk_aurora', 'sr_aurora_rk'].includes(H.eqId('liv')) || H.eqAll('abl').includes('ab_aurora') ? 1 : 0; } catch (e) { return 0; } }; let mAt = 0, mV = 0;
    const en0 = G.en; G.en = id => { if (id !== ID) return en0 ? en0(id) : 0; const n = performance.now(); if (n - mAt > 500) { mAt = n; mV = mate(); } return mV; };
    // ---- the wolf notices things: finger, hour, hard throws, silence
    const B = { rn: 0, sd: 1, sn: 0, sh: 0, bk: 0, ht: 0, x: 0, y: 0, pt: -1e9, last: performance.now(), sl: 0, gx: 0, gy: 0, al: 0, ya: 0, yn: 9000, lp: -1e9, dx: 1, dy: 0, at: 0, ratio: null, rAt: 0 };
    const seen = (x, y) => { const n = performance.now(); B.last = n; if (x != null) { B.x = x; B.y = y; B.pt = n; } };
    const listen = (w, off) => { try { if (!w || w.__r443) return; w.__r443 = 1; ['pointerdown', 'pointermove'].forEach(k => w.addEventListener(k, e => { const o = off(); seen(e.clientX + o[0], e.clientY + o[1]); }, { capture: true, passive: true })); w.addEventListener('keydown', () => seen(), true); w.addEventListener('scroll', () => seen(), { capture: true, passive: true }); } catch (e) {} };
    const frames = () => { listen(W, () => [0, 0]); ['fDay', 'fDeals'].forEach(q => { const f = document.getElementById(q); if (f) listen(f.contentWindow, () => { const r = f.getBoundingClientRect(); return [r.left, r.top]; }); }); }; frames(); setInterval(frames, 5000);
    const pose = (id, o, X, Y, txt) => {
      if (id !== ID) return; const n = performance.now(), dt = Math.min(.1, (n - (B.at || n)) / 1000); B.at = n; const to = (v, t, k) => v + (t - v) * Math.min(1, dt * k);
      if (n - B.rAt > 1500) { B.rAt = n; try { const g = document.getElementById('fDay').contentWindow.__r258.goalInfo(); B.ratio = Number.isFinite(g.ratio) ? g.ratio : null; } catch (e) { B.ratio = null; } }
      const sp = Math.hypot(o.vx || 0, o.vy || 0); if (sp > 60) B.last = n;
      if (sp > 850 && n - B.lp > 2600) { B.lp = n; B.dx = o.vx / sp; B.dy = -o.vy / sp; }   // a hard throw: it leaps ahead of the rock
      const u = (n - B.lp) / 950, near = n - B.pt < 2600 && Math.hypot(B.x - X, B.y - Y) < 420;
      // fast flight: it runs, facing the way it flies. Its breath steams for a while afterwards
      B.rn = to(B.rn, sp > (B.rn > .5 ? 150 : 260) ? 1 : 0, 6); if (Math.abs(o.vx || 0) > 90) B.sd = o.vx < 0 ? -1 : 1; B.bk = to(B.bk, B.rn > .5 ? 1 : 0, B.rn > .5 ? .6 : .09);
      B.gx = to(B.gx, near ? cl((B.x - X) / 90, -1, 1) : 0, 7); B.gy = to(B.gy, near ? cl((Y - B.y) / 90, -1, 1) : 0, 7);
      const zz = n - B.last > 90000; if (!zz && B.sn > .15) B.sh = n; B.sl = to(B.sl, zz ? 1 : 0, zz ? 1.4 : 2.6); B.sn = zz ? Math.min(1, B.sn + dt / 40) : to(B.sn, 0, 3.5); const shk = Math.max(0, 1 - (n - (B.sh || -1e9)) / 1100); B.al = to(B.al, B.ratio >= 1 ? 1 : 0, 2);
      if (B.ratio === 0 && B.sl < .05 && n > B.yn) { B.yn = n + 17000; B.ya = n; } const y = (n - B.ya) / 2300; o.fl = B.ya && y < 1 && !near ? Math.sin(Math.PI * y) : 0; if (B.rn > .02) o.fl = -B.rn;
      o.fin = u < 1 ? Math.max(.002, u) : 0; o.tl = B.sl < .02 ? 0 : B.sl > .97 ? 1 + B.sn : B.sl; const al = shk > 0 ? 2 + shk : B.al; o.co = u < 1 ? [B.dx, B.dy, al] : B.rn > .02 ? [B.sd, 0, al] : [B.gx, B.gy, al]; o.bank = B.bk; o.seed = silver();
      voice(n);
      if (txt !== B.tx) { if (B.tx != null && +txt > +B.tx) B.en = n; B.tx = txt; } const w = (n - (B.en || -1e9)) / 1500; o.fv = w < 1 ? Math.sin(w * 22) * (1 - w) * 1.3 : 0;   // a new entry: its ears turn
    };
    // the real moon: 0 = no extra silver, 1 = full moon tonight
    let mo = null, moAt = 0; const silver = d => { const n = d == null ? Date.now() : d; if (d == null && mo != null && n - moAt < 6e5) return mo; const f = ((n - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853 % 1 + 1) % 1, v = cl(((1 - Math.cos(TAU * f)) / 2 - .80) / .19, 0, 1); if (d == null) { mo = v; moAt = n; } return v; };
    // a soft, far howl, at most once in five minutes and never while she types. Own switch: Settings > Rocket (howl in hub_r126_cfg)
    let hw = -1e9, was = 99; const voice = n => { const r = n / 1000 % 46, go = r < 1 && was > 1; was = r; if (!go || n - hw < 300000 || L.cur(ID) < 4 || document.hidden || B.sl > .1 || B.rn > .3 || G.typing() || G.slow || !G.on()) return; if (howlOut(A.tierNow() >= 8 && L.cur(ID) === 5)) hw = n; };
    W.hubR442 = { credit: 'Wolf art: Abdullah AL Mamun / Vecteezy.', keep, mate, pose, B, silver, howl: howlOut, num: id => id === ID ? [0, 0, 0, 0, .86, .92][L.cur(ID)] || 0 : 0 };   // the hour count sits under the wolf's chin, not on its face
  }
  // ---------- northern-light trail (from T5), paw prints (T4), snow (T2), ice chips ----------
  // R446: painted whirls. One whirl = many short brush strokes that wind into a spiral; painted once per colour, then only turned and placed
  let WH = null; const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const HUES = [['40,255,150', '150,255,205', '20,190,150'], ['40,225,215', '165,250,255', '20,140,190'], ['80,130,255', '165,190,255', '120,70,235'], ['190,80,245', '240,165,255', '110,60,220'], ['255,60,120', '255,170,190', '170,40,190']];
  function whirls() {
    if (WH) return WH; return WH = HUES.map((H, k) => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.translate(80, 80); x.lineCap = 'round';
      for (let i = 0; i < 150; i++) { const u = rnd(i + k * 31), r = 5 + 68 * Math.pow(u, .75), arm = (i % 3) * TAU / 3, a = arm + r * .085 + (rnd(i * 3 + 1) - .5) * .9, ln = (.35 + .75 * rnd(i * 5 + 2)) * (1.1 - r / 110), steps = 7; x.strokeStyle = 'rgba(' + H[rnd(i * 7) < .22 ? 1 : rnd(i * 7) < .72 ? 0 : 2] + ',' + (.12 + .34 * rnd(i * 11)) * Math.pow(1 - r / 78, .9) + ')'; x.lineWidth = 1.5 + 7 * rnd(i * 13) * (.35 + r / 80);
        x.beginPath(); for (let j = 0; j <= steps; j++) { const q = j / steps, b = a + ln * q, d = r + ln * q * 9; j ? x.lineTo(Math.cos(b) * d, Math.sin(b) * d) : x.moveTo(Math.cos(b) * d, Math.sin(b) * d); } x.stroke(); } return c; });
  }
  // P = path, newest first: {x, y, a = age 0..1, nx, ny = sideways, s = distance}. lv = 0..1 how far it has grown (T5 .. T8), hit = ms since the last hard hit
  function tail(x, P0, rr, now, al, lv, hit) {
    const n = P0.length, P = W.hubTierOwn.sr_world.straight(P0);
    lv = lv == null ? 1 : lv; if (n < 6 || al < .01) return; const t = now / 1000, S = whirls(), low = M && M.quality(), end = .34 + .66 * lv, gp = rr * 2.2, age = p => p.a / end, hue = a => Math.min(4, a * (3.2 + 1.8 * lv)); x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
    const wd = a => rr * (.45 + 1.05 * Math.sin(Math.PI * Math.pow(cl(a, 0, 1), .7)));
    // soft light under everything
    for (let q = 3; q < n; q += 5) { const p = P[q], a = age(p); if (a > 1) break; const z = wd(a) * 1.7, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, z); g.addColorStop(0, 'rgba(' + HUES[hue(a) | 0][0] + ',.15)'); g.addColorStop(1, 'rgba(' + HUES[hue(a) | 0][0] + ',0)'); x.globalAlpha = al * (1 - a); x.fillStyle = g; x.fillRect(p.x - z, p.y - z, z * 2, z * 2); }
    // broad bands: they flow over one whirl and under the next
    x.lineCap = 'butt'; const LN = low ? 5 : 11; for (let j = 0; j < LN; j++) { const v = (j + .5) / LN * 2 - 1, r2 = rnd(j * 9 + 4); let i = 0; for (let b = 0; b < 7 && i < n; b++) { x.beginPath(); let on = 0; for (; i < n; i++) { const p = P[i], a = age(p); if (a > 1) { i = n; break; } const w = Math.cos(p.s / gp * Math.PI), o = wd(a) * (v * (.95 - .35 * Math.abs(w)) + .62 * w * (1 - v * v) + .05 * Math.sin(t * 1.2 + j)); on++ ? x.lineTo(p.x + p.nx * o, p.y + p.ny * o) : x.moveTo(p.x + p.nx * o, p.y + p.ny * o); if (a > (b + 1) / 7 && on > 1) break; }
      if (on > 1) { const m = (b + .5) / 7, H = HUES[hue(m) | 0]; x.globalAlpha = al * (.42 - .20 * r2) * Math.min(1, m * 6) * Math.pow(1 - m, .9); x.strokeStyle = 'rgb(' + H[r2 < .3 ? 1 : r2 < .75 ? 0 : 2] + ')'; x.lineWidth = Math.max(.7, rr * (.07 + .24 * r2 * r2) * (1.1 - m * .4)); x.setLineDash([rr * (2.2 + 2 * r2), rr * (.3 + .5 * r2)]); x.lineDashOffset = -t * rr * (.5 + r2) + j * rr; x.stroke(); } } } x.setLineDash([]);
    // the whirls stay where the light was left, on alternate sides, and turn slowly
    let last = null; for (let i = 0; i < n; i++) { const p = P[i], a = age(p); if (a > 1) break; const k = Math.floor(p.s / gp); if (k === last) continue; const first = last == null; last = k; if (first) continue; const sd = k % 2 ? 1 : -1, z = rr * (1.75 + .7 * rnd(k)) * (.62 + .60 * Math.pow(a, .5)), o = wd(a) * .55 * sd, h = hue(a), q = Math.min(1, a * 7) * Math.pow(1 - a, .6) * al, X = p.x + p.nx * o, Y = p.y + p.ny * o;
      for (let c = 0; c < 2; c++) { x.globalAlpha = q * (c ? h % 1 : 1 - h % 1); if (x.globalAlpha < .02) continue; x.save(); x.translate(X, Y); x.rotate(sd * t * (.5 + .4 * rnd(k + 5)) + k * 2.1); x.scale(sd, .82); x.drawImage(S[Math.min(4, (h | 0) + c)], -z, -z, z * 2, z * 2); x.restore(); } }
    // T7: stars between the strokes
    if (lv > .6) for (let i = 2; i < n; i += 4) { const p = P[i], a = age(p), k = Math.round(p.s / rr * 7); if (a > 1) break; const o = wd(a) * (rnd(k) * 2.4 - 1.2), u = .5 + .5 * Math.sin(t * 4 + k); x.globalAlpha = al * u * (1 - a) * cl((lv - .6) * 4, 0, 1); x.fillStyle = '#f2fffb'; x.beginPath(); x.arc(p.x + p.nx * o, p.y + p.ny * o, Math.max(.6, rr * .045 * (.6 + rnd(k + 3))), 0, TAU); x.fill(); }
    // a hard hit sends one bright whirl down the trail
    if (hit >= 0 && hit < 1100) { const u = hit / 1100, p = P[Math.min(n - 1, Math.floor(u * (n - 1) * end))], z = rr * (1.3 + 1.1 * u); x.globalAlpha = al * Math.sin(Math.PI * Math.min(1, u * 1.1)); x.translate(p.x, p.y); x.rotate(-hit / 130); for (let c = 0; c < 2; c++) x.drawImage(S[c], -z, -z, z * 2, z * 2); const g = x.createRadialGradient(0, 0, 0, 0, 0, z * .5); g.addColorStop(0, 'rgba(235,255,248,.8)'); g.addColorStop(1, 'rgba(90,255,200,0)'); x.fillStyle = g; x.fillRect(-z, -z, z * 2, z * 2); }
    x.restore();
  }
  function paw(x, X, Y, an, s, al, frost) {
    x.save(); x.translate(X, Y); x.rotate(an + Math.PI / 2); x.globalAlpha = al; x.fillStyle = x.strokeStyle = '#a8ffd9'; x.shadowColor = '#35ffb0'; x.shadowBlur = s * 1.6; x.beginPath();
    if (frost) { x.lineWidth = Math.max(.7, s * .22); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.moveTo(-Math.cos(a) * s * 1.2, -Math.sin(a) * s * 1.2); x.lineTo(Math.cos(a) * s * 1.2, Math.sin(a) * s * 1.2); } x.stroke(); }
    else { x.ellipse(0, s * .45, s * .72, s * .58, 0, 0, TAU); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .55, px = Math.sin(a) * s * 1.2, py = s * .35 - Math.cos(a) * s * 1.2; x.moveTo(px + s * .3, py); x.ellipse(px, py, s * .27, s * .36, a, 0, TAU); } x.fill(); }
    x.restore();
  }
  // prints lie still where the rock passed, left and right in turn
  function prints(I, x, o, now, T, st) {
    const L0 = I.pw || (I.pw = []), l = I.pl, rr = o.rr; if (!l || Math.hypot(o.cx - l.x, o.cy - l.y) > 160) I.pl = { x: o.cx, y: o.cy };
    else if (T >= 4) { const dx = o.cx - l.x, dy = o.cy - l.y, d = Math.hypot(dx, dy); if (d > rr * .95) { const sd = I.ps = -(I.ps || 1), an = Math.atan2(dy, dx); L0.push({ x: o.cx - Math.sin(an) * rr * .42 * sd, y: o.cy + Math.cos(an) * rr * .42 * sd, an, t: now }); I.pl = { x: o.cx, y: o.cy }; } } else I.pl = { x: o.cx, y: o.cy };
    while (L0.length && now - L0[0].t > 4200 || L0.length > 24) L0.shift(); L0.forEach(p => { const u = (now - p.t) / 4200; if (u < .5) { const z = rr * (.3 + 1.3 * u), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, z); g.addColorStop(0, 'rgba(90,255,195,' + (.34 * (1 - u * 2)).toFixed(3) + ')'); g.addColorStop(.7, 'rgba(90,255,195,' + (.12 * (1 - u * 2)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(90,255,195,0)'); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, z, 0, TAU); x.fill(); } paw(x, p.x, p.y, p.an, rr * .20, .85 * Math.min(1, u * 14) * Math.pow(1 - u, 1.2) * (o.vis == null ? 1 : o.vis), st < 4); });
  }
  // a hit throws ice chips and powder snow, with the dry crack of lake ice (noise only, no tone)
  const chips = [], ghosts = [];
  // a hard hit throws up powder snow; for a moment the drift has the shape of a howling wolf
  let shape = null;   // the howling wolf itself, drawn once (TL = -1), as a pale shadow
  function howl() { if (shape || !G.ready(ID)) return shape; const q = G.render(ID, 5, 110, 47.6, { tl: -1 }); if (!q) return null; const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const k = c.getContext('2d'); k.drawImage(q.c, 0, q.sy, q.w, q.h, 0, 0, q.w, q.h); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(214,250,246,.62)'; k.fillRect(0, 0, c.width, c.height); return shape = c; }
  function snow(x, g, u) {
    if (u >= 1) return false; if (u < 0) return true; const e = 1 - Math.pow(1 - u, 3), s = .42 + .30 * e, X = g.x + Math.cos(g.a) * 26 * e, Y = g.y + Math.sin(g.a) * 26 * e - 14 * e, al = Math.min(1, u * 7) * Math.pow(1 - u, 1.4); x.save();
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (12 + 26 * e) * (.4 + .6 * ((i * 7) % 5) / 4), px = X + Math.cos(a) * r, py = Y + Math.sin(a) * r * .9, z = 9 + 15 * e, q = x.createRadialGradient(px, py, 0, px, py, z); q.addColorStop(0, 'rgba(205,240,248,' + (.20 * al).toFixed(3) + ')'); q.addColorStop(1, 'rgba(205,240,248,0)'); x.fillStyle = q; x.beginPath(); x.arc(px, py, z, 0, TAU); x.fill(); }
    const h = howl(); if (h) { const w = 150 * s; x.globalAlpha = al * .9; x.drawImage(h, X - w / 2, Y - w / 2, w, w); } x.restore(); return true;
  } let ac = null, sAt = 0;
  function crack(v) {
    try { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return; } catch (e) {}
    const n = performance.now(); if (n - sAt < 180) return; sAt = n;
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; } const t = ac.currentTime, B = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const hit = (at, f, q, g, len, type) => { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), A0 = ac.createGain(); s.buffer = B; F.type = type; F.frequency.setValueAtTime(f, t + at); F.frequency.exponentialRampToValueAtTime(f * .45, t + at + len); F.Q.value = q; A0.gain.setValueAtTime(0, t + at); A0.gain.linearRampToValueAtTime(g * v, t + at + .003); A0.gain.exponentialRampToValueAtTime(.0001, t + at + len); s.connect(F); F.connect(A0); A0.connect(ac.destination); s.start(t + at, Math.random() * .1, len + .02); };
      hit(0, 170, .8, .5, .28, 'lowpass'); hit(.004, 2600, 1.4, .22, .05, 'bandpass'); hit(.05, 3900, 2, .12, .035, 'bandpass'); hit(.085, 1900, 1.6, .13, .06, 'bandpass'); hit(.15, 4600, 2, .06, .03, 'bandpass'); } catch (e) {}
  }
  // three breathy voices that slide up, hold and fall; the valley answers. pack = the young ones join in, higher and later
  function howlOut(pack) {
    try { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || c.howl === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return false; } catch (e) {}
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return false; } const t0 = ac.currentTime + .7, out = ac.createGain(), far = ac.createBiquadFilter(), d = ac.createDelay(1), fb = ac.createGain(); out.gain.value = .05; far.type = 'lowpass'; far.frequency.value = 1100; d.delayTime.value = .31; fb.gain.value = .38; out.connect(far); far.connect(ac.destination); far.connect(d); d.connect(fb); fb.connect(d); d.connect(ac.destination);
      const one = (at, k, len, g) => { const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createGain(), t = t0 + at; o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(420 * k, t); f.frequency.linearRampToValueAtTime(820 * k, t + len * .4); f.frequency.linearRampToValueAtTime(480 * k, t + len); o.frequency.setValueAtTime(210 * k, t); o.frequency.exponentialRampToValueAtTime(415 * k, t + len * .22); o.frequency.linearRampToValueAtTime(398 * k, t + len * .68); o.frequency.exponentialRampToValueAtTime(255 * k, t + len); v.frequency.value = 5.1; vg.gain.value = 5 * k; v.connect(vg); vg.connect(o.frequency); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + len * .25); a.gain.setValueAtTime(g, t + len * .65); a.gain.linearRampToValueAtTime(0, t + len); o.connect(f); f.connect(a); a.connect(out); o.start(t); v.start(t); o.stop(t + len + .05); v.stop(t + len + .05); };
      one(0, 1, 2.9, 1); one(.02, 1.006, 2.9, .6); if (pack) { one(.7, 1.42, 1.7, .5); one(1.2, 1.6, 1.4, .4); } setTimeout(() => { try { d.disconnect(); fb.disconnect(); far.disconnect(); out.disconnect(); } catch (e) {} }, 8000); return true; } catch (e) { return false; }
  }
  if (A && H) {
    const h0 = A.hit; A.hit = function (kind, tier, launch, px, py) { const r = h0.apply(this, arguments); try { if (kind === 'ast' && px != null && !launch && H.eqId('ast') === ID) { const n = performance.now(), l = A.runtime && A.runtime.last(), an = l ? Math.atan2(l.y - py, l.x - px) : 0, N = tier >= 2 ? 14 : 8; for (let i = 0; i < N; i++) chips.push({ x: px, y: py, t: n, a: an + (Math.random() - .5) * 2.6, v: 40 + Math.random() * 130, s: 1.4 + Math.random() * 3, r: Math.random() * 6, p: i % 3 === 0 }); while (chips.length > 42) chips.shift(); if (tier >= 2 && (!ghosts.length || n - ghosts[ghosts.length - 1].t > 1200)) ghosts.push({ x: px, y: py, a: an, t: n }); crack(tier >= 2 ? .9 : tier === 1 ? .6 : .35); } } catch (e) {} return r; };
    const p0 = A.post; A.post = function (cx, ast, ml, now, R) { if (p0) p0.apply(this, arguments);
      try { const d = ast && R > 0 && now - ast.at < 150 && ast.op > .1 && H.eqId('ast') === ID && W.hubR269a && W.hubR269a.disc && W.hubR269a.disc(); if (d && d.R) { const dx = ast.x - d.x, dy = ast.y - d.y, q = Math.hypot(dx, dy) || 1, k = 1 - Math.abs(q - d.R) / 130; if (k > .02) { const mx = d.x + dx / q * d.R * .92, my = d.y + dy / q * d.R * .92, z = 95 + 60 * k, g = cx.createRadialGradient(mx, my, 0, mx, my, z); g.addColorStop(0, 'rgba(70,255,185,' + (.26 * k * ast.op).toFixed(3) + ')'); g.addColorStop(1, 'rgba(70,255,185,0)'); cx.save(); cx.beginPath(); cx.arc(d.x, d.y, d.R, 0, TAU); cx.clip(); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.fillRect(mx - z, my - z, z * 2, z * 2); cx.restore(); } } } catch (e) {}
      for (let i = ghosts.length - 1; i >= 0; i--) snow(cx, ghosts[i], (now - ghosts[i].t) / 1500) || ghosts.splice(i, 1);
      if (!chips.length) return; cx.save(); for (let i = chips.length - 1; i >= 0; i--) { const c = chips[i], u = (now - c.t) / (c.p ? 1300 : 900); if (u >= 1) { chips.splice(i, 1); continue; } if (u < 0) continue; const e = 1 - Math.pow(1 - u, 2), X = c.x + Math.cos(c.a) * c.v * e, Y = c.y + Math.sin(c.a) * c.v * e + 46 * u * u;
      if (c.p) { const z = 5 + 16 * e, g = cx.createRadialGradient(X, Y, 0, X, Y, z); g.addColorStop(0, 'rgba(225,242,255,' + (.34 * (1 - u)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(225,242,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(X, Y, z, 0, TAU); cx.fill(); }
      else { cx.save(); cx.translate(X, Y); cx.rotate(c.r + u * 7); cx.globalAlpha = 1 - u * u; cx.fillStyle = '#d9f4ff'; cx.beginPath(); cx.moveTo(-c.s, c.s * .5); cx.lineTo(0, -c.s * 1.2); cx.lineTo(c.s * .9, c.s * .4); cx.closePath(); cx.fill(); cx.fillStyle = 'rgba(80,255,190,.55)'; cx.beginPath(); cx.moveTo(0, -c.s * 1.2); cx.lineTo(c.s * .9, c.s * .4); cx.lineTo(0, 0); cx.closePath(); cx.fill(); cx.restore(); } } cx.restore(); };
    const flake = (cx, p, k, u, R) => { if (A.tierNow() < 2 || k % 2) return; const s = Math.sin((p.t % 997) * 12.9898 + k * 78.2) * 43758.5453, g = s - Math.floor(s), X = p.x + (g - .5) * R * 1.7 * (.4 + u), Y = p.y + ((g * 7) % 1 - .5) * R * 1.7 * (.4 + u) + u * R * .8, z = Math.max(1, R * .15 * (1 - u * .5)); cx.strokeStyle = 'rgba(232,248,255,' + (.9 * (1 - u)).toFixed(3) + ')'; cx.lineWidth = Math.max(.6, z * .28); cx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + g * 3 + u * 2; cx.moveTo(X - Math.cos(a) * z, Y - Math.sin(a) * z); cx.lineTo(X + Math.cos(a) * z, Y + Math.sin(a) * z); } cx.stroke(); };
    const put = () => { if (!A.L || !A.L.trail) return setTimeout(put, 400); A.L.trail[ID] = { fn: flake, spark: [226, 245, 255] }; }; put();
  }
  // ---------- the same tiers over the finished picture, for phones without 3D (R441). z = size, v = eased tier ----------
  function flat(x, v, z, t, o) {
    const R = z * .78, on = n => cl(v - n + 1, 0, 1), hue = on(5) ? 155 + on(5) * (60 + 60 * Math.sin(t * .45)) : 155, C = (l, a) => 'hsla(' + hue + ',95%,' + l + '%,' + a + ')', glow = (r, c, al) => { const g = x.createRadialGradient(0, 0, R * .3, 0, 0, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = al; x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; glow(R * 1.25, C(60, .35), on(1) * (.7 + .3 * Math.sin(t * 2)));
    if (on(2)) for (let i = 0; i < 7; i++) { const u = (t * .12 + i * .143) % 1, X = Math.cos(i * 2.4 + t * .3) * R * 1.15, Y = R * (1.2 - 0 - 2.4 * (1 - u)), s = R * .06; x.globalAlpha = on(2) * Math.sin(Math.PI * u); x.strokeStyle = '#eaf8ff'; x.lineWidth = Math.max(.6, R * .02); x.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.moveTo(X - Math.cos(a) * s, Y - Math.sin(a) * s); x.lineTo(X + Math.cos(a) * s, Y + Math.sin(a) * s); } x.stroke(); }
    if (on(3)) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + t * .1, h = R * (.35 + .35 * Math.abs(Math.sin(i * 1.7 + t))) * (1 + .5 * on(8)), X = Math.cos(a) * R * 1.05, Y = Math.sin(a) * R * .28 - R * .12, g = x.createLinearGradient(0, Y, 0, Y - h); g.addColorStop(0, C(65, .8)); g.addColorStop(1, on(8) ? 'rgba(255,60,110,0)' : 'rgba(150,90,255,0)'); x.globalAlpha = on(3) * (.3 + .3 * Math.sin(i * 2.3 + t * 1.6)) * (Y > -R * .12 ? 1 : .6); x.strokeStyle = g; x.lineWidth = R * .16; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - h); x.stroke(); }
    if (on(4)) for (let i = 0; i < 4; i++) { const u = (t * .3 + i * .25) % 1, a = .5 + i * .7; paw(x, Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.18, a, R * .10, on(4) * (1 - u), (L ? L.cur(ID) : 1) < 4); x.globalCompositeOperation = 'lighter'; }
    if (on(5)) glow(R, C(62, .5), on(5) * (.35 + .35 * Math.sin(t * 2.1)));
    if (on(6) && o.wv > 0 && o.wv < 2.2) { const a0 = -(o.wa || 0); x.globalAlpha = on(6) * (1 - o.wv / 2.2); x.strokeStyle = '#d8fff2'; x.lineWidth = Math.max(.8, R * .035); for (let i = 0; i < 5; i++) { let X = Math.cos(a0) * R * .9, Y = Math.sin(a0) * R * .9, a = a0 + Math.PI + (i - 2) * .32; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 5; k++) { a += ((i * 7 + k * 3) % 5 - 2) * .22; X += Math.cos(a) * R * .3 * Math.min(1, o.wv * 5); Y += Math.sin(a) * R * .3 * Math.min(1, o.wv * 5); x.lineTo(X, Y); } x.stroke(); } }
    if (on(7)) { x.globalAlpha = on(7) * .4; x.strokeStyle = '#bfe0ff'; x.lineWidth = Math.max(.6, R * .02); x.beginPath(); x.arc(0, 0, R * 1.5, 0, TAU); x.stroke(); x.globalAlpha = on(7); x.fillStyle = '#fff'; const s = R * (.24 + .03 * Math.sin(t * 1.7)); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * .14 : s; x.lineTo(Math.sin(a) * r, -R * 1.45 - Math.cos(a) * r); } x.fill(); }
    if (on(8)) { glow(R * 1.75, 'rgba(255,50,110,.42)', on(8) * .8); glow(R * 1.4, 'rgba(150,70,255,.45)', on(8) * .8); }
  }
  const NAMES = ['Polar night', 'First glow', 'Snowfall', 'Curtains', 'Paw prints', 'Colour shift', 'Ice crack', 'Polar star', 'Solar storm'];
  const TEXT = ['dark and quiet, one faint green glow', 'green light wakes along the frost edges', 'snow crystals fall round it and trail behind it', 'curtains of light rise from the rock', 'glowing prints follow its path and fade', 'green drifts to teal, violet and pink; whirls of light begin to follow it', 'every hit cracks the ice with light, then it freezes again', 'the polar star and a halo of ice light stand over it', 'red and violet storm light, with great painted whirls behind it'];
  const wpath = () => W.hubTierOwn && W.hubTierOwn.sr_world && W.hubTierOwn.sr_world.path;
  W.hubTierOwn = Object.assign(W.hubTierOwn || {}, { [ID]: {
    names: NAMES, text: TEXT, glow: [70, 235, 170],
    note: (T, s) => T === 4 ? (s < 4 ? 'The prints are frost stars while the wolf sleeps.' : 'The wolf is awake: they are its paws.') : T === 3 && s === 3 ? 'They stand between the ice spires and grow taller.' : T === 7 ? 'The trail behind it is longer, with stars in it.' : T === 8 && s === 5 ? 'Two young wolves come with it.' : '',
    draw(I, x, o, now) {
      const T = o.T | 0, rr = o.rr, st = L ? (I.demo ? L.view(ID) : L.cur(ID)) : 5; const lvl = T >= 5 ? (T - 4) / 4 : 0; if (I.oT == null) I.oT = lvl; const dt = Math.min(.1, (now - (I.oL || now)) / 1000); I.oL = now; I.oT += (lvl - I.oT) * Math.min(1, dt * 2.5); const hq = I.S && I.S[I.S.length - 1], hit = T >= 5 && hq && hq.t0 <= now ? now - hq.t0 : -1, vis = Math.min(1, I.oT * 4);
      I.S = I.S.filter(s => now - s.t0 < 3000); if (I.up && now - I.up.t0 > 1200) I.up = null;
      if (I.demo && T >= 6 && now - (I.oW || 0) > 5000) { I.oW = now; I.S.push({ x: o.cx, y: o.cy, t0: now, d: 1100, a: -2.5 }); }
      if (I.demo) { if (I.oT > .01) { const P = [], n = 60, v = rr * .11; for (let i = 0; i < n; i++) { const u = i / n, d = rr * .5 + i * v, a = -.42 + .30 * Math.sin(u * 3 + now / 1700); P.push({ x: o.cx - Math.cos(a) * d, y: o.cy - Math.sin(a) * d * .8, s: now / 1000 * rr * 1.2 - i * v, a: .06 + u * .92, nx: -.35, ny: -.94, k: 1 }); } tail(x, P, rr, now, vis * .9, I.oT, hit); } return; }
      const f = wpath(), P = f ? f(I, o, now) : []; if (I.oT > .01) tail(x, P, rr, now, vis * (o.vis == null ? 1 : o.vis), I.oT, hit); prints(I, x, o, now, T, st);
    },
    flat, tail, prints
  } });
})(window);
