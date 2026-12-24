// ===== Round 442 / 443: Hati (was "Aurora rock", then "Revontulet"; id ast_aurora kept so nobody loses it). A Mythic: polar-night ice with a wolf of the northern lights asleep inside. 5 stages, its OWN day tiers, a wolf-tail trail, paw prints, ice chips; it looks at the finger, yawns, leaps ahead on a hard throw and falls asleep. See FEATURES_V443. =====
(function (W) {
  'use strict';
  const G = W.hubGL, ID = 'ast_aurora'; if (!G) return;
  G.add({
    ast_aurora: { slot: 'ast', win: [0, 0.06, 1.45, 1.45], tiers: true, pic: 9.6, lit: [.25, 1.1, .75], fn: `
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
// ===== R443: the wolf. A real 3D animal: one head and one body, marched and lit with fur. =====
float jw,er,blk,MO,ph,rn,lie,hwl,NR;vec3 hp0;mat2 my_,mx_,mz_;
// head: looks along +z, y up. x = distance, y = 20 fur, 21 nose, 22 inner ear, 24 teeth, 25 mouth
vec2 wh(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=ell(p-vec3(0,.045,-.05),vec3(.215,.20,.25));
 d=U(d,ell(q-vec3(.135,-.040,-.05),vec3(.125,.135,.165)),.09);d=U(d,ell(p-vec3(0,.030,.130),vec3(.135,.100,.130)),.07);
 vec3 m=p-vec3(0,-.045,.15);m.x*=.92;d=U(d,cap(m,vec3(0),vec3(0,-.036,.315),.090,.050),.055);
 d=U(d,ell(q-vec3(.082,.118,.150),vec3(.072,.030,.062)),.035);
 d=X(d,-(length(q-vec3(.112,.064,.232))-.034),.030);
 float f=smoothstep(.05,.0,abs(d));if(f>0.){float s=ns(vec3(q.x*34.+q.z*8.,q.y*12.+q.x*16.,q.z*13.));float ck=smoothstep(.12,.25,q.x+max(-p.z,0.)*.5);d-=.040*(s-.35)*ck+.030*(ns(vec3(q.x*10.+q.y*26.,q.y*9.-q.x*20.,q.z*9.))-.45)*ck+.004*s;}
 vec2 r=vec2(d,20.);
 vec3 j=p-vec3(0,-.115,.07);j.yz*=ro(-jw*.50);float jd=cap(j,vec3(0,-.012,0),vec3(0,-.010,.325),.068,.032);r.x=U(r.x,jd,jw>.02?.012:.022);
 if(jw>.02){A(r,ell(j-vec3(0,.018,.16),vec3(.050,.030,.150)),25.);A(r,ell(p-vec3(0,-.130-.05*jw,.17),vec3(.060,.022+.062*jw,.155)),25.);vec3 t=vec3(q.x-.031,p.y+.150,p.z-.415);A(r,cap(t,vec3(0,.05,0),vec3(0,-.002,0),.011,.003),24.);vec3 tb=vec3(abs(j.x)-.030,j.y-.026,j.z-.300);A(r,cap(tb,vec3(0,-.02,0),vec3(0,.026,.004),.009,.003),24.);}
 A(r,ell(p-vec3(0,-.046,.470),vec3(.040,.030,.032)),21.);
 vec3 e=q-vec3(.128,.175,-.075);e.xz*=ro(er*.9*(p.x>0.?1.:-1.)*sign(1.));e.xy*=ro(.20+.10*blk);e.yz*=ro(-.10-.55*max(-er,0.)*0.);float y=sat(e.y/.255),w=.104*pow(1.-y*.985,.66)+.002;float ed=(length(vec2(e.x,e.z*1.9))-w);float in_=length(vec2(e.x,(e.z-.055)*1.5))-w*.80;ed=max(ed,-in_);ed=max(ed,max(-e.y-.06,e.y-.256))*.55;
 if(ed<r.x&&in_<.012&&e.z>-.01&&e.y>.0){r.x=U(r.x,ed,.03);r.y=22.;}else r.x=U(r.x,ed,.04);
 return r;}
float lg(vec3 p,vec3 h,vec3 a,vec3 l,float r){vec3 k=h+l.x*vec3(sin(a.x),-cos(a.x),0),m=k+l.y*vec3(sin(a.y),-cos(a.y),0),n=m+l.z*vec3(sin(a.z),-cos(a.z),0);float d=cap(p,h,k,r,r*.52);d=U(d,cap(p,k,m,r*.52,r*.27),.02);d=U(d,cap(p,m,n,r*.27,r*.27),.015);return U(d,ell(p-n-vec3(.018,.004,0),vec3(.040,.022,.028)),.015);}
// body: runs along +x, about one unit long
vec2 wb(vec3 p){float gx=p.x;p.y+=lie*.215;p.y-=rn*.028*sin(ph+.6)*cos(gx*2.6);p.y+=rn*.05*cos(ph)*gx*gx;
 float d=ell(p-vec3(.150,.030,0),vec3(.205,.158,.112));d=U(d,ell(p-vec3(-.050,.050,0),vec3(.220,.112,.088)),.09);d=U(d,ell(p-vec3(-.245,.045,0),vec3(.140,.122,.090)),.08);
 d=U(d,cap(p,vec3(.230,.085,0),mix(hp0,vec3(.3,.1,0),.22),.146,.122),.07);
 float s=0.;if(d<.09){s=ns(vec3(p.x*13.+p.y*7.,p.y*30.-p.x*9.,p.z*26.));float mane=smoothstep(.05,.25,p.x)+.7*smoothstep(.0,-.10,p.y)*step(-.1,p.x);d-=.012*s+.030*(s-.3)*mane;}
 float l=9.;for(int i=0;i<4;i++){float f=float(i),si=mod(f,2.)*2.-1.,fr=step(1.5,f);float o=ph+(1.-fr)*2.75+si*.42,sn=sin(o)*rn,fo=max(cos(o),0.)*rn;vec3 a,h,le;if(fr>.5){a=vec3(-.30+.85*sn,.02+.95*sn-1.15*fo,.05+.80*sn-2.0*fo);a=mix(a,vec3(-.55,1.50,1.56),lie);h=vec3(.170,-.040,si*.062);le=vec3(.165,.165,.095);}else{a=vec3(.45+.80*sn,-.55+.85*sn-.55*fo,.10+.95*sn-.9*fo);a=mix(a,vec3(1.25,-1.35,1.45),lie);h=vec3(-.265,.000,si*.060);le=vec3(.180,.170,.125);}l=min(l,lg(p,h,a,le,fr>.5?.076:.092));}
 d=U(d,l,.045);
 float ta=cap(p,vec3(-.350,.085,0),vec3(-.500,.035+.05*sin(ph)*rn,.02*sin(ph)),.050,.090);ta=U(ta,cap(p,vec3(-.500,.035+.05*sin(ph)*rn,.02*sin(ph)),vec3(-.690,.06-.05*lie+.09*sin(ph-.8)*rn,.04*sin(ph)),.088,.014),.04);if(ta<.06)ta-=.030*(ns(vec3(p.x*14.,p.y*34.-p.x*8.,p.z*24.))-.35);d=U(d,ta,.05);
 vec2 r=vec2(d,30.);vec3 q=p-hp0;if(length(q)<.42){q=vec3(-q.z,q.y,q.x);q.xz*=my_;q.yz*=mx_;q/=.56;vec2 h=wh(q);h.x*=.56;float k=U(r.x,h.x,.05);r=vec2(k,h.x<r.x+.004?h.y:r.y);}else r.x=min(r.x,length(q)-.28);return r;}
// the head that looks out of the ice, with its mane and two paws on the edge
vec3 hq(vec3 p){p.xy*=mz_;p.xz*=my_;p.yz*=mx_;return p;}
vec2 wp(vec3 p){vec2 r=wh(hq(p-hp0));if(NR<.5){vec3 q=p-vec3(0,-.33,-.17);float d=ell(q,vec3(.33,.36,.24));if(d<.12){float a=atan(q.x,q.y+.75);d-=.050*(ns(vec3(a*15.,q.y*9.-abs(q.x)*3.,q.z*7.))-.4)+.030*(ns(vec3(a*34.+3.,q.y*17.,q.z*9.))-.4);}float k=U(r.x,d,.05);r=vec2(k,d<r.x?31.:r.y);
  vec3 w=vec3(abs(p.x)-.235,p.y+.470,p.z-.205);float pw=ell(w,vec3(.088,.058,.115));for(int i=0;i<3;i++){float f=float(i)-1.;pw=U(pw,ell(w-vec3(f*.052,-.006,.092-.018*abs(f)),vec3(.030,.040,.045)),.012);}A(r,pw,32.);}return r;}
vec2 wm(vec3 p){return MO<.5?wp(p):wb(p);}
vec3 wn(vec3 p){vec2 e=vec2(.0022,-.0022);return normalize(e.xyy*wm(p+e.xyy).x+e.yyx*wm(p+e.yyx).x+e.yxy*wm(p+e.yxy).x+e.xxx*wm(p+e.xxx).x);}
// fur lit by the moon, with northern light along the edge. w = how white, st = strand coordinate
vec3 fur(vec3 n,vec3 st,float w,float ao,vec3 l,vec3 v,float h){float a=ns(st*.8),b=ns(st*vec3(2.1,1.3,2.1)+5.),g=ns(st*vec3(4.3,1.9,4.3)+9.);float str=.40+.38*a+.42*b+.55*g*g;a=mix(a,g,.55);vec3 c=mix(mix(vec3(.010,.016,.030),vec3(.085,.118,.165),sat(w*2.)),vec3(.70,.79,.86),sat(w*2.-1.));c*=str;
 n=normalize(n+vec3(a-.5,b-.5,.0)*.42);float df=dot(n,l),wr=sat(df*.72+.28);vec3 o=c*(vec3(2.05,2.0,1.9)*wr*wr*ao+vec3(.16,.25,.33)*ao+vec3(.03,.20,.15)*sat(.5-.5*n.y));
 float nv=sat(dot(n,v)),rm=pow(1.-nv,2.4);vec3 bl=normalize(vec3(-l.x*.9,.55,-.5));o+=pal(h)*rm*(.18+1.25*sat(dot(n,bl)+.35))*(.35+.9*a);o+=vec3(.75,.85,.95)*pow(sat(dot(reflect(-v,n),l)),14.)*.16*a*ao;return o;}
// one wolf. uv = seen from its middle, in body lengths; f1 = where it runs, f2 = its side, pt = camera height
vec4 wolf(vec2 uv,vec3 f1,vec3 f2,float pt,float px){float R=MO<.5?.86:.80;if(dot(uv,uv)>R*R)return vec4(0);vec3 ca=vec3(0,sin(pt),cos(pt)),cu=vec3(0,cos(pt),-sin(pt));mat3 B=mat3(f1,vec3(0,1,0),f2);
 vec3 o=(uv.x*vec3(1,0,0)+uv.y*cu+ca*1.)*B,d=-ca*B,l=normalize((L.x*vec3(1,0,0)+L.y*cu+L.z*ca)*B);float t=1.-R*.9,mn=9.;vec2 m;bool hit=false;for(int i=0;i<46;i++){m=wm(o+d*t);mn=min(mn,m.x);if(m.x<.0016){hit=true;break;}t+=m.x*.78;if(t>1.95)break;}
 if(!hit&&mn>px)return vec4(0);vec3 p=o+d*t;if(!hit){return vec4(pal(.35)*.35,sat(1.-mn/px)*.8);}vec3 n=wn(p),v=-d;float ao=sat(.30+.70*wm(p+n*.05).x/.05)*sat(.45+.55*wm(p+n*.13).x/.13);vec3 c;
 vec3 hh=MO<.5?hq(p-hp0):vec3(0);if(MO>.5){vec3 b=p;b.y+=lie*.215;b.y-=rn*.028*sin(ph+.6)*cos(p.x*2.6);b.y+=rn*.05*cos(ph)*p.x*p.x;p=b;hh=b-hp0;hh=vec3(-hh.z,hh.y,hh.x);hh.xz*=my_;hh.yz*=mx_;hh/=.56;}
 if(m.y>29.5){if(m.y<30.5){float sd=p.y-.06+.05*sin(p.x*9.);float w=mix(.80,.10,smoothstep(-.10,.07,sd));w=mix(w,.72,smoothstep(-.10,-.24,p.y));w=mix(w,.95,smoothstep(.02,.20,p.x)*smoothstep(.12,-.04,p.y+.1*(p.x-.2)));w=mix(w,.92,smoothstep(-.58,-.67,p.x));c=fur(n,vec3(p.x*22.+p.y*10.,p.y*60.-p.x*20.,p.z*52.),w,ao,l,v,sat(.15+p.y*1.5+.25*sin(p.x*4.-T)));
   float vv=smoothstep(.10,.0,abs(p.y-.15-.02*sin(p.x*14.-T*3.)))*smoothstep(-.7,-.1,p.x)*ns(vec3(p.x*22.-T*2.,p.y*20.,2.));c+=pal(sat(.2+.5*ns(vec3(p.x*3.-T*.6,1.,2.))))*vv*vv*.85*wake;}
  else if(m.y<31.5){c=fur(n,vec3(atan(p.x,p.y+1.08)*62.,p.y*15.,p.z*13.),mix(.62,.98,smoothstep(.30,.04,abs(p.x)))*mix(1.,.55,smoothstep(-.1,-.75,p.y)),ao,l,v,sat(.45+p.y));}
  else{vec3 w=vec3(abs(p.x)-.235,p.y+.470,p.z-.205);c=fur(n,vec3(w.x*70.,w.y*50.,w.z*20.),.93,ao,l,v,.2);c*=1.-.7*smoothstep(.007,.0,min(abs(w.x-.026),abs(w.x+.026)))*step(.06,w.z);c=mix(c,vec3(.02,.03,.04),smoothstep(.006,.0,length(vec2(abs(abs(w.x)-.026)-.026,w.y+.028))-.010)*step(.09,w.z));}}
 else if(m.y>24.5){c=vec3(.20,.03,.055)*(.25+ao);}
 else if(m.y>23.5)c=vec3(.85,.88,.85)*(.35+.8*sat(dot(n,l)));
 else if(m.y>21.5){vec3 q=vec3(abs(hh.x),hh.yz);c=fur(n,vec3(q.x*60.,q.y*18.,q.z*20.),.40,ao*.75,l,v,.3)+vec3(.05,.03,.045);}
 else if(m.y>20.5){vec3 r=reflect(d,n);c=vec3(.010,.012,.017)+vec3(.9,1.,1.1)*pow(sat(dot(r,l)),26.)*.55+vec3(.05,.07,.09)*sat(n.y)+pal(.3)*.05;c*=1.-.8*smoothstep(.010,.004,length((vec2(abs(hh.x)-.022,hh.y+.052))*vec2(1.,1.4)));}
 else{vec3 q=vec3(abs(hh.x),hh.yz);
  // the mask: pale cheeks, muzzle and brow marks; dark cap that runs down between the eyes
  float w=.25-.17*smoothstep(.10,.0,q.x)*smoothstep(-.02,.12,q.y);w=mix(w,.97,smoothstep(.035,-.045,q.y+.030-.26*q.x+.10*smoothstep(.16,.36,q.z)));w=mix(w,.90,exp(-dot(q.xy-vec2(.070,.126),q.xy-vec2(.070,.126))*1500.));w=mix(w,.40,smoothstep(.052,.022,q.x)*smoothstep(.12,.24,q.z)*smoothstep(-.09,-.045,q.y));w=mix(w,.13,smoothstep(.17,.27,q.y)*step(q.z,.05));w=mix(w,.55,smoothstep(.17,.27,q.x)*.6);w=mix(w,.97,smoothstep(-.13,-.17,q.y));
  vec3 st=mix(vec3(q.x*62.+q.y*18.,q.y*24.+q.x*20.,q.z*24.),vec3(q.x*70.,q.y*60.,q.z*16.),smoothstep(.16,.30,q.z));c=fur(n,st,w,ao,l,v,sat(.30+hh.y*1.6));
  c*=1.-.75*smoothstep(.010,.001,abs(q.y+.112+.06*(.42-q.z)-.35*max(q.x-.045,0.)))*smoothstep(.17,.23,q.z)*(1.-step(.05,jw));
  c*=1.-.55*smoothstep(.006,.0,q.x)*smoothstep(.38,.42,q.z)*step(q.y,-.06);
  // eyes: dark rims drawn out to the nose, golden iris, round pupil
  vec2 e=q.xy-vec2(.104,.062);e*=ro(-.52);e*=1.14;float op=1.-blk;float rim=length(e*vec2(1.,1.75))-.052;c=mix(c,vec3(.006,.009,.014),smoothstep(.014,-.006,rim)*step(.10,q.z)*(1.-.88*blk));c=mix(c,vec3(.004,.006,.010),blk*step(.10,q.z)*smoothstep(.0075,.0025,abs(e.y+.010-e.x*e.x*7.))*smoothstep(.052,.040,abs(e.x)));vec2 tl=q.xy-vec2(.066,.030);c*=1.-.75*smoothstep(.014,.002,abs(tl.x+tl.y*.4))*smoothstep(.045,.0,abs(tl.y))*step(.12,q.z);
  float ey=max(length(vec2(e.x,e.y+.016))-.043,length(vec2(e.x,e.y-.016))-.043);vec2 lk=vec2((hh.x>0.?1.:-1.)*CO.x*.010,CO.y*.006);vec2 ii=e-lk*vec2(1.,1.);float ir=length(ii);vec3 ic=mix(vec3(1.55,.50,.035),vec3(1.25,1.10,.12),smoothstep(.006,.022,ir))*(.45+.55*ns(vec3(atan(ii.y,ii.x)*6.,ir*120.,1.)));ic=mix(ic,vec3(.004),smoothstep(.0105,.0080,ir));ic*=1.-.75*smoothstep(.019,.024,ir);ic*=1.-.7*smoothstep(-.004,.018,e.y);ic+=vec3(2.6)*smoothstep(.0055,.0030,length(e-vec2(-.0075*(hh.x>0.?1.:-1.),.0085)));
  float lid=step(.10,q.z)*smoothstep(.003,-.003,ey+.0)*op;if(op>.12){float cut=smoothstep(-.002,.002,(.024*op)-abs(e.y));c=mix(c,ic*(1.+.45*sat(CO.z)),lid*cut);}c+=vec3(1.,.75,.2)*exp(-max(ey,0.)*70.)*.10*op*op*step(.10,q.z)*(1.+sat(CO.z));}
 vec3 fs=p*46.,fc=floor(fs);float fh=h3(fc+2.);c+=vec3(.8,1.,1.1)*step(.93,fh)*exp(-dot(fract(fs)-.5,fract(fs)-.5)*38.)*sat(dot(n,l)+.2)*.8*(.5+.5*sin(T*3.+fh*90.));
 return vec4(c,1.);}
void still_(){ph=0.;rn=0.;lie=0.;hwl=0.;jw=0.;er=0.;blk=0.;NR=0.;my_=ro(0.);mx_=my_;mz_=my_;hp0=vec3(0);}
`, scene: `
vec4 scene(vec2 u){hv=t5*(.42+.42*sin(T*.45+u.x*1.6+u.y*1.2));if(EN>.5)hv=max(hv,.40+.40*sin(T));if(TL<-.5){still_();wake=1.;MO=1.;hp0=vec3(.375,.315,0.);jw=.45;blk=.9;mx_=ro(.85);return wolf((u-vec2(0,.02))/1.25,vec3(-1.,0.,0.),vec3(0.,0.,1.),.10,.012);}float slp=smoothstep(.5,1.,TL);wake=(.42+.58*(TR<-.5?1.:t1))*(1.-.55*slp)*(1.+.15*sat(CO.z));still_();float pl5=1.+t5*.28*sin(T*2.1);
 vec3 c=vec3(0);float a=0.;vec3 gz=vec3(0);
 float r46=mod(T,46.),still=smoothstep(4.6,3.8,r46),run=1.-still,w=1.5708+6.28318*7.*max(r46-4.2,0.)/41.8,sweep=RT<4.?sin(sat(RT/4.)*PI):0.;
 float R0=mix(mix(mix(.86,.82,G2),.60,G3),mix(.68,.47,G5),G4);float rest5=G5*max(still*(1.-step(.5,slp)),step(.5,slp));float cy=mix(mix(0.,-.30,G3),mix(-.30,.02+.44*max(still,slp),G5),G4);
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
   if(G3>.01&&G4<.99){float zz=G3*(1.-G4);still_();MO=0.;NR=1.;blk=1.;mx_=ro(-.26);mz_=ro(.12+.02*sin(T*.9));vec2 q=(k0+g.xy*.05-vec2(-.01,-.06+.012*sin(T*1.3)))/1.22;vec4 h=wolf(q,vec3(1,0,0),vec3(0,0,1),0.,.02);ic*=1.-.80*zz*smoothstep(.62,.30,length(q));ic=mix(ic,h.rgb*vec3(.75,1.25,1.2)*1.25,h.a*zz*.95*(1.-.5*smoothstep(.03,.0,ed)));ic+=zz*pal(.15)*exp(-dot(q-vec2(.02,-.30),q-vec2(.02,-.30))*60.)*(.10+.12*sin(T*1.3));}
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
 // ---- 4: the ice is open and the wolf looks out
 if(G4>.01&&G5<.99){float aw=G4*(1.-G5);vec2 f=(u-vec2(.02*sin(T*.7),cy+.06+.012*sin(T*1.7)))/.86;f*=ro(.05*sin(T*.5));vec2 cu2=u-vec2(0,cy);float ca=atan(cu2.y,cu2.x)/6.28318*9.+.35,ci=floor(ca),cf=fract(ca);float rm=length(cu2)-R0*mix(.62+.34*hs(mod(ci,9.)+2.),.62+.34*hs(mod(ci+1.,9.)+2.),cf);float ho=smoothstep(.02,-.02,rm);c=mix(c,vec3(.001,.005,.008)+pal(.2)*.045*exp(rm*9.)+vec3(.35,.60,.72)*smoothstep(.028,.0,abs(rm))*(.35+.65*hs(mod(ci,9.)+5.)),ho*aw*a);
  still_();MO=0.;hwl=RT<4.?smoothstep(0.,.7,RT)*smoothstep(4.,3.2,RT)*(1.-slp):0.;float yn=sat(FL)*(1.-hwl),lp=sin(PI*sat(FN));blk=max(max(slp,yn*.9),max(hwl*.85,smoothstep(.10,.0,abs(mod(T,5.3)-.12))));jw=max(yn,hwl*.42);er=.16*sin(T*.9)*step(.6,ns(vec3(T*.5,1.,1.)))+CO.x*.35-.2*lp;
  my_=ro((CO.x*.62+.16*sin(T*.43)*(1.-slp)));mx_=ro(-CO.y*.38-.16*slp*2.+.03*sin(T*1.7)+yn*.35+hwl*.95);mz_=ro(.05*sin(T*.37)+.10*slp+.08*CO.x);hp0=vec3(.02*sin(T*.7),.015*sin(T*1.7)-.10*slp+.10*hwl,.10+.05*lp);
  vec2 wu=(u-vec2(0,cy+.20))/(1.42*(1.+.14*lp));vec4 h=wolf(wu,vec3(1,0,0),vec3(0,0,1),0.,.007);c=mix(c,h.rgb,h.a*aw);a=max(a,h.a*aw);
  if(hwl>.01){for(int i=0;i<3;i++){float f=fract(RT*.55+float(i)/3.),rr=length(u-vec2(0,cy+.62))-f*1.1;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*hwl*.30*(1.-a*.6);}}}
 // near halves
 vec3 nr=vec3(0);if(cu>.01)nr+=curt(u,R1,y1,.26,hc,1.,0.,6.2832,0.)*cu*mix(.75,.55,G3*(1.-G4));if(G4>.01)nr+=curt(ut,tR,tY,tk,tH,1.,th,tL,1.)*G4*.72;c+=nr*wake*pl5;
 // ---- 5: the wolf runs round the core; its tail is the aurora. Now and then it stops and howls. FN = leap, TL = sleep
 if(G5>.01){float ly=step(.5,slp),lea=sat(FN),lp=step(.001,lea)*step(lea,.999)*(1.-ly);for(int i=0;i<3;i++){float f=float(i);if(f>.5&&(t8<.01||ly>.5||lp>.5||still>.5))break;
   float wi=w-(f>.5?.62+.50*f:0.),big=f>.5?.46+.05*f:1.;still_();MO=1.;float sg=1.;if(ly>.5)wi=1.5708;vec2 fp=vec2(cos(wi)*.92,-.05-sin(wi)*.92*.32);float dz=sin(wi),sc=big*.98*(1.+.16*dz)*(f>.5?t8:1.),pt=.32,al=1.;vec3 f1=vec3(-sin(wi),0.,cos(wi)),f2=vec3(cos(wi),0.,sin(wi));vec2 q;
   ph=r46*8.6+f*2.;rn=run;hwl=f>.5?0.:smoothstep(.3,1.1,r46)*smoothstep(4.2,3.4,r46)*(1.-ly);
   if(ly>.5){rn=0.;lie=1.;blk=1.;al=sat(slp*2.-1.);fp.y=-.44;}else{al=sat(1.-slp*2.);if(still>.01&&f<.5)fp.y-=.20*still;}
   if(lp>.5){vec2 dr=normalize(CO.xy+vec2(1e-4,0.));sg=dr.x<0.?-1.:1.;fp=dr*vec2(.62,.70)*sin(PI*lea)+vec2(0,.16*sin(PI*lea));f1=vec3(sg,0.,.0);f2=vec3(0.,0.,sg);float an=atan(dr.y,abs(dr.x))*.55+.45*cos(PI*lea);pt=.10;sc=.92;rn=1.;ph=1.5708+.9*(lea-.5);dz=1.;al=smoothstep(0.,.10,lea)*smoothstep(1.,.90,lea);q=(u-fp)/sc;q*=ro(an*sg);}else q=(ut-fp-vec2(0,.16*sc))/sc;
   float hid=dz<0.&&length(k0)<R0*.90?1.:0.;if(hid>.5||dot(q,q)>.64)continue;
   float bob=.05*sin(ph-.5)*rn;hp0=vec3(.405+.02*sin(ph)*rn-.03*hwl,.265+bob-.16*lie+.05*hwl-.05*rn,0.);jw=max(.16*rn*(.5+.5*sin(ph*2.)),.45*hwl);blk=max(blk,.9*hwl);my_=ro(ly>.5?.0:(rn<.5?-.25*(1.-hwl):0.));mx_=ro(.95*hwl+.10*rn-.12*lie-.10);er=0.;
   vec4 h=wolf(q,f1,f2,pt,.014/big);float fa=h.a*G5*al;c+=pal(.25)*exp(-dot(q,q)*7.)*smoothstep(.62,.15,dot(q,q))*.07*G5*al*(1.-a);c=mix(c,h.rgb*(dz<0.?.72:1.),fa);a=max(a,fa);}
  if(still>.01){for(int i=0;i<3;i++){float f=fract(r46*.5+float(i)/3.),rr=length(u-vec2(-.50,.16))-f*1.2;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*still*smoothstep(.8,1.4,r46)*.28*(1.-a*.7);}}
  c+=sweep*pal(sat(u.y*.55+.35))*pow(ns(vec3(atan(u.x,u.y+.9)*11.,T*1.2,4.)),2.2)*smoothstep(-.3,.5,u.y)*smoothstep(1.45,.6,length(u))*1.5*(1.-a*.7);}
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
  const STAGES = ['Night Stone: black polished ice with frost edges. Real northern light moves deep inside.', 'Frozen Sky: the stone clears. Every face shows another part of the aurora, and snow drifts round it.', 'Crown of Lights: tall ice spires with curtains between them. A wolf sleeps deep in the ice.', 'The Stirring: the ice is open. A wolf looks out, golden-eyed, its tail of light round the rock. It watches your finger.', 'Moon Chaser: the wolf runs round the floating core and its tail is the aurora. Now and then it stops and howls, and the sky answers.'];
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
    const B = { x: 0, y: 0, pt: -1e9, last: performance.now(), sl: 0, gx: 0, gy: 0, al: 0, ya: 0, yn: 9000, lp: -1e9, dx: 1, dy: 0, at: 0, ratio: null, rAt: 0 };
    const seen = (x, y) => { const n = performance.now(); B.last = n; if (x != null) { B.x = x; B.y = y; B.pt = n; } };
    const listen = (w, off) => { try { if (!w || w.__r443) return; w.__r443 = 1; ['pointerdown', 'pointermove'].forEach(k => w.addEventListener(k, e => { const o = off(); seen(e.clientX + o[0], e.clientY + o[1]); }, { capture: true, passive: true })); w.addEventListener('keydown', () => seen(), true); w.addEventListener('scroll', () => seen(), { capture: true, passive: true }); } catch (e) {} };
    const frames = () => { listen(W, () => [0, 0]); ['fDay', 'fDeals'].forEach(q => { const f = document.getElementById(q); if (f) listen(f.contentWindow, () => { const r = f.getBoundingClientRect(); return [r.left, r.top]; }); }); }; frames(); setInterval(frames, 5000);
    const pose = (id, o, X, Y) => {
      if (id !== ID) return; const n = performance.now(), dt = Math.min(.1, (n - (B.at || n)) / 1000); B.at = n; const to = (v, t, k) => v + (t - v) * Math.min(1, dt * k);
      if (n - B.rAt > 1500) { B.rAt = n; try { const g = document.getElementById('fDay').contentWindow.__r258.goalInfo(); B.ratio = Number.isFinite(g.ratio) ? g.ratio : null; } catch (e) { B.ratio = null; } }
      const sp = Math.hypot(o.vx || 0, o.vy || 0); if (sp > 60) B.last = n;
      if (sp > 850 && n - B.lp > 2600) { B.lp = n; B.dx = o.vx / sp; B.dy = -o.vy / sp; }   // a hard throw: it leaps ahead of the rock
      const u = (n - B.lp) / 950, near = n - B.pt < 2600 && Math.hypot(B.x - X, B.y - Y) < 420;
      B.gx = to(B.gx, near ? cl((B.x - X) / 90, -1, 1) : 0, 7); B.gy = to(B.gy, near ? cl((Y - B.y) / 90, -1, 1) : 0, 7);
      B.sl = to(B.sl, n - B.last > 90000 ? 1 : 0, 1.4); B.al = to(B.al, B.ratio >= 1 ? 1 : 0, 2);
      if (B.ratio === 0 && B.sl < .05 && n > B.yn) { B.yn = n + 17000; B.ya = n; } const y = (n - B.ya) / 2300; o.fl = B.ya && y < 1 && !near ? Math.sin(Math.PI * y) : 0;
      o.fin = u < 1 ? Math.max(.002, u) : 0; o.tl = B.sl < .02 ? 0 : B.sl; o.co = u < 1 ? [B.dx, B.dy, B.al] : [B.gx, B.gy, B.al];
    };
    W.hubR442 = { keep, mate, pose, B, num: id => id === ID && L.cur(ID) === 4 ? .86 : 0 };   // the hour count sits under the wolf's chin, not on its face
  }
  // ---------- wolf-tail trail (T8), paw prints (T4), snow (T2), ice chips ----------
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
  const chips = [], ghosts = [];
  // a hard hit throws up powder snow; for a moment the drift has the shape of a howling wolf
  let shape = null;   // the howling wolf itself, drawn once (TL = -1), as a pale shadow
  function howl() { if (shape || !G.ready(ID)) return shape; const q = G.render(ID, 5, 76, 47.6, { tl: -1 }); if (!q) return null; const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const k = c.getContext('2d'); k.drawImage(q.c, 0, q.sy, q.w, q.h, 0, 0, q.w, q.h); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(214,250,246,.62)'; k.fillRect(0, 0, c.width, c.height); return shape = c; }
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
  const TEXT = ['dark and quiet, one faint green glow', 'green light wakes along the frost edges', 'snow crystals fall round it and trail behind it', 'curtains of light rise from the rock', 'glowing prints follow its path and fade', 'green drifts to teal, violet and pink with a slow pulse', 'every hit cracks the ice with light, then it freezes again', 'the polar star and a halo of ice light stand over it', 'red and violet storm light, with a wide wolf tail behind it'];
  const wpath = () => W.hubTierOwn && W.hubTierOwn.sr_world && W.hubTierOwn.sr_world.path;
  W.hubTierOwn = Object.assign(W.hubTierOwn || {}, { [ID]: {
    names: NAMES, text: TEXT, glow: [70, 235, 170],
    note: (T, s) => T === 4 ? (s < 4 ? 'The prints are frost stars while the wolf sleeps.' : 'The wolf is awake: they are its paws.') : T === 3 && s === 3 ? 'They stand between the ice spires and grow taller.' : T === 5 && s === 5 ? 'Its tail changes colour too.' : T === 8 && s === 5 ? 'Two young wolves run with it.' : '',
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
