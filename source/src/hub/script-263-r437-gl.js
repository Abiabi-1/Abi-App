// ===== Round 437: real 3D looks. One shared WebGL surface draws the Mythic / Legendary looks (hubGL.looks, scripts 264+); hubMotion.draw asks hubGL first and
// falls back to the painters when there is no graphics chip, in lighter mode, after a lost context or while a look is still being prepared.
(function (W) {
  'use strict';
  const D = W.document, LIB = `
precision highp float;
uniform vec4 W0;uniform vec2 R;uniform float T,S,H,HG,V,FL,FN,BK,SD,EN,YW,RT;uniform vec3 LL,PC;uniform vec4 PL;vec3 L=vec3(-.6,.6,.5);uniform mat3 Q;uniform vec2 HD,CK;uniform vec3 CO;uniform float TL,TR,CP,HS;uniform vec2 WV;uniform vec4 EX;uniform sampler2D TX;
#define PI 3.14159265
#define G2 clamp(S-1.,0.,1.)
#define G3 clamp(S-2.,0.,1.)
#define G4 clamp(S-3.,0.,1.)
#define G5 clamp(S-4.,0.,1.)
struct Mt{vec3 c;float me;float ro;vec3 e;float gl;vec3 tc;};
vec3 GA=vec3(0);float MK=0.;
float sat(float x){return clamp(x,0.,1.);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h1(float n){return fract(n*fract(n*.1031+.137)*17.13+.317*n);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb2(vec3 p){return .65*ns(p)+.35*ns(p*2.1+3.);}
vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(fract(h+vec3(0,.6667,.3333))*6.-3.)-1.,0.,1.);return v*mix(vec3(1),k,s);}
float U(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float X(float a,float b,float k){return -U(-a,-b,k);}
float sph(vec3 p,float r){return length(p)-r;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float tor(vec3 p,float a,float r){return length(vec2(length(p.xz)-a,p.y))-r;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float oct(vec3 p,float s){p=abs(p);return (p.x+p.y+p.z-s)*.577;}
float ring(vec3 p,float a,float w,float h){vec2 d=abs(vec2(length(p.xz)-a,p.y))-vec2(w,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
vec2 pr(vec2 p,float n){float a=6.28318/n,b=atan(p.y,p.x);b=mod(b+a*.5,a)-a*.5;return length(p)*vec2(cos(b),sin(b));}
float pid(vec2 p,float n){return mod(floor(atan(p.y,p.x)/6.28318*n+.5)+n,n);}
// leaf / petal / feather: lies along +y from the origin, length l, half width w, thickness t, curls towards +z
float leaf(vec3 p,float l,float w,float t,float cu){float y=sat(p.y/l);p.z-=cu*y*y*l;float k=w*sqrt(max(y*(1.-y)*4.,0.))*(1.25-.5*y);p.z+=p.x*p.x*.9/w*.12;return bx(p-vec3(0,l*.5,0),vec3(max(k,.004),l*.5,t*(1.1-y)),.004)*.6;}
float gemr(vec3 p,float r,float sd){float d=length(p)-r*1.16;for(int i=0;i<18;i++){float f=float(i),y=1.-2.*(f+.5)/18.,q=sqrt(1.-y*y),a=f*2.39996+sd;d=max(d,dot(p,vec3(q*cos(a),y,q*sin(a)))-r*(.9+.12*h1(f+sd*3.1)));}return d;}
float xtal(vec3 p,float r,float h){vec2 q=pr(p.xz,6.);float d=q.x-r*.87;return max(max(d,p.y-h+q.x*1.6*(h>0.?1.:1.)*.5-r*.2),-p.y);}
float rock(vec3 p,float r,float sd){float d=gemr(p,r,sd);d+= (fb(p*4.+sd)-.45)*.1*r;d+=(ns(p*17.+sd)-.5)*.018*r;return d*.72;}
float gear(vec3 p,float r,float h,float n){float a=atan(p.z,p.x);float t=smoothstep(-.25,.25,cos(a*n));float d=max(abs(length(p.xz)-r*.78+.0)-r*(.11+.13*t)*.9,abs(p.y)-h);vec2 q=pr(p.xz,5.);float sp=max(max(abs(q.y)-r*.06,abs(p.y)-h*.7),q.x-r*.8);d=min(d,sp);return min(d,cyl(p,r*.2,h*1.5))*.8;}
void A(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
void glow(float d,vec3 c,float w){if(MK>.5)GA+=c*w/(w+d*d)*.035;}
vec3 gp(vec3 p){p.yz*=ro(TL);return p;}
vec3 acc(vec3 d){return dot(CO,CO)>.01?CO:d;}
vec3 strf(vec2 p,float k){vec3 c=vec3(0);for(int i=0;i<2;i++){vec2 g=p*(k+float(i)*k*.7),ce=floor(g),f=fract(g)-.5;float h=h3(vec3(ce,float(i)+3.));vec2 o=vec2(h3(vec3(ce,7.)),h3(vec3(ce,9.)))*.6-.3;float d=length(f-o);c+=mix(vec3(.7,.85,1.4),vec3(1.4,1.1,.8),h3(vec3(ce,5.)))*step(.62,h)*exp(-d*d*mix(500.,120.,h*h))*(.6+.8*sin(T*1.5+h*40.)*.3+h);}return c;}
vec3 galx(vec2 p,float sp){float r=length(p),a=atan(p.y,p.x);float s=pow(.5+.5*cos(2.*(a+3.2*log(r+.07)-T*sp)),3.);float n=fb(vec3(p*5.,sp*7.));return (vec3(.35,.30,1.1)*s*(.4+n)*exp(-r*2.)+vec3(1.1,.4,.8)*pow(s,3.)*n*exp(-r*3.)+vec3(2.2,1.7,1.1)*exp(-r*r*60.)+vec3(.5,.4,.7)*exp(-r*7.));}
vec3 env(vec3 d,float r){float y=d.y*.5+.5;vec3 c=mix(vec3(.05,.05,.065),vec3(.30,.34,.47),smoothstep(.30-.3*r,1.,y));
 float k=dot(d,L);c+=vec3(2.3,2.15,1.95)*smoothstep(.90-.5*r,.965,k)*(1.-.62*r);
 c+=vec3(.22,.38,.85)*smoothstep(.72-.4*r,.97,dot(d,normalize(vec3(-L.x*1.3,-.35,.25))))*(1.-.4*r);
 c+=vec3(.75,.8,.95)*smoothstep(.07+.2*r,.0,abs(d.y-.18-.12*d.x))*smoothstep(-.3,.7,d.z)*(1.-.75*r)*.55;return c;}
Mt pre(float m){Mt M=Mt(vec3(.5),0.,.5,vec3(0),0.,vec3(1));
 if(m<1.5)M=Mt(vec3(1.,.67,.25),1.,.2,vec3(0),0.,vec3(1));          // 1 gold
 else if(m<2.5)M=Mt(vec3(.9,.93,1.),1.,.16,vec3(0),0.,vec3(1));       // 2 silver
 else if(m<3.5)M=Mt(vec3(.13,.15,.2),1.,.36,vec3(0),0.,vec3(1));      // 3 dark steel
 else if(m<4.5)M=Mt(vec3(.75,.42,.18),1.,.34,vec3(0),0.,vec3(1));     // 4 bronze
 else if(m<5.5)M=Mt(vec3(.23,.215,.21),0.,.9,vec3(0),0.,vec3(1));     // 5 stone
 else if(m<6.5)M=Mt(vec3(.9,.95,1.),0.,.03,vec3(0),1.,vec3(.75,.9,1.)); // 6 clear glass
 else if(m<7.5)M=Mt(vec3(.9,.92,.96),0.,.12,vec3(0),0.,vec3(1));      // 7 white lacquer
 else if(m<8.5)M=Mt(vec3(.02,.022,.03),0.,.1,vec3(0),0.,vec3(1));     // 8 black lacquer
 else if(m<9.5)M=Mt(vec3(0),0.,1.,vec3(2.6,2.4,2.),0.,vec3(1));      // 9 white light
 return M;}
`, MARCH = `
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec4 scene(vec2 u){vec3 o=vec3(0,0,6.),d=normalize(vec3(u,-6.));mat2 yw=ro(YW);o.xz*=yw;d.xz*=yw;L.xz*=yw;vec3 pl=PL.xyz;pl.xz*=yw;float b=dot(o,d),q=b*b-36.+BR*BR;vec4 r=vec4(0);
 if(q>0.){q=sqrt(q);float t=-b-q,e=-b+q;vec2 m=vec2(1);bool hit=false;MK=1.;
  for(int i=0;i<STEPS;i++){m=map(o+d*t);if(m.x<.0011){hit=true;break;}t+=m.x*SF;if(t>e)break;}
  MK=0.;
  if(hit){vec3 p=o+d*t,n=nor(p);Mt M=pre(m.y);if(m.y>19.5)mt(m.y,p,n,M);float nv=sat(dot(n,-d)),fr=pow(1.-nv,5.);vec3 rf=reflect(d,n);
   float df=sat(dot(n,L)),sh=1.;if(M.gl<.5&&df>0.){float s=.04;for(int i=0;i<12;i++){float k=map(p+n*.006+L*s).x;sh=min(sh,8.*k/s);s+=clamp(k,.03,.16);if(sh<.02||s>1.5)break;}sh=sat(sh);}
   float ao=sat(.35+.65*map(p+n*.07).x/.07)*sat(.5+.5*map(p+n*.2).x/.2);
   vec3 f0=mix(vec3(.045),M.c,M.me),F=f0+(1.-f0)*fr*(1.-M.ro*.7),c;
   c=M.c*(1.-M.me)*(1.-M.gl)*(vec3(1.5,1.42,1.3)*df*sh+(vec3(.05,.065,.11)+vec3(.05,.08,.16)*sat(.5-.5*dot(n,L)))*ao);
   c+=env(rf,M.ro)*F*ao*mix(.5,1.,sh)*1.25;
   float sp=pow(sat(dot(rf,L)),mix(220.,7.,sqrt(M.ro)));c+=mix(vec3(1),M.c,M.me)*sp*sh*mix(2.2,.12,M.ro)*step(.001,df);
   if(M.gl>.01){vec3 g=refract(d,n,.68),x=p-n*.01;float th=0.;vec3 ac=inner(p,g);for(int i=0;i<12;i++){float k=-map(x+g*th).x;th+=max(k,.02);if(k<.002&&i>1)break;}
    vec3 n2=-nor(x+g*th),g2=refract(g,n2,1.45);if(dot(g2,g2)<.1)g2=reflect(g,n2);c+=M.gl*(env(g2,.05)*.72+env(reflect(g,n2),.1)*.35)*pow(M.tc,vec3(th*2.6+.25))*(1.-fr);c+=ac;}
   c+=vec3(.35,.5,.95)*pow(1.-nv,3.)*sat(dot(n,normalize(vec3(-L.x,.1,-.35))))*.35*(1.-M.gl*.5);
   if(PL.w>.01)c+=(M.c*(1.-M.gl)+.10)*PC*PL.w*(sat(dot(n,pl))+pow(sat(dot(rf,pl)),18.)*(1.-M.ro));
   c+=M.e;r=vec4(c,1);}
  r.rgb+=GA*smoothstep(BR,BR*.5,sqrt(max(36.-b*b,0.)));}
 return r;}
`, MAIN = `
void main(){L=LL;vec2 u=W0.xy+(gl_FragCoord.xy/R*2.-1.)*W0.zw;vec4 r=scene(u);L=LL;r=over(u,r);float hq=exp(-dot(u-HD*.62,u-HD*.62)*7.)*H;r.rgb+=(r.rgb*2.+vec3(.5,.45,.4))*hq*r.a;r.rgb+=show(u,r.a);vec3 c=max(r.rgb,0.);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));
 float a=max(r.a,max(c.r,max(c.g,c.b)));vec2 e=smoothstep(vec2(1),vec2(.70),abs(gl_FragCoord.xy/R*2.-1.));float k=mix(e.x*e.y,1.,step(.5,r.a));gl_FragColor=vec4(c,sat(a))*k;}
`, FX2 = `
// flame: nozzle at o, pointing down (-y), half width w, length l
vec4 jet(vec4 r,vec2 u,vec2 o,float w,float l,vec3 ho,vec3 co){float y=(o.y-u.y)/max(l,.01);if(y<-.05||y>1.2)return r;float s=sat(y);float x=(u.x-o.x+(ns(vec3(u.y*7.+T*11.,o.x*9.,2.))-.5)*w*s*1.6)/(w*(1.-.72*s)*(1.+.35*sin(s*9.)*(1.-s)));float f=exp(-x*x*1.7)*smoothstep(-.05,.03,y)*pow(1.-s,1.25);f*=.7+.6*ns(vec3(u.x/w*1.4,u.y*8.+T*14.,o.x));float dm=1.+.55*sin(s*30.-T*18.)*(1.-s);vec3 c=mix(co,ho,sat(f*1.6-s*.65))*f*(1.5*dm+.5);r.rgb+=c*(1.-r.a);return r;}
vec3 stars4(vec2 p,float r){float d=length(p);float a=max(0.,1.-abs(p.x*p.y)/(r*r*.012))*smoothstep(r,0.,d);return vec3(a*a+exp(-d*d/(r*r*.02)));}
vec3 motes(vec2 u,float n,float sp,vec3 c){vec3 s=vec3(0);for(int i=0;i<12;i++){float f=float(i);if(f>=n)break;float t=fract(T*sp*(.6+.7*h1(f+3.))+h1(f+9.));float a=h1(f*1.7+floor(T*sp*(.6+.7*h1(f+3.))+h1(f+9.))*.37)*6.283;vec2 q=vec2(cos(a),sin(a))*(.55+.75*t);float d=length(u-q);s+=c*exp(-d*d*2600.)*sin(t*PI)*1.6;}return s;}
`, DEF = { map: 'vec2 map(vec3 p){return vec2(1);}', mt: 'void mt(float m,vec3 p,vec3 n,inout Mt M){}', inner: 'vec3 inner(vec3 p,vec3 d){return vec3(0);}', over: 'vec4 over(vec2 u,vec4 r){return r;}' };
  const looks = Object.create(null), progs = new Map(), last = new Map();
  // R454 (owner): no 3D on phones and tablets, whatever the window width; they show the 2D painters and finished pictures. PC keeps 3D.
  const phone = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
  let cv = null, gl = null, par = null, dead = phone, buf = null, busy = 0, cost = 0;
  const WIN = { liv: [0, -0.36, 1.3, 1.6], def: [0, 0, 1.4, 1.4] };
  // a rare show never runs while she types
  let tyAt = 0, ty = false;
  function busyTyping() { const n = performance.now(); if (n - tyAt > 300) { tyAt = n; try { let a = D.activeElement; while (a && a.contentDocument) a = a.contentDocument.activeElement; ty = !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); } catch (e) { ty = false; } } return ty; }
  let losses = 0, poll = 0;
  function kill() { dead = true; gl = null; progs.clear(); words.clear(); }
  function start() {
    if (gl || dead) return gl;
    try {
      cv = D.createElement('canvas'); cv.width = cv.height = 64;
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
      if (!gl) { dead = true; return null; }
      const info = gl.getExtension('WEBGL_debug_renderer_info'), name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
      if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !W.__r437soft) { kill(); return null; }   // drawn by the processor = far too slow, the painters stay
      if (gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 20) { kill(); return null; }
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); progs.clear(); words.clear(); busy = 0; lost = true; if (++losses > 4) kill(); });   // iPhones drop it in the background and give it back
      cv.addEventListener('webglcontextrestored', () => { if (!dead) { lost = false; init(); } });
      init();
    } catch (e) { kill(); }
    return gl;
  }
  let lost = false;
  function init() {
      par = gl.getExtension('KHR_parallel_shader_compile');
      buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.enable(gl.SCISSOR_TEST);
  }
  function source(k) { const f = n => k[n] || DEF[n]; return LIB + FX2 + '\n#define STEPS ' + (k.steps || 84) + '\n#define SF ' + (k.sf || '.9') + '\n#define BR ' + (k.br || '1.2') + '\n' + (k.fn || '') + f('map') + f('mt') + f('inner') + (k.scene || MARCH) + f('over') + 'vec3 show(vec2 u,float al){vec3 c=vec3(0);if(S>4.5&&RT<4.){float t=RT,f=sin(sat(t/4.)*PI);' + (k.show || '') + '}return c;}' + MAIN; }
  // looks that were asked for finish in the background; whoever drew a stand-in is told to draw again
  function check() { poll = 0; let left = 0, done = 0; if (!gl || lost) return; progs.forEach((p, k) => { if (p && !p.ok) { if (prog(k)) done++; else if (progs.get(k)) left++; } }); if (done) try { W.dispatchEvent(new Event('hubgl')); } catch (e) {} if (left) poll = setTimeout(check, 90); }
  // returns a ready program, or null while it is still being compiled (never blocks a frame when the browser can compile aside)
  function prog(id, wait) {
    const key = looks[id].src || id; let p = progs.get(key);
    if (p === 0) return null;
    if (!p) {
      if (!wait && busy > 1) return null;
      const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; };
      const h = gl.createProgram(), vs = mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'), fs = mk(gl.FRAGMENT_SHADER, source(looks[key]));
      gl.attachShader(h, vs); gl.attachShader(h, fs); gl.bindAttribLocation(h, 0, 'a'); gl.linkProgram(h);
      p = { h, fs, ok: false, u: null, at: performance.now() }; progs.set(key, p); busy++;
      if (progs.size > 30) { let old = null; progs.forEach((q, k) => { if (q && q.ok && (!old || q.at < progs.get(old).at)) old = k; }); if (old) { gl.deleteProgram(progs.get(old).h); progs.delete(old); } }
      if (!wait) { if (!poll) poll = setTimeout(check, 90); return null; }
    }
    if (p.ok) { p.at = performance.now(); return p; }
    if (!wait && par && !gl.getProgramParameter(p.h, par.COMPLETION_STATUS_KHR)) return null;
    busy = Math.max(0, busy - 1);
    if (!gl.getProgramParameter(p.h, gl.LINK_STATUS)) { M.errors[key] = gl.getShaderInfoLog(p.fs) || 'link'; progs.set(key, 0); return null; }
    p.u = {}; 'W0 R T S H HG V FL FN BK SD EN YW RT LL PC PL Q HD CK CO TL TX TR CP HS WV EX'.split(' ').forEach(n => { p.u[n] = gl.getUniformLocation(p.h, n); }); p.ok = true; return p;
  }
  // lettering: the word is written once into a texture, the shader cuts it as relief
  const words = new Map();
  function textOf(id, draw) {
    let w = words.get(id);
    if (!w) { const c = D.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); x.scale(256 / 1.4 / 50, 256 / 1.4 / 50); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x);
      w = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); words.set(id, w); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, w);
  }
  // R444: a look may bring a sheet of finished pictures (k.sheet) that its shader plays. Not loaded yet = the look is not ready.
  const sheets = new Map();
  function sheetOf(id, k) {
    let q = sheets.get(id); const n = performance.now();
    if (!q || q.bad && n - q.bad > 15000) { q = { im: new Image(), ok: false, bad: 0 }; sheets.set(id, q); const z = q; z.im.onload = () => { z.ok = true; try { W.dispatchEvent(new Event('hubgl')); } catch (e) {} }; z.im.onerror = () => { z.bad = performance.now(); }; z.im.src = k.sheet; }
    if (!q.ok) return false; const key = 'sheet:' + id; let w = words.get(key); gl.activeTexture(gl.TEXTURE0);
    if (!w) { w = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, w); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1])); words.set(key, w); }
    return true;
  }
  // rolling: a rotation per look, turned by the distance it really travelled
  const rolls = new Map(), I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function mul(a, b) { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return r; }
  function turn(ax, ay, az, a) { const l = Math.hypot(ax, ay, az) || 1, x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [k * x * x + c, k * x * y - s * z, k * x * z + s * y, k * x * y + s * z, k * y * y + c, k * y * z - s * x, k * x * z - s * y, k * y * z + s * x, k * z * z + c]; }
  function roll(id, dx, dy, r) { const d = Math.hypot(dx, dy); if (d < .05 || d > 200) return; let m = mul(turn(dy, dx, 0, d / Math.max(8, r)), rolls.get(id) || I3); rolls.set(id, m); }
  function render(id, st, px, t, o, wait) {
    if (!looks[id] || !start() || lost) return null;
    const k0 = looks[id]; if (k0.sheet && !sheetOf(id, k0)) { prog(id, wait); return null; }
    const p = prog(id, wait); if (!p) return null;
    const k = looks[id], w = k.win || WIN[k.slot] || WIN.def, wd = Math.max(8, Math.round(px * w[2])), ht = Math.max(8, Math.round(px * w[3]));
    if (cv.width < wd || cv.height < ht) { cv.width = Math.max(cv.width, wd); cv.height = Math.max(cv.height, ht); }
    // the rare show of a final Mythic stage: its own scene where it has one, else it answers as if it was touched
    const rt = busyTyping() && !o.preview ? 20 : t % 46; if (k.rare == null) k.rare = !!k.show || /\bRT\b/.test(source(k).replace(/uniform[^;]*;/g, ''));
    if (!k.rare && !k.n && st > 4.6 && rt < 3 && k.slot !== 'gun') { const v = .85 * Math.sin(Math.PI * rt / 3); if (v > (o.react || 0)) o = Object.assign({}, o, { react: v, age: rt }); }
    const u = p.u, n = (v, d) => Number.isFinite(v) ? v : d, a = n(o.la, 0), lx = -.62, ly = .62, l = Math.hypot(lx, ly, .55), c = Math.cos(a), s = Math.sin(a);
    let mx = o.lvx, my = o.lvy; if (!Number.isFinite(mx)) { mx = lx; my = ly; } const l2 = Math.hypot(mx, my, .55); mx /= l2; my /= l2; const lz = .55 / l2;
    gl.viewport(0, 0, wd, ht); gl.scissor(0, 0, wd + 3, ht + 3); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p.h); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform4f(u.W0, w[0], w[1], w[2], w[3]); gl.uniform2f(u.R, wd, ht); gl.uniform1f(u.T, t % 3600); gl.uniform1f(u.S, st); gl.uniform1f(u.H, n(o.react, 0)); gl.uniform1f(u.HG, n(o.age, 9)); gl.uniform1f(u.V, n(o.fv, 0)); gl.uniform1f(u.FL, n(o.fl, k.slot === 'liv' ? .6 : 0)); gl.uniform1f(u.FN, n(o.fin, 0)); gl.uniform1f(u.BK, n(o.bank, 0)); gl.uniform1f(u.SD, n(o.seed, 0)); gl.uniform1f(u.EN, n(o.en, 0));
    gl.uniform1f(u.YW, n(o.yaw, 0)); gl.uniform1f(u.RT, rt); const pl = o.pl; if (pl) { const q = Math.hypot(pl[0], pl[1], .5); gl.uniform4f(u.PL, pl[0] / q, pl[1] / q, .5 / q, pl[2]); gl.uniform3f(u.PC, o.pc[0], o.pc[1], o.pc[2]); } else gl.uniform4f(u.PL, 0, 0, 1, 0);
    gl.uniform3f(u.LL, mx * c + my * s, -mx * s + my * c, lz); const ca = n(o.ca, 2.2); gl.uniform2f(u.HD, Math.cos(ca), -Math.sin(ca));
    const dt = new Date(), mi = dt.getMinutes() + dt.getSeconds() / 60; gl.uniform2f(u.CK, ((dt.getHours() % 12) + mi / 60) * Math.PI / 6, mi * Math.PI / 30);
    const co = o.co || [0, 0, 0]; gl.uniform3f(u.CO, co[0], co[1], co[2]); gl.uniform1f(u.TL, n(o.tl, .3)); gl.uniform1f(u.TR, n(o.tr, -1)); gl.uniform1f(u.CP, n(o.cp, t * .05)); gl.uniform1f(u.HS, n(o.hs, 1)); gl.uniform2f(u.WV, n(o.wv, 9), n(o.wa, 0)); { const e = o.ex || [0, 0, 0, 0]; gl.uniform4f(u.EX, e[0], e[1], e[2], e[3]); }   // EX = extra signals of one look (R448)
    if (k.text) { gl.uniform1i(u.TX, 0); textOf(id, k.text); } else if (k.sheet) { gl.uniform1i(u.TX, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, words.get('sheet:' + id)); }
    const q = o.Q || I3; gl.uniformMatrix3fv(u.Q, false, new Float32Array(q));   // rows of the turn = columns here: the shader multiplies the point by the inverse turn
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return { c: cv, w: wd, h: ht, sy: cv.height - ht, win: w };
  }
  const lightOf = id => looks[id] && looks[id].lit;
  // draws one look into a 2D canvas; the painter units (50) are 1.0 here. Returns false while the look is not ready: the caller uses the painter.
  const morph = new WeakMap(); let offAt = 0, rest = 30000;
  // R441: 3D rests only after 8 s of stutter in a row (four 2 s windows), and is tried again after 30 s, then 60 s, 120 s ... A stutter while the app opens no longer switches it off for good.
  function pace(bad, now) {
    if (W.__r437soft) return;
    if (!M.slow) { if (bad >= 4) { M.slow = true; offAt = now; } }
    else if (!bad && now - offAt > rest) { M.slow = false; rest = Math.min(rest * 2, 480000); }
  }
  function drawOn(x, id, cx, cy, size, t, o, slot, st, asm) {
    const k = looks[id]; if (!k) return false;
    // cards and stage buttons in the shop use finished pictures; lighter mode and very old devices keep the painter
    if (o.pic && !W.__r348lean && M.still) return M.still(x, id, cx, cy, size, o, slot, Math.round(st));
    if (phone && !W.__r437off && !W.__r348lean && M.live) return picture(x, id, cx, cy, size, t, o, slot, st);   // R455: phones: the PC picture as a moving 2D model
    if (k.tiers && !W.__r437off && flat(id, o.preview)) return picture(x, id, cx, cy, size, t, o, slot, st);
    if (!M.on()) return false;
    if (!o.preview && M.slow) return false;
    const m = x.getTransform(), zx = Math.hypot(m.a, m.b), zy = Math.hypot(m.c, m.d), z = Math.max(zx, zy), low = W.hubMotion && W.hubMotion.quality();
    const raw = size * z * 2, px = Math.min(low ? 160 : o.preview ? 420 : 340, raw * (low ? 1 : raw < 120 ? 1.8 : 1.35));   // drawn larger, then shrunk: smooth edges
    x.imageSmoothingEnabled = true; if (!(px > 1)) return false;
    const rock = slot === 'ast' && !k.face, big = o.preview && o.big; let S = st, q = null, inp = 0, yaw = 0;
    const mk = big ? x.canvas : !o.preview && k.morph && o.lvx != null ? k : null;   // R448: a look with its own stage change shows it in the sky too
    if (mk) { let g = morph.get(mk); const n = performance.now(); if (!g || g.id !== id) { g = { id, to: st, from: st, t0: 0 }; morph.set(mk, g); } else if (g.to !== st || g.kept) { g.kept = 1; asm = 1; } /* a stage change grows, it does not fade in again */ if (g.to !== st) { g.from = g.now || g.to; g.to = st; g.t0 = n; if (M.onMorph && !o.preview && g.from !== st) M.onMorph(id, g.from, st, k.morph); } const u = Math.min(1, (n - g.t0) / (k.morph || 1100)), e = u * u * (3 - 2 * u); S = g.now = g.from + (g.to - g.from) * e; if (k.morph && u < 1 && g.from !== g.to && Number.isInteger(g.from)) { S = g.now = g.to; const w = o.ex || [0, 0, 0, 0]; o = Object.assign({}, o, { ex: [w[0], w[1], Math.max(.001, e), Math.round(g.from) * 10 + g.to] }); } if (M.grow && M.grow.id === id) { S = g.now = M.grow.v; g.to = -1; } }
    if (Number.isFinite(o.grow)) S = o.grow;
    const rot = Number.isFinite(o.rot) ? o.rot : 0;
    if (rock) { q = o.Q || turn(.25, 1, .12, t * .4); const yw = o.yaw || (o.Q ? 0 : rot); if (yw) q = mul(turn(0, 1, 0, yw), q); }
    else if (slot === 'liv') { yaw = o.yaw || 0; inp = rot - yaw * .35; }
    else if (slot === 'ast') yaw = o.yaw || .45 * Math.sin(rot);
    else if (slot === 'mlt') { yaw = o.yaw || 0; inp = o.yaw ? 0 : Math.max(-.2, Math.min(.2, rot)); }
    else yaw = o.yaw || 0;
    const a00 = x.globalAlpha; x.save();
    try {
      x.imageSmoothingQuality = 'high'; x.translate(cx, cy); if (inp) x.rotate(inp);
      const e = 1 - Math.pow(1 - asm, 3), g = (.72 + .28 * e) * (slot === 'gate' && Number.isFinite(o.open) ? .35 + .65 * o.open : 1); x.globalAlpha *= Math.min(1, .25 + asm);
      const m2 = x.getTransform(), oo = Object.assign({}, o, { Q: q, yaw, la: Math.atan2(m2.b, m2.a) }); delete oo.rot; if (oo.en == null && M.en) oo.en = M.en(id); if (oo.bank == null && slot !== 'liv') oo.bank = 0; if (k.tiers) tierOf(oo, t);
      const r = render(id, Math.max(1, S), px, t, oo); if (!r) { x.globalAlpha = a00; x.setTransform(m); if (standin(x, id, cx, cy, size, o, slot, st)) { stood.set(id, 0); return true; } return false; }
      if (stood.has(id)) { const n = performance.now(), t0 = stood.get(id) || n, f = (n - t0) / 600; if (f >= 1) stood.delete(id); else { stood.set(id, t0); x.save(); x.setTransform(m); x.globalAlpha = a00 * (1 - f * f); standin(x, id, cx, cy, size, o, slot, st); x.restore(); x.globalAlpha *= f; } }   // R440: the finished picture melts into the living look
      const w = r.win, s = size * g; let sy = 1, sx = 1; if (slot === 'liv' && !o.preview && o.age < .7) { const b = Math.sin(o.age / .7 * Math.PI); sy = 1 + .10 * b; sx = 1 - .05 * b; }
      const put = (dx, dy) => x.drawImage(r.c, 0, r.sy, r.w, r.h, (w[0] - w[2]) * s * sx + dx, (-w[1] - w[3]) * s * sy + dy, 2 * w[2] * s * sx, 2 * w[3] * s * sy);
      if (o.vx != null && Math.hypot(o.vx, o.vy) > 650 && !low) { const a = x.globalAlpha; for (let i = 4; i > 0; i--) { x.globalAlpha = a * .20 * (1 - i / 5); put(-o.vx * .0075 * i, -o.vy * .0075 * i); } x.globalAlpha = a; }
      put(0, 0); return true;
    } finally { x.restore(); }
  }
  // R440: while the shader is being prepared the NEW look is shown as its finished picture, never the old painting
  const stood = new Map();
  function standin(x, id, cx, cy, size, o, slot, st) { const k = looks[id]; if (!k || !M.still || progs.get(k.src || id) === 0 || dead) return false; return M.still(x, id, cx, cy, size, o, slot, Math.round(st)); }
  // R441: no 3D on this phone (or it rests): a look with its own tiers shows its finished picture with those tiers drawn over it
  function flat(id, preview) { return !M.on() || (!preview && !!M.slow) || !!M.errors[id] || (!W.__r437soft && !start()); }
  function picture(x, id, cx, cy, size, t, o, slot, st) {
    if (phone && M.live ? !M.live(x, id, cx, cy, size, t, o, slot, st) : !M.still || !M.still(x, id, cx, cy, size, o, slot, Math.round(st))) return false;
    if (!looks[id].tiers) return true;
    const q = W.hubTierOwn && W.hubTierOwn[id], oo = Object.assign({}, o); tierOf(oo, t);
    if (q && q.flat && oo.tr > .01) { x.save(); try { x.translate(cx, cy); q.flat(x, oo.tr, size, t, oo); } finally { x.restore(); } } return true;
  }
  // R440: day tier of a look that has its own tiers: grows softly, drives the clouds and the wave
  function tierOf(o, t) {
    const E = W.hubR354, I = E && E.inst ? E.inst(o) : null, T = o.T == null ? -1 : o.preview && !(o.T > 0) && !D.querySelector('.tier430[open]') ? -1 : o.T; if (!I) { o.tr = T; return; }
    const n = performance.now(), dt = Math.min(.1, (n - (I.gA || n)) / 1000); I.gA = n; if (I.gT == null) I.gT = T; I.gT += (T - I.gT) * Math.min(1, dt * 2.2); if (Math.abs(T - I.gT) < .01) I.gT = T; o.tr = I.gT;
    I.gC = (I.gC == null ? t * .05 % 6.2832 : I.gC) + dt * (.03 + .02 * Math.max(0, Math.min(1, T)) + .10 * Math.max(0, Math.min(1, I.gT - 1))); o.cp = I.gC;
    const s = I.S && I.S[I.S.length - 1]; if (s) { o.wv = (n - s.t0) / 1000; o.wa = s.a; }
  }
  // can this look be drawn in 3D right now? asks for it when not
  function ready(id) { return !!(looks[id] && M.on() && !M.slow && start() && !lost && prog(looks[id].src || id) && (!looks[id].sheet || sheetOf(id, looks[id]))); }
  const M = W.hubGL = { phone, typing: busyTyping, pace, sheet: id => !!(looks[id] && looks[id].sheet && start() && sheetOf(id, looks[id])), win: s => WIN[s] || WIN.def, drawOn, ready, shown(id) { return ready(id) || stood.has(id); }, lightOf, grow: null, looks, errors: {}, source, render, roll, rolls, turn, mul, add(o) { Object.assign(looks, o); }, on() { return !W.__r437off && !W.__r348lean && !dead; }, dead() { return dead; }, progs() { return progs.size; } };
})(window);
