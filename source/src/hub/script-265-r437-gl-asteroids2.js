// ===== Round 437: Mythic asteroids in 3D, second half (items 16, 18-20, 22-27).
(function () {
  if (!window.hubGL) return;
  hubGL.add({
    sr_forge: { lit: [1.7, 0.7, 0.12], slot: 'ast', br: '1.3', sf: '.8', fn: `
vec3 fq(vec3 p){vec3 q=Q*p;q.xz*=ro(T*.12);return q;}`,
      map: `vec2 map(vec3 p){vec3 q=fq(p);vec2 r=vec2(9,5);float br=.02+.06*G2*(.5+.5*sin(T*1.5))+.10*H+.13*G5;
 float co=sph(p,mix(.50,.42,G5));co-=.018*ns(p*7.+T*.5);A(r,co,20.);glow(co,mix(vec3(1.,.30,.05),vec3(1.,.75,.35),G4),.022+.012*G5);
 // plates: 6 curved shells of a cube, split by gaps
 vec3 a=abs(q),s=sign(q);vec3 ax=a.x>a.y&&a.x>a.z?vec3(s.x,0,0):a.y>a.z?vec3(0,s.y,0):vec3(0,0,s.z);vec3 c=q-ax*br;vec3 b=abs(c);float mi=min(max(b.x,b.y),min(max(b.y,b.z),max(b.x,b.z)));float w=dot(c,ax);float sh=abs(length(c)-.70)-.055;float edge=(max(b.x,max(b.y,b.z))==w?0.:0.);
 float o1=dot(b,abs(vec3(ax.y+ax.z,ax.x+ax.z,0.)))*0.;vec3 on=b*(1.-abs(ax));float g=max(on.x,max(on.y,on.z))-w*mix(.90,.62,G5);sh=max(sh,g*.7);float hol=length(on)-.13-.05*G2;sh=max(sh,-hol);A(r,sh*.8,21.);A(r,max(abs(length(on)-.18-.05*G2)-.022,abs(length(c)-.755)-.028)*.8,22.);
 for(int i=0;i<1;i++){vec3 k=vec3(on.x+on.y+on.z>0.?0.:0.,0,0);}
 // hammers (3)
 if(G3>.01)for(int i=0;i<3;i++){float f=float(i),an=f*2.0944+.52;vec2 e=vec2(cos(an),sin(an));float ph=fract(T*.55-f/3.);float st=ph<.16?1.-ph/.16:smoothstep(.16,.8,ph);float y=mix(.82,1.10,st);vec3 k=p;k.xy=vec2(dot(p.xy,vec2(-e.y,e.x)),dot(p.xy,e));float h=bx(k-vec3(0,y,0),vec3(.17,.10,.15)*G3,.02);A(r,h,23.);A(r,cyl(k-vec3(0,y+.20,0),.045,.13*G3),22.);A(r,bx(k-vec3(0,y-.115,0),vec3(.15,.012,.13)*G3,.01),24.);}
 if(G4>.01){vec3 k=p;k.yz*=ro(1.15);k.xz*=ro(T*.5);float R1=1.0;float gr=gear(k,R1,.035*G4,18.);gr=max(gr,-(length(k.xz)-.86));A(r,gr*.8,22.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){float f=fb(Q*p*5.+vec3(0,0,T*.25));M=Mt(vec3(.02),0.,.8,mix(vec3(.9,.10,.01),vec3(3.4,1.5,.35),smoothstep(.35,.65,f)),0.,vec3(1));M.e=mix(M.e,vec3(3.0,1.9,.9)*(.4+f),.45*G4+.4*G5);M.e*=1.+H;}
 else if(m<21.5){vec3 q=fq(p);M=Mt(vec3(.12,.115,.12)*(.75+.5*fb(q*8.)),.9,.42,vec3(0),0.,vec3(1));M.e=vec3(1.5,.35,.04)*smoothstep(.72,.655,length(p))*.9+vec3(1.2,.3,.03)*smoothstep(.028,.0,abs(fb2(q*4.)-.5))*G2*.5;}
 else if(m<22.5)M=Mt(vec3(.95,.62,.28),1.,.26,vec3(0),0.,vec3(1));
 else if(m<23.5)M=Mt(vec3(.25,.27,.31),1.,.3,vec3(0),0.,vec3(1));else M=Mt(vec3(.3),0.,.6,vec3(2.2,.7,.1),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){if(G3>0.){for(int i=0;i<3;i++){float f=float(i),an=f*2.0944+.52,ph=fract(T*.55-f/3.);if(ph<.5){vec2 e=vec2(cos(an),sin(an))*.74;for(int j=0;j<6;j++){float g=float(j),a=an+(h1(g+f*7.)-.5)*3.2,v=.5+.7*h1(g*3.+f);vec2 q=e+vec2(cos(a),sin(a))*v*ph-vec2(0,1.6*ph*ph);r.rgb+=mix(vec3(3.,1.8,.8),vec3(1.,.15,.02),ph*2.)*exp(-dot(u-q,u-q)*3200.)*(1.-ph*2.)*G3*2.;}}}}
 if(G5>0.){r.rgb+=stars4(u,.95)*vec3(1.,.8,.5)*G5*(.5+.12*sin(T*3.));float t=RT;if(t<3.)r.rgb+=stars4(u-vec2(.2*sin(t*2.),t*.5),.3)*vec3(1.,.9,.7)*(1.-t/3.)*2.;}return r;}` },
    sr_prism: { slot: 'ast', sf: '.9', br: '1.25', fn: `
float tet(vec3 p,float s){return (max(max(-p.x-p.y-p.z,p.x+p.y-p.z),max(-p.x+p.y+p.z,p.x-p.y+p.z))-s)*.577;}
vec3 pq(vec3 p){vec3 q=Q*p;q.xz*=ro(T*.35);q.xy*=ro(.35+T*.13);return q;}`,
      map: `vec2 map(vec3 p){vec3 q=pq(p);float s=mix(.62,.52,G2),op=G3*(.10+.05*sin(T))+.12*H;float a=tet(q,s),b=tet(-q,s);float d=a;if(G2>.01)d=min(a,mix(.6,b,G2)*1.);vec2 r=vec2(9,20);
 if(G3>.01){vec3 e=sign(q);vec3 c=q-e*op;float k=min(tet(c,s),tet(-c,s));k=max(k,-(min(min(abs(q.x),abs(q.y)),abs(q.z))-op*.5));d=mix(d,k,step(.01,G3));A(r,oct(q,.42*G3),21.);}
 A(r,d,20.);
 if(G4>.01){vec3 w=q;w.xy*=ro(T*.9);w.yz*=ro(T*.7);vec3 k=abs(w);float bo=.92;vec3 z=abs(k-vec3(bo*.62));float fr=min(min(length(vec2(max(k.x-bo*.62,0.),0.)+vec2(0,length(z.yz))),length(vec2(max(k.y-bo*.62,0.),length(z.xz)))),length(vec2(max(k.z-bo*.62,0.),length(z.xy))));A(r,fr-.014*G4,22.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){M=Mt(vec3(.8),0.,.02,vec3(0),1.,vec3(.90,.95,1.));vec3 q=pq(p);M.e=hsv(dot(n,vec3(.4,.7,.2))*.8+T*.05,.75,1.)*pow(1.-sat(n.z),2.)*.55;}
 else if(m<21.5){M=Mt(vec3(1),0.,.1,vec3(1.6,1.7,1.9),.0,vec3(1));}else M=Mt(vec3(.9,.95,1.),1.,.12,hsv(p.x*.4+p.y*.3+T*.1,.6,1.)*.7,0.,vec3(1));}`,
      inner: `vec3 inner(vec3 p,vec3 d){float b=dot(p,d);vec3 c=p-d*b;float r=length(c);vec3 s=vec3(1.1,1.15,1.3)*exp(-r*r*34.)*.8;if(G5>0.){float z=0.;for(int i=0;i<4;i++){float f=fract(float(i)/4.+T*.12),sz=mix(.1,.75,f);vec2 q=c.xy*ro(f*2.);float k=abs(max(abs(q.x)*.866+q.y*.5,-q.y)-sz*.5);z+=smoothstep(.018,.0,k)*(1.-f)*f*4.;}s+=hsv(r+T*.1,.5,1.)*z*G5*1.3;}return s;}`,
      over: `vec4 over(vec2 u,vec4 r){if(G2>0.){vec2 e=normalize(vec2(.9,-.42));float x=dot(u,e),y=dot(u,vec2(-e.y,e.x));if(x>.3){float w=.05+(x-.3)*.34,k=y/w;float b=smoothstep(1.,.85,abs(k))*smoothstep(.3,.6,x)*smoothstep(1.4,.6,x);r.rgb+=hsv(.78-.39*(k+1.),.85,1.)*b*G2*(.55+.25*G4)*(1.-r.a*.8);}vec2 i=normalize(vec2(-L.x,-L.y));float xi=dot(u,-i),yi=abs(dot(u,vec2(-i.y,i.x)));r.rgb+=vec3(1.,1.,1.05)*smoothstep(.022,.0,yi)*smoothstep(.25,.5,xi)*smoothstep(1.4,.7,xi)*.7*G2*(1.-r.a);}return r;}` },
    cx_prism: { slot: 'ast', sf: '.8', br: '1.3', fn: `
float dia(vec3 p,float s){p/=s;vec2 q=pr(p.xz,8.);float d=dot(vec2(q.x,p.y),vec2(.62,.78))-.55;d=max(d,dot(vec2(q.x,-p.y),vec2(.80,.60))-.56);d=max(d,p.y-.33);vec2 h=pr(p.xz*ro(.3927),8.);d=max(d,dot(vec2(h.x,p.y),vec2(.80,.60))-.62);d=max(d,dot(vec2(h.x,-p.y),vec2(.87,.50))-.63);d=max(d,q.x-.72);return d*s;}
vec3 dq(vec3 p){vec3 q=Q*p;q.xz*=ro(T*.4);q.yz*=ro(.0);return q;}`,
      map: `vec2 map(vec3 p){vec2 r=vec2(9,20);vec3 t=p;t.yz*=ro(-.30);vec3 q=dq(t);float k=mix(1.08,mix(.98,mix(.80,.56,G5),G3),G2);vec3 c=vec3(0,.22+.05*G4*sin(T*1.4),0);float d=dia(q-c,k);
 float ro_=rock(q-c+vec3(0,.34,0),.62*k,2.);if(G2<.99)A(r,max(ro_+G2*.5,-(q.y-.08-c.y)*.6-.35),21.);A(r,d,20.);
 if(G3>.01&&G5<.99)for(int i=0;i<3;i++){float f=float(i),a=f*2.094+.6;vec3 b=q-vec3(cos(a)*.66,-.18-.05*f,sin(a)*.66)*G3;b.xz*=ro(a);b.xy*=ro(.5);A(r,dia(b,(.42-.05*f)*G3*(1.-G5)),22.);}
 if(G5>.01){vec3 w=p;float fl=.30+.34*sin(T*1.7);w.x=abs(w.x)-.10;w.xz*=ro(fl);for(int i=0;i<2;i++){float f=float(i);vec3 e=w-vec3(0,.06-.16*f,-.02);e.xy*=ro(mix(1.02,2.18,f));float l=mix(1.12,.86,f)*G5;float y=sat(e.y/l),wd=mix(.34,.29,f)*sin(pow(y,.72)*PI)*(1.+.05*sin(y*28.));A(r,bx(e-vec3(0,l*.5,0),vec3(max(wd,.01),l*.5,.012),.006)*.6,23.+f);}}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5||m>21.5&&m<22.5){M=Mt(vec3(.6),0.,.02,vec3(0),1.,vec3(.86,.93,1.));if(m>21.5)M.tc=vec3(1.,.62,.92);M.e=hsv(dot(n,vec3(.9,1.7,.6))+T*.08,.7,1.)*.16*(1.+H*2.);M.tc=mix(vec3(.55,.55,.62),M.tc,G2);}
 else if(m<21.5)M=Mt(vec3(.13,.12,.14),0.,.6,vec3(0),0.,vec3(1));
 else{float v=abs(fract(atan(p.y+.05,abs(p.x)-.02)*4.6)-.5);float e=smoothstep(.05,.0,v);float d=length(p.xy);M=Mt(mix(vec3(.10,.25,.6),vec3(.6,.16,.6),sat(d*1.1-.2)),.4,.12,vec3(0),.0,vec3(1));M.e=hsv(d*.75-T*.12+.5,.65,1.)*(.28+.5*e+.55*smoothstep(.08,.0,abs(fract(d*5.)-.5)));}}`,
      inner: `vec3 inner(vec3 p,vec3 d){vec3 g=vec3(0);vec3 r=reflect(d,normalize(p+.001));for(int i=0;i<3;i++){float f=float(i);vec3 ce=floor(r*(2.3+f)+f*3.7+vec3(T*.12));float k=pow(h3(ce+f*5.),5.);g+=hsv(h3(ce+9.),.6,1.)*k*1.1;}g+=vec3(1.4,1.2,1.7)*exp(-dot(p.xy-vec2(0,.1),p.xy-vec2(0,.1))*24.)*G2*.7;return g;}`,
      over: `vec4 over(vec2 u,vec4 r){r.rgb+=stars4(u-vec2(-.22,.34),.26)*(.35+.65*pow(sat(sin(T*1.3)),8.));if(G4>0.)r.rgb+=motes(u,9.*G4,.22,hsv(u.x*.4+u.y*.3+T*.05,.6,1.))*(1.-r.a*.5);return r;}` },
    cg_m1: { slot: 'ast', sf: '.8', br: '1.3', fn: `vec3 lq(vec3 p){vec3 q=Q*p;q.xz*=ro(T*.15);return q;}`,
      map: `vec2 map(vec3 p){vec3 q=lq(p);float k=mix(.80,mix(.74,.60,G4),G2);vec2 r=vec2(9,20);float d=U(sph(q,k),gemr(q,k*.98,3.),.02);d=max(sph(q,k),gemr(q,k*.93,3.));d+=G3*.010*smoothstep(.03,.0,min(abs(fract(q.y*4.)-.5),.5)*.25);A(r,d*.85,20.);
 if(G2>.01){vec3 b=q;b.xy*=ro(.5);A(r,max(ring(b,k+.0,.035,.030*G2),-.2),1.);vec3 n=p-vec3(0,0,k+.10);float a=atan(L.y,L.x);n.xy*=ro(a-1.57);n.y=abs(n.y);A(r,(max(n.x>0.?n.x+n.y*.17-.055:-n.x+n.y*.17-.055,abs(n.z)-.014))*.8+(1.-G2),2.);A(r,cyl(n.xzy,.04*G2,.03),1.);}
 if(G4>.01){vec3 b=p;b.xy*=ro(.45);b.yz*=ro(1.25+.2*sin(T*.4));b.xz*=ro(T*.5);float g1=ring(b,.92,.014,.055*G4);g1+=.008*step(.5,fract(atan(b.z,b.x)*11.46));A(r,g1,1.);vec3 c=p;c.xy*=ro(-.7);c.yz*=ro(1.0+.2*sin(T*.3));c.xz*=ro(-T*.4);A(r,ring(c,.80,.012,.04*G4),4.);A(r,sph(c-vec3(.80,0,0),.05*G4),1.);}
 if(G5>.01){vec3 b=p;b.yz*=ro(1.57);A(r,ring(b,1.06,.016,.05*G5),1.);vec3 c=b;c.xz=pr(b.xz*ro(T*.1),24.);A(r,bx(c-vec3(1.12,0,0),vec3(.035,.012,.010)*G5,.004),1.);for(int i=0;i<2;i++){float f=float(i)*2.-1.;vec3 g=b-vec3(f*.84,.0,-f*.84);g.xz*=ro(T*.6*f);A(r,gear(g,.21*G5,.04,10.),4.);}}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=lq(p);float f=fb(q*3.);M=Mt(mix(vec3(.012,.03,.20),vec3(.03,.13,.55),f),0.,.10,vec3(0),0.,vec3(1));float fl=smoothstep(.70,.78,ns(q*21.))*smoothstep(.45,.55,ns(q*5.+2.));float v=smoothstep(.022,.0,abs(fb2(q*2.4+1.)-.5))*(.5+.5*G2);float w=sat(fl+v);M.c=mix(M.c,vec3(1.,.72,.3),w);M.me=w;M.ro=mix(.1,.24,w);M.c=mix(M.c,vec3(.75,.8,.9),smoothstep(.72,.8,fb(q*3.6+5.))*.35);
 if(G3>0.){float s=0.;for(int i=0;i<9;i++){float g=float(i),y=1.-2.*(g+.5)/9.,z=sqrt(1.-y*y),a=g*2.4;vec3 e=vec3(z*cos(a),y,z*sin(a));float d=distance(normalize(q),e);s+=smoothstep(.045,.0,d)*(1.5+sin(T*2.+g))*2.;float g2=g+1.,y2=1.-2.*(mod(g2,9.)+.5)/9.,z2=sqrt(1.-y2*y2),a2=mod(g2,9.)*2.4;vec3 e2=vec3(z2*cos(a2),y2,z2*sin(a2)),pa=normalize(q)-e,ba=e2-e;float h=sat(dot(pa,ba)/dot(ba,ba));s+=smoothstep(.012,.0,length(pa-ba*h))*.8*step(length(ba),1.4);}M.e=vec3(.55,.8,1.5)*s*G3*(1.+H*2.);}}` },
    my_core: { lit: [0.7, 0.35, 1.6], slot: 'ast', face: 1, sf: '.75', br: '1.25', map: `vec2 map(vec3 p){p.xy*=ro(T*.12+BK);p.xz*=ro(.3*sin(T*.4));vec2 r=vec2(9,20);float n=mix(1.,3.,step(.01,G2));float op=.04+.10*G2+.05*G3+.12*G5+.06*sin(T*1.3)*G2-.12*H;
 if(G2<.01){float d=rock(p,.78,4.);d=max(d,-(bx(p-vec3(.12,.2,.35),vec3(.035,.7,.6),.03)));A(r,d,20.);}
 else{float cnt=mix(2.,3.,step(.01,G3));float w=PI/cnt;vec2 q=p.xy;q=pr(q*ro(1.57),cnt);vec3 b=vec3(q.x-op,q.y,p.z);float d=9.;vec3 a0=b;a0.z=abs(a0.z);d=ell(b-vec3(.72,0,0),vec3(.20,.40,.34));vec3 y1=vec3(a0.x,abs(b.y),a0.z);d=U(d,cap(y1,vec3(.70,.24,.0),vec3(.56,.52,.10),.17,.10),.09);d=U(d,cap(y1,vec3(.56,.52,.10),vec3(.27,.44,.16),.10,.012),.05);d=U(d,cap(y1,vec3(.72,.0,.22),vec3(.52,.06,.46),.15,.09),.09);d=U(d,cap(y1,vec3(.52,.06,.46),vec3(.26,.03,.42),.09,.01),.05);d=max(d,gemr(b-vec3(.5,0,0),.74,2.));d+=(fb(vec3(b)*5.+pid(p.xy*ro(1.57),cnt)*3.)-.45)*.06;A(r,d*.8,20.);A(r,max(abs(b.y)-.016,d-.012)*.8,21.);}
 float k=sph(p,mix(.12,.24,G5)+.02*sin(T*3.)+.05*H);A(r,k,22.);glow(k,mix(vec3(.55,.2,1.),vec3(.8,.6,1.),G5),.02+.03*G2+.03*G5);
 if(G3>.01){vec3 t=p;t.yz*=ro(T*.9);t.xz*=ro(T*1.3);float a=atan(t.z,t.x);vec3 kq=vec3(length(t.xz)-.33,t.y,0);kq.xy*=ro(a*1.5+T);kq.x=abs(kq.x)-.055;A(r,(length(kq.xy)-.014*G3)*.6,23.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){float f=fb(p*6.);M=Mt(mix(vec3(.02,.016,.035),vec3(.10,.07,.17),f),.3,.32,vec3(0),0.,vec3(1));M.e=vec3(.45,.10,1.2)*exp(-max(0.,length(p)-.45)*5.)*.7+vec3(.6,.2,1.6)*smoothstep(.02,.0,abs(fb2(p*4.+2.)-.5))*(.3+.5*G4);}else if(m<21.5)M=Mt(vec3(.3,.1,.6),0.,.3,vec3(.9,.45,2.2)*(.6+.4*sin(T*3.+length(p)*9.)),0.,vec3(1));else M.e=m<22.5?vec3(2.6,2.2,3.6):vec3(1.3,.8,2.6);if(m>21.5)M.c=vec3(0);}`,
      over: `vec4 over(vec2 u,vec4 r){float d=length(u);if(G2>0.){float s=0.;for(int i=0;i<6;i++){float f=float(i),a=f*1.047+T*.12;vec2 e=vec2(cos(a),sin(a));float x=dot(u,e),y=dot(u,vec2(-e.y,e.x))+.05*sin(x*9.-T*5.+f*2.);s+=smoothstep(.018,.0,abs(y))*step(0.,x)*smoothstep(.62,.4,x);}r.rgb+=vec3(.7,.4,1.5)*s*G2*.6;}
 if(G4>0.){vec2 e=vec2(cos(T*.7),sin(T*.7));float x=dot(u,e),y=dot(u,vec2(-e.y,e.x))+.05*sin(x*6.-T*6.)*smoothstep(.3,1.3,x);r.rgb+=vec3(.8,.5,1.7)*(smoothstep(.022,.0,abs(y))+.25*smoothstep(.10,.0,abs(y)))*step(.3,x)*smoothstep(1.35,1.,x)*G4;}
 if(G5>0.){float t=RT;float k=t<1.4?t/1.4:0.;r.rgb+=vec3(.9,.7,1.6)*smoothstep(.05,.0,abs(d-1.3*(1.-k)))*step(.01,k);r.rgb+=stars4(u,.7)*vec3(.9,.75,1.4)*G5*.8;}return r;}` },
    my_geode: { lit: [0.15, 1.1, 0.8], slot: 'ast', sf: '.7', br: '1.25', steps: 96, fn: `vec3 gq(vec3 p){vec3 q=p;q.xz*=ro(.35*sin(T*.35));q.yz*=ro(-.12);return q;}`, face: 1,
      map: `vec2 map(vec3 p){vec3 q=gq(p);vec2 r=vec2(9,20);float op=mix(.34,mix(.50,.62,G4),G2);vec3 z=q;z.x=abs(z.x);float sp=G5*.26;float d;vec3 c=q;if(G5>.01){c.x=abs(q.x)-sp;}d=gemr(G5>.01?vec3(c.x*sign(q.x),q.yz):q,.82,5.)+(fb(q*4.)-.45)*.10+(ns(q*15.)-.5)*.02;float hol=length((q-vec3(0,0,.70))*vec3(1.,.95,.62))-(op+.05)*mix(1.,1.15,G5);d=X(d,-hol,.05);if(G5>.01)d=max(d,-(abs(q.x)-.10));A(r,d*.8,20.);
 float n=mix(8.,16.,G2);
 for(int i=0;i<16;i++){float f=float(i);if(f>=n)break;float a=f*2.39996,rr=sqrt((f+.7)/16.)*op*1.02;vec3 b=vec3(cos(a)*rr,sin(a)*rr*.95,.72-sqrt(max(.0,(op+.05)*(op+.05)-rr*rr))/.62);vec3 e=normalize(vec3(-b.xy*.9,.75+.3*h1(f)));vec3 x=q-b;vec3 s=normalize(cross(e,vec3(.3,1.,.2))),t=cross(s,e);vec3 k=vec3(dot(x,s),dot(x,e),dot(x,t));float gr=(.24+.20*h1(f+3.))*(.75+.25*G3+.25*H);A(r,xtal(k,.055+.035*h1(f+5.),gr)*.9,21.);}
 if(G3>.01){vec3 b=q-vec3(-.08,-.42,.14);float co=cap(b,vec3(0),vec3(.06,.34,.06)*G3,.05,.03);co=U(co,cap(b,vec3(.04,.18,.03),vec3(.24,.40,.12)*G3,.035,.015),.03);co=U(co,cap(b,vec3(.03,.13,.03),vec3(-.20,.36,.14)*G3,.035,.015),.03);A(r,co,22.);}
 if(G4>.01)for(int i=0;i<4;i++){float f=float(i),a=f*1.571+T*.3;vec3 b=p-vec3(cos(a)*.98,.38+.10*sin(T+f)+.12*f*.5,sin(a)*.5+.1);b.y+=0.;A(r,oct(b*vec3(1.6,.8,1.6),.14*G4)*.6,21.);}
 if(G5>.01){vec3 b=q;b.x=abs(b.x);for(int i=0;i<3;i++){float f=float(i);vec3 e=vec3(b.x-(.05+.15*f),q.y+.55,q.z-.10+.10*f);A(r,xtal(e,.075,(1.30-.30*f)*G5)*.9,21.);}}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 q=gq(p);if(m<20.5){float dp=length((q-vec3(0,0,.70))*vec3(1.,.95,.62))-mix(.34,mix(.50,.62,G4),G2)+.60-.05;float f=fb(q*7.);M=Mt(mix(vec3(.12,.11,.12),vec3(.32,.28,.27),f),0.,.85,vec3(0),0.,vec3(1));float in_=smoothstep(.70,.60,dp);float bd=smoothstep(.12,.0,abs(dp-.62));M.c=mix(M.c,vec3(.75,.85,.8),bd*.5);M.c=mix(M.c,vec3(.02,.20,.16),in_*.8);M.e=vec3(.03,.55,.40)*in_*(.35+.2*sin(T*1.5));}
 else if(m<21.5){float w=smoothstep(.25,.0,abs(fract(q.x*.6-T*.16)-.5)-.0);M=Mt(vec3(.05,.55,.42),0.,.05,vec3(.02,.60,.42)*(.30+.45*H)+vec3(.3,1.4,1.05)*pow(sat(sin(q.x*3.+q.y*5.-T*1.6)),18.)*(.3+G5),.65,vec3(.32,1.,.80));}
 else M=Mt(vec3(.75,.95,.85),0.,.35,vec3(.05,.35,.25),0.,vec3(1));}`,
      inner: `vec3 inner(vec3 p,vec3 d){return vec3(.05,.55,.40)*.35;}`,
      over: `vec4 over(vec2 u,vec4 r){if(G4>0.)r.rgb+=motes(u,8.*G4,.2,vec3(.25,1.2,.85));r.rgb+=vec3(.02,.30,.22)*exp(-dot(u,u)*4.)*.5*(1.-r.a);return r;}` },
    my_heart: { lit: [0.7, 0.7, 1.0], slot: 'ast', face: 1, win: [0, 0, 1.4, 1.4], sf: '.8', br: '1.3', fn: `vec3 hq(vec3 p){vec3 q=p;q.xz*=ro(T*.4+BK*2.);return q;}`,
      map: `vec2 map(vec3 p){vec3 q=hq(p);vec2 r=vec2(9,20);vec2 h=pr(q.xz,6.);float y=q.y;float d=dot(vec2(h.x,y),normalize(vec2(1.,.62)))-.46;d=max(d,dot(vec2(h.x,-y),normalize(vec2(1.,.53)))-.46);d=max(d,h.x-.50);d+=(ns(q*7.)-.5)*.02;A(r,d,20.);
 if(G2>.01){for(int i=0;i<4;i++){float f=float(i),a=f*1.571+.4;vec3 b=q-vec3(cos(a)*.18,.40,sin(a)*.18);b.xz*=ro(-a);b.xy*=ro(.42);A(r,xtal(b,.07,(.40+.16*h1(f))*G2),20.);}}
 if(G3>.01){vec3 b=p;b.x=abs(b.x);for(int i=0;i<2;i++){float f=float(i);vec3 e=b-vec3(.34,-.42+.10*f,-.10*f);e.xy*=ro(.30+.42*f);float l=(1.22-.18*f)*G3;float yy=sat(e.y/l);A(r,bx(e-vec3(0,l*.5,0),vec3(.14*(1.-yy)*(.5+yy*2.)+.006,l*.5,.035*(1.1-yy)),.004)*.6,21.);}}
 if(G5>.01){vec3 b=p-vec3(0,-.52,0);b.x=abs(b.x);vec3 e=b;e.xy*=ro(-.30);A(r,bx(e-vec3(.10,-.24,0),vec3(.09*(1.-sat(-e.y*1.6)),.30,.05),.01)*.6+(1.-G5),21.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){M=Mt(vec3(.6,.85,1.),0.,.05,vec3(0),1.,vec3(.55,.86,1.));float fr=fb(p*9.);M.e=vec3(.12,.30,.5)*smoothstep(.55,.75,fr)*.5;if(m>20.5){M.gl=.8;M.e+=vec3(.05,.22,.45)*.6;}}`,
      inner: `vec3 inner(vec3 p,vec3 d){vec2 q=p.xy+d.xy*.35-vec2(0,-.08);q*=ro(.15*sin(T*2.));float s=sat((q.y+.24)/(.62+.25*V));float x=(q.x+(ns(vec3(q.y*7.-T*4.,1.,2.))-.5)*.16*s)/(.20*(1.-s*.85)+.01);float f=exp(-x*x*1.4)*smoothstep(-.34,-.10,q.y)*pow(1.-s,.8);f*=.75+.5*ns(vec3(q.x*12.,q.y*9.-T*7.,3.));vec3 c=mix(vec3(1.6,.28,.02),vec3(2.6,1.35,.3),sat(f*1.5-.4))*f*1.7;c=mix(c,c.zyx*vec3(.6,.8,1.)+c*.6,.45*G5);float v=smoothstep(.03,.0,abs(q.x+.13*sin(q.y*9.)-.05))*G2;c+=vec3(.2,.55,.9)*v*.5;return c;}`,
      over: `vec4 over(vec2 u,vec4 r){float k=1.-r.a*.75;if(G4>0.){for(int i=0;i<2;i++){float f=float(i)*2.-1.;float y=u.y-.35;if(y>0.){float x=u.x-f*(.10+.42*y+.10*sin(y*6.-T*4.)*y);float w=.05+.13*y;float n=ns(vec3(x*14.,y*7.-T*5.,f));vec3 c=f<0.?vec3(1.6,.5,.08):vec3(.25,.7,1.5);r.rgb+=c*exp(-x*x/(w*w))*smoothstep(0.,.15,y)*smoothstep(.78,.15,y)*(.3+n)*G4*k*.9;}}}
 else{float y=u.y-.4;if(y>0.){float w=.10+.10*y;r.rgb+=vec3(.35,.7,1.3)*exp(-u.x*u.x/(w*w))*smoothstep(.70,.0,y)*(.2+.7*ns(vec3(u.x*9.,y*7.-T*4.,1.)))*k*(.35+.4*V);}}
 r.rgb+=motes(u,3.+5.*G4+4.*H,.3,vec3(.5,.85,1.3))*k;float dr=fract(T*.5);vec2 q=u-vec2(.02,-.66-.55*dr*dr);r.rgb+=vec3(.5,.9,1.4)*exp(-dot(q*vec2(1.5,.8),q)*1700.)*(1.-dr)*G2;return r;}` },
    my_twin: { lit: [1.2, 1.0, 1.1], slot: 'ast', face: 1, scene: `
vec3 sun(vec2 q,float r,vec3 a,vec3 b,float sd,out float al,float st){float d=length(q);al=0.;vec3 c=vec3(0);if(d<r){vec3 n=vec3(q,sqrt(r*r-d*d))/r;vec3 m=n;m.xz*=ro(T*.35+sd);float f=fb(m*4.5+vec3(0,0,T*.12)),g=ns(m*13.+T*.4);float k=sat(f*1.5-.25+.3*(g-.5));c=mix(b,a,k)*(1.1+.9*k);c*=mix(1.,.55,pow(1.-n.z,1.5));c+=a*pow(1.-n.z,3.)*.8;c*=1.-.6*smoothstep(.62,.7,ns(m*3.3+sd*3.))*smoothstep(.5,.6,f);al=smoothstep(r,r*.97,d);}float e=max(0.,d-r);float an=atan(q.y,q.x);float ray=.55+.8*ns(vec3(cos(an)*3.+sd,sin(an)*3.,T*.45-e*2.));c+=a*(exp(-e*11.)*.34*ray+exp(-e*4.5)*.045)*(1.-al)*smoothstep(1.35,.9,d);return c;}
vec4 scene(vec2 u){float sw=0.,tt=RT;float w=T*mix(.8,1.25,G4);float D=mix(.62,mix(.50,.40,G4),G2),tl=mix(.34,.22,G4);vec2 e=vec2(cos(w),sin(w)*tl);e*=ro(.5);float z=sin(w);
 float ra=.46,rb=mix(.15,mix(.40,.44,G3),G2);vec2 pa=-e*D*mix(.35,1.,G2),pb=e*D;
 vec3 blA=vec3(.55,.85,1.9),blB=vec3(.05,.22,1.1),amA=vec3(2.,1.15,.35),amB=vec3(1.15,.20,.02);
 float a1,a2;vec2 ax=normalize(pb-pa),pe=vec2(-ax.y,ax.x);float st=.18*G4;vec2 qa=u-pa,qb=u-pb;qa-=ax*dot(qa,ax)*st*step(0.,dot(qa,ax));qb-=ax*dot(qb,ax)*st*step(dot(qb,ax),0.);
 vec3 ca=sun(qa,ra,blA,blB,0.,a1,0.),cb=sun(qb,rb,amA,amB,3.,a2,0.);
 vec3 c;float a;if(z<0.){c=ca+cb*(1.-a1);if(a1>.5)c=mix(ca,c,.0);}else c=cb+ca*(1.-a2);a=max(a1,a2);
 if(z>0.)c=mix(cb+ca*(1.-a2),c,1.);
 // bridge of fire
 if(G3>0.){float L1=length(pb-pa),x=dot(u-pa,ax)/L1,y=dot(u-pa,pe)-.16*sin(x*PI)*(1.+.3*sin(T));float k=smoothstep(.05,.3,x)*smoothstep(1.02,.8,x);float wd=.045+.05*G4;float f=exp(-y*y/(wd*wd))*k*(.5+1.*ns(vec3(x*8.-T*3.,y*14.,1.)));c+=mix(blA,amA,x)*f*G3*1.1*(1.-.5*a);}
 if(G5>0.){float tp=9.;for(int i=0;i<22;i++){float f=float(i)/22.*6.283;float f2=f+.2856;vec2 q=vec2(sin(f)*1.12,sin(f*2.)*.42)*ro(.5),q2=vec2(sin(f2)*1.12,sin(f2*2.)*.42)*ro(.5),pq=u-q,bq=q2-q;tp=min(tp,length(pq-bq*sat(dot(pq,bq)/dot(bq,bq))));}float an=atan(u.y,u.x);c+=mix(amA,blA,.5+.5*sin(an+T))*exp(-max(tp,0.)*24.)*(.12+.50*ns(vec3(u*7.,T*1.4)))*G5*(1.-a);if(tt<.9)c+=vec3(1.8)*exp(-dot(u,u)*5.)*(1.-tt/.9);}
 c*=1.+.7*H;return vec4(c,a);}` },
    my_chrono: { slot: 'ast', face: 1, sf: '.75', br: '1.3', fn: `
float hand(vec3 p,float a,float l,float w){p.xy*=ro(-a);return max(bx(p-vec3(0,l*.42,0),vec3(w*(1.-.6*sat(p.y/l)),l*.58,.010),.004),-9.);}`,
      map: `vec2 map(vec3 p){p.xz*=ro(.40*sin(T*.4)+BK);p.yz*=ro(.12*sin(T*.3));vec2 r=vec2(9,20);float op=.13*G2+.10*G5+.03*sin(T*1.2)*G2+.08*H;vec3 e=normalize(vec3(.80,.60,0.));float sd=dot(p,e)-.02;float s=sign(sd+.0001);vec3 q=p-e*s*op;
 float d=rock(q,.84,7.);d=max(d,-(length(q.xy)-.52)*.9-9.*step(q.z,.10));d=max(d,-s*(dot(q,e)-.02));if(G5>.01){float R1=length(p.xy);}A(r,d,20.);
 // case and dial
 vec3 c=p-vec3(0,0,.26);A(r,max(abs(length(c.xy)-.50)-.035,abs(c.z)-.09),1.);A(r,max(length(c.xy)-.48,abs(c.z+.06)-.02),21.);
 vec2 t=pr(c.xy,12.);A(r,bx(vec3(t.x-.41,t.y,c.z+.03),vec3(.035,.011,.012),.004),2.);
 A(r,hand(c-vec3(0,0,.03),CK.x-H*3.,.26,.030),1.);A(r,hand(c-vec3(0,0,.055),CK.y-H*9.,.40,.020),1.);A(r,hand(c-vec3(0,0,.075),T*.1047*1.-H*5.,.42,.008),23.);A(r,cyl((c-vec3(0,0,.05)).xzy,.035,.05),1.);
 if(G2>.01){vec3 g=p.xzy-vec3(.72,.06,.52);g.xz*=ro(T*.5);A(r,gear(g,.26*G2,.035,12.),4.);vec3 g2=p.xzy-vec3(-.70,.06,-.56);g2.xz*=ro(-T*.5+.26);A(r,gear(g2,.30*G2,.035,14.),1.);}
 if(G3>.01){vec3 g=p.xzy-vec3(-.76,.02,.46);g.xz*=ro(T*.8);A(r,gear(g,.21*G3,.03,10.),2.);vec3 g2=p.xzy-vec3(.70,.02,-.56);g2.xz*=ro(-T*.35);A(r,gear(g2,.24*G3,.03,11.),4.);}
 if(G5>.01){vec3 b=p;b.yz*=ro(1.25);b.xz*=ro(T*.25);float a=atan(b.z,b.x);float id=floor(a*1.9099+.5);float an=id/1.9099;vec3 k=b-vec3(cos(an)*1.04,.06*sin(id*2.+T),sin(an)*1.04);A(r,rock(k,.13*G5*(.8+.4*h1(id+20.)),id)*.9,20.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){if(m<20.5){float f=fb(p*6.);M=Mt(mix(vec3(.05,.09,.14),vec3(.22,.30,.38),f),0.,.75,vec3(0),0.,vec3(1));M.e=vec3(.05,.7,.8)*smoothstep(.02,.0,abs(fb2(p*3.6+6.)-.5))*(.25+.5*G4);}
 else if(m<21.5){float d=length(p.xy);M=Mt(vec3(.012,.022,.05),.0,.12,vec3(0),0.,vec3(1));M.c+=vec3(.02,.05,.10)*step(.5,fract(d*26.))*.5;}else M=Mt(vec3(.6,.05,.03),0.,.2,vec3(1.2,.12,.05),0.,vec3(1));}`,
      over: `vec4 over(vec2 u,vec4 r){if(G4>0.){for(int i=1;i<3;i++){float f=float(i);float k=1.-r.a;vec2 q=u-vec2(.16*f*sin(T*.6),.10*f*cos(T*.5));float d=abs(length(q)-.82);r.rgb+=vec3(.12,.75,.9)*(smoothstep(.02,.0,d)+.25*smoothstep(.12,.0,d))*k*G4*(.55/f);}}if(G5>0.){float t=RT;if(t<1.6){float s=1.-t/1.6;vec2 q=u-vec2(.55,.45)-vec2(.7,.6)*s;r.rgb+=stars4(q,.35)*vec3(.5,1.2,1.4);}}return r;}` },
    my_pearl: { slot: 'ast', face: 1, sf: '.62', br: '1.3', map: `vec2 map(vec3 p){p.xy*=ro(BK+.06*sin(T*.5));vec2 r=vec2(9,20);float k=mix(.72,mix(.46,.36,G5),G2);vec3 c=p-vec3(0,.10*G2*(1.-G5),.05*G5);A(r,sph(c,k),20.);
 float op=.16*sin(T*.8)+.1*H;
 if(G2>.01&&G5<.99){for(int i=0;i<3;i++){float f=float(i);if(i==2&&G3<.01)break;vec3 q=p-vec3(0,-.52,0);float a=i==0?-.62-op*.5:i==1?.62+op*.5:0.;q.xy*=ro(a*G2);q.yz*=ro(i==2?-.75:.30);float l=(i==2?.92*G3:1.05*G2)*(1.-G5);float y=sat(q.y/max(l,.01));float x=q.x/(.46*sin(pow(y,.6)*PI*.86)+.02);float w=.46*sin(pow(y,.6)*PI*.86);q.z+=.42*(1.-x*x*.6)*sin(y*PI)*(i==2?-1.:-1.)*.55;q.z+=.012*cos(x*22.);A(r,bx(q-vec3(0,l*.5,0),vec3(max(w,.01),l*.5,.014),.010)*.6,21.);}}
 if(G5>.01){float cl=.5+.5*sin(min(RT*2.-1.57,4.71));cl=mix(1.,cl,step(RT,3.14));for(int j=0;j<2;j++){float g=float(j);vec3 q=p;q.xy*=ro(g*.3927);float id=pid(q.xy,8.);q.xy=pr(q.xy,8.);vec3 b=vec3(q.y,q.x-.20,p.z+.06+.10*g);b.yz*=ro(mix(1.25,.38+.28*(1.-g),cl)+.05*sin(T*1.4+id));A(r,leaf(b,(.86-.18*(1.-g))*G5,.21,.012,-.14),22.);}}
 if(G3>.01)for(int i=0;i<4;i++){float f=float(i),a=T*(.8+.15*f)+f*1.57;vec3 o=vec3(cos(a)*(.92+.08*sin(f*3.)),.22*sin(a*2.+f)*.8,sin(a)*.62);A(r,sph(p-o,(.05+.025*h1(f))*G3),20.);}
 return r;}`,
      mt: `void mt(float m,vec3 p,vec3 n,inout Mt M){vec3 ir=hsv(dot(n,vec3(.55,.75,.35))*.75+.12*fb(p*2.5)+T*.02,.42,1.);float f=1.-sat(n.z);if(m<20.5){M=Mt(mix(vec3(.92,.86,.84),ir,.30+.25*f),.12,.10,ir*.07+vec3(.05)*H,0.,vec3(1));}else{float s=.5+.5*sin(length(p.xy+vec2(0,.52))*52.);M=Mt(mix(vec3(.80,.74,.80),ir,.62)*(.85+.15*s),.45,.14,ir*(.06+.10*pow(sat(sin(atan(p.y,p.x)*1.+length(p.xy)*4.-T*1.5)),6.)*(1.+G5)),0.,vec3(1));}}`,
      over: `vec4 over(vec2 u,vec4 r){r.rgb+=vec3(.5,.42,.6)*exp(-dot(u,u)*3.)*.16*(1.-r.a);if(G4>0.){float a=atan(u.y,u.x)-T*.8,d=length(u);float k=smoothstep(.10,.0,abs(fract((a+d*3.5)/6.2832*2.)-.5)*.5)*smoothstep(1.3,.8,d)*smoothstep(.5,.8,d);r.rgb+=hsv(d-T*.1,.4,1.)*k*.35*G4*(1.-r.a);}return r;}` }
  });
})();
