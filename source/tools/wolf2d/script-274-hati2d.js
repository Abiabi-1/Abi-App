// ===== Round 442 / 443 / 444: Hati (was "Aurora rock", then "Revontulet"; id ast_aurora kept so nobody loses it). A Mythic: polar-night ice with a wolf of the northern lights asleep inside (from stage 3 real pictures of a rendered animal, see tools/wolf and FEATURES_V444). 5 stages, its OWN day tiers, a wolf-tail trail, paw prints, ice chips; it looks at the finger, yawns, leaps ahead on a hard throw and falls asleep. See FEATURES_V443. =====
(function (W) {
  'use strict';
  const G = W.hubGL, ID = 'ast_aurora'; if (!G) return;
  const SHEET = W.__hubSheet || 'art/hati2d.webp?v=1';
  G.add({
    ast_aurora: { slot: 'ast', win: [0, 0.06, 1.45, 1.45], tiers: true, morph: 3400, pic: 9.6, sheet: SHEET, lit: [.25, 1.1, .75], fn: `
#define t1 clamp(TR,0.,1.)
#define t2 clamp(TR-1.,0.,1.)
#define t3 clamp(TR-2.,0.,1.)
#define t4 clamp(TR-3.,0.,1.)
#define t5 clamp(TR-4.,0.,1.)
#define t6 clamp(TR-5.,0.,1.)
#define t7 clamp(TR-6.,0.,1.)
#define t8 clamp(TR-7.,0.,1.)
float hv,wake,snws,G5s,chip,Sg,brF,dawn,paws;
float jy=0.,js=1.,gst=1.,lw=0.;   // R450: the wolf stepping out, leaping, or still a shape of light
#undef G2
#undef G3
#undef G4
#undef G5
#define G2 clamp(Sg-1.,0.,1.)
#define G3 clamp(Sg-2.,0.,1.)
#define G4 clamp(Sg-3.,0.,1.)
#define G5 clamp(Sg-4.,0.,1.)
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
 float v=mix(smoothstep(-.06,.05,h)*pow(max(1.-h,0.),1.35),smoothstep(-.08,.25,h)*smoothstep(1.,.62,h),bush*smoothstep(.85,.2,b));return pal(mix(h,sat(h*.55+b*.6),bush))*ry*v*(1.-b*b)*min(mix(1.6,1.,bush),.75/max(abs(s),.42))*(sg>0.?1.:.62)*smoothstep(.995,.55,abs(c));}
// ===== R447: ice and stone =====
// one quartz-like ice crystal: six uneven sides that lean in, six tip faces of different height, a break when it was hit. Returns depth, sets normal, distance to the nearest edge and the height along the crystal
void xf(int i,vec3 e1,vec3 e2,vec3 ax,float r,float hh,float sd,out vec3 m,out float h){float f=float(i);
 if(i<6){float a=f*1.0472;m=normalize(cos(a)*e1+sin(a)*e2+ax*.075);h=r*(.74+.40*hs(f*3.1+sd));}
 else if(i<12){float a=(f-6.)*1.0472;m=normalize((cos(a)*e1+sin(a)*e2)*.90+ax*(.30+.34*hs(f+sd*2.)));h=hh*dot(m,ax)*(.90+.10*hs(f*1.7+sd));}
 else if(i==12){m=normalize(ax+e1*(hs(sd)-.5)*1.3+e2*(hs(sd+4.)-.5)*1.3);h=hh*dot(m,ax)*(1.-chip*(.10+.24*hs(sd+9.)));}
 else{m=-ax;h=hh*.10;}}
float xt(vec2 u,vec3 b,vec3 ax,float r,float hh,float sd,out vec3 n,out float ed,out float hy){vec3 e1=normalize(cross(ax,vec3(.31,.2,.93))),e2=cross(ax,e1),o=vec3(u,0.)-b;float zn=-9.,zf=9.;n=vec3(0,0,1);ed=9.;hy=0.;vec3 m;float q,h;
 for(int i=0;i<14;i++){xf(i,e1,e2,ax,r,hh,sd,m,h);q=dot(o,m);if(abs(m.z)<1e-3){if(q>h)return -9.;continue;}float z=(h-q)/m.z;if(m.z>0.){if(z<zf){zf=z;n=m;}}else zn=max(zn,z);}
 if(zf<zn)return -9.;vec3 p=o+vec3(0,0,zf);hy=dot(p,ax)/hh;
 for(int i=0;i<13;i++){xf(i,e1,e2,ax,r,hh,sd,m,h);float k=dot(m,n);if(k<.999)ed=min(ed,(h-dot(p,m))/sqrt(max(1.-k*k,.02)));}
 return b.z+zf;}
// the last hour of the shift: low, warm light from the side
vec3 warm(vec3 n){return vec3(1.30,.60,.32)*dawn*pow(sat(dot(n,normalize(vec3(-sign(L.x+.01)*.95,.18,.12)))),2.2)*.42;}
// clear ice: hardly any colour of its own. Flaws, bubbles and a thread of northern light hang inside. p = place in the crystal, hy = height along it, r = thickness
vec3 ice(vec3 n,float ed,vec3 p,float hy,float r,float shade){vec3 v=vec3(0,0,-1),rf=reflect(v,n),g=refract(v,n,.76);float nv=sat(n.z),fr=.04+.96*pow(1.-nv,4.),df=sat(dot(n,L));
 vec3 c=vec3(.004,.012,.022)+env(g,.12)*vec3(.10,.24,.32)*.30;c+=env(rf,.06)*fr*.9+env(rf,.03)*.035;
 vec3 fl=vec3(0);for(int i=0;i<4;i++){float k=(float(i)+.6)*r*.55;vec3 x=p+g*k;float w=1.-float(i)*.2;
  float cr=abs(ns(x*vec3(9.,6.,9.)+3.)-.5),m=smoothstep(.45,.75,ns(x*5.+11.));fl+=vec3(.55,.80,.95)*smoothstep(.030,.0,cr)*m*w*(.10+.5*df);          // flaws
  vec3 q=x*34.,ic=floor(q),f=fract(q)-.5;float b=length(f+.3*(h3(ic+2.)-.5));fl+=vec3(.7,.9,1.)*smoothstep(.17,.12,b)*smoothstep(.02,.12,b)*step(.90,h3(ic))*w*.7;     // bubbles
  float t=ns(vec3(x.x*16.,x.z*16.,T*.5+hy*2.));fl+=pal(sat(hy*1.05))*pow(t,3.)*1.15*w*(1.-hy*.55)*wake;}                                             // trapped light
 c+=fl*.62;c+=vec3(.55,.80,1.)*exp(-ed*ed*9000.)*(.05+.60*df+.10*nv);c+=pal(sat(hy))*exp(-ed*ed*2200.)*.10*wake;
 float fz=fb2(p*20.),fo=smoothstep(.34,.02,hy+(fz-.5)*.34);fo=max(fo,brF*smoothstep(.30,.72,fz+.25*(1.-hy)));c=mix(c,vec3(.60,.76,.92)*(.10+.62*df)*(.55+.7*fz),fo*.80);c+=warm(n)*(.55+1.6*exp(-ed*ed*5000.));                                  // frost at the foot
 c+=vec3(1.9,2.,2.1)*pow(sat(dot(rf,L)),140.);return c*shade;}
struct Xh{float z,ed,hy,sd,r;vec3 n,p;};
// a cluster: one big crystal and three small ones that lean away from it
void clus(vec2 u,vec3 b,vec3 ax,float r,float hh,float sd,inout Xh H){if(length(u-b.xy)>hh*1.12+r)return;vec3 e1=normalize(cross(ax,vec3(.31,.2,.93))),e2=cross(ax,e1);
 for(int i=0;i<4;i++){float f=float(i),an=f*2.2+sd*5.,k=i==0?1.:.34+.36*hs(sd+f*2.),w=i==0?1.:.50+.28*hs(sd+f*5.);vec3 o=cos(an)*e1+sin(an)*e2,a2=i==0?ax:normalize(ax+o*(.34+.42*hs(sd+f)));vec3 b2=i==0?b:b+o*r*1.05;
  vec2 q=u-b2.xy;if(length(q)>hh*k*1.1+r)continue;vec3 n;float ed,hy,z=xt(u,b2,a2,r*w,hh*k,sd+f*1.3,n,ed,hy);if(z>H.z){H.z=z;H.n=n;H.ed=ed;H.hy=hy;H.sd=sd+f;H.r=r*w;H.p=vec3(q,z-b2.z);}}}
// a short four-pointed flash at a tip, each crystal at its own moment
vec3 glint(vec2 u,vec3 tip,float sd){float t=fract(T*.13+hs(sd)*1.7),k=smoothstep(0.,.03,t)*smoothstep(.13,.04,t);return k<.01?vec3(0):stars4(u-tip.xy,.10+.08*hs(sd+2.))*vec3(.85,1.05,1.15)*k*.9;}
// ---- dark stone: broken faces, ledges, chips, a few deep cracks
float crk(vec3 p){vec3 w=p+.22*vec3(ns(p*2.3),ns(p*2.3+5.),ns(p*2.3+9.));float a=abs(ns(w*1.75+2.)-.5),b=abs(ns(w*3.6+7.)-.5)*.62+smoothstep(.05,.26,a)*.16;return min(a,b);}
float stn(vec3 p){float d=-9.;for(int i=0;i<11;i++){float f=float(i),y=1.-2.*(f+.5)/11.,q=sqrt(1.-y*y),a=f*2.39996+1.9*hs(f+2.);vec3 m=normalize(vec3(q*cos(a),y+.35*(hs(f+7.)-.5),q*sin(a)));d=X(d,dot(p,m)-(.78+.24*hs(f*1.9+.5)),.05);}
 float a=ns(p*1.7+4.),l=p.y*2.9+p.x*.55+1.9*a,b=fract(l);d+=(.085*b*b*smoothstep(1.,.86,b)-.03)*smoothstep(.25,.65,ns(p*2.6+12.))+(fb2(p*3.7)-.5)*.19+(ns(p*13.)-.5)*.022;return d;}
vec3 stnN(vec3 p){vec2 e=vec2(.012,-.012);return normalize(e.xyy*stn(p+e.xyy)+e.yyx*stn(p+e.yyx)+e.yxy*stn(p+e.yxy)+e.xxx*stn(p+e.xxx));}
// snow blown against the fur or the paws, and the front crystals before it
void drift(inout vec3 c,vec2 u,float cy,float R0,vec3 rk,vec4 fr,float k){if(k<.01)return;if(rk.x>.5){float n2=fb2(vec3(u*vec2(17.,26.),2.));for(int i=0;i<5;i++){float f=float(i),x=(f-2.)*.17+.07*(hs(f+3.)-.5),w=.07+.07*hs(f+8.);vec2 e=(u-vec2(x,cy+R0*(.07-.16*x*x)-.085*hs(f*1.7+1.)))/vec2(w,w*.42);e.y+=.35*(n2-.5);float d=length(e),b=smoothstep(1.,.72,d+.35*(n2-.5));if(b<.01)continue;float hi=smoothstep(-.7,.8,e.y);vec3 s=mix(vec3(.13,.21,.31),vec3(.66,.80,.92),hi*(.65+.5*n2))+warm(vec3(-sign(L.x)*.8,.3,.5))*.5;c=mix(c,s,b*k*.96);}}c=mix(c,fr.rgb,fr.a*k);}
// prints in the snow on the rock, left when it woke. w = place on the rock
float step4(vec2 w){float m=0.;for(int i=0;i<6;i++){float f=float(i),d=f<3.?-1.:1.,k=mod(f,3.);vec2 e=w-vec2(d*(.58+.21*k),.20-.13*k+.05*mod(k,2.));e.y/=.55;e*=ro(d*.5);m=max(m,smoothstep(.012,-.012,length(e/vec2(1.,.85))-.052));for(int j=0;j<4;j++){float b=(float(j)-1.5)*.55;m=max(m,smoothstep(.010,-.008,length(e-vec2(sin(b),cos(b))*.095)-.022));}}return m;}
// light mist that rolls off the rock and sinks
vec3 mist(vec2 u,vec2 k0,float R0,float cy){float l=max(length(k0)-R0*.86,0.),dn=smoothstep(.50,-.70,u.y-cy);vec2 q=vec2(u.x*1.7+.15*sin(T*.2),u.y*3.4+T*.16);float n=fb2(vec3(q,T*.10)),m=ns(vec3(q*vec2(2.1,2.9)+n*2.6,T*.18+5.));float d=smoothstep(.40,.86,n*.58+m*.42);float ou=length(u*vec2(.95,1.))+.55*(n-.5);
 return pal(sat(.16+.28*(u.y-cy)))*vec3(.62,.80,1.)*(d*.26*exp(-l*(4.2-1.6*dn))*(.22+dn)+.022*exp(-l*8.))*smoothstep(1.30,.70,ou);}
// broken halo: ice dust in a few arcs, with two bright side suns
vec3 dust(vec2 u){float r=length(u),a=atan(u.y,u.x),k=smoothstep(.40,.66,ns(vec3(cos(a)*2.1,sin(a)*2.1,T*.06+2.)));float w=(r-1.20-.02*sin(a*3.))*17.;vec2 q=vec2(a*62.,(r-1.2)*62.);vec2 c=floor(q),f=fract(q)-.5;float h=h3(vec3(c,3.));vec2 o=vec2(h3(vec3(c,5.)),h3(vec3(c,8.)))*.6-.3;float s=step(.52,h)*exp(-dot(f-o,f-o)*mix(26.,90.,h3(vec3(c,1.))))*(.35+.65*sin(T*(1.+2.*h)+h*40.));
 vec2 g=vec2(abs(u.x)-1.2,u.y*.55);return (mix(vec3(.75,.80,.95),vec3(.50,.95,1.3),smoothstep(1.16,1.25,r))*exp(-w*w)*(max(s,0.)*2.4+.022)*k+vec3(.70,1.0,1.15)*exp(-dot(g,g)*vec2(1).x*260.)*.09);}
// real snow: a far veil of small grains and a few near six-armed flakes that tumble
float flk(vec2 e,float z){float r=length(e)/z;if(r>1.)return 0.;vec2 q=pr(e/z,6.);float m=smoothstep(.15,.05,abs(q.y))*smoothstep(1.,.86,q.x);vec2 v=vec2(q.x-.45,abs(q.y));m=max(m,smoothstep(.13,.04,abs(v.x-v.y*.58))*step(v.y,.36)*.85);return max(m,exp(-r*r*14.));}
vec3 flakes(vec2 u,float k){vec3 s=vec3(0);for(int i=0;i<3;i++){float f=float(i),g=5.5-f*1.4;vec2 q=u*g+vec2(.35*sin(T*.4+f*2.+u.y*2.)+T*.10*(f-1.),T*(.34+.16*f)+f*7.3);vec2 c=floor(q),v=fract(q)-.5;float h=h3(vec3(c,f+2.));if(h<.72-.26*k)continue;v-=vec2(h3(vec3(c,6.)),h3(vec3(c,9.)))*.6-.3;s+=vec3(.75,.88,1.)*exp(-dot(v,v)*mix(420.,150.,f*.5))*(.20+.22*f);}
 for(int i=0;i<4;i++){float f=float(i);if(f>1.5+2.5*k)break;float t=fract(T*(.055+.02*f)+hs(f+3.)),x=(hs(f*3.+floor(T*(.055+.02*f)+hs(f+3.)))-.5)*2.1;vec2 e=u-vec2(x+.10*sin(T*.7+f*2.),1.15-2.3*t);e*=ro(T*.5+f);e.y/=.62+.38*abs(cos(T*.8+f*1.7));s+=vec3(.82,.94,1.05)*flk(e,.075+.035*hs(f+8.))*sin(t*PI)*.55;}
 return s*smoothstep(1.34,.95,length(u));}
// 4: the shell is broken open. Thick plates of ice stand round the hole, broken at random, some already loose
void rim(inout vec3 c,vec2 p,float R0,float k){if(k<.01)return;float r=length(p),hole=R0*.60;c=mix(c,vec3(.001,.004,.007)+pal(.2)*.06*exp((r-hole)*7.),k*smoothstep(hole+.10*R0,hole-.02,r));
 vec2 q=ro(.5)*p/R0*3.7,i0=floor(q),mg=vec2(0),mi=mg;float md=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h3(vec3(i0+g,1.)),h3(vec3(i0+g,2.))),v=g+o-fract(q);float d=dot(v,v);if(d<md){md=d;mg=v;mi=i0+g;}}
 float ed=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h3(vec3(i0+g,1.)),h3(vec3(i0+g,2.))),v=g+o-fract(q);vec2 w=v-mg;if(dot(w,w)>1e-4)ed=min(ed,dot(.5*(v+mg),normalize(w)));}
 float h=h3(vec3(mi,4.)),rc=length(q+mg)/3.7;if(rc<.62-.05*h||rc>.90+.08*h)return;ed=(ed-.012-.030*h)*R0/3.7;if(ed<0.){c=mix(c,pal(.2)*.10*wake,.8*k);return;}
 vec2 d=ro(-.5)*normalize(q+mg);vec3 n=normalize(vec3(-d*(.15+.5*h)+(vec2(h3(vec3(mi,5.)),h3(vec3(mi,6.)))-.5)*1.1,.80));float bev=smoothstep(.030,.018,ed);n=normalize(n+vec3(-normalize(p)*.0,0.)+vec3(normalize(mg+1e-4)*-1.1,0.)*bev);
 vec3 b=ice(n,ed*1.6,vec3(p,h)*1.3,.34+.14*h,.12,1.);b=mix(b*(.45+.7*h),b*.5+vec3(.34,.60,.70)*(.06+.80*sat(dot(n,L))),.55*bev+.10*h);c=mix(c,b,k*.96*smoothstep(0.,.010,ed)*smoothstep(.98,.80,rc+.10*(ns(vec3(p*9.,2.))-.5)));}
vec3 icelit(vec3 w,vec2 q){return (w*1.5+.010)*pal(.16)*smoothstep(-.02,-.42,q.y-.35*q.x*q.x)*.42;}
// uneven faces of the ice block
void fac(int i,float R0,out vec3 m,out float h){float f=float(i),y=1.-2.*(f+.5)/17.,q=sqrt(1.-y*y),a=f*2.39996+1.5*hs(f+1.);m=normalize(vec3(q*cos(a),y+.30*(hs(f+4.)-.5),q*sin(a)));h=R0*(.76+.24*hs(f*1.7+2.));}
// T6: a hit cracks it with light, then it freezes again
vec3 wound(vec3 p,vec3 P){if(t6<.01||WV.x>2.6)return vec3(0);vec3 wd=normalize(vec3(cos(WV.y),-sin(WV.y),.55));float far=acos(clamp(dot(normalize(P),wd),-1.,1.)),op=smoothstep(0.,.25,WV.x*5.-far)*smoothstep(2.4,.7,WV.x+far*.25);vec3 c1=normalize(cross(wd,vec3(.2,1.,.3))),c2=cross(wd,c1),pn=normalize(P);float ba=atan(dot(pn,c2),dot(pn,c1))+.55*(ns(p*3.2)-.5)+.22*(ns(p*9.)-.5);float cs=ba/6.28318*7.,cw=abs(fract(cs)-.5)*2.,dr=.45+.55*hs(floor(cs)+3.);float ck=(1.-cw)*(.30+far)*.42+max(far-dr*2.4,0.)*.4;float cb=abs(fract(cs*2.+far*1.3)-.5)*far*.5+step(far,.5)+step(hs(floor(cs*2.)),.45);ck=min(ck,cb+.01);return t6*op*(mix(vec3(.9,1.6,1.4),pal(.2)*1.6,sat(WV.x))*smoothstep(.028,.0,ck)*1.8+pal(.2)*smoothstep(.12,.0,ck)*.45+vec3(1.,1.3,1.25)*exp(-far*7.));}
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
 vec4 h=cel(0.,q,px),j=cel(1.,q+vec2(-g.x*.004,jw),px);h=j+h*(1.-j.a);
 if(jw>.06){float mo=smoothstep(1.,.82,length((q-vec2(0,-.366))/vec2(.082,.012+jw*.62)))*smoothstep(.06,.09,jw)*(1.-h.a);h+=vec4(.006,.010,.018,1.)*mo;}
 if(h.a<.004&&fl<.01)return vec4(0);
 float y=dot(h.rgb,vec3(.333))/max(h.a,.004);y=mix(y,pow(y,.62)*1.12,SD);vec3 c=mix(vec3(.006,.010,.022),mix(vec3(.62,.80,1.),vec3(1),smoothstep(.5,.85,y)),pow(y,1.15)*1.28);
 // moonlight on the edge that faces it, northern light on the other
 float r1=h.a-cel1(0.,q+LL.xy*.022).a*.98,r2=h.a-cel1(0.,q-LL.xy*.018).a*.98;float rk=(1.-j.a)*smoothstep(.02,.16,y);c+=(vec3(.34,.50,.62)*sat(r1)*.8+pal(.35)*sat(r2)*.40*wake)*rk;
 // eyes: light, not lines
 vec2 b1=q-vec2(-.106,.010),b2=q-vec2(.106,.010);float op=smoothstep(.0,-.016,q.y-(.048-.092*lid)-.35*abs(abs(q.x)-.106)),ey=cel1(2.,clamp(q,-.49,.49)).r*op;vec3 bl=mix(vec3(.02,.62,1.),vec3(.35,.85,1.),SD);c=mix(c,mix(bl,vec3(.92,1.,1.),smoothstep(.55,.85,ey)),sat(ey*2.));
 float ha=(exp(-dot(b1,b1)*420.)+exp(-dot(b2,b2)*420.))*(1.-lid);c+=bl*ha*(.34+.30*al+.05*sin(T*2.2));vec3 o=lin(clamp(c,0.,1.));o+=o*sat(ey*2.)*(.5+1.1*al);gl=bl*(exp(-dot(b1,b1)*70.)+exp(-dot(b2,b2)*70.))*(1.-lid)*(.05+.10*al);
 // stage 5: the hair ends burn into northern light
 if(fl>.01){float f=0.;for(int i=1;i<5;i++){float k=(float(i)-.7)*.052*(.45+1.1*ns(vec3(q.x*26.+st*3.,q.y*5.-T*1.4,T*.4)));vec2 p=q+vec2(-st*k*1.8+.09*(ns(vec3(q.x*8.,q.y*8.-T*.9,2.))-.5),-k);f+=cel1(0.,p).a*(1.-float(i)*.2);}float n=ns(vec3(q.x*15.+st*4.,q.y*7.-T*1.5,T*.35));f*=smoothstep(.36,.80,n)*smoothstep(-.10,.16,q.y);gl+=pal(sat(.15+q.y*1.5))*f*.42*fl*(1.-h.a);}
 return vec4(o,h.a);}
// long locks of the mane hang over the snow, in the style of the picture: dark hair, bright cold rim on the lower edge
void collar(inout vec3 c,inout float a,vec2 q,vec2 g,float k){if(k<.01||q.y>-.06||q.y<-.66||abs(q.x)>.52)return;for(int i=0;i<22;i++){float f=float(i),r=hs(f*1.7+.3),r2=hs(f*2.9+4.),row=floor(f/11.),x=(mod(f,11.)-5.)/5.+.07*(r-.5)*(row+1.);
  vec2 b=vec2(x*(.31-.05*row),-.15-.10*(1.-x*x)-.05*row-.02*r2);float an=x*(.62+.25*r)+.10*sin(T*1.2+f*1.3)*.4,l=.17+.10*r2-.05*x*x,w=.036+.018*r;vec2 e=q-b;e=vec2(e.x*cos(an)+e.y*sin(an),-(e.y*cos(an)-e.x*sin(an)));float t=e.y/l;if(t<-.15||t>1.)continue;
  float bd=(r-.5)*.10+x*.05,sx=e.x-bd*t*t,ww=w*pow(1.-max(t,0.),.75),d=abs(sx)-ww;if(d>.004)continue;float m=smoothstep(.003,-.003,d),st=ns(vec3(sx*150.,t*3.,f)),sd=x<0.?-sx:sx;
  vec3 h=mix(vec3(.004,.008,.014),vec3(.035,.062,.082),st*st*(.35+.65*sat(1.-t)));float rm=smoothstep(-.0095,-.003,d)*smoothstep(-.2,.5,sd/ww)*smoothstep(.25,.75,t);h+=(vec3(.10,.55,.60)+pal(.15)*.45)*rm*(.35+.65*r2)*wake;c=mix(c,h,m*k);a=max(a,m*k);}}
void put(inout vec3 c,inout float a,vec4 w,float k){c=mix(c,w.rgb,w.a*k);a=max(a,w.a*k);}
// R449: the wolf is a spirit of northern light. Dark fur lets the sky, the rock and the crystals through; only bright hair, edges and eyes keep some body. y = 0 at the foot, 1 where it is at its fullest
void ghost(inout vec3 c,inout float a,vec4 w,float k,float y){float m=w.a*k*gst*mix(.25,1.,sat(y));if(m<.004)return;float l=dot(w.rgb,vec3(.3,.5,.2)),ho=smoothstep(.55,1.1,max(w.g,w.b)),op=mix(.46,.90,ho);op=min(.95,op+.42*smoothstep(.02,.30,l)*(1.-ho));
 float br=.86+.14*sin(T*.9+y*2.);vec3 s=w.rgb*mix(vec3(.72,1.10,1.16),vec3(1),ho)*mix(1.75,1.,ho)+pal(.16+.25*y)*(.020+.05*w.a*(1.-w.a)*4.)*wake;if(lw>0.){op=mix(op,.80,lw);br=mix(br,1.,lw);s=mix(s,vec3(.30,.95,.90)*(.22+3.2*l)+vec3(.10,.45,.50)*w.a*(1.-w.a)*3.,lw);}
 c=c*(1.-m*op*mix(.80,1.,ho))+s*m*op*br;a=max(a,m*op);}
// cold breath from the mouth at m, drifting along d
vec3 breath(vec2 u,vec2 m,vec2 d,float k){vec3 s=vec3(0);for(int i=0;i<3;i++){float f=float(i),t=fract(T*.42+f*.09),z=.05+.20*t;vec2 p=u-m-d*(.04+.42*t)-vec2(.03*f,.06*t*f);float n=ns(vec3(p*9.-d*t*3.,T*.7+f*3.));s+=vec3(.55,.75,.85)*exp(-dot(p,p)/(z*z))*smoothstep(.25,.75,n)*smoothstep(0.,.12,t)*pow(1.-t,1.7);}return s*k*.15;}
// northern light turning in slow whirls behind the wolf, like brush strokes
vec3 whirl(vec2 u){vec2 p=u;for(int i=0;i<3;i++){float f=float(i);vec2 o=i==0?vec2(-.62,.42):i==1?vec2(.66,.78):vec2(.55,-.10);vec2 d=p-o;float r=dot(d,d);p=o+d*ro((i==1?-1.:1.)*(2.9-.5*f)*exp(-r*(2.6+f*.6))+.10*sin(T*.23+f*2.));}
 float w=ns(vec3(p.x*1.3+T*.05,p.y*3.2-T*.04,1.)),b=ns(vec3(p.x*2.1-T*.10,p.y*11.+w*3.,T*.09)),h=ns(vec3(p.x*4.-T*.16,p.y*30.+w*7.,T*.12+4.));float m=smoothstep(.40,.74,w*.55+b*.45)*(.30+1.15*h*h+.45*b);float r=length((u-vec2(0,.16))*vec2(.96,1.05));r+=.75*(fb2(vec3(u*2.1+3.,T*.07))-.5)+.30*(ns(vec3(p*3.,T*.1))-.5);return pal(sat(.12+.95*w*w+.30*u.y))*m*smoothstep(1.16,.30,r);}
`, scene: `
vec4 form(vec2 u){float arv=(EX.z<=0.&&EX.w<0.)?-EX.w:1.,stp=smoothstep(.12,.95,arv);gst*=smoothstep(.12,.72,arv);js*=mix(.80,1.,stp);jy+=.13*(1.-stp);hv=t5*(.42+.42*sin(T*.45+u.x*1.6+u.y*1.2));if(EN>.5)hv=max(hv,.40+.40*sin(T));float px=W0.w*2./R.y;if(TL<-.5){wake=1.;vec3 x;vec4 w=hati((u-vec2(0,-.04))/2.4,px/2.4,vec2(0,1.3),.9,.055,0.,0.,0.,x);return vec4(w.rgb,w.a);}float slp=smoothstep(.5,1.,TL);wake=(.42+.58*(TR<-.5?1.:t1))*(1.-.55*slp)*(1.+.15*step(CO.z,1.5)*sat(CO.z));float al=CO.z<1.5?sat(CO.z):0.,shk=CO.z<1.5?0.:sat(CO.z-2.),snw=sat(TL-1.),runs=G5*sat(-FL),lea=sat(FN);float pl5=1.+t5*.28*sin(T*2.1);
 vec3 c=vec3(0);float a=0.;vec3 gz=vec3(0);
 float hwl=RT<4.?smoothstep(.2,1.3,RT)*smoothstep(4.,3.,RT)*(1.-slp)*(1.-runs):0.,sweep=RT<4.?sin(sat(RT/4.)*PI):0.;
 float R0=mix(mix(mix(.86,.82,G2),.60,G3),mix(.68,.70-.14*runs,G5),G4);float cy=mix(mix(0.,-.30,G3),mix(-.30,-.76-.18*runs,G5),G4);
 vec2 k0=(u-vec2(0,cy))*vec2(1.,mix(1.,1.55,G5));float up=step(.01,G3);
 // the light behind everything
 float lm=max(0.,length(k0)-R0);gz+=mist(u,k0,R0,cy)*(1.+.35*G2+.9*t8)*wake;chip=HS*smoothstep(0.,.05,HG)*smoothstep(5.,1.2,HG);dawn=EX.y;paws=EX.x;brF=G4*(1.-runs)*(.55+.45*sin(T*.9))*exp(-pow((u.x)/mix(.62,.78,G5),2.)*1.4);
 // curtains: far half first. T3 for every stage, the crown (3), the tail wrapped round the rock (4), the running tail (5)
 float cu=max(t3*.75,G3*(1.-G4)),hc=mix(.62,.80,G3*(1.-G4))*(1.+.45*t8)*(1.+.12*t3);float R1=mix(R0*1.10,.70,G3*(1.-G4)),y1=cy+mix(.10,.36,G3*(1.-G4));
 if(G4>.01){vec2 wd=(u-vec2(.05,mix(.02,.30,G5)))*vec2(1.,mix(1.,.8,G5));c+=whirl(u)*(1.-.62*exp(-dot(wd,wd)*3.2))*G4*(.42+.10*t3+.22*t8+.35*sweep)*wake*pl5;}
 vec3 bk=vec3(0);if(cu>.01)bk+=curt(u,R1,y1,.26,hc,-1.,0.,6.2832,0.)*cu*(1.-.7*G4);c+=bk*wake*pl5;
 // ---- the core. Stages 1 to 3: one block of ice with uneven faces. From 4: dark stone under snow
 if(length(k0)<R0*1.28&&G4<.99){mat3 M=Q;float yw=T*.16;vec3 ro3=M*vec3(k0,0),rd=M*vec3(0,0,1);if(up>.5){ro3=vec3(k0,0);rd=vec3(0,0,1);ro3.xz*=ro(yw);rd.xz*=ro(yw);}
  float zf=9.,zn=-9.;vec3 no=vec3(0,0,1),m;float h;for(int i=0;i<17;i++){fac(i,R0,m,h);float b=dot(ro3,m),e=dot(rd,m);if(e>1e-3){float z=(h-b)/e;if(z<zf){zf=z;no=m;}}else if(e<-1e-3)zn=max(zn,(h-b)/e);}
  if(zf>zn){vec3 p=ro3+rd*zf;float ed=9.;for(int i=0;i<17;i++){fac(i,R0,m,h);float dn=dot(m,no);if(dn<.999)ed=min(ed,(h-dot(p,m))/sqrt(max(1.-dn*dn,.02)));}
   vec3 bp=vec3(fb2(p*5.),fb2(p*5.+4.),fb2(p*5.+8.))-.5,nb=normalize(no+bp*.24+.5*bp*exp(-ed*30.)),n;if(up>.5){n=nb;n.xz*=ro(-yw);}else n=nb*M;vec3 P=vec3(k0,zf),v=vec3(0,0,-1),g=refract(v,n,.76),rf=reflect(v,n);float df=sat(dot(n,L)),fr=.03+.97*pow(1.-sat(n.z),5.);
   // black, clear depth: stars far inside, northern light nearer, flaws under the skin
   vec3 ic=vec3(.002,.004,.009);vec2 sp=k0/R0+g.xy*1.5+.02*T*vec2(.6,.2);ic+=strf(sp*1.25,4.)*(1.-.45*G2)*(1.-.6*G3);
   vec3 dl=vec3(0);for(int i=0;i<9;i++){vec3 x=P/R0+g*(.12+float(i)*.18);if(dot(x,x)<1.05)dl+=deep(x*.92)*(1.-float(i)*.06);}ic+=dl*mix(.27,.40,G2)*wake*pl5*(1.-.55*G3);
   ic+=G2*(1.-.55*G3)*vec3(.010,.034,.052)*(.4+df);
   for(int i=0;i<3;i++){vec3 x=p/R0+(p-ro3)*.0+rd*-(.05+.13*float(i));float w=1.-.28*float(i),f=float(i);vec3 mj=normalize(vec3(cos(f*2.1+.6),.35-.5*f,sin(f*2.1+.6)));float cr=abs(dot(x,mj)-.16+.22*f+.10*(fb2(x*2.6+f)-.5)),mk=smoothstep(.44,.66,ns(x*2.1+9.+f*3.));ic+=vec3(.40,.66,.82)*(smoothstep(.007,.0,cr)*.55+smoothstep(.09,.0,cr)*.05*ns(x*22.))*mk*(.12+.45*df)*(1.-.5*G3);vec3 q=x*19.,qi=floor(q);float b=length(fract(q)-.5+.3*(h3(qi+2.)-.5));ic+=vec3(.6,.85,1.)*smoothstep(.16,.11,b)*smoothstep(.02,.10,b)*step(.965,h3(qi))*w*.22;}
   ic+=env(rf,.05)*vec3(.62,.85,1.1)*(fr*.75+.030);ic+=vec3(1.8,1.9,2.)*pow(sat(dot(rf,L)),160.);
   ic+=vec3(.45,.68,.88)*exp(-ed*ed*7000.)*(.03+.42*df)*(.5+fb2(p*14.));ic+=pal(sat(P.y/R0*.5+.45))*exp(-ed*ed*2500.)*(.05+.20*G2)*(1.-.5*G3)*wake;
   float fz=fb2(p*13.),fo=smoothstep(.62,1.12,n.y*.75+P.y/R0*.35+(fz-.5)*.7);ic=mix(ic,vec3(.50,.68,.90)*(.08+.62*df)*(.7+.5*fb2(p*30.)),fo*.70);           // hoar frost on the top faces
   // stage 3: clear ice, the sleeper is easy to see, breathing
   if(G3>.01&&G4<.99){float zz=G3*(1.-G4);vec2 q=(k0+g.xy*.04-vec2(0,.02+.008*sin(T*1.3)))/1.42;vec3 x;vec4 h=hati(q,px/1.42,vec2(0,-.4),1.,-.050,0.,0.,0.,x);ic*=1.-.86*zz*smoothstep(.62,.30,length(q));ic=mix(ic,h.rgb*vec3(.85,1.15,1.15)*2.7,h.a*zz*.97*(1.-.5*smoothstep(.03,.0,ed)));ic+=zz*pal(.15)*exp(-dot(q-vec2(0,-.24),q-vec2(0,-.24))*60.)*(.10+.12*sin(T*1.3));}
   // T1: green light wakes along the frost edges
   float rn=pow(.5+.5*sin(dot(p,vec3(5.,3.,4.))-T*1.9),3.);ic+=t1*pal(.12)*exp(-ed*ed*1500.)*(.18+.95*rn);
   ic+=warm(n)*(.35+1.8*exp(-ed*ed*3000.));ic+=wound(p,P);c=mix(c,ic,1.);a=1.;}
 }
 vec4 frn=vec4(0);vec3 rkP=vec3(0);if(G4>.01){vec2 w=(u-vec2(0,cy))/R0;vec3 sc=mix(vec3(1.02),vec3(1.40,.73,1.1),G5);if(length(w/sc.xy)<1.22){float yw=T*.10;vec3 o=vec3(w,1.7),d=vec3(0,0,-1);float t=0.;bool hit=false;vec3 q;
  for(int i=0;i<26;i++){q=o+d*t;q.xz*=ro(yw);q/=sc;float m=stn(q);if(m<.006){hit=true;break;}t+=m*.80;if(t>3.4)break;}
  if(hit){vec3 n=stnN(q);n/=sc;n.xz*=ro(-yw);n=normalize(n);vec3 P=o+d*t,rf=reflect(d,n);float df=sat(dot(n,L)),gr=fb2(q*9.),fi=fb2(q*26.),ao=sat(.35+2.6*stn(q+vec3(0,.16,0)+.10*normalize(q)));
   vec3 sto=mix(vec3(.038,.042,.054),vec3(.165,.172,.195),gr*gr*1.6)*(.35+1.25*fi)*(.10+1.55*df+.22*sat(n.y))*ao+env(rf,.55)*.030*ao+env(rf,.16)*.10*smoothstep(.58,.70,gr)*ao;
   // few deep cracks; light runs along them
   float k=crk(q),run=.30+1.3*pow(.5+.5*sin(q.y*4.+q.x*3.-T*1.3),4.);sto*=1.-.85*smoothstep(.050,.012,k);sto+=pal(sat(.12+.35*run*.3+.2*q.y))*(smoothstep(.016,.0,k)*.85+exp(-k*30.)*.05)*run*wake*pl5*(1.+.6*t8);
   // snow lies on what faces up, thicker on the top edges
   float s=smoothstep(.34,.58,n.y+.30*(gr-.5)+.20*(q.y-.1)+.25*(ns(q*2.6+3.)-.5));vec3 sw=vec3(.70,.82,.96)*(.16+.80*sat(dot(normalize(n+vec3(0,.4,.2)),L)))*(.86+.24*fi)+vec3(.02,.05,.07);sw+=vec3(.9,1.,1.1)*step(.975,h3(floor(q*70.)))*.5*df;sto=mix(sto,sw*mix(.55,1.,ao),s);
   sto+=vec3(.16,.30,.42)*pow(1.-sat(n.z),3.)*.12*ao+pal(.12)*sat(-n.y)*.022*wake+wound(q,P)+warm(n)*(.05+.30*s+.25*gr)*smoothstep(-.15,1.1,w.x*-sign(L.x+.01));if(paws>.01)sto=mix(sto,vec3(.045,.10,.15)+pal(.12)*.16*wake,step4(w)*paws*smoothstep(.35,.8,s));c=mix(c,sto,G4);a=1.;rkP=vec3(1,k,s);}
  // icicles under the ledges
  if(a<.5)for(int i=0;i<8;i++){float f=float(i),x=(f/7.-.5)*1.30*sc.x+.07*sin(f*7.);float y0=-.42*sc.y,l=(.30+.34*hs(f+3.))*sc.y*sqrt(max(1.-x*x/(sc.x*sc.x),.05))+.12;l*=1.-.4*chip*hs(f);vec2 e=w-vec2(x,y0);float y=-e.y/l;if(y<0.||y>1.)continue;float r=(.050+.026*hs(f+6.))*(1.-y)+.002,z=e.x/r;if(abs(z)>1.)continue;vec3 n=normalize(vec3(z,.12,sqrt(max(1.-z*z,0.))));vec3 b=env(reflect(vec3(0,0,-1),n),.05)*.42+env(refract(vec3(0,0,-1),n,.7),.2)*vec3(.12,.30,.36)*.6+vec3(1.6)*pow(sat(dot(reflect(vec3(0,0,-1),n),L)),60.)+pal(.12)*.10*wake;c=mix(c,b,G4*smoothstep(1.,.75,abs(z))*.92);a=max(a,G4*smoothstep(1.,.75,abs(z)));}}}
 // ---- ice crystals in clusters: burst out of the block (2), a crown (3), pushed apart (4), round the rock (5)
 {Xh H;H.z=-9.;H.ed=9.;H.hy=0.;H.sd=0.;H.r=.1;H.n=vec3(0,0,1);H.p=vec3(0);vec3 gl=vec3(0);
 if((G2>.01||TR>.02)&&G3<.99){for(int i=0;i<14;i++){float f=float(i),ex=i<6?0.:sat(TR-(f-6.));if(i>=6&&ex<.01)break;float y=i<6?1.-2.*(f+.5)/6.:.86-.21*(f-6.),q=sqrt(1.-y*y);vec3 ax=vec3(q*cos(f*2.4+.8),y,q*sin(f*2.4+.8))*Q;vec3 b=ax*R0*(i<6?.62:.74);b.y+=cy;float hh=(i<6?(.52+.26*hs(f))*G2:(.36+.12*hs(f))*ex)*(1.-G3);if(hh<.01)continue;clus(u,b,ax,i<6?.070+.050*hs(f+3.):.052,hh,f+1.,H);if(ax.z>-.2)gl+=glint(u,b+ax*hh*.97,f+3.)*(1.-G3);}
  if(H.z>-8.&&a>.5&&H.z<sqrt(max(R0*R0*.74-dot(k0,k0),0.)))H.z=-9.;}
 if(G3>.01){for(int i=0;i<15;i++){float f=float(i),ex=i<7?1.:sat(TR-(f-7.));if(ex<.01)break;float an=f*.8976+(i<7?0.:.45+.06*f)+T*mix(.16,.10,G5)+.3,hh=(.58+.40*h1(f+2.))*mix(1.,.50,G5)*G3*(i<7?1.:.62*ex);vec3 dr=vec3(cos(an),0.,sin(an)),ax=normalize(vec3(0,1,0)+dr*mix(.26,.62,G4));vec3 b=vec3(0,cy+R0*.30,0)+dr*R0*mix(.58,.80,G4);if(G5>.01){ax=normalize(mix(ax,vec3(dr.x*.85,1.,dr.z*.5),G5));b=mix(b,vec3(0,cy+R0*(.10-.16*dr.z),0)+dr*vec3(R0*1.12,0.,R0*.75),G5);}
   clus(u,b,ax,mix(.082,.058,G5)*(.75+.55*h1(f+7.)),hh,f*3.+2.,H);if(dr.z>-.3)gl+=glint(u,b+ax*hh*.97,f+9.);}
  if(H.z>-8.&&H.z<0.&&a>.5&&length(k0)<R0*.96)H.z=-9.;}
 if(H.z>-8.){vec3 ic=ice(H.n,H.ed,H.p+H.sd,sat(H.hy),H.r,H.z>0.?1.:.5);ic+=t1*pal(.12)*exp(-H.ed*H.ed*3000.)*.35;ic*=1.+.10*t8;float ft=smoothstep(-.04,.17,H.hy);if(a>.5)c=mix(c,ic,.97*ft);else{c=mix(c,ic,.95);}a=1.;frn=vec4(ic,ft*smoothstep(R0*.20,R0*.42,H.z));}
 c+=gl*wake;
 // a hard hit breaks the tips off
 if(chip>.02&&HG<1.1){for(int i=0;i<9;i++){float f=float(i),an=f*2.4+WV.y*0.,t=HG;vec2 v=vec2(cos(an),sin(an)*.7+.55)*(.45+.5*hs(f)),e=u-vec2(0,cy+R0*.55)-vec2(cos(an),.3)*R0*.7-v*t+vec2(0,1.1*t*t);e*=ro(f+T*(4.+f));float z=.022+.026*hs(f+5.);float d=max(abs(e.x)*1.7+e.y*.8,-e.y*1.1)-z;c+=(vec3(.55,.80,.95)*smoothstep(.006,-.006,d)*(.35+.65*abs(sin(T*9.+f)))+pal(.2)*exp(-max(d,0.)*60.)*.10)*smoothstep(1.1,.5,t)*HS;}}}
 // ---- 4: the ice is open and the wolf looks out
 if(G4>.01&&G5<.99){float aw=G4*(1.-G5);vec2 f=(u-vec2(.02*sin(T*.7),cy+.06+.012*sin(T*1.7)))/.86;f*=ro(.05*sin(T*.5));rim(c,u-vec2(0,cy),R0,aw*a);
  // the head: looks, yawns (FL), snarls after a hit (HG), howls, sleeps
  float yn=sat(FL)*(1.-hwl),sn=smoothstep(0.,.08,HG)*smoothstep(1.1,.6,HG)*step(.3,H+t6);vec2 wu=u-vec2(.010*sin(T*.7),cy+.24+.012*sin(T*1.7)-.05*slp+.05*sin(PI*lea)+.07*hwl+.075*yn);wu*=ro(.04*sin(T*.5)-.05*CO.x);wu/=1.50*js*(1.+.14*sin(PI*lea)+.05*sn);wu.x+=.012*shk*sin(T*46.);
  vec2 g=CO.xy*(1.-slp);g.x+=idle(0.)*(1.-slp)*step(abs(CO.x),.12);g.y=mix(g.y,1.5,hwl);g.y-=.5*slp;vec3 gg;
  vec4 w=hati(wu,px/1.86,g,max(max(slp,blink(0.)*step(abs(CO.x),.5)),max(yn,hwl*.75)),.004*sin(T*1.7)+.050*hwl+.082*yn*(1.-hwl)+.022*sn-.052*slp,CO.x*lea*(1.-lea)*2.,sat(al+sn),0.,gg);
  if(snw>.01)w.rgb=mix(w.rgb,vec3(.62,.80,.95)*(.4+.8*ns(vec3(wu*60.,1.))),snw*.8*smoothstep(.06,.30,wu.y-.10+.26*(ns(vec3(wu*16.,2.))-.5)));w.rgb+=icelit(w.rgb,wu)*wake;ghost(c,a,w,smoothstep(-.44-.14*yn,-.30-.14*yn,wu.y-.25*wu.x*wu.x)*aw,2.2*(wu.y+.40+.18*yn));c+=gg*aw*wake*.75*gst*(1.-lw);
  c+=gst*breath(u,vec2(g.x*.10,cy+.24-.46),vec2(g.x*.7+.18,-.45),aw*(.55+.9*sat(BK))*(1.-hwl));
  if(hwl>.01){for(int i=0;i<3;i++){float f=fract(RT*.55+float(i)/3.),rr=length(u-vec2(0,cy+.25))-f*1.3;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*hwl*.30*(1.-a*.6);}}}
 // near halves
 vec3 nr=vec3(0);if(cu>.01)nr+=curt(u,R1,y1,.26,hc,1.,0.,6.2832,0.)*cu*mix(.75,.55,G3*(1.-G4))*(1.-.92*G4);c+=nr*wake*pl5;
 // ---- 5: the wolf has left the stone. FL < 0 = fast flight, CO.x = which way; FN = leap; TL = sleep, above 1 = snow falls on it
 if(G5>.01){float up=1.-runs,sg=CO.x<0.?-1.:1.,jp=lea>.001?sin(PI*lea):0.,yn=sat(FL)*(1.-hwl),sn=smoothstep(0.,.08,HG)*smoothstep(1.1,.6,HG)*step(.3,H+t6);
  // two young wolves at T8, a little behind
  if(t8>.01&&slp<.5){for(int i=0;i<2;i++){float f=float(i),d=f*2.-1.,hk=smoothstep(.25*f,.6+.25*f,hwl);vec2 o=mix(vec2(d*.90,-.16-.07*f),vec2(-sg*(.62+.30*f),-.34+.62*f),runs);vec2 q=(u-o-vec2(0,.02*sin(T*1.5+f*2.)))*ro(d*.12-sg*.10*runs)/(.80-.08*f);vec3 x;vec4 w=hati(vec2(q.x*d,q.y),px*2.6,vec2((runs>.5?sg*.7:CO.x)*d+idle(5.+f*3.),mix(CO.y,1.5,hk)),max(blink(1.7+f),hk*.75),.050*hk-.030*(1.-hk),-sg*d*runs,al,0.,x);float mh=smoothstep(-.42,.10,q.y);ghost(c,a,vec4(mix(pal(.28)*.10,w.rgb*vec3(.42,.56,.66),.35+.45*mh),w.a),t8*G5*(.25+.62*mh),mh);c+=x*t8*.35;}}
  if(up>.5){vec2 z=(u-vec2(0,-.52))*vec2(1.,2.3);c*=1.-.34*G5*exp(-dot(z,z)*5.0);}
  vec2 o=vec2(sg*.10*runs+CO.x*.36*jp,.43+.016*sin(T*1.5)-.12*slp+.02*hwl+.17*yn+CO.y*.30*jp);o.y+=jy;float sc=1.80*js*(1.+.16*jp+.04*sn-.05*slp+.012*sin(T*1.5));vec2 q=(u-o)*ro(sg*-.14*runs+.03*sin(T*.5)*up-.05*CO.x*up)/sc;q.x+=.010*shk*sin(T*46.);
  vec2 g=mix(CO.xy,vec2(sg*.8,0.),runs);g.x+=idle(2.)*step(abs(CO.x),.12)*(1.-slp);g.y=mix(g.y,1.5,hwl)-.5*slp;float bi=jp*step(.5,lea)*step(lea,.8);vec3 gg;
  vec4 w=hati(q,px/sc,g,max(max(slp,blink(0.)*up),max(yn,hwl*.75)),.004*sin(T*1.5)+.050*hwl+.082*yn*(1.-hwl)+.024*sn+.040*jp-.080*bi-.052*slp+.010*runs*sin(T*9.),-sg*max(runs,jp*.8),sat(al+sn),G5*(1.-slp)*(.55+.45*t3+.5*t8),gg);
  if(snw>.01)w.rgb=mix(w.rgb,vec3(.62,.80,.95)*(.4+.8*ns(vec3(q*60.,1.))),snw*.8*smoothstep(.06,.30,q.y-.10+.26*(ns(vec3(q*16.,2.))-.5)));w.rgb+=icelit(w.rgb,q)*wake;w.rgb+=w.rgb*vec3(1.6,.6,.25)*dawn*smoothstep(.0,.35,-q.x*sign(L.x+.01))*1.2;collar(c,a,q,g,0.);ghost(c,a,w,G5*mix(1.,smoothstep(-.405-.24*yn,-.30-.24*yn,q.y-.30*q.x*q.x+.07*(ns(vec3(q.x*34.,q.y*5.,2.))-.5)),rkP.x*up),2.2*(q.y+.40+.34*yn));c+=gst*(1.-lw)*gg*G5*wake*.75;drift(c,u,cy,R0,vec3(0),frn,up*G5);
  c+=gst*breath(u,o+vec2(g.x*.10,-.29*sc),mix(vec2(g.x*.7+.18,-.45),vec2(-sg*1.2,-.2),runs),G5*(.45+1.*sat(BK)+.4*runs)*(1.-hwl)*(1.-.6*slp));
  if(hwl>.01){for(int i=0;i<3;i++){float f=fract(RT*.55+float(i)/3.),rr=length(u-vec2(0,-.35))-f*1.6;c+=pal(.2+f*.6)*exp(-rr*rr*900.)*(1.-f)*hwl*.28*(1.-a*.7);}}}
 // the snow it shakes off
 if(shk>.01){for(int i=0;i<10;i++){float f=float(i),t=fract(T*1.6+h1(f+2.)),an=f*2.4;vec2 e=u-vec2(0,.35*G5-.05)-vec2(cos(an),sin(an)*.8+.3)*(.35+.65*t)+vec2(0,.7*t*t);c+=vec3(.85,.95,1.)*exp(-dot(e,e)*1500.)*(1.-t)*shk*G4;}}
 c+=gz*(1.-a);
 // snow that drifts round it (from 2), more with T2
 float sn=max(G2,t2);if(sn>.01)c+=sn*flakes(u,t2)*(1.-.96*a*step(.5,G4));
 // T4 in the picture itself: glowing marks circle under the rock (frost stars while the wolf sleeps, paws once it is awake)
 if(t4>.01){for(int i=0;i<5;i++){float f=float(i),an=f*1.2566-floor(T*1.6)*.0+T*.0,ag=fract(T*.32+f*.2),wv=an+.6;vec2 q=vec2(cos(wv+f*0.)*1.12,-.62-sin(wv)*.42);vec2 e=(u-q)*ro(wv*.6)*1.;float m=0.;if(Sg>3.5){m=smoothstep(.012,-.004,el2(e,vec2(.034,.027)));for(int j=0;j<4;j++){float b=(float(j)-1.5)*.55;m=max(m,smoothstep(.008,-.004,length(e-vec2(sin(b),cos(b))*.058)-.013));}}else{float r=length(e),b=atan(e.y,e.x);m=smoothstep(.010,.0,abs(sin(b*3.))*r)*smoothstep(.075,.05,r);}c+=t4*pal(.15)*m*pow(1.-ag,1.4)*1.5*(1.-a);}}
 // T7: the polar star and a halo of ice light
 if(t7>.01){vec2 q=u-vec2(0,1.23);c+=t7*stars4(q,.24)*vec3(.9,1.05,1.3)*(1.+.25*sin(T*1.7));c+=t7*(1.-a)*dust(u-vec2(0,-.02));}
 // T8: solar storm, red and violet fans
 if(t8>.01){float an=atan(k0.x,k0.y);float ry=pow(ns(vec3(cos(an)*7.,sin(an)*7.,T*.7)),2.6)*2.2+.5*pow(ns(vec3(cos(an)*19.,sin(an)*19.,T*1.3)),3.);float rr=length(k0);c+=t8*(1.-a)*mix(vec3(.10,1.1,.6),mix(vec3(1.5,.12,.30),vec3(.75,.18,1.4),ns(vec3(cos(an)*2.,sin(an)*2.,T*.3))),smoothstep(R0,R0+.35,rr))*ry*exp(-max(rr-R0,0.)*3.6)*smoothstep(1.22,.55,rr+.8*(ns(vec3(cos(an)*3.,sin(an)*3.,T*.25+4.))-.5))*.62;}
 // R450: a new day tier sends a ring of frost over the ice; when the app opens he steps out of thick snowfall
 if(EX.z<=0.&&EX.w>0.){float q=EX.w,d=length((u-vec2(0,cy))*vec2(1.,1.22))-q*1.55,g=ns(vec3(u*24.,3.)),band=exp(-d*d*220.)+.5*exp(-d*d*26.)*step(d,0.);c+=mix(vec3(.62,.90,1.),vec3(1.),g)*band*(.30+1.3*g*g)*(1.-q)*(.22+.78*a)*smoothstep(1.45,1.1,length(u));}
 if(arv<1.){float k=(1.-smoothstep(.45,1.,arv))*smoothstep(1.45,1.0,length(u));c+=(flakes(u,1.)*1.8+flakes(u*1.6+vec2(.31,.17),1.)*1.2)*k+vec3(.30,.48,.58)*ns(vec3(u*3.+vec2(0,T*.6),2.))*exp(-dot(u,u)*1.5)*k*.55;}
 return vec4(c,max(a,sat(max(c.r,max(c.g,c.b)))));}
// R448: a stage change. Light cracks run through the old form, it breaks from the middle outwards, the pieces freeze to ice and circle the light, and the new form grows together out of them
float sh2(vec2 i){return h3(vec3(i,11.));}
vec2 sd2(vec2 i){return (i+.5+.92*(vec2(h3(vec3(i,3.)),h3(vec3(i,7.)))-.5))/3.6;}
// a change between any two stages: EX.z = progress, EX.w = from * 10 + to. The shop slider and the unlock scene use the fraction of S
vec4 scene(vec2 u){float fr=fract(S),sA=floor(S),sB=sA+1.;if(EX.z>0.){fr=EX.z;sA=floor(EX.w*.1+.01);sB=EX.w-10.*sA;}else if(fr<.004||fr>.996){Sg=floor(S+.5);return form(u);}
 float fo=fr;fr=sat(fo/.75);bool fl=sB>1.5&&sB<2.5,sp=sB>2.5&&sB<3.5;bool nw=fr>.5;Sg=nw?sB:sA;if(nw&&sB>3.5)lw=1.-smoothstep(.80,1.,fo);
 if(nw&&sB>4.5){float j=smoothstep(.62,.97,fo);gst=smoothstep(0.,.14,j);js=mix(.45,1.,j);jy=-.62*(1.-j)+.34*sin(PI*j);}float e0=nw?(1.-fr)*2.:fr*2.,sw=nw?-1.:1.;vec2 o=vec2(0,-.08),p=u-o;vec2 hit=vec2(9.);float edg=0.,al=0.,fz=0.,cut=0.;
 float ca=.55*e0*e0*sw,rp=length(p);vec2 p0=p*ro(ca)/(1.+.42*e0);vec2 i0=floor(p0*3.6);
 if(fl||sp){hit=u;al=1.;edg=1.;}
 else for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 i=i0+vec2(float(x),float(y)),s=sd2(i);float h=sh2(i),r0=length(s),b0=.10+.30*sat(r0*.7)+.10*h,e=smoothstep(b0,min(1.,b0+.58),e0);
  vec2 to=(s*(1.+.55*e*(.55+.9*h)))*ro(-.55*e*e*sw*(.6+.8*h));to.y-=.06*e*e*h;vec2 q=(p-to)*ro((h-.5)*3.*e)/(1.-(.25+.35*h)*e)+s;
  float d1=9.,d2=9.;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){vec2 j=i+vec2(float(a),float(b));float d=length(q-sd2(j));if(a==0&&b==0)d1=d;else d2=min(d2,d);}
  if(d1<d2&&al<.01){hit=q+o;edg=d2-d1;fz=smoothstep(.45,1.,e);al=1.;cut=smoothstep(b0-.16,b0+.05,e0);}}
 vec4 r=vec4(0);if(hit.x<8.)r=form(hit);float so=smoothstep(.45,.9,r.a),k=smoothstep(.05,.35,e0);
 // frozen piece: cut ice with a bright rim
 vec2 fc=vec2(h3(vec3(floor(hit*9.),1.)),0);vec3 ic=vec3(.10,.24,.32)*(.6+.9*ns(vec3(hit*7.,5.)))+vec3(.55,.85,.95)*pow(sat(ns(vec3(hit.x*5.+hit.y*3.,hit.y*2.,9.))),5.)*1.2+pal(.2)*.18;
 r.rgb=mix(r.rgb,(r.rgb*.55+ic)*so,fz*.75);
 r.rgb+=(mix(pal(.12),vec3(.75,1.,.98),.35)*exp(-edg*mix(120.,62.,k))*(.25+1.3*smoothstep(.25,.75,ns(vec3(hit*6.,T*.8))))+pal(.2)*exp(-edg*16.)*.10)*cut*so;
 r*=mix(1.,smoothstep(.0,.35,r.a),fz);r*=al;
 // the light in the middle: small core, long thin rays, powder snow blown round it
 float an=atan(p.y,p.x),q4=k*k;vec3 lt=vec3(.85,1.25,1.15)*exp(-rp*rp*mix(90.,34.,e0))*q4*1.1+pal(.12)*exp(-rp*rp*7.)*.55*q4+pal(sat(.2+rp*.6))*exp(-rp*rp*1.9)*.10*q4;
 vec2 rd=vec2(cos(an+T*.12*sw),sin(an+T*.12*sw));lt+=mix(vec3(.7,1.,.95),pal(.4),sat(rp*1.4))*pow(ns(vec3(rd*7.,3.)),7.)*exp(-rp*1.7)*q4*3.2;
 vec2 pw=p*ro(rp*2.4*sw+e0*2.6*sw);float sn=pow(fb2(vec3(pw*vec2(3.2,7.),T*.25)),3.)*smoothstep(.30,.75,ns(vec3(p*2.6+T*.4,4.)))*exp(-pow((rp-.30-.55*e0)*2.6,2.))*q4;lt+=mix(vec3(.50,.80,.95),pal(.3),.35)*sn*1.15;
 vec2 g=floor(pw*17.),f=fract(pw*17.)-.5;float gh=h3(vec3(g,21.));lt+=vec3(.8,1.,1.)*step(.86,gh)*smoothstep(.20,.02,length(f+(gh-.93)*3.))*exp(-rp*1.3)*q4*(.4+.6*sin(T*3.+gh*90.));
 r.rgb+=lt*(1.-r.a*.80)*((fl||sp)?.35:1.);r.a=max(r.a,sat(max(r.r,max(r.g,r.b))));r*=mix(1.,smoothstep(1.40,1.02,length(u-vec2(0,.05))),k);
 // to stage 2: frost flowers bloom over the old form, a white mist, and they melt off the new one
 if(fl){float m=0.,mist=exp(-dot(p,p)*2.2)*smoothstep(.55,1.,e0);r.rgb=mix(r.rgb,vec3(.34,.58,.74)*(.65+.7*ns(vec3(p*11.,2.))),max(mist*.80,smoothstep(.55,1.,e0)*r.a*(.45+.45*fb2(vec3(p*5.,1.)))));r.a=max(r.a,mist*.85);
  for(int i=0;i<7;i++){float f=float(i),g=smoothstep(.04*f,.04*f+.66,e0);if(g<=0.)continue;vec2 q=p-(i==0?vec2(0):vec2(cos(f*1.047+.5),sin(f*1.047+.5))*(.44+.26*sh2(vec2(f,4.))));float R=g*(i==0?.80:.52),rq=length(q);if(rq>R)continue;float an=atan(q.y,q.x)+sh2(vec2(f,9.))*6.+(ns(vec3(q*4.5,f*3.))-.5)*.75,d=abs(mod(an+.5236,1.0472)-.5236),ad=rq*sin(d),al_=rq*cos(d);float ln=exp(-ad*ad*14000.)*(1.-.5*rq/R),barb=smoothstep(.13,.0,abs(fract((al_-ad*.62+.012*ns(vec3(q*30.,f)))*17.)-.5))*smoothstep(.15*(1.-rq/R)+.012,.0,ad)*(.35+.65*ns(vec3(q*55.,f+2.)));m=max(m,(ln+barb*.75)*smoothstep(R,R-.14,rq));}
  float v=m*smoothstep(0.,.12,e0);r.rgb+=vec3(.50,.80,.98)*v*.80*(.55+.9*ns(vec3(p*21.,4.)));r.a=max(r.a,sat(v));}
 // to stage 3: ice spires rise in front of it, then sink and show what grew behind them
 if(sp){for(int i=0;i<11;i++){float f=float(i),d0=.26*sh2(vec2(f,5.)),g=smoothstep(d0,d0+.66,e0);if(g<=0.)continue;float x=-1.05+.21*f+.10*(sh2(vec2(f,2.))-.5),bs=-1.08+.20*x*x+.10*sh2(vec2(f,8.)),tl=(sh2(vec2(f,7.))-.5)*.30+x*.16,hh=(.60+1.75*sh2(vec2(f,9.))*sh2(vec2(f,9.))+.50*(1.-x*x*.7))*g,y=(u.y-bs)/max(hh,.001);if(y<-.12||y>1.)continue;float w=(.050+.105*sh2(vec2(f,3.)))*(1.-sat(y)*.55)*smoothstep(1.,.62,y)+.002,xx=(u.x-x-tl*y)/w;if(abs(xx)>1.)continue;float e1=-.25+.5*sh2(vec2(f,6.));float face=xx<e1?.62:xx<e1+.7?1.:.22;vec3 ic_=mix(vec3(.010,.045,.085),vec3(.20,.55,.74),face*(.10+.90*y*y))+pal(.15)*.14*(1.-y)+vec3(.9,1.,1.)*smoothstep(.07,.0,abs(xx-e1))*(.2+.6*y)+vec3(.45,.85,1.)*smoothstep(.78,.98,abs(xx))*.28+pow(sat(ns(vec3(u.x*11.,u.y*5.,f))),6.)*.9;float m=smoothstep(1.,.86,abs(xx))*smoothstep(-.12,.22,y)*smoothstep(0.,.25,g)*smoothstep(1.48,1.28,length(u*vec2(1.,.86)));r.rgb=mix(r.rgb,ic_,m*.95);r.a=max(r.a,m);}}
 return r;}
` }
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
      // R448: last hour of the shift (warm light), prints for 25 s after it woke, a groan of deep ice on a hard throw
      if (n - (B.dAt || -1e9) > 20000) { B.dAt = n; B.dw = lastHour(); } B.dv = to(B.dv || 0, B.dw || 0, .5); const pr = B.sh ? (n - B.sh) / 25000 : 1; const tn = A.tierNow(); if (B.lt != null && tn > B.lt) B.fr = n; B.lt = tn; if (B.ar == null && G.ready(ID)) B.ar = n; const fr = (n - (B.fr || -1e9)) / 1800, ar = B.ar == null ? 1 : (n - B.ar) / 3600;
      o.ex = [pr < 1 ? Math.min(1, pr * 60) * (1 - pr * pr) : 0, B.dv, 0, ar < 1 ? -Math.max(.002, ar) : fr < 1 ? Math.max(.002, fr) : 0]; if (B.lp === n) creak();
      voice(n);
      if (txt !== B.tx) { if (B.tx != null && +txt > +B.tx) B.en = n; B.tx = txt; } const w = (n - (B.en || -1e9)) / 1500; o.fv = w < 1 ? Math.sin(w * 22) * (1 - w) * 1.3 : 0;   // a new entry: its ears turn
    };
    // 0..1 inside the last hour before the shift ends; days off have none
    const lastHour = d => { try { const w = document.getElementById('fDay').contentWindow, q = w.eval('[state.shiftStart,state.shiftEnd]'), f = W.hubHR && W.hubHR.fixed && W.hubHR.fixed(), m = v => { const a = String(v).split(':'); return +a[0] * 60 + +a[1]; }, z = d || new Date(); if (W.hubOff && W.hubOff.isOff(z.getFullYear() + '-' + String(z.getMonth() + 1).padStart(2, '0') + '-' + String(z.getDate()).padStart(2, '0'))) return 0; const s = m(f && f.on ? f.s : q[0]); let e = m(f && f.on ? f.e : q[1]), t = z.getHours() * 60 + z.getMinutes() + z.getSeconds() / 60; if (!(e >= 0)) return 0; if (e <= s) { e += 1440; if (t < s) t += 1440; } const l = e - t; return l > 0 && l <= 60 ? Math.min(1, (60 - l) / 10 + .15) : 0; } catch (x) { return 0; } };
    // the real moon: 0 = no extra silver, 1 = full moon tonight
    let mo = null, moAt = 0; const silver = d => { const n = d == null ? Date.now() : d; if (d == null && mo != null && n - moAt < 6e5) return mo; const f = ((n - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588853 % 1 + 1) % 1, v = cl(((1 - Math.cos(TAU * f)) / 2 - .80) / .19, 0, 1); if (d == null) { mo = v; moAt = n; } return v; };
    // a soft, far howl, at most once in five minutes and never while she types. Own switch: Settings > Rocket (howl in hub_r126_cfg)
    let hw = -1e9, was = 99; const voice = n => { const r = n / 1000 % 46, go = r < 1 && was > 1; was = r; if (!go || n - hw < 300000 || L.cur(ID) < 4 || document.hidden || B.sl > .1 || B.rn > .3 || G.typing() || G.slow || !G.on()) return; if (howlOut(A.tierNow() >= 8 && L.cur(ID) === 5)) hw = n; };
    W.hubR442 = { credit: 'Wolf art: Abdullah AL Mamun / Vecteezy.', keep, mate, pose, B, silver, howl: howlOut, creak, stage, lastHour, num: id => id === ID ? [0, 0, 0, 0, .86, .92][L.cur(ID)] || 0 : 0 };   // the hour count sits under the wolf's chin, not on its face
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
  // R448: frost creeps over a card it passes and melts again. Drawn under the rock, never while she types; it stays on its card when the page scrolls
  const FR = []; let fAt = 0, FS = null;
  function fern() { if (FS) return FS; const c = FS = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'); x.translate(96, 96); x.lineCap = 'round'; const arm = (X, Y, a, l, w) => { if (l < 5) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; x.strokeStyle = 'rgba(214,242,255,' + Math.min(.9, .22 + w * .22).toFixed(2) + ')'; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); for (let k = 1; k < 5; k++) for (const s of [-1, 1]) arm(X + Math.cos(a) * l * k / 5, Y + Math.sin(a) * l * k / 5, a + s * (.85 + .2 * rnd(l * 3 + k)), l * (.42 - .05 * k), w * .55); };
    for (let i = 0; i < 9; i++) arm(0, 0, i * TAU / 9 + rnd(i) * .5, 48 + 36 * rnd(i + 20), 1.9); x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(0, 0, 20, 0, 0, 94); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-96, -96, 192, 192); return c; }
  function cardAt(X, Y) { let ox = 0, oy = 0, e = document.elementsFromPoint(X, Y).find(q => !q.closest('#r270Lay')); if (e && e.tagName === 'IFRAME') { const r = e.getBoundingClientRect(); ox = r.left; oy = r.top; e = e.contentDocument && e.contentDocument.elementsFromPoint(X - ox, Y - oy).find(q => !q.closest('#r270Lay')); } const b = e && e.closest && e.closest(W.hubBoxSel || '.r118-box'); return b && { e: b, ox, oy }; }
  function frost(x, a, now, R) {
    if (a && now - fAt > 240 && !G.typing()) { fAt = now; const l = FR[FR.length - 1]; if (!l || Math.hypot(l.X - a.x, l.Y - a.y) > R * 1.5) { const q = cardAt(a.x, a.y), r = q && q.e.getBoundingClientRect(); if (r && r.width * r.height < innerWidth * innerHeight * .7) { FR.push({ e: q.e, ox: q.ox, oy: q.oy, X: a.x, Y: a.y, dx: a.x - q.ox - r.left, dy: a.y - q.oy - r.top, t: now, r: rnd(now) * 6 }); if (FR.length > (M && M.quality() ? 2 : 5)) FR.shift(); } } }
    for (let i = FR.length - 1; i >= 0; i--) { const f = FR[i], u = (now - f.t) / 3400; if (u >= 1 || !f.e.isConnected) { FR.splice(i, 1); continue; } const r = f.e.getBoundingClientRect(); if (!r.width) { FR.splice(i, 1); continue; } const L0 = r.left + f.ox, T0 = r.top + f.oy, z = R * (1.0 + 2.1 * (1 - Math.pow(1 - Math.min(1, u * 3), 3)));
      x.save(); x.globalCompositeOperation = 'destination-over'; x.beginPath(); if (x.roundRect) x.roundRect(L0, T0, r.width, r.height, 16); else x.rect(L0, T0, r.width, r.height); x.clip(); x.globalAlpha = .42 * Math.min(1, u * 8) * Math.pow(1 - Math.max(0, (u - .35) / .65), 1.3); x.translate(L0 + f.dx, T0 + f.dy); x.rotate(f.r); x.drawImage(fern(), -z, -z, z * 2, z * 2); x.restore(); }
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
  // deep lake ice under strain: many tiny slips that come faster, over a low groan (noise only, no tone). Own switch: creak in hub_r126_cfg
  let kAt = -1e9; function creak() {
    try { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || c.creak === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return false; } catch (e) {}
    const n = performance.now(); if (n - kAt < 6000) return false;
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return false; } kAt = n; const t = ac.currentTime + .02, B = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = B.getChannelData(0); let at = 0, i = 0; for (let k = 0; k < 44; k++) { const p = Math.floor(at * ac.sampleRate), g = .35 + .65 * Math.random(); for (let j = 0; j < 900 && p + j < d.length; j++) d[p + j] += (Math.random() * 2 - 1) * Math.exp(-j / 130) * g; at += .040 * Math.pow(.965, k) * (.7 + .6 * Math.random()); if (at > .95) break; }
      const go = (f0, f1, q, g) => { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = B; F.type = 'bandpass'; F.Q.value = q; F.frequency.setValueAtTime(f0, t); F.frequency.exponentialRampToValueAtTime(f1, t + .9); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .08); a.gain.exponentialRampToValueAtTime(.0001, t + 1); s.connect(F); F.connect(a); a.connect(ac.destination); s.start(t, 0, 1); }; go(150, 95, 3, .55); go(320, 210, 5, .20); go(900, 620, 4, .05); return true; } catch (e) { return false; }
  }
  // three breathy voices that slide up, hold and fall; the valley answers. pack = the young ones join in, higher and later
  function howlOut(pack) {
    try { const c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || c.howl === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return false; } catch (e) {}
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return false; } const t0 = ac.currentTime + .7, out = ac.createGain(), far = ac.createBiquadFilter(), d = ac.createDelay(1), fb = ac.createGain(); out.gain.value = .05; far.type = 'lowpass'; far.frequency.value = 1100; d.delayTime.value = .31; fb.gain.value = .38; out.connect(far); far.connect(ac.destination); far.connect(d); d.connect(fb); fb.connect(d); d.connect(ac.destination);
      const one = (at, k, len, g) => { const o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createGain(), t = t0 + at; o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(420 * k, t); f.frequency.linearRampToValueAtTime(820 * k, t + len * .4); f.frequency.linearRampToValueAtTime(480 * k, t + len); o.frequency.setValueAtTime(210 * k, t); o.frequency.exponentialRampToValueAtTime(415 * k, t + len * .22); o.frequency.linearRampToValueAtTime(398 * k, t + len * .68); o.frequency.exponentialRampToValueAtTime(255 * k, t + len); v.frequency.value = 5.1; vg.gain.value = 5 * k; v.connect(vg); vg.connect(o.frequency); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + len * .25); a.gain.setValueAtTime(g, t + len * .65); a.gain.linearRampToValueAtTime(0, t + len); o.connect(f); f.connect(a); a.connect(out); o.start(t); v.start(t); o.stop(t + len + .05); v.stop(t + len + .05); };
      one(0, 1, 2.9, 1); one(.02, 1.006, 2.9, .6); if (pack) { one(.7, 1.42, 1.7, .5); one(1.2, 1.6, 1.4, .4); } setTimeout(() => { try { d.disconnect(); fb.disconnect(); far.disconnect(); out.disconnect(); } catch (e) {} }, 8000); return true; } catch (e) { return false; }
  }
  // R450: the sound of a stage change: a crack, a swirl, silence, then the howl. Noise only. Switches: creak and howl in Settings > Rocket
  let swAt = -1e9; function stage(to) {
    let c = {}; try { c = JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; if (c.sound === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return false; } catch (e) {}
    const n = performance.now(); if (n - swAt < 5000 || document.hidden || G.typing()) return false; swAt = n;
    if (c.creak !== false) { crack(1); try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state === 'running') { const t = ac.currentTime + .12, b = ac.createBuffer(1, ac.sampleRate * 1.4, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), F = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; F.type = 'bandpass'; F.Q.value = 2.6; F.frequency.setValueAtTime(260, t); F.frequency.exponentialRampToValueAtTime(2300, t + 1.15); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.16, t + 1.05); a.gain.linearRampToValueAtTime(0, t + 1.22); s.connect(F); F.connect(a); a.connect(ac.destination); s.start(t, 0, 1.3); } } catch (e) {} }
    if (to >= 3) setTimeout(() => howlOut(false), 1900); return true;
  }
  if (A && H) {
    const h0 = A.hit; A.hit = function (kind, tier, launch, px, py) { const r = h0.apply(this, arguments); try { if (kind === 'ast' && px != null && !launch && H.eqId('ast') === ID) { const n = performance.now(), l = A.runtime && A.runtime.last(), an = l ? Math.atan2(l.y - py, l.x - px) : 0, N = tier >= 2 ? 14 : 8; for (let i = 0; i < N; i++) chips.push({ x: px, y: py, t: n, a: an + (Math.random() - .5) * 2.6, v: 40 + Math.random() * 130, s: 1.4 + Math.random() * 3, r: Math.random() * 6, p: i % 3 === 0 }); while (chips.length > 42) chips.shift(); if (tier >= 2 && (!ghosts.length || n - ghosts[ghosts.length - 1].t > 1200)) ghosts.push({ x: px, y: py, a: an, t: n }); crack(tier >= 2 ? .9 : tier === 1 ? .6 : .35); } } catch (e) {} return r; };
    const p0 = A.post; A.post = function (cx, ast, ml, now, R) { if (p0) p0.apply(this, arguments);
      try { frost(cx, ast && now - ast.at < 150 && ast.op > .3 && R > 0 && H.eqId('ast') === ID ? ast : null, now, R); } catch (e) {}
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
