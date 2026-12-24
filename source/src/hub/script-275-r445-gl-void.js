// R445: Heart of the Void (sr_void), Mythic. A real black hole: every light ray is bent on its way past it.
// Stages 1 Singularity, 2 Event Horizon, 3 Accretion, 4 Reality Collapse, 5 Devourer of Worlds. Own day tiers T0 to T8.
(function (W) {
  'use strict';
  const G = W.hubGL; if (!G) return;
  G.add({ sr_void: { lit: [0.7, 0.35, 1.6], slot: 'ast', win: [0, 0, 1.5, 1.5], tiers: true, morph: 2600, map: `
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
vec2 map(vec3 p){return vec2(1);}
vec3 eo,ef,er,eu;
float hv(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// a place in space -> the picture; z = how far behind (-) or in front (+) of the hole it is
vec3 pj(vec3 p){vec3 q=p-eo;return vec3(vec2(dot(q,er),dot(q,eu))*3.35/dot(q,ef),dot(p,-ef));}
// each rock falls in on its own tilted path, which sinks into the disc
vec3 ob(float f,float a,float rr){float k=smoothstep(.7,1.7,rr)*(hv(vec2(f,6.))-.5)*1.7;vec3 p=vec3(cos(a),0.,sin(a))*rr;p.yz*=ro(k);return p;}
// the disc: gas on real orbits (inside faster). Two layers take turns, so it never winds up into mush
vec4 gas(vec3 q,float rr,float r1){float an=atan(q.z,q.x),s=0.;for(int j=0;j<2;j++){float f=fract(T/9.+float(j)*.5),w=1.-abs(2.*f-1.),a=an+(f*9.+float(j)*4.)*1.15/pow(rr,1.5);s+=w*(.62*ns(vec3(rr*9.+float(j)*7.,cos(a)*2.3*rr,sin(a)*2.3*rr))+.38*ns(vec3(rr*(17.+9.*G3),cos(a)*5.5*rr,sin(a)*5.5*rr)));}
 s=pow(s*1.62,3.6);float ed=smoothstep(.58,.68,rr)*smoothstep(r1,r1*.62,rr);float x=smoothstep(.62,1.55,rr);
 vec3 c=mix(vec3(1.,.90,1.),mix(vec3(.92,.34,1.),vec3(.20,.10,.95),smoothstep(.30,.9,x)),smoothstep(0.,.32,x));c=mix(c,mix(vec3(1.7,1.45,1.05),mix(vec3(1.6,.55,.55),vec3(.45,.16,1.25),smoothstep(.35,.9,x)),smoothstep(.02,.42,x)),max(t8,.35*G5));
 return vec4(c,sat(ed*(s*1.05+.10)));}
vec2 sg2(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return p-a-d*sat(dot(p-a,d)/max(dot(d,d),1e-5));}
vec3 dot2(vec2 e,float k,vec3 c){float d=dot(e,e);return c*(exp(-d*k)*1.6+.30*exp(-d*k*.10)+.5*exp(-abs(e.x)*sqrt(k)*1.3-abs(e.y)*sqrt(k)*6.)+.5*exp(-abs(e.y)*sqrt(k)*1.3-abs(e.x)*sqrt(k)*6.));}`, scene: `
vec4 form(vec2 u){
 float wake=1.-.88*clamp(1.-TR,0.,1.)*step(-.5,TR),r0=length(u);vec2 u0=u;vec3 add=vec3(0);
 // T5: gravity breathes, a slow ring runs outwards through space. T6: a hit sends a ripple across
 float bt=fract(T/3.4),bp=(r0-.35-bt*1.25)*8.;float beat=t5*(exp(-bt*bt*60.)+exp(-(1.-bt)*(1.-bt)*300.));u*=1.-t5*.075*exp(-bp*bp)*(1.-bt);add+=t5*vec3(.30,.20,.85)*exp(-bp*bp*2.)*(1.-bt)*.30*smoothstep(1.45,1.1,r0);
 if(t6>.01&&WV.x<2.6){vec2 w=vec2(cos(WV.y),-sin(WV.y))*.62,e=u-w;float d=length(e),h=(d-WV.x*1.15),k=t6*exp(-WV.x*1.1)*exp(-h*h*22.);u+=e/max(d,.05)*sin(h*24.)*k*.085;add+=vec3(.75,.60,1.5)*k*pow(.5+.5*cos(h*24.),4.)*.55*smoothstep(1.48,1.2,r0);}
 // 4: space is broken glass round the hole. Every splinter bends the light its own way
 float ce=9.,ceg=0.,cm=G4*smoothstep(.66,.84,r0)*smoothstep(1.44,.92,r0),cid=0.;vec2 uj=u;
 if(cm>.01){vec2 g=u0*3.7*pow(r0,-.62)+vec2(3.3,1.7),ig=floor(g),gf=g-ig;float d1=9.,d2=9.;vec2 n1=vec2(0),n2=vec2(0),o1=vec2(0),o2=vec2(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 k=vec2(float(i),float(j)),o=k+vec2(hv(ig+k),hv(ig+k+7.3))-gf;float d=dot(o,o);if(d<d1){d2=d1;o2=o1;n2=n1;d1=d;o1=o;n1=ig+k;}else if(d<d2){d2=d;o2=o;n2=ig+k;}}ceg=hv((n1+n2)*.5+2.7);
  ce=(d2-d1)*.5/max(length(o2-o1),.05);cid=hv(n1+3.1);float op=1.+.35*sin(T*.7+cid*6.);u+=(vec2(cid,hv(n1+5.7))-.5)*.20*cm*op*step(.22,hv(n1+1.9));}
 float zz=(2.18-.30*G2-.12*G3+.10*G5)*.84;u*=zz;uj*=zz;
 eo=vec3(0,.66+.07*sin(T*.3)-.30*G5,4.2);ef=normalize(-eo);er=normalize(cross(ef,vec3(0,1,0)));eu=cross(er,ef);float til=-.28-.22*V*sin(T)+.10*G5;u*=ro(til);uj*=ro(til);
 vec3 d=normalize(ef*3.35+er*u.x+eu*u.y),p=eo+d*1.35,v=d,c=vec3(0);float al=0.,rs=.34*(1.+.11*t3+.03*beat),mr=9.;vec3 hq=cross(p,v);float h2=dot(hq,hq);bool in_=false;
 float r1=mix(.80,mix(1.20,1.80,G3),G2),dn=G2*mix(1.,1.15,G5);
 for(int i=0;i<110;i++){float r=length(p);mr=min(mr,r);if(r<rs){in_=true;break;}if(r>2.9&&dot(p,v)>0.)break;float st=.068*max(.27,r);v+=-1.5*rs*h2*p/pow(r,5.)*st;vec3 np=p+v*st;
  if(p.y*np.y<0.){vec3 q=mix(p,np,p.y/(p.y-np.y));float rr=length(q.xz);if(rr>.58&&rr<r1){vec4 g=gas(q,rr,r1);float dop=pow(max(1.-.78*q.x/rr,.1),1.8),k=g.w*dn*(1.-al);c+=k*g.rgb*dop*(1.05+H*2.+1.25*t8+.7*beat)*wake;al+=k*.88;}}
  p=np;}
 vec3 sky=vec3(0);float open_=1.-al;
 // the ring of light that circles the hole before it escapes (T1 makes it sharp)
 float g0=abs(mr-1.5*rs);if(!in_)c+=vec3(.92,.82,1.15)*(exp(-g0*mix(24.,28.,t1))*(.75+.25*G4)*wake+t1*exp(-g0*70.)*1.5+.5*beat*exp(-g0*14.));
 // what lies behind: stars and a faint cloud, seen along the bent ray. Near the edge they are pulled into arcs
 if(!in_){vec3 n=normalize(v);float z=dot(n,ef);float m=smoothstep(1.30,.34,r0+.62*(ns(vec3(u0*2.1,T*.05+9.))-.5)),dz=smoothstep(.55,.95,z);if(z>.05){vec2 s=vec2(dot(n,er),dot(n,eu))/z;vec3 st=(strf(s+vec2(.13+T*.0012,.07),9.)*1.7+max(strf(s*1.3+vec2(3.1-T*.0008,1.7),17.)-.25,0.)*.9)*dz;float cl=pow(fb(vec3(s*3.4+vec2(2.,5.),T*.02)),2.)*2.2;sky+=(st*(1.+.7*t3)+mix(vec3(.050,.018,.17),vec3(.17,.03,.20),ns(vec3(s*2.6,4.)))*cl*.34*wake)*m;}
  float hz=exp(-max(0.,r0-.42)*3.4)*smoothstep(1.46,.75,r0);sky+=vec3(.19,.05,.52)*hz*(.12+.12*G2+.4*H+.35*beat+.25*t8)*wake;}
 c+=sky*open_*mix(.22,1.,wake);
 // 3: rocks spiral in, are stretched into glowing threads, and are gone
 if(G3>.01){for(int i=0;i<5;i++){float f=float(i),s=fract(T*.075+f*.2+.03*sin(f*5.)),sq=smoothstep(.30,.85,s);float sz=(.085+.045*hv(vec2(f,2.)))*(1.-.75*sq);vec3 hot=mix(vec3(.30,.22,.42),vec3(1.8,1.15,1.5),sq);
   if(sq<.6){float rr=mix(2.05,.60,pow(s,1.5)),a=-(f*2.1+3.6*s+2.2*s*s*s);vec3 P=ob(f,a,rr),k=pj(P);vec2 e=(u-k.xy);float l=length(e);if(l<.17&&!(in_&&k.z<0.)){float w=ns(vec3(e*26.,f*7.+T*.6));float b=sz*(.72+.55*w);if(l<b){vec3 n=normalize(vec3(e,sqrt(max(b*b-l*l,1e-5))));vec3 tc=normalize(vec3(-k.xy,.35));float sh=(sat(dot(n,tc))*1.5+.10)*(.45+.8*ns(vec3(e*60.,f)));float m=(1.-sq*1.6)*G3*smoothstep(0.,.06,s);c=mix(c,(vec3(.42,.36,.50)*sh*vec3(1.2,.8,1.5)+hot*pow(1.-n.z,2.)*.25)*wake,sat(m));al=max(al,sat(m));}}}
   if(sq>.02){vec3 k0=vec3(0);for(int j=0;j<12;j++){float sj=s-float(j)*.015*sq*(1.+float(j)*.05);float rr=mix(2.05,.60,pow(sj,1.5)),a=-(f*2.1+3.6*sj+2.2*sj*sj*sj);vec3 k=pj(ob(f,a,rr));vec3 q=k0;k0=k;if(j==0||in_&&k.z<0.)continue;vec2 e=sg2(u,q.xy,k.xy);c+=hot*exp(-dot(e,e)*mix(700.,2200.,sq))*sq*(1.-float(j)/12.)*.55*smoothstep(1.,.93,s)*G3*wake;}}}}
 // T2: dust falls in on long spirals
 if(t2>.01){for(int i=0;i<16;i++){float f=float(i),s=fract(T*(.10+.05*hv(vec2(f,4.)))+hv(vec2(f,8.))),rr=mix(1.95,.64,pow(s,1.4)),a=-(f*2.4+4.4*s*s+1.2*s);vec3 k=pj(vec3(cos(a)*rr,(hv(vec2(f,1.))-.5)*.5*(1.-s),sin(a)*rr));if(in_&&k.z<0.)continue;vec2 e=u-k.xy;c+=t2*mix(vec3(.75,.55,1.5),vec3(1.6,1.1,1.1),s)*(exp(-dot(e,e)*900.)*2.+.25*exp(-dot(e,e)*110.))*sin(PI*s);}}
 // the cracks themselves: bright edges, glints that run along them
 if(cm>.01){float eg=smoothstep(.30,.95,ceg);float k=smoothstep(.012+.014*eg,.0,ce)*(.02+1.3*eg*eg),gl2=pow(.5+.5*sin(T*1.3+cid*30.+r0*5.),6.);c+=cm*(vec3(.80,.62,1.5)*k*(.55+1.5*gl2)+vec3(.22,.12,.55)*exp(-ce*14.)*.10+vec3(.35,.26,.62)*pow(cid,6.)*.07)*mix(.35,1.,wake)*(1.-al*.55);}
 // 5: two jets from the poles, with a thread of light wound round each
 if(G5>.01){float y=abs(uj.y),sg=sign(uj.y),x=uj.x,w=.045+.075*max(y-.7,0.);float m=smoothstep(.66,.86,y)*smoothstep(2.35,1.25,y)*(in_?0.:1.)*G5;if(m>.01){float n=ns(vec3(x/w*.9,y*4.5-T*5.,sg*3.)),b=exp(-x*x/(w*w));float hx=x-w*1.15*sin(y*8.-T*6.);vec3 jc=mix(vec3(1.1,1.05,1.7),vec3(.42,.20,1.25),smoothstep(.8,1.9,y));c+=(jc*b*(.35+1.1*n)*(1.+.8*t8+H)+vec3(1.3,.8,1.6)*exp(-hx*hx*2600.)*.55+vec3(.25,.12,.8)*exp(-abs(x)*7.)*.20)*m*(sg<0.?1.-al*.8:1.)*wake;}
  // the rare show: a star comes too close, is pulled into a thread and swallowed
  if(RT<5.4){float s=RT/4.4;if(s<1.){vec3 h=vec3(0),k0=vec3(0);for(int j=0;j<18;j++){float sj=s-float(j)*.011*smoothstep(.25,.9,s)*1.4;if(sj<0.)break;float rr=mix(2.5,.60,sj*sj*(1.6-.6*sj)),a=-(2.6+3.2*sj*sj+2.4*sj*sj*sj*sj);vec3 k=pj(vec3(cos(a)*rr,.30*(1.-sj),sin(a)*rr)),q=j==0?k:k0;k0=k;if(in_&&k.z<0.)continue;vec2 e=sg2(u,q.xy,k.xy);float z=mix(200.,1300.,smoothstep(.35,1.,sj));h+=mix(vec3(2.2,1.5,.7),vec3(2.,1.1,1.3),sj)*(exp(-dot(e,e)*z)+.10*exp(-dot(e,e)*z*.12))*(1.-float(j)/18.)*mix(1.,.42,smoothstep(.3,.7,s));}c+=h*G5*smoothstep(0.,.08,s);}
   float fl=RT-4.3;if(fl>0.){float rr=(r0-.36-fl*1.05)*22.;c+=G5*(vec3(1.5,.95,1.8)*exp(-rr*rr)*(1.-fl/1.1)*.75+(in_?vec3(0):vec3(1.2,.9,1.6)*exp(-r0*r0*3.)*exp(-fl*4.)));}}}
 // T4: a small star on its own orbit. Behind the hole you see it twice, bent round both sides
 if(t4>.01){float a=T*.85;vec3 k=pj(vec3(cos(a)*1.55,sin(a)*.42,sin(a)*1.55));vec2 q=k.xy;float l=length(q);vec3 sc=vec3(1.7,1.35,.95);if(k.z<0.){float E=.80*sqrt(-k.z/1.6),b=.5*(l+sqrt(l*l+4.*E*E)),b2=b-l;vec2 dr=q/max(l,.02);if(!in_){vec2 e=u-dr*b;c+=t4*dot2(e,420.,sc)*(1.-.6*al);e=u+dr*b2;c+=t4*dot2(e,1000.,sc)*.55*(1.-.6*al);}}else c+=t4*dot2(u-q,420.,sc);}
 // T7: seven stars that can never leave
 if(t7>.01){for(int i=0;i<7;i++){float f=float(i),a=-T*1.25-f*.8976-.16*sin(f*2.3+T*.5);vec3 q=vec3(cos(a)*.80,0.,sin(a)*.80);q.xy*=ro(1.05);q.yz*=ro(.55);vec3 k=pj(q);float bk=smoothstep(.0,-.3,k.z);if(k.z<0.&&length(k.xy)<.72)k.xy=normalize(k.xy)*.72;if(in_&&k.z<0.)continue;c+=t7*dot2(u-k.xy,1300.,mix(vec3(.9,.95,1.7),vec3(1.7,1.3,.9),hv(vec2(f,3.))))*(1.-.45*bk)*1.15;}}
 // T8: the disc blazes, arcs of fire leave its edge
 if(t8>.01&&!in_){vec2 e=u*vec2(1.,2.1);float an=atan(e.y,e.x),rr=length(e);float n=fb(vec3(cos(an)*2.2,sin(an)*2.2,rr*1.6-T*.8));c+=t8*mix(vec3(1.5,.75,.55),vec3(.55,.20,1.4),smoothstep(1.1,2.1,rr))*pow(n*1.5,4.)*smoothstep(.8,1.1,rr)*smoothstep(2.4,1.3,rr)*.55*(1.-al)*max(G2,.35);}
 c+=add*(in_?.15:1.);
 float a=max(in_?1.:0.,al*G2);return vec4(c,max(a,sat(max(c.r,max(c.g,c.b)))));}
#undef S
vec4 scene(vec2 u){float fr=fract(S),sA=floor(S),sB=sA+1.;if(EX.z>0.){fr=EX.z;sA=floor(EX.w*.1+.01);sB=EX.w-10.*sA;}else if(fr<.004||fr>.996){Sg=floor(S+.5);return form(u);}
 // R450: the old form is swallowed into a point, and the new one unwinds out of it
 bool nw=fr>.5;Sg=nw?sB:sA;float e=nw?(1.-fr)*2.:fr*2.,k=e*e*(3.-2.*e),rr=length(u),shr=max(1.-k,.03);
 vec2 q=u*ro((nw?-1.:1.)*k*(1.6+5.*exp(-rr*2.2)))/shr;vec4 r=length(q)<1.6?form(q)*smoothstep(1.6,1.25,length(q)):vec4(0);
 float ring=exp(-pow((rr-1.18*shr)*20.,2.))*k*smoothstep(1.45,1.2,rr),pt=(exp(-rr*rr*160.)+.35*exp(-rr*rr*14.))*smoothstep(.55,1.,k);
 float an=atan(u.y,u.x),sg=nw?-1.:1.,wp=fb2(vec3(u*2.6,T*.4))-.5,ph=an*3.+sg*(rr*13.-e*9.)+wp*6.,grain=ns(vec3(cos(an+sg*rr*4.)*7.,sin(an+sg*rr*4.)*7.,rr*16.-T*2.));
 float arm=(pow(.5+.5*cos(ph),5.)*.75+pow(.5+.5*cos(ph*2.+1.7+wp*5.),14.)*.6)*(.10+1.7*grain*grain)*smoothstep(1.35,.20,rr+wp*.45)*smoothstep(.08,.34,rr)*smoothstep(.3,.9,k);
 r.rgb*=1.-.8*smoothstep(.20,.05,rr)*smoothstep(.55,.85,k)*(1.-smoothstep(.92,1.,k));pt*=.30+.70*smoothstep(.88,1.,k);
 r.rgb+=vec3(.75,.50,1.55)*ring*.9+vec3(.62,.36,1.40)*arm*.85+vec3(1.55,1.30,1.95)*pt*1.5;r.a=max(r.a,sat(ring*.8+pt+arm*.8));return r;}` } });

  const TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  // T8: the trail of bent light. Stars in its wake are pulled into arcs round the hole and fall towards it. No bands.
  // P = path, newest first: {x, y, a = age 0..1, nx, ny = sideways, s = distance}
  const COL = ['255,236,205', '214,190,255', '150,130,255', '255,150,205'];
  function trail(x, P, cx, cy, rr, now, al) {
    if (P.length < 2 || al < .01) return; const t = now / 1000, few = W.hubMotion && W.hubMotion.quality() ? 2 : 1, m0 = P[Math.min(P.length - 1, 10)], side = (P[0].x - m0.x) * (cy - m0.y) - (P[0].y - m0.y) * (cx - m0.x) < 0 ? -1 : 1; x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (let i = 0; i < P.length; i += 4) { const p = P[i], z = rr * (1.5 - .5 * p.a), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, z); g.addColorStop(0, 'rgba(130,80,255,' + (.15 * al * (1 - p.a) * p.k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(90,40,220,0)'); x.fillStyle = g; x.fillRect(p.x - z, p.y - z, z * 2, z * 2); }
    for (let i = 0; i < P.length; i += few) {
      const p = P[i], id = Math.round(p.s / (rr * .13)), life = Math.pow(1 - p.a, 1.2) * Math.min(1, p.a * 10) * p.k; if (life < .02) continue;
      for (let j = 0; j < 3; j++) {
        const h = rnd(id * 3.1 + j * 17), h2 = rnd(id * 7.7 + j * 5), sd = (h - .5) * 2, w = rr * (.25 + 1.25 * Math.sqrt(p.a)) * sd, pull = 1 - .10 * Math.sin(t * 1.3 + h * 9), X = p.x + p.nx * w, Y = p.y + p.ny * w, dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy) * pull; if (d < rr * .72) continue;
        const f = rr / d, len = cl(.10 + 1.25 * f * f + .12 * h2, .04, 1.5), fall = cl(.07 + .55 * f * f, .05, .62), an = Math.atan2(dy, dx), tw = .55 + .45 * Math.sin(t * 4 + h * 50);
        x.strokeStyle = 'rgba(' + COL[(h2 * 4) | 0] + ',' + cl(al * life * tw * (.7 + .9 * h2), 0, 1).toFixed(3) + ')'; x.lineWidth = Math.max(.6, rr * (.032 + .055 * h2 * h2)); x.beginPath(); for (let q = 0; q <= 7; q++) { const u = q / 7, r = d * (1 - fall * u * u), b = an + side * len * (u - .25); q ? x.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r) : x.moveTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); } x.stroke();   // it curves into the hole
      }
    }
    x.restore();
  }
  // the same tiers over the finished picture, for phones without 3D. z = size, v = eased tier
  function flat(x, v, z, t, o) {
    const on = n => cl(v - n + 1, 0, 1), R = z * .42, dot = (a, b, r, c, al) => { x.globalAlpha = al * .35; x.fillStyle = c; x.beginPath(); x.arc(a, b, r * 2.4, 0, TAU); x.fill(); x.globalAlpha = al; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }, ring = (r, w, c, al) => { x.globalAlpha = al; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
    x.globalCompositeOperation = 'lighter';
    if (on(1)) ring(R * 1.02, Math.max(.8, z * .022), '#efe4ff', on(1) * .85);
    if (on(2)) for (let i = 0; i < 14; i++) { const s = (t * (.10 + .05 * rnd(i)) + rnd(i + 40)) % 1, q = z * (1.35 - .9 * Math.pow(s, 1.4)), a = i * 2.4 + 4.4 * s * s; dot(Math.cos(a) * q, Math.sin(a) * q * .5, Math.max(.5, z * .016), '#cdb4ff', on(2) * Math.sin(Math.PI * s)); }
    if (on(3)) for (let i = 0; i < 10; i++) { const h = rnd(i + 7), q = z * (.62 + .5 * h), a = i * .63 + t * .05; x.globalAlpha = on(3) * .5; x.strokeStyle = i % 3 ? '#b9a5ff' : '#ffe6c4'; x.lineWidth = Math.max(.5, z * .014); x.beginPath(); x.arc(0, 0, q, a, a + .22 + .25 * (1 - h)); x.stroke(); }
    if (on(4)) { const a = t * .85, d = Math.sin(a); if (d > -.2) dot(Math.cos(a) * z * 1.0, d * z * .28, Math.max(.8, z * .05), '#ffe2b0', on(4)); }
    if (on(5)) { const b = t / 3.4 % 1; ring(z * (.42 + .85 * b), z * .035, '#8a6cff', on(5) * .6 * (1 - b)); }
    if (on(6) && o.wv > 0 && o.wv < 2.4) { const a = -(o.wa || 0); x.save(); x.translate(Math.cos(a) * z * .6, -Math.sin(a) * z * .6); for (let i = 0; i < 3; i++) { const r = z * (o.wv * 1.1 - i * .16); if (r > 0) ring(r, z * .03, '#d9c8ff', on(6) * (1 - o.wv / 2.4) * (.7 - i * .2)); } x.restore(); }
    if (on(7)) for (let i = 0; i < 7; i++) { const a = t * 1.25 + i * .8976, c = Math.cos(a) * z * .56, s = Math.sin(a) * z * .30; dot(c * .5 - s * .87, c * .87 + s * .5, Math.max(.7, z * .026), i % 2 ? '#dfe4ff' : '#ffe2b8', on(7) * (.7 + .3 * Math.sin(t * 3 + i))); }
    if (on(8)) { const g = x.createRadialGradient(0, 0, R, 0, 0, z * 1.35); g.addColorStop(0, 'rgba(255,200,140,.55)'); g.addColorStop(.35, 'rgba(190,80,255,.28)'); g.addColorStop(1, 'rgba(90,40,255,0)'); x.globalAlpha = on(8) * (.8 + .2 * Math.sin(t * 2)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, z * 1.35, 0, TAU); x.arc(0, 0, R, 0, TAU, true); x.fill(); }
  }
  const world = () => W.hubTierOwn && W.hubTierOwn.sr_world;
  W.hubTierOwn = Object.assign(W.hubTierOwn || {}, { sr_void: {
    names: ['Silence', 'Ring of light', 'Infall', 'Deep pull', 'Captured sun', 'Gravity pulse', 'Torn space', 'Seven prisoners', 'Blazing disc'],
    text: ['almost invisible, only the bent stars give it away', 'a thin sharp ring of light', 'dust falls in on long spirals', 'a stronger pull: the stars bend further', 'a small star circles it, and shows twice when it is behind', 'gravity breathes: a slow ring runs out through space', 'every hit sends a ripple through space', 'seven stars circle it and can never leave', 'the disc blazes white and gold, with a trail of bent starlight'],
    glow: [150, 100, 255],
    note: (T, s) => T === 8 && s === 1 ? 'There is no disc yet: the fire is a thin crown.' : T === 6 && s > 3 ? 'The splinters of space shake too.' : T === 2 && s > 2 ? 'The dust joins the falling rocks.' : T === 8 && s === 5 ? 'The jets burn brighter.' : '',
    draw(I, x, o, now) {
      const T = o.T | 0, rr = o.rr; if (I.oT == null) I.oT = T >= 8 ? 1 : 0; const dt = Math.min(.1, (now - (I.oL || now)) / 1000); I.oL = now; I.oT += ((T >= 8 ? 1 : 0) - I.oT) * Math.min(1, dt * 2.5);
      I.S = I.S.filter(s => now - s.t0 < 3000); if (I.up && now - I.up.t0 > 1200) I.up = null;
      if (I.demo && T >= 6 && now - (I.oW || 0) > 5000) { I.oW = now; I.S.push({ x: o.cx, y: o.cy, t0: now, d: 1100, a: -2.5 }); }   // the shop shows the ripple by itself
      if (I.demo) { if (I.oT > .01) { const P = [], n = 46, v = rr * .13; for (let i = 0; i < n; i++) { const u = i / n, d = rr * .7 + i * v, a = -.42 + .30 * Math.sin(u * 3 + now / 1700); P.push({ x: o.cx - Math.cos(a) * d, y: o.cy - Math.sin(a) * d * .8, s: Math.round(now / 1000 * 9 - i) * v, a: .12 + u * .86, nx: -.18, ny: -.98, k: Math.min(1, u * 5) }); } trail(x, P, o.cx, o.cy, rr, now, I.oT * .9); } return; }
      const w = world(); if (!w) return; const H = w.path(I, o, now); if (I.oT > .01) trail(x, H, o.cx, o.cy, rr, now, I.oT * (o.vis == null ? 1 : o.vis));
    }, flat, trail
  } });
  // ---- R446: what the hole does to the things round it (called by the live drawing in script-146 while this look is worn)
  const D = document, ID = 'sr_void', cfg = () => { try { return JSON.parse(localStorage.getItem('hub_r126_cfg') || '{}') || {}; } catch (e) { return {}; } };
  // the big moon's own canvas, with its place in this window
  function moon() {
    try { const h = D.getElementById('r191MoonCv'); if (D.documentElement.classList.contains('r191') && h) { const b = h.getBoundingClientRect(); return b.width ? { c: h, x: b.left, y: b.top, w: b.width, h: b.height } : null; }
      const f = D.getElementById('fDay'), a = f.getBoundingClientRect(), c = f.contentDocument.getElementById('moonCv'), b = c.getBoundingClientRect(); return a.width && b.width ? { c, x: a.left + b.left, y: a.top + b.top, w: b.width, h: b.height } : null; } catch (e) { return null; }
  }
  // the edge of the moon is pulled towards the hole: thin rings, each one shows the moon from a little further out
  function lens(x, X, Y, R, k, q, m) {
    q = q || (W.hubR269a && W.hubR269a.disc && W.hubR269a.disc()); if (!q || Math.abs(Math.hypot(X - q.x, Y - q.y) - q.R) > R * 2.3) return false; m = m || moon(); if (!m || !m.c.width) return false;
    const N = 16, a0 = .5 * R, a1 = 2.1 * R; x.save(); x.globalAlpha *= k;
    for (let i = 0; i < N; i++) { const r0 = a0 + (a1 - a0) * i / N, r1 = a0 + (a1 - a0) * (i + 1) / N + .5, r = (r0 + r1) / 2, f = 1 - (r - a0) / (a1 - a0), z = r / (r + .85 * R * f * f);
      x.save(); x.beginPath(); x.arc(X, Y, r1, 0, TAU); x.arc(X, Y, r0, 0, TAU, true); x.clip(); x.translate(X, Y); x.scale(z, z); x.translate(-X, -Y); x.beginPath(); x.arc(q.x, q.y, q.R, 0, TAU); x.clip(); x.drawImage(m.c, m.x, m.y, m.w, m.h); x.restore(); }
    x.restore(); hum(); return true;
  }
  // sparks of a hit do not fly away: they turn round the hole and fall in. u = 0..1
  function fall(s, u, X, Y) { const dx = s.x - X, dy = s.y - Y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + (s.v % 2 > 1 ? 1 : -1) * 3.6 * u * u, r = d * (1 - Math.pow(u, 2.2)) + s.v * .55 * u * (1 - u); return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; }
  // a new hour: the old number is pulled into a thread and gone, the new one comes back out
  const N = { h: null, t0: -1e9, old: '', last: '' };
  function num(txt, now, hour) { const h = hour == null ? new Date().getHours() : hour; if (N.h != null && h !== N.h) { N.t0 = now; N.old = N.last; } N.h = h; N.last = txt; const u = (now - N.t0) / 1900; if (u < 0 || u >= 1) return null; const e = u < .5 ? Math.pow(u * 2, 2) : Math.pow(2 - u * 2, 2); return { txt: u < .5 ? N.old : txt, sx: 1 - .86 * e, sy: 1 + 2.6 * e, a: 1 - .85 * e * e }; }
  // a deep, very soft hum while it passes the edge of the moon: at most once in three minutes, own switch in Settings > Rocket
  let ac = null, hAt = -1e9; function hum(force) {
    const n = performance.now(); if (!force && (n - hAt < 180000 || D.hidden || G.typing())) return false; const c = cfg(); if (c.sound === false || c.hum === false || (W.hubR367 && W.hubR367.cfg().snd === '0')) return false;
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); if (!force) return false; } hAt = n; const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 210; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + 1.4); g.gain.linearRampToValueAtTime(.055, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 4.4); f.connect(g); g.connect(ac.destination);
      [[52, .8], [52.7, .8], [104.6, .5], [157, .22]].forEach(v => { const o = ac.createOscillator(), k = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(v[0] * 1.03, t); o.frequency.linearRampToValueAtTime(v[0] * .94, t + 4.4); k.gain.value = v[1]; o.connect(k); k.connect(f); o.start(t); o.stop(t + 4.5); }); return true; } catch (e) { return false; }
  }
  W.hubR446v = { ID, lens, fall, num, hum, moon };
})(window);
