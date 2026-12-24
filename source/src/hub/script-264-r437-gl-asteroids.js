// ===== Round 437: Mythic asteroids in 3D (see FEATURES_V436, items 14-27). Shapes grow with the stage: G2..G5 go from 0 to 1.
(function () {
  if (!window.hubGL) return;
  hubGL.add({
    sr_void: { lit: [0.7, 0.35, 1.6], slot: 'ast', win: [0, 0, 1.5, 1.5], scene: `
vec4 scene(vec2 u){float zz=1.95-.28*G2-.1*G3;u*=zz*.84;vec3 o=vec3(0,.62+.1*sin(T*.3),4.2),f=normalize(-o),rt=normalize(cross(f,vec3(0,1,0))),up=cross(rt,f);u*=ro(-.28-.25*V*sin(T));vec3 d=normalize(f*3.35+rt*u.x+up*u.y),p=o,v=d,c=vec3(0);float al=0.,rs=.34,mr=9.;vec3 hv=cross(p,v);float h2=dot(hv,hv);bool in_=false;
 float ro1=mix(.80,mix(1.18,1.78,G3),G2),dn=mix(.45,1.,G2);
 for(int i=0;i<150;i++){float r=length(p);mr=min(mr,r);if(r<rs){in_=true;break;}if(r>6.)break;float st=.055*max(.3,r);v+=-1.5*rs*h2*p/pow(r,5.)*st;vec3 np=p+v*st;
  if(p.y*np.y<0.){vec3 q=mix(p,np,p.y/(p.y-np.y));float rr=length(q.xz);if(rr>.6&&rr<ro1){float an=atan(q.z,q.x)+T*1.2/pow(rr,1.5);float s=fb(vec3(rr*(7.+4.*G3),cos(an)*2.6*rr,sin(an)*2.6*rr));s=pow(s*1.75,2.6);float ed=smoothstep(.6,.7,rr)*smoothstep(ro1,mix(ro1*.88,ro1*.62,G2),rr);float dop=pow(max(1.-.75*q.x/rr,.1),1.7);vec3 hot=mix(vec3(1.,.9,1.),mix(vec3(.93,.35,1.),vec3(.26,.08,.85),smoothstep(.95,1.6,rr)),smoothstep(.64,1.,rr));float k=sat(ed*(s*.9+.24))*dn;c+=(1.-al)*hot*k*dop*(2.+H*2.5);al+=(1.-al)*k*.85;}}
  p=np;}
 float g=exp(-abs(mr-.52)*(24.-6.*G4))*(in_?0.:1.);c+=vec3(.95,.8,1.)*g*(.8+.5*G4);
 vec2 w=u/(zz*.84);float rad=length(u);
 if(!in_)c+=vec3(.30,.09,.75)*exp(-max(0.,rad-.5)*3.2)*(.22+.2*G2+.4*H)*(1.-al);
 // bent stars: pushed away from the hole
 vec2 b=u*(1.-.36/max(dot(u,u),.2));vec2 ce=floor(b*3.4),fr=fract(b*3.4)-.5;float hs=h3(vec3(ce,3.));if(hs>.86&&rad<1.5*zz*.84&&!in_){float tw=.6+.4*sin(T*2.+hs*40.);c+=vec3(.8,.85,1.)*exp(-dot(fr,fr)*240.)*tw*(1.-al)*1.4;}
 // cracked space (4)
 if(G4>0.&&!in_){float cr=0.;for(int i=0;i<5;i++){float f=float(i),a=f*1.257+.5+.05*sin(T+f);vec2 e=vec2(cos(a),sin(a));float al2=dot(u,e),pe=dot(u,vec2(-e.y,e.x))+.07*sin(al2*13.+f*3.)+.035*sin(al2*31.+f);cr+=(smoothstep(.022,.0,abs(pe))+.35*smoothstep(.09,.0,abs(pe)))*smoothstep(.66,.8,al2)*smoothstep(1.75,1.1,al2);}c+=vec3(.75,.55,1.)*cr*G4*(.7+.5*sin(T*1.7))*(1.-al);}
 // jets (5)
 if(G5>0.){float j=0.;vec2 q=u;float y=abs(q.y+.0);float wd=.05+.10*max(0.,y-.3);j=exp(-q.x*q.x/(wd*wd))*smoothstep(.42,.6,y)*smoothstep(1.9,.6,y)*(.6+.7*ns(vec3(q.x*9.,q.y*6.-T*6.*sign(q.y),1.)));c+=mix(vec3(.5,.35,1.),vec3(.9,.95,1.),j)*j*G5*(1.3+.6*sin(T*.13*6.28)*0.)*(1.-al*.8);float rs2=RT;vec2 sp=vec2(1.2-rs2*.6,.55-rs2*.25);if(rs2<2.){c+=stars4(u-sp*vec2(cos(rs2*2.),1.),.35)*vec3(1.,.85,.6)*(1.-rs2*.5);}else if(rs2<3.){c+=vec3(1.,.8,1.)*exp(-rad*rad*2.)*(3.-rs2);}}
 return vec4(c,in_?1.:sat(max(al,max(c.r,c.b)*.8)));}` },
    sr_world: { slot: 'ast', scene: `
vec4 scene(vec2 u){float r=.80;vec3 c=vec3(0);float d2=dot(u,u),a=0.,d=sqrt(d2);float lit=sat(dot(normalize(vec3(u,.25)),L)*.8+.45);vec3 atm=vec3(.25,.6,1.);
 vec3 gl=atm*exp(-max(0.,d-r)*13.)*lit*.8;
 if(d<r){vec3 n=vec3(u,sqrt(r*r-d2))/r;vec3 q=Q*n;q.xz*=ro(T*.18);vec3 l=Q*L;l.xz*=ro(T*.18);vec3 v=Q*vec3(0,0,1);v.xz*=ro(T*.18);
  float hg=fb(q*2.3+3.)+(fb(q*9.)-.5)*.10*(1.+G3);float cut=mix(.53,.50,G2);hg+=.5-cut;float e=.014,land=smoothstep(.485,.5,hg);vec3 t1=normalize(cross(q,vec3(0,1,.01))),t2=cross(q,t1);float hx=fb((q+t1*e)*2.3+3.)+.5-cut+(fb((q+t1*e)*9.)-.5)*.10*(1.+G3)-hg,hy=fb((q+t2*e)*2.3+3.)+.5-cut+(fb((q+t2*e)*9.)-.5)*.10*(1.+G3)-hg;vec3 b=normalize(q-(t1*hx+t2*hy)*(10.+12.*G3)*land);
  float df=sat(dot(b,l)),dg=dot(q,l);vec3 sea=mix(vec3(.008,.045,.17),vec3(.02,.42,.5),smoothstep(.40,.49,hg));
  vec3 gr=mix(vec3(.75,.63,.36),vec3(.15,.38,.10),smoothstep(.5,.525,hg));float yr=.5+.5*sin(T*.14);gr=mix(gr,mix(vec3(.06,.21,.06),vec3(.55,.24,.05),yr*G5),smoothstep(.53,.58,hg));gr=mix(gr,vec3(.40,.31,.24),smoothstep(.585,.63,hg));gr=mix(gr,vec3(1.),smoothstep(.655,.68,hg)*G3);gr=mix(gr,vec3(.95,.98,1.),smoothstep(.78,.86,abs(q.y)+.12*fb(q*7.)));
  c=mix(sea,gr,land)*(df*1.4+.03);c+=(1.-land)*vec3(1.,.9,.7)*pow(sat(dot(reflect(-l,q),v)),40.)*.9;
  vec3 vo=normalize(vec3(.5,.35,.75));float vd=distance(q,vo);c+=G3*vec3(3.,.7,.1)*exp(-vd*vd*900.)*(1.5+sin(T*5.));c+=G3*vec3(1.6,.3,.03)*smoothstep(.02,.0,abs(ns(q*22.)-.5)*.2)*exp(-vd*vd*60.);
  float ni=smoothstep(.08,-.18,dg);float ci=smoothstep(.60,.74,ns(q*34.))*smoothstep(.42,.6,ns(q*9.));c+=ni*land*ci*vec3(1.7,.95,.35)*G4*1.3;
  float sw=distance(q,normalize(vec3(-.55,.3,.75)));vec3 cq=q;float ta=G2*2.6*exp(-sw*sw*14.);cq.xy*=ro(ta);cq.xz*=ro(T*.05);
  float s=fb(cq*vec3(2.6,4.6,2.6)+fb(cq*4.)*1.4),cl=smoothstep(.55-.03*G2,.72,s)*(.8+.2*G2);cl=max(cl,G2*smoothstep(.34,.1,sw)*smoothstep(.02,.05,sw)*smoothstep(.35,.6,.5+.5*sin(atan(q.y-.3,q.x+.55)*2.+sw*30.+T*.4)));
  c*=1.-.4*smoothstep(.55,.72,fb((cq+l*.035)*vec3(2.6,4.6,2.6)+fb(cq*4.)*1.4));c=mix(c,vec3(1.)*(sat(dg)*1.25+.025),cl*.93);
  float li=step(.965,fract(T*1.3+floor(T*3.)*.37));c+=G2*ni*cl*li*vec3(.7,.75,1.3)*exp(-distance(q,normalize(vec3(sin(floor(T*3.)*4.),.3,cos(floor(T*3.)*7.))))*4.)*4.;
  float au=smoothstep(.70,.78,abs(q.y))*smoothstep(.93,.84,abs(q.y))*(.35+.8*ns(vec3(atan(q.z,q.x)*7.,T*.6,q.y*4.)));c+=G4*au*sat(.35-dg)*mix(vec3(.1,1.3,.6),vec3(.7,.25,1.2),smoothstep(.76,.9,abs(q.y)))*1.6;
  c+=atm*pow(1.-n.z,2.6)*1.5*sat(dot(n,L)+.35);c+=G5*vec3(1.6,.75,.25)*pow(1.-n.z,4.)*smoothstep(-.25,.05,dg)*smoothstep(.35,.05,dg)*2.;
  a=smoothstep(r,r-.012,d);c=mix(gl,c,a);}else c=gl;
 // ring (5): front half over the planet
 if(G5>0.){vec2 q=u*ro(.42);q.y/=.24;float rr=length(q);float k=smoothstep(1.02,1.05,rr)*smoothstep(1.32,1.26,rr)*(.45+.75*ns(vec3(rr*38.,1.,2.)));if(q.y>0.&&d<r)k=0.;k*=G5*(d<r?1.:.9);c=mix(c,vec3(.85,.78,.68)*(.5+.6*lit),k*.8);a=max(a,k*.8);}
 for(int i=0;i<2;i++){float f=float(i),g=i==0?G4:G5,w=T*(.5-.2*f)+2.2+f*2.6;vec2 m=vec2(cos(w)*(1.13+.12*f),sin(w)*.27);m*=ro(-.4+f*.9);float R1=(.085-.03*f)*g,md=length(u-m);if(g>.01&&md<R1&&(sin(w)<0.||d>r)){vec3 n=vec3(u-m,sqrt(R1*R1-md*md))/R1;c=mix(vec3(.8,.78,.74),vec3(.75,.5,.4),f)*(sat(dot(n,L))*1.15+.03)*(.55+.8*fb(n*4.+f));a=1.;}}
 return vec4(c+vec3(.5,.7,1.)*H*gl*2.,max(a,sat(max(gl.r,max(gl.g,gl.b)))));}` },
    cg_m2: { lit: [1.6, 0.35, 0.08], slot: 'ast', sf: '.8', br: '1.25', steps: 90, fn: `
float drg(vec3 p,out float hd){float d=9.;float a0=1.05+.45*sin(T*.45);hd=9.;vec3 pv=vec3(0);for(int i=0;i<15;i++){float f=float(i)/14.;float a=a0-f*5.0;float R1=.98+.05*sin(f*9.+T*2.);vec3 q=vec3(cos(a)*R1,.42*sin(a*1.0+.6)+.10*sin(f*7.-T*2.),sin(a)*R1);float r1=mix(.15,.014,f*f)*(1.+.0*f);if(i>0)d=U(d,cap(p,pv,q,mix(.15,.014,(f-.07)*(f-.07)),r1),.03);else{vec3 dr=vec3(-sin(a),.3*cos(a+.6),cos(a));hd=ell(p-q-dr*.07,vec3(.175,.135,.175));hd=U(hd,cap(p,q+dr*.08,q+dr*.24-vec3(0,.03,0),.085,.04),.05);vec3 s=normalize(vec3(cos(a),0,sin(a)));for(int j=0;j<2;j++){float e=j==0?1.:-1.;vec3 h=q+s*e*.05+vec3(0,.07,0);hd=min(hd,cap(p,h,h-dr*.26+vec3(0,.15,0)+s*e*.06,.032,.004));hd=min(hd,sph(p-q-dr*.10-s*e*.10-vec3(0,.05,0),.030));}d=hd;}if(i==3||i==4){vec3 w=p-q;float fl=.35+.30*sin(T*3.);vec3 s=normalize(vec3(cos(a),0,sin(a)));vec3 up=normalize(vec3(0,1,0)*cos(fl)+s*sin(fl));vec3 k=vec3(dot(w,normalize(cross(up,s)+vec3(.001))),dot(w,up),dot(w,normalize(cross(up,normalize(cross(up,s)+vec3(.001))))));float y=sat(k.y/.52);d=min(d,bx(k-vec3(-.10*y,.26,0),vec3(.20*(1.-y)*(.75+.25*cos(k.x*40.))+.01,.26,.008),.006)*.6);}pv=q;}return d;}`,
      map: `vec2 map(vec3 p){vec3 q=Q*p;q.xz*=ro(T*.25);float k=mix(1.,.80,G5),op=.10*G4*(1.-.6*G5)*(1.+.3*sin(T*1.2))+.12*H;vec2 r=vec2(9,20);
 float g=gemr(q,.80*k,1.);
 if(G4>.01){vec3 b=q;float cut=9.;for(int i=0;i<5;i++){float f=float(i),y=1.-2.*(f+.5)/5.,z=sqrt(1.-y*y),a=f*2.4;vec3 e=vec3(z*cos(a),y,z*sin(a));float g1=dot(q,e);float mx=-9.;for(int j=0;j<5;j++){if(j==i)continue;float h=float(j),y2=1.-2.*(h+.5)/5.,z2=sqrt(1.-y2*y2),a2=h*2.4;mx=max(mx,dot(q-e*op,vec3(z2*cos(a2),y2,z2*sin(a2)))-dot(q-e*op,e));}float s=max(gemr(q-e*op,.80*k,1.),mx*.6);cut=min(cut,s);}g=mix(g,max(cut,-(length(q)-.5*k)),step(.01,G4));}
 A(r,g,20.);
 if(G3>.01&&G4<.99||G3>.01){for(int i=0;i<9;i++){float f=float(i),y=1.-2.*(f+.5)/9.,z=sqrt(1.-y*y),a=f*2.4+.4;vec3 e=vec3(z*cos(a),y,z*sin(a));A(r,cap(q,e*.68*k,e*(.72+.34*G3*(.7+.3*h1(f)))*k+vec3(0,-.05,0)*G3,.085*k,.004)*.85,21.);}}
 float co=sph(q,.24*k+.02*sin(T*3.)+.05*G4);if(G4>.01)A(r,co,22.);glow(co,vec3(1.,.2,.05),.025*(1.+G4));
 if(G5>.01){float hd;float dr=drg(p,hd)+(1.-G5)*.3;A(r,dr*.85,hd<dr/.85+.02&&hd<.03?24.:23.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=Q*p;q.xz*=ro(T*.25);
 if(m<20.5){M=Mt(vec3(.30,.006,.02),0.,.06,vec3(0),.92,vec3(.95,.12,.16));float v=abs(fb(q*3.4)-.5);M.e+=vec3(2.6,.55,.08)*smoothstep(.028,.0,v)*G2*(.55+.45*sin(T*2.+q.y*5.)+1.5*H);}
 else if(m<21.5){M=Mt(vec3(.16,.01,.02),.2,.18,vec3(0),.0,vec3(1));M.e=vec3(1.3,.2,.04)*smoothstep(1.02,.7,length(q));}
 else if(m<22.5){float f=fb(q*9.-T*.6);M.e=mix(vec3(1.8,.35,.03),vec3(4.,2.6,.9),f);if(G4>.01){vec3 e=normalize(vec3(.15*sin(T*.6),.1*sin(T*.37),1.));float d1=distance(normalize(p),e);float ir=smoothstep(.62,.55,d1);M.e=mix(M.e,vec3(2.6,1.4,.12)*(.6+.6*ns(vec3(atan(p.y,p.x)*9.,d1*4.,1.))),ir);M.e*=1.-ir*smoothstep(.10,.07,abs(p.x-e.x*.2)*(1.+abs(p.y)*4.))*.97;}}
 else{float sc=.5+.5*sin(atan(p.z,p.x)*46.+p.y*40.);M=Mt(mix(vec3(.55,.03,.02),vec3(.95,.30,.06),sc*.6),.55,.28,vec3(.10,.01,0)*sc,0.,vec3(1));if(m>23.5){M.c=vec3(.9,.45,.12);M.me=.8;}}}`,
      inner: `vec3 inner(vec3 p,vec3 d){float b=dot(p,d);vec3 c=p-d*b;float r2=dot(c,c);vec3 s=vec3(0);float fl=ns(vec3(c.x*8.,c.y*5.-T*2.5,c.z*8.));s+=vec3(2.6,.6,.08)*exp(-r2*mix(42.,24.,G2))*(.35+.8*fl);s+=vec3(.30,.004,.012)*exp(-r2*3.);float sh=smoothstep(.2,.0,abs(c.x+.25*sin(T*.7)+.4*c.y))*smoothstep(.55,.2,abs(c.y));s*=1.-.75*sh*G2*(1.-G4);return s;}`,
      over: `vec4 over(vec2 u,vec4 r){r.rgb+=motes(u,4.*G4+3.*G2+5.*H,.35,vec3(1.,.45,.12))*(1.-r.a*.6);return r;}` },
    sr_titan: { slot: 'ast', face: 1, sf: '.8', fn: `
vec3 ey(){return normalize(vec3(.35*sin(T*.45)+.0,.12*sin(T*.31)-.05,1.));}`,
      map: `vec2 map(vec3 p){p.xz*=ro(.22*sin(T*.3)+BK);p.y-=.02*sin(T*1.1);vec2 r=vec2(9,5);vec3 a=vec3(abs(p.x),p.yz);p.y-=.12*G5;a.y-=.12*G5;float br=.012*sin(T*1.1);
 float h=ell(p-vec3(0,.02,0),vec3(.62,.72,.60)+br);h=U(h,ell(p-vec3(0,-.38,.18),vec3(.38,.34,.36)),.14);
 h=X(h,-(length((p-vec3(0,.10,.64))*vec3(.62,1.,1.))-.25),.1);                       // socket
 h=U(h,cap(a,vec3(.0,.34,.55),vec3(.44,.28,.40),.12,.10),.09);                       // brow
 h=U(h,cap(p,vec3(0,.06-.16,.62),vec3(0,-.22,.70),.05,.09),.06);                      // nose
 h=X(h,-bx(p-vec3(0,-.42,.62),vec3(.22,.018+.10*G5*(.5+.5*sin(T*.5)),.2),.02),.04);           // mouth
 h=U(h,cap(a,vec3(.36,-.18,.42),vec3(.22,-.52,.36),.10,.08),.08);
 h+=(fb(p*5.)-.45)*.07+(ns(p*19.)-.5)*.014;h+=smoothstep(.05,.0,abs(fb2(p*3.1+4.)-.5))*.022;
 A(r,h*.75,20.);
 float op=G2*(1.-smoothstep(.96,1.,sin(T*.9)));vec3 e=p-vec3(0,.10,.40);A(r,sph(e,.225),21.);
 float lid=max(sph(e,.25),-(abs(e.y)-.015-.15*op));lid=max(lid,.0-e.z);A(r,lid+(ns(p*17.)-.5)*.012,20.);
 if(G3>.01){vec3 b=a-vec3(.42,.42,.10);float t=sat(length(b)/.9);float ho=9.;vec3 pv=vec3(.40,.38,.12);for(int i=1;i<7;i++){float f=float(i)/6.*G3;vec3 q=vec3(.40+.36*sin(f*1.5),.38+.62*f*f+.08*f,.12+.16*sin(f*3.));ho=min(ho,cap(a,pv,q,.115*(1.-f*.85+.05),.115*(1.-f*.85-.05)));pv=q;}ho+=.012*sin(a.y*46.+a.x*20.);A(r,ho*.8,22.);}
 if(G4>.01){for(int i=0;i<3;i++){float f=float(i);vec3 s=vec3(.30+.10*f,-.02-.13*f+.0,.515-.09*f);float bl=smoothstep(.93,1.,sin(T*.8+f*2.1+sign(p.x)));A(r,sph(a-s,.062*G4*(1.-.8*bl)),23.);}}
 if(G5>.01){vec3 s=a-vec3(.62,-.72,-.05);float sh=ell(s,vec3(.42,.27,.34)*G5);sh=U(sh,cap(a,vec3(.78,-.66,.1),vec3(.62,-.86,.5),.14*G5,.11*G5),.1);for(int i=0;i<4;i++){float f=float(i);vec3 k=vec3(.44+.105*f,-.74+.03*sin(f*2.),.60);sh=U(sh,cap(a,k,k+vec3(-.015,-.17,.10),.062*G5,.045*G5),.03);}sh+=(fb(p*5.)-.45)*.07;A(r,sh*.75,20.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){float f=fb(p*3.5);M=Mt(mix(vec3(.17,.155,.165),vec3(.34,.29,.26),f),0.,.92,vec3(0),0.,vec3(1));float mo=smoothstep(.25,.75,n.y+.5*(fb(p*6.)-.4))*smoothstep(.42,.55,ns(p*3.+9.));M.c=mix(M.c,vec3(.12,.24,.06)*(.7+.8*ns(p*28.)),mo*(1.-.35*G5));float v=smoothstep(.03,.0,abs(fb2(p*3.1+4.)-.5));M.c*=1.-.6*v;M.e=vec3(1.5,.55,.08)*v*(.25*G4+.6*G5+1.2*H)*(.6+.4*sin(T*1.5));}
 else if(m<21.5){vec3 q=p;q.xz*=ro(.22*sin(T*.3)+BK);q.y-=.02*sin(T*1.1)+.12*G5;vec3 e=normalize(q-vec3(0,.10,.40)),g=ey();float d=distance(e,g),a=atan(e.y-g.y,e.x-g.x);vec3 ir=mix(vec3(1.,.36,.03),vec3(1.,.78,.2),ns(vec3(a*8.,d*5.,2.)))*smoothstep(.72,.45,d);float pu=smoothstep(.055,.075,length((e.xy-g.xy)*vec2(1.,.28)));M=Mt(ir*.5,0.,.05,ir*pu*1.1,0.,vec3(1));M.c*=pu;}
 else if(m<22.5){float f=ns(vec3(p.y*24.,p.x*5.,p.z*5.));M=Mt(mix(vec3(.62,.50,.34),vec3(.92,.84,.68),f),0.,.45,vec3(0),0.,vec3(1));}
 else M=Mt(vec3(.5,.2,.02),0.,.06,vec3(2.2,1.05,.12)*smoothstep(.2,.9,n.z),0.,vec3(1));}` }
  });
})();
