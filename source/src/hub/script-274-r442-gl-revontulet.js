// ===== Round 442: Revontulet (was "Aurora rock", id ast_aurora kept so nobody loses it). A Mythic: polar-night ice with a fox of northern light asleep inside. 5 stages, its OWN day tiers, a fox-tail trail, paw prints, ice chips. See FEATURES_V442. =====
(function (W) {
  'use strict';
  const G = W.hubGL, ID = 'ast_aurora'; if (!G) return;
  G.add({
    ast_aurora: { slot: 'ast', win: [0, 0.06, 1.45, 1.45], tiers: true, pic: 10.3, lit: [.25, 1.1, .75], fn: `
#define t1 clamp(TR,0.,1.)
#define t2 clamp(TR-1.,0.,1.)
#define t3 clamp(TR-2.,0.,1.)
#define t4 clamp(TR-3.,0.,1.)
#define t5 clamp(TR-4.,0.,1.)
#define t6 clamp(TR-5.,0.,1.)
#define t7 clamp(TR-6.,0.,1.)
#define t8 clamp(TR-7.,0.,1.)
float hv,wake;
float hs(float n){return fract(sin(n*12.9898+4.1)*4375.85);}
// aurora light: h = height 0..1. Green foot, blue-green body, violet top; T5 drifts it to teal / violet / pink, T8 burns the top red
vec3 pal(float h){vec3 a=mix(vec3(.08,1.45,.55),vec3(.20,.85,1.45),hv),b=mix(vec3(.10,.80,1.05),vec3(.95,.30,1.35),hv),c=mix(vec3(.60,.25,1.35),vec3(1.5,.28,.75),max(hv*.8,t8));c=mix(c,vec3(1.8,.12,.22),t8*.6);return h<.5?mix(a,b,h*2.):mix(b,c,h*2.-1.);}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;vec2 q0=v0-e0*sat(dot(v0,e0)/dot(e0,e0)),q1=v1-e1*sat(dot(v1,e1)/dot(e1,e1)),q2=v2-e2*sat(dot(v2,e2)/dot(e2,e2));float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));return -sqrt(d.x)*sign(d.y);}
float cp2(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float el2(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-3);}
// light that hangs inside the ice
vec3 deep(vec3 p){float f=p.x+.22*sin(p.z*4.+T*.45)+.10*sin(p.y*5.-T*.6+p.z*7.),g=p.x*.8+.45+.20*sin(p.z*3.-T*.35+2.);float r1=pow(ns(vec3(p.x*13.,p.z*13.,T*.7)),1.6),r2=pow(ns(vec3(p.z*11.,p.x*11.,T*.6+7.)),1.6);float h=sat(p.y*1.05+.52);float s=exp(-f*f*95.)*(.15+2.4*r1)+.8*exp(-g*g*80.)*(.12+2.3*r2);return pal(h)*s*smoothstep(-.02,.14,h)*pow(1.-h,.55);}
// a curtain that stands on an oval round the rock. sg: 1 = the near half, -1 = the far half. hd = where the fox is, ln = how far the tail reaches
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
// the running fox, looking to +x. ph = gallop phase, rn = 0 standing .. 1 running. x = distance, y = 0 body .. 1 white parts, z = ear / eye
vec3 fox(vec2 p,float ph,float rn){float b1=sin(ph+1.)*rn;p.y-=.035*b1;p*=ro(-.10*b1);float st=1.+.07*sin(ph)*rn;p.x/=st;
 float d=cp2(p,vec2(-.27,.015),vec2(.0,-.005),.100,.092);d=U(d,cp2(p,vec2(.0,-.005),vec2(.22,.02),.092,.118),.06);d=U(d,cp2(p,vec2(.24,.06),vec2(.41,.205),.090,.066),.07);
 vec2 h=p-vec2(.43,.215);h*=ro(.10*b1);float hd=U(el2(h,vec2(.105,.083)),cp2(h,vec2(.05,-.015),vec2(.215,-.060),.052,.015),.05);
 float e1=tri(h,vec2(-.075,.045),vec2(.030,.065),vec2(-.055,.225)),e2=tri(h,vec2(-.005,.055),vec2(.085,.040),vec2(.050,.205));hd=min(hd,min(e1,e2)-.006);d=U(d,hd,.025);
 float lg=9.;for(int i=0;i<4;i++){float f=float(i),fr=step(1.5,f),of=fr*2.5+mod(f,2.)*.75,sw=sin(ph+of)*rn;vec2 a=mix(vec2(-.27,-.03),vec2(.21,-.05),fr);float an=mix(mix(-.12,.10,mod(f,2.)),sw*1.05,rn);vec2 k=a+.150*vec2(sin(an+mix(.35,-.15,fr)),-cos(an+mix(.35,-.15,fr)));float bn=an+mix(-.55,.10,fr)-max(cos(ph+of),0.)*rn*.95;vec2 q=k+.150*vec2(sin(bn),-cos(bn));lg=min(lg,U(cp2(p,a,k,.055,.030),cp2(p,k,q,.028,.017),.02));lg=min(lg,cp2(p,q,q+vec2(.030,-.004),.018,.013));}
 d=U(d,lg,.03);d=U(d,cp2(p,vec2(-.32,.04),vec2(-.50,.10+.03*sin(ph)*rn),.050,.085),.05);
 float wh=max(smoothstep(.02,-.05,p.y-.02+.10*abs(p.x-.24))*smoothstep(.02,.17,p.x),smoothstep(.02,-.03,h.y+.028-.12*h.x)*step(-.09,h.x));
 float ey=length((h-vec2(.050,.018))*vec2(1.,1.5))-.017;return vec3(d,wh,min(ey,9.));}
// the face that looks out of the ice (4). a = alpha
vec4 face(vec2 p,float awake){vec2 q=vec2(abs(p.x),p.y);float jag=.016*(abs(fract(atan(p.y,q.x)*7.)-.5)*4.-1.)*smoothstep(.10,.42,q.x)*smoothstep(.32,.0,p.y);
 float hd=U(el2(q-vec2(0,.04),vec2(.44,.33)),el2(q-vec2(.0,-.235),vec2(.165,.21)),.16)+jag;hd=U(hd,el2(q-vec2(.30,-.05),vec2(.17,.17))+jag,.08);float er=tri(q,vec2(.10,.27),vec2(.43,.13),vec2(.43,.74))-.018,ei=tri(q,vec2(.19,.30),vec2(.385,.21),vec2(.405,.61));float d=U(hd,er,.05);if(d>.30)return vec4(0);
 float hz=sqrt(sat(-hd*2.6)),fu=.70+.60*ns(vec3(q.x*26.+p.y*9.,p.y*7.-q.x*10.,5.));vec3 n=normalize(vec3(p.x*1.7,(p.y+.02)*1.8,.35+hz));float df=.35+.85*sat(dot(n,L));
 vec3 fur=mix(vec3(.006,.13,.10),vec3(.025,.46,.28),sat(p.y*1.1+.45))*fu;fur=mix(fur,pal(.55)*.26*fu,smoothstep(.20,.55,p.y)*.55);
 float mk=smoothstep(.03,-.03,p.y+.02-.55*abs(q.x-.17)+.10*smoothstep(.10,.0,q.x)*0.-.02);mk=max(mk*smoothstep(.055,.10,q.x+max(-p.y-.08,0.)*.6),smoothstep(.03,-.02,el2(q-vec2(0,-.26),vec2(.15,.15))));vec3 c=mix(fur,vec3(.42,.60,.62)*(.60+.45*fu),mk)*df;
 c=mix(c,mix(vec3(.02,.10,.12),pal(.6)*.18,.5),smoothstep(.015,-.02,ei));c+=pal(.15)*pow(sat(1.+hd*9.),3.)*.42+pal(.2)*pow(sat(1.+er*12.),2.)*step(hd,9.)*.35*smoothstep(.0,.03,hd);
 float nose=el2(q-vec2(0,-.335),vec2(.060,.042));c=mix(c,vec3(.01,.015,.03)+vec3(.5,.6,.7)*exp(-dot(p-vec2(-.018,-.318),p-vec2(-.018,-.318))*4500.),smoothstep(.012,-.008,nose));c*=1.-.6*smoothstep(.012,.0,abs(q.x))*smoothstep(-.37,-.39,p.y)*smoothstep(-.46,-.42,p.y);
 float bl=smoothstep(.0,.06,abs(mod(T,5.3)-.12))*awake;vec2 e=q-vec2(.180,.055);e*=ro(-.42);e.y/=max(bl,.08);float ey=el2(e,vec2(.088,.047));c=mix(c,vec3(.0,.02,.04),smoothstep(.030,.0,ey));float pu=el2(e,vec2(.013,.038));vec3 ir=mix(vec3(1.7,1.35,.45),vec3(1.1,1.9,1.3),sat(length(e)*14.));c=mix(c,ir*1.35,smoothstep(.006,-.006,ey)*smoothstep(-.004,.008,pu));c+=vec3(1.5)*exp(-dot(e-vec2(-.018,.016),e-vec2(-.018,.016))*9000.)*step(ey,0.);
 return vec4(c+vec3(1.,.95,.4)*exp(-max(ey,0.)*30.)*.10*awake,smoothstep(.010,-.010,d));}
`, scene: `
vec4 scene(vec2 u){hv=t5*(.42+.42*sin(T*.45+u.x*1.6+u.y*1.2));if(EN>.5)hv=max(hv,.40+.40*sin(T));wake=.42+.58*(TR<-.5?1.:t1);float pl5=1.+t5*.28*sin(T*2.1);
 vec3 c=vec3(0);float a=0.;vec3 gz=vec3(0);
 float r46=mod(T,46.),still=smoothstep(4.6,3.8,r46),run=1.-still,w=1.5708+6.28318*7.*max(r46-4.2,0.)/41.8,sweep=RT<4.?sin(sat(RT/4.)*PI):0.;
 float R0=mix(mix(mix(.86,.82,G2),.60,G3),mix(.68,.47,G5),G4);float cy=mix(mix(0.,-.30,G3),mix(-.24,.02,G5),G4);
 vec2 k0=u-vec2(0,cy);float up=step(.01,G3);
 // the light behind everything
 float lm=max(0.,length(k0)-R0);gz+=pal(sat(.25+u.y*.5))*exp(-lm*8.)*(.085+.03*G2+.10*t8)*wake;
 // curtains: far half first. T3 for every stage, the crown (3), the tail wrapped round the rock (4), the running tail (5)
 float cu=max(t3*.75,G3*(1.-G4)),hc=mix(.62,.80,G3*(1.-G4))*(1.+.45*t8)*(1.+.12*t3);float R1=mix(R0*1.10,.70,G3*(1.-G4)),y1=cy+mix(.10,.36,G3*(1.-G4));
 float tR=mix(R0*1.24,.94,G5),tL=mix(4.3,4.6+1.6*sweep,G5),tH=mix(.40,.50+.50*sweep+.14*t8,G5),th=mix(1.05+.05*sin(T*1.2),w-.30,G5),tY=mix(cy-.30,-.02,G5),tk=mix(.26,.30,G5);vec2 ut=u*ro(mix(.0,.16,G5));
 vec3 bk=vec3(0);if(cu>.01)bk+=curt(u,R1,y1,.26,hc,-1.,0.,6.2832,0.)*cu;if(G4>.01)bk+=curt(ut,tR,tY,tk,tH,-1.,th,tL,1.)*G4*.85;c+=bk*wake*pl5;
 // ---- the ice core: a cut stone of twenty faces
 if(length(k0)<R0*1.25){mat3 M=Q;float yw=T*.16;vec3 ro3=M*vec3(k0,0),rd=M*vec3(0,0,1);if(up>.5){ro3=vec3(k0,0);rd=vec3(0,0,1);ro3.xz*=ro(yw);rd.xz*=ro(yw);}
  float zf=9.,zn=-9.;vec3 no=vec3(0,0,1);bool ot=false;for(int i=0;i<20;i++){float f=float(i),y=1.-2.*(f+.5)/20.,q=sqrt(1.-y*y),an=f*2.39996;vec3 m=vec3(q*cos(an),y,q*sin(an));float h=R0*(.84+.15*h1(f*1.7+2.)),b=dot(ro3,m),e=dot(rd,m);if(e>1e-3){float z=(h-b)/e;if(z<zf){zf=z;no=m;}}else if(e<-1e-3)zn=max(zn,(h-b)/e);}
  if(zf>zn){vec3 p=ro3+rd*zf;float ed=9.;for(int i=0;i<20;i++){float f=float(i),y=1.-2.*(f+.5)/20.,q=sqrt(1.-y*y),an=f*2.39996;vec3 m=vec3(q*cos(an),y,q*sin(an));float dn=dot(m,no);if(dn<.999)ed=min(ed,(R0*(.84+.15*h1(f*1.7+2.))-dot(p,m))/sqrt(max(1.-dn*dn,.02)));}
   vec3 n;if(up>.5){n=no;n.xz*=ro(-yw);}else n=no*M;vec3 P=vec3(k0,zf);float clr=mix(.0,1.,G2);
   vec3 ic=ice(n,ed,p*1.3,clr,1.);vec3 g=refract(vec3(0,0,-1),n,.74);vec3 dl=vec3(0);float hsh=hs(dot(floor(no*9.),vec3(1.,7.,31.)));float win=mix(.10+1.05*smoothstep(.45,.75,hsh),1.,G2);for(int i=0;i<8;i++){vec3 x=P/R0+g*(.10+float(i)*.20);x.xz*=ro(hsh*6.28*G2*(1.-G3));x.y+=(hs(hsh*9.)-.5)*.5*G2*(1.-G3);if(dot(x,x)<1.05)dl+=deep(x*.92)*(1.-float(i)*.07);}
   ic+=dl*win*mix(.44,.62,G2)*wake*pl5*(1.-.55*smoothstep(.05,.0,ed));
   ic+=G2*(1.-.6*G3)*wake*pal(sat(P.y/R0*.5+.45))*exp(-ed*ed*4500.)*.55;
   // stage 3: the sleeper, curled up in the ice, breathing
   if(G3>.01&&G5<.5){vec2 q=(k0+g.xy*.16-vec2(0,-.02))/(.40+.012*sin(T*1.3));q*=ro(.35);float an=atan(q.y,q.x),rr=length(q);float bd=abs(rr-.52)-.30*(.55+.45*cos(an-2.6))*smoothstep(3.14,2.3,abs(an+.55));float hx=min(el2(q-vec2(.36,-.36),vec2(.26,.19)),min(tri(q,vec2(.36,-.24),vec2(.54,-.26),vec2(.58,.04)),tri(q,vec2(.18,-.24),vec2(.34,-.22),vec2(.26,.06))));float ds=min(bd,hx);float zz=G3*(1.-G4);ic*=1.-.80*zz*smoothstep(1.05,.55,rr);ic+=zz*wake*(pal(.05+.55*sat(.5-.5*cos(an+.2)))*smoothstep(.02,-.05,ds)*(.25+.75*ns(vec3(an*7.,rr*9.,2.)))*.95+pal(.1)*.10*exp(-max(ds,0.)*7.)+vec3(.55,.95,.80)*smoothstep(.035,.0,abs(ds))*.55);}
   // T1: green light wakes along the frost edges
   float rn=pow(.5+.5*sin(dot(p,vec3(5.,3.,4.))-T*1.9),3.);ic+=t1*pal(.12)*exp(-ed*ed*1500.)*(.35+1.7*rn);
   // T6: a hit cracks the ice with light, then it freezes again
   vec3 wd=normalize(vec3(cos(WV.y),-sin(WV.y),.55));float far=acos(clamp(dot(normalize(P),wd),-1.,1.)),op=smoothstep(0.,.25,WV.x*5.-far)*smoothstep(2.4,.7,WV.x+far*.25);vec3 c1=normalize(cross(wd,vec3(.2,1.,.3))),c2=cross(wd,c1),pn=normalize(P);float ba=atan(dot(pn,c2),dot(pn,c1))+.55*(ns(p*3.2)-.5)+.22*(ns(p*9.)-.5);float cs=ba/6.28318*7.,cw=abs(fract(cs)-.5)*2.,dr=.45+.55*hs(floor(cs)+3.);float ck=(1.-cw)*(.30+far)*.42+max(far-dr*2.4,0.)*.4;float cb=abs(fract(cs*2.+far*1.3)-.5)*far*.5+step(far,.5)+step(hs(floor(cs*2.)),.45);ck=min(ck,cb+.01);ic+=t6*op*(mix(vec3(.9,1.6,1.4),pal(.2)*1.6,sat(WV.x))*smoothstep(.028,.0,ck)*1.8+pal(.2)*smoothstep(.12,.0,ck)*.45+vec3(1.,1.3,1.25)*exp(-far*7.));
   c=mix(c,ic,1.);a=1.;}
 }
 if(G2>.01&&G3<.99){float bz=-9.,be=9.;vec3 bn=vec3(0),bp=bn;for(int i=0;i<7;i++){float f=float(i),y=1.-2.*(f+.5)/7.,q=sqrt(1.-y*y);vec3 ax=vec3(q*cos(f*2.4+.8),y,q*sin(f*2.4+.8))*Q;vec3 b=ax*R0*.60;b.y+=cy;float hh=(.62+.22*hs(f))*G2*(1.-G3);if(length(u-b.xy)>hh+.15)continue;vec3 n;float ed;float z=xt(u,b,ax,.105+.05*hs(f+3.),hh,n,ed);if(z>bz&&(z>0.||a<.5)){float zc=sqrt(max(R0*R0*.80-dot(k0,k0),0.));if(a>.5&&z<zc)continue;bz=z;bn=n;be=ed;bp=vec3(u-b.xy,z);}}
  if(bz>-8.){vec3 ic=ice(bn,be,bp*2.+3.,.8,bz>0.?1.:.6);ic+=pal(sat(u.y*.5+.45))*(.10+.45*pow(1.-sat(bn.z),2.)+.25*exp(-be*be*2600.))*wake;c=mix(c,ic,.92*(1.-G3));a=max(a,1.-G3);}}
 // ---- ice spires: a crown (3), pushed apart (4), free splinters round the core (5)
 if(G3>.01){float bz=-9.;vec3 bn=vec3(0),bp=bn;float be=9.;for(int i=0;i<7;i++){float f=float(i),an=f*.8976+T*mix(.16,.34,G5)+.3,hh=(.62+.34*h1(f+2.))*mix(1.,.55,G5)*G3;float til=mix(.30,.62,G4);vec3 dr=vec3(cos(an),0.,sin(an)),ax=normalize(vec3(0,1,0)+dr*til);vec3 b=vec3(0,cy+R0*.30,0)+dr*R0*mix(.62,.86,G4);if(G5>.01){ax=normalize(mix(ax,vec3(dr.x*.5,1.,dr.z*.5+.2*sin(T+f)),G5));b=mix(b,vec3(0,.02-.12+.17*sin(f*2.4+T*.7),0)+dr*.66,G5);}
   if(f>5.5&&i==6){hh*=1.;}vec2 q=u-b.xy;float t=dot(q,normalize(ax.xy+1e-4));if(t<-.12||t>hh*1.15+.1||abs(q.x*ax.y-q.y*ax.x)>.24)continue;vec3 n;float ed;float z=xt(u,b,ax,mix(.105,.062,G5)*(.8+.4*h1(f+7.)),hh,n,ed);if(z>bz&&(z>0.||a<.5||length(k0)>R0*.96)){bz=z;bn=n;be=ed;bp=vec3(u-b.xy,z);}}
  if(bz>-8.){vec3 ic=ice(bn,be,bp*2.+3.,.8,bz>0.?1.:.55);float hy=sat((u.y-cy-R0*.2)*1.25);ic+=pal(hy*.95)*(.05+.40*exp(-hy*2.6)+.26*pow(1.-sat(bn.z),2.)+.30*pow(ns(vec3(bp.x*14.,bp.y*2.5-T*.7,bp.z*9.)),2.5))*wake*(1.+t8*.6)+t1*pal(.12)*exp(-be*be*2600.)*.9;float k=.86;c=mix(c,ic,k);a=1.;}}
 // ---- 4: the ice is open and the fox looks out
 if(G4>.01&&G5<.99){float aw=G4*(1.-G5);vec2 f=(u-vec2(.02*sin(T*.7),cy+.06+.012*sin(T*1.7)))/.86;f*=ro(.05*sin(T*.5));vec2 cu2=u-vec2(0,cy);float ca=atan(cu2.y,cu2.x)/6.28318*9.+.35,ci=floor(ca),cf=fract(ca);float rm=length(cu2)-R0*mix(.62+.34*hs(mod(ci,9.)+2.),.62+.34*hs(mod(ci+1.,9.)+2.),cf);float ho=smoothstep(.02,-.02,rm);c=mix(c,vec3(.001,.005,.008)+pal(.2)*.045*exp(rm*9.)+vec3(.35,.60,.72)*smoothstep(.028,.0,abs(rm))*(.35+.65*hs(mod(ci,9.)+5.)),ho*aw*a);
  vec4 h=face(f,aw);c=mix(c,h.rgb,h.a*aw);c+=pal(.2)*exp(-max(length(f)-.45,0.)*9.)*.02*aw;a=max(a,h.a*aw);
  // two paws on the broken edge
  vec2 pw=vec2(abs(u.x)-.235,u.y-(cy-R0*.62));float pd=el2(pw,vec2(.115,.085));vec3 pc=mix(vec3(.02,.26,.18),vec3(.42,.60,.62),smoothstep(-.05,.05,pw.y+.02))*(.55+.6*sat(pw.y*6.+.6));pc*=1.-.65*smoothstep(.010,.0,min(abs(pw.x-.030),abs(pw.x+.030)))*step(pw.y,.0);float pk=smoothstep(.010,-.010,pd)*aw;c=mix(c,pc,pk);a=max(a,pk);}
 // near halves
 vec3 nr=vec3(0);if(cu>.01)nr+=curt(u,R1,y1,.26,hc,1.,0.,6.2832,0.)*cu*mix(.75,.55,G3*(1.-G4));if(G4>.01)nr+=curt(ut,tR,tY,tk,tH,1.,th,tL,1.)*G4*.72;c+=nr*wake*pl5;
 // ---- 5: the fire fox runs round the core; its tail is the aurora. Now and then it stops and sweeps the sky
 if(G5>.01){vec2 fp=vec2(cos(w)*.93,-.02-sin(w)*.93*.32);float dz=sin(w),fx=-sign(dz)*max(abs(dz),.62),sc=.94*(1.+.20*dz);vec2 q=(ut-fp-vec2(0,.13*sc))/sc;q.x/=fx;float hid=dz<0.&&length(k0)<R0*.93?1.:0.;if(abs(q.x)<.85&&abs(q.y)<.62&&hid<.5){float ph=r46*9.5;vec3 f=fox(q,ph,run);float fu=.72+.55*ns(vec3(q.x*9.-q.y*4.,q.y*34.,6.)),tp=sat(q.y*2.6+.45);vec3 fc=mix(vec3(.008,.16,.13),mix(vec3(.05,.72,.40),pal(.45)*.7,.35),tp)*fu*(.75+.5*tp);fc=mix(fc,vec3(.52,.72,.72)*(.7+.35*fu),f.y);fc+=pal(.2)*pow(sat(1.+f.x*24.),3.)*.75;fc=mix(fc,vec3(1.8,1.5,.6),smoothstep(.010,-.004,f.z));float fa=smoothstep(.012,-.012,f.x)*G5;c*=1.-.78*exp(-max(f.x,0.)*26.)*G5*(dz<0.?.5:1.);c=mix(c,fc*(dz<0.?.62:1.),fa);a=max(a,fa);c+=pal(.15)*exp(-max(f.x,0.)*16.)*.16*G5*(1.-fa);}
  c+=sweep*pal(sat(u.y*.55+.35))*pow(ns(vec3(atan(u.x,u.y+.9)*11.,T*1.2,4.)),2.2)*smoothstep(-.3,.5,u.y)*smoothstep(1.45,.6,length(u))*1.5*(1.-a*.7);}
 c+=gz*(1.-a);
 // snow that drifts round it (from 2), more with T2
 float sn=max(G2,t2);if(sn>.01){for(int i=0;i<12;i++){float f=float(i);if(f>5.+7.*t2)break;float t=fract(T*(.07+.05*h1(f+3.))+h1(f+9.)),an=f*2.4+T*.25;vec2 q=vec2(cos(an)*(.75+.5*h1(f+1.))+.05*sin(T+f),1.15-2.2*t);vec2 e=u-q;float d2=dot(e,e),sz=mix(1700.,4200.,h1(f+5.));c+=sn*vec3(.85,.95,1.05)*(exp(-d2*sz)+.6*exp(-abs(e.x)*90.-abs(e.y)*300.)+.6*exp(-abs(e.y)*90.-abs(e.x)*300.))*sin(t*PI)*(.5+.5*sin(T*2.+f*3.));}}
 // T4 in the picture itself: glowing marks circle under the rock (frost stars while the fox sleeps, paws once it is awake)
 if(t4>.01){for(int i=0;i<5;i++){float f=float(i),an=f*1.2566-floor(T*1.6)*.0+T*.0,ag=fract(T*.32+f*.2),wv=an+.6;vec2 q=vec2(cos(wv+f*0.)*1.12,-.62-sin(wv)*.42);vec2 e=(u-q)*ro(wv*.6)*1.;float m=0.;if(S>3.5){m=smoothstep(.012,-.004,el2(e,vec2(.034,.027)));for(int j=0;j<4;j++){float b=(float(j)-1.5)*.55;m=max(m,smoothstep(.008,-.004,length(e-vec2(sin(b),cos(b))*.058)-.013));}}else{float r=length(e),b=atan(e.y,e.x);m=smoothstep(.010,.0,abs(sin(b*3.))*r)*smoothstep(.075,.05,r);}c+=t4*pal(.15)*m*pow(1.-ag,1.4)*1.5*(1.-a);}}
 // T7: the polar star and a halo of ice light
 if(t7>.01){vec2 q=u-vec2(0,1.23);c+=t7*stars4(q,.24)*vec3(.9,1.05,1.3)*(1.+.25*sin(T*1.7));float r=length(u-vec2(0,-.02)),h=exp(-pow((r-1.24)*60.,2.))*.13+exp(-pow((r-1.24)*13.,2.))*.03;float dg=exp(-dot(vec2(abs(u.x)-1.22,(u.y+.02)*.55),vec2(abs(u.x)-1.22,(u.y+.02)*.55))*170.);c+=t7*(1.-a)*(h*mix(vec3(1.2,.75,.5),vec3(.6,.9,1.4),smoothstep(1.21,1.27,r))+dg*vec3(1.2,1.05,.85)*.13);}
 // T8: solar storm, red and violet fans
 if(t8>.01){float an=atan(k0.x,k0.y);float ry=pow(ns(vec3(cos(an)*7.,sin(an)*7.,T*.7)),2.6)*2.2+.5*pow(ns(vec3(cos(an)*19.,sin(an)*19.,T*1.3)),3.);float rr=length(k0);c+=t8*(1.-a)*mix(vec3(.10,1.1,.6),mix(vec3(1.5,.12,.30),vec3(.75,.18,1.4),ns(vec3(cos(an)*2.,sin(an)*2.,T*.3))),smoothstep(R0,R0+.35,rr))*ry*exp(-max(rr-R0,0.)*3.6)*smoothstep(1.38,.95,rr)*.55;}
 return vec4(c,max(a,sat(max(c.r,max(c.g,c.b)))));}` }
  });
  // ---------- the item: same id, now Mythic with five stages (script-116 holds its row in the shop list) ----------
  const L = W.hubR351l, A = W.hubR349, H = W.hubR312, M = W.hubMotion, TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const STAGES = ['Night Stone: black polished ice with frost edges. Real northern light moves deep inside.', 'Frozen Sky: the stone clears. Every face shows another part of the aurora, and snow drifts round it.', 'Crown of Lights: tall ice spires with curtains between them. Something sleeps in the ice.', 'The Stirring: the ice is open. A fox of light looks out, its tail wrapped round the rock.', 'Fire Fox: it runs round the floating core and its tail is the aurora. Now and then it stops and sweeps the sky.'];
  if (L && H && M) {
    const it = H.byId[ID]; L.stages[ID] = STAGES; L.count[ID] = 5; const st0 = H.shop(), un = L.unlocked ? L.unlocked(ID) : 1; if (st0.own[ID] && un > ((st0.us || {})[ID] || 1)) { (st0.us = st0.us || {})[ID] = un; H.shopSave(st0); } if (A.by) A.by[ID] = it; M.oldNames[ID] = 'Aurora rock';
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
    W.hubR442 = { keep, mate, num: id => id === ID && L.cur(ID) === 4 ? .86 : 0 };   // the hour count sits under the fox's chin, not on its face
  }
  // ---------- fox-tail trail (T8), paw prints (T4), snow (T2), ice chips ----------
  const PALC = ['120,255,190', '80,235,225', '110,150,255', '205,90,245', '255,70,110'];
  // long hairs that run ALONG the flight: thin at the rock, full in the middle, one point at the end
  function tail(x, P, rr, now, al) {
    const n = P.length; if (n < 6 || al < .01) return; const t = now / 1000, few = M && M.quality() ? 14 : 38; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
    const wd = a => rr * 1.15 * (.28 + 1.0 * Math.sin(Math.PI * Math.pow(cl(a, 0, 1), .62))) * Math.pow(1 - cl(a, 0, 1), .35);
    for (let q = 4; q < n; q += 5) { const p = P[q], z = wd(p.a) * 1.9; if (z < 1) continue; const c = PALC[Math.min(4, Math.floor(p.a * 5))], g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, z); g.addColorStop(0, 'rgba(' + c + ',.16)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.globalAlpha = al * (1 - p.a); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, z, 0, TAU); x.fill(); }
    // many fine hairs, cut flush where the colour changes so no bright knots appear
    x.lineCap = 'butt'; for (let j = 0; j < few; j++) {
      const r1 = Math.abs(Math.sin(j * 12.99 + 1) * 437.5) % 1, r2 = Math.abs(Math.sin(j * 78.2 + 2) * 437.5) % 1, v = few < 2 ? 0 : (j + r1 * .8) / few * 2 - 1, ln = 1 - .38 * Math.abs(v) - .16 * r2, fat = j % 6 === 0;
      let i = 0; for (let b = 0; b < 6; b++) {
        x.beginPath(); let on = 0; for (; i < n; i++) { const p = P[i], a = p.a / ln; if (a > 1) { i = n; break; } const o = wd(a) * (v * (1 - .6 * a * a) + .15 * Math.sin(p.s / rr * 1.3 - t * 2.6 + v * 3) * a), X = p.x + p.nx * o, Y = p.y + p.ny * o; on ? x.lineTo(X, Y) : x.moveTo(X, Y); on++; if (a > (b + 1) / 6 && on > 1) break; }
        if (on > 1) { const m = (b + .5) / 6; x.globalAlpha = al * (fat ? .19 : .16 + .42 * r2) * Math.min(1, m * 5) * Math.pow(1 - m, .8) * (.6 + .4 * Math.sin(j * 2.7 + t * 1.6)); x.strokeStyle = 'rgb(' + PALC[Math.min(4, b)] + ')'; x.lineWidth = Math.max(.5, rr * (fat ? .42 : .05 + .05 * r1) * (1 - m * .5)); x.stroke(); }
      }
    }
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
    while (L0.length && now - L0[0].t > 4200 || L0.length > 24) L0.shift(); L0.forEach(p => { const u = (now - p.t) / 4200; paw(x, p.x, p.y, p.an, rr * .20, .85 * Math.min(1, u * 14) * Math.pow(1 - u, 1.2) * (o.vis == null ? 1 : o.vis), st < 4); });
  }
  // a hit throws ice chips and powder snow, with the dry crack of lake ice (noise only, no tone)
  const chips = []; let ac = null, sAt = 0;
  function crack(v) {
    try { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return; } catch (e) {}
    const n = performance.now(); if (n - sAt < 180) return; sAt = n;
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; } const t = ac.currentTime, B = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const hit = (at, f, q, g, len, type) => { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), A0 = ac.createGain(); s.buffer = B; F.type = type; F.frequency.setValueAtTime(f, t + at); F.frequency.exponentialRampToValueAtTime(f * .45, t + at + len); F.Q.value = q; A0.gain.setValueAtTime(0, t + at); A0.gain.linearRampToValueAtTime(g * v, t + at + .003); A0.gain.exponentialRampToValueAtTime(.0001, t + at + len); s.connect(F); F.connect(A0); A0.connect(ac.destination); s.start(t + at, Math.random() * .1, len + .02); };
      hit(0, 170, .8, .5, .28, 'lowpass'); hit(.004, 2600, 1.4, .22, .05, 'bandpass'); hit(.05, 3900, 2, .12, .035, 'bandpass'); hit(.085, 1900, 1.6, .13, .06, 'bandpass'); hit(.15, 4600, 2, .06, .03, 'bandpass'); } catch (e) {}
  }
  if (A && H) {
    const h0 = A.hit; A.hit = function (kind, tier, launch, px, py) { const r = h0.apply(this, arguments); try { if (kind === 'ast' && px != null && !launch && H.eqId('ast') === ID) { const n = performance.now(), l = A.runtime && A.runtime.last(), an = l ? Math.atan2(l.y - py, l.x - px) : 0, N = tier >= 2 ? 14 : 8; for (let i = 0; i < N; i++) chips.push({ x: px, y: py, t: n, a: an + (Math.random() - .5) * 2.6, v: 40 + Math.random() * 130, s: 1.4 + Math.random() * 3, r: Math.random() * 6, p: i % 3 === 0 }); while (chips.length > 42) chips.shift(); crack(tier >= 2 ? .9 : tier === 1 ? .6 : .35); } } catch (e) {} return r; };
    const p0 = A.post; A.post = function (cx, ast, ml, now, R) { if (p0) p0.apply(this, arguments); if (!chips.length) return; cx.save(); for (let i = chips.length - 1; i >= 0; i--) { const c = chips[i], u = (now - c.t) / (c.p ? 1300 : 900); if (u >= 1) { chips.splice(i, 1); continue; } if (u < 0) continue; const e = 1 - Math.pow(1 - u, 2), X = c.x + Math.cos(c.a) * c.v * e, Y = c.y + Math.sin(c.a) * c.v * e + 46 * u * u;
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
  const TEXT = ['dark and quiet, one faint green glow', 'green light wakes along the frost edges', 'snow crystals fall round it and trail behind it', 'curtains of light rise from the rock', 'glowing prints follow its path and fade', 'green drifts to teal, violet and pink with a slow pulse', 'every hit cracks the ice with light, then it freezes again', 'the polar star and a halo of ice light stand over it', 'red and violet storm light, with a wide fox tail behind it'];
  const wpath = () => W.hubTierOwn && W.hubTierOwn.sr_world && W.hubTierOwn.sr_world.path;
  W.hubTierOwn = Object.assign(W.hubTierOwn || {}, { [ID]: {
    names: NAMES, text: TEXT, glow: [70, 235, 170],
    note: (T, s) => T === 4 ? (s < 4 ? 'The prints are frost stars while the fox sleeps.' : 'The fox is awake: they are its paws.') : T === 3 && s === 3 ? 'They stand between the ice spires and grow taller.' : T === 5 && s === 5 ? 'Its tail changes colour too.' : T === 8 && s === 5 ? 'The fox runs through the storm.' : '',
    draw(I, x, o, now) {
      const T = o.T | 0, rr = o.rr, st = L ? (I.demo ? L.view(ID) : L.cur(ID)) : 5; if (I.oT == null) I.oT = T >= 8 ? 1 : 0; const dt = Math.min(.1, (now - (I.oL || now)) / 1000); I.oL = now; I.oT += ((T >= 8 ? 1 : 0) - I.oT) * Math.min(1, dt * 2.5);
      I.S = I.S.filter(s => now - s.t0 < 3000); if (I.up && now - I.up.t0 > 1200) I.up = null;
      if (I.demo && T >= 6 && now - (I.oW || 0) > 5000) { I.oW = now; I.S.push({ x: o.cx, y: o.cy, t0: now, d: 1100, a: -2.5 }); }
      if (I.demo) { if (I.oT > .01) { const P = [], n = 60, v = rr * .11; for (let i = 0; i < n; i++) { const u = i / n, d = rr * .5 + i * v, a = -.42 + .30 * Math.sin(u * 3 + now / 1700); P.push({ x: o.cx - Math.cos(a) * d, y: o.cy - Math.sin(a) * d * .8, s: now / 1000 * rr * 1.2 - i * v, a: .06 + u * .92, nx: -.35, ny: -.94, k: 1 }); } tail(x, P, rr, now, I.oT * .9); } return; }
      const f = wpath(), P = f ? f(I, o, now) : []; if (I.oT > .01) tail(x, P, rr, now, I.oT * (o.vis == null ? 1 : o.vis)); prints(I, x, o, now, T, st);
    },
    flat, tail, prints
  } });
})(window);
