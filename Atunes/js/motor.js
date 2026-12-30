// Motor gráfico: cómo se comportan la luz y el agua, y las texturas de arena, piedra y acero

// ================= escena en la tarjeta gráfica =================
// fondo, arena, barco, castillo y tiburón: materiales PBR, reflejos, sombras, luz volumétrica, brillo y color
const bg = new THREE.WebGLRenderer({antialias:false, powerPreference:'high-performance'});
bg.debug.checkShaderErrors = gl.debug.checkShaderErrors = false; bg.autoClear = false; bg.domElement.style.cssText = 'position:fixed;inset:0'; bg.domElement.setAttribute('aria-hidden','true');
document.body.insertBefore(bg.domElement, cv); cv.style.cssText = 'position:fixed;inset:0';
bg.extensions.get('EXT_color_buffer_float'); const HDR = bg.extensions.has('EXT_color_buffer_float') || bg.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
const rndTex = new THREE.DataTexture(rnd,256,256,THREE.RedFormat,THREE.FloatType); rndTex.needsUpdate = true;
const V2 = (x=0,y=0) => new THREE.Vector2(x,y), V4 = (...a) => new THREE.Vector4(...a), canvasTex = k => { const x = new THREE.CanvasTexture(k); x.anisotropy = 4; return x; };
const target = (w,h,o={}) => new THREE.WebGLRenderTarget(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),{depthBuffer:false, minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter, ...o});
const U = {T:{value:0}, R:{value:V2()}, bedY:{value:0}, bedH:{value:1}, N8:{value:rndTex}, cMap:{value:cTex}, sea:{value:null}, rays:{value:null}, whaleT:{value:null}, fishT:{value:null}, fishB:{value:null}, part:{value:1}, sandA:{value:null}, sandB:{value:null},
  LP:{value:[0,1,2,3].map(() => V4())}, LC:{value:[0,1,2,3].map(() => new THREE.Vector3())}, sh:{value:[0,1,2].map(() => V4(0,0,1,1))}, spot:{value:V4(0,0,1,0)}};
const GLN = `
  precision highp float; precision highp int; uniform sampler2D N8;
  float rn(ivec2 p){ return texelFetch(N8,p&255,0).r; }
  float ns(vec2 p){ vec2 b = floor(p), f = p-b; ivec2 i = ivec2(b); f = f*f*(3.-2.*f); return mix(mix(rn(i),rn(i+ivec2(1,0)),f.x),mix(rn(i+ivec2(0,1)),rn(i+ivec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+19.)*.15+ns(p*8.7+31.)*.08; }
  float sat(float x){ return clamp(x,0.,1.); }
  vec3 lin(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
  // percebes: conos pegados al azar, con su boca. x: altura, y: cuánto cubren, z: hueco
  vec3 barnacle(vec2 p, float dens){ vec3 o = vec3(0.); ivec2 b = ivec2(floor(p)); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 c = b+ivec2(i,j);
    if(rn(c+ivec2(61,17)) > dens) continue; vec2 q = vec2(c)+.2+.6*vec2(rn(c),rn(c+ivec2(9,43))); float r = .22+.34*rn(c+ivec2(77,3)); vec2 e = p-q; float a = atan(e.y,e.x), d = length(e)*(1.+.07*sin(a*7.+r*40.));
    float m = smoothstep(r,r*.82,d), hole = smoothstep(r*.42,r*.28,d), h = smoothstep(r,r*.4,d)*(1.-hole*.8); if(h > o.x || m > o.y) o = vec3(max(o.x,h),max(o.y,m),max(o.z,hole)); } return o; }`;
// luz bajo el agua, compartida por todo lo que se ve
const GLL = GLN + `
  uniform float T,bedY,bedH; uniform vec2 R; uniform sampler2D cMap,sea,rays; uniform vec4 LP[4]; uniform vec3 LC[4];
  const vec3 SUN = vec3(-.33,.84,.43), EAT = vec3(1.25,.2,.07);                       // el agua se come primero el rojo, luego el verde
  vec3 through(float d){ return exp(-EAT*d); }
  vec3 water(vec2 p){ return lin(texture2D(sea,vec2(p.x/R.x,1.-min(p.y,bedY+bedH*.1)/R.y)).rgb); }
  float net(vec2 q){ return min(texture2D(cMap,q+vec2(T*.021,T*.014)).a, texture2D(cMap,q*1.23+vec2(-T*.018,.37+T*.009)).a); }
  vec3 caust(vec2 q){ vec3 c = vec3(net(q),net(q+.0035),net(q+.007)); return pow(smoothstep(.2,.85,c),vec3(1.5)); }
  // lo que reflejaría algo mojado: superficie brillante arriba, azul a los lados, arena abajo
  vec3 env(vec3 r, float ro){ float u = smoothstep(-.25,.95,r.y); vec3 c = mix(vec3(.012,.07,.12),vec3(.2,.62,.78),u*u); c = mix(c,vec3(.12,.11,.075),smoothstep(-.15,-.9,r.y)*.7);
    if(r.y > .05) c += vec3(.6,.95,1.)*pow(net(r.xz/(r.y+.35)*.5),2.)*(1.-ro)*2.2*r.y; return c; }
  float ggx(vec3 n, vec3 l, float ro){ vec3 h = normalize(l+vec3(0.,0.,1.)); float a = ro*ro, a2 = a*a, nh = sat(dot(n,h)), nl = sat(dot(n,l)), nv = sat(n.z)+.05, d = nh*nh*(a2-1.)+1., k = (ro+1.)*(ro+1.)/8.;
    return min(12.,a2/(3.14159*d*d)/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)))*nl; }
  vec3 pbr(vec2 p, vec3 al, vec3 n, float ro, float me, float ao, float far, float cSize, float sh){
    vec4 ry = texture2D(rays,vec2(p.x/R.x,1.-p.y/R.y)); float open = 1.-ry.g*.8, deep = p.y/R.y;
    vec3 f0 = mix(vec3(.04),al,me), sun = vec3(1.,.97,.9)*through(.1+deep*.42+far)*2.25*open*sh, F = f0+(1.-f0)*pow(1.-sat(n.z),5.)*(1.-ro*.7);
    vec3 ca = caust(vec2(p.x+n.x*30.,p.y*.55-n.z*34.)/cSize)*smoothstep(-.25,.8,n.y)*2.1;
    vec3 c = al*(1.-me)*(sun*(sat(dot(n,SUN)*.85+.15)+ca)+mix(vec3(.012,.05,.085),vec3(.1,.27,.36),n.y*.5+.5)*(.55+.45*open)*ao);
    c += f0*ggx(n,SUN,ro)*sun*(1.+ca.g*1.5)*ao + env(reflect(vec3(0.,0.,-1.),n),ro)*F*(1.-ro*.55)*(.5+.5*open)*ao;
    for(int i=0;i<4;i++){ if(LP[i].w <= 0.) continue; vec3 d = vec3(LP[i].x-p.x,p.y-LP[i].y,LP[i].z); float l2 = dot(d,d), z2 = LP[i].w*LP[i].w; vec3 l = d/sqrt(l2);     // puerta y cañonazos
      float at = z2/(z2+l2*9.)*sat(1.-sqrt(l2)/(LP[i].w*2.6)); c += LC[i]*at*(al*(1.-me)*sat(dot(n,l)*.8+.2)+f0*ggx(n,l,max(ro,.25))); }
    return c; }`;
const VS = 'attribute vec2 loc; varying vec2 v,p,L; void main(){ v = uv; p = position.xy; L = loc; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const shader = (frag,own={},o={}) => new THREE.ShaderMaterial({uniforms:{...U,...own}, vertexShader:VS, fragmentShader:'varying vec2 v,p,L;'+frag, transparent:true, depthTest:false, depthWrite:false, side:THREE.DoubleSide, ...o});
// un cuadro a pantalla completa para hornear texturas y para los efectos finales
const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1), flatQuad = new THREE.Mesh(new THREE.PlaneGeometry(2,2)), flatScene = new THREE.Scene(); flatQuad.frustumCulled = false; flatScene.add(flatQuad);
const full = (frag,own={},o={}) => new THREE.ShaderMaterial({uniforms:{...U,...own}, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader:'varying vec2 v;'+frag, depthTest:false, depthWrite:false, blending:THREE.NoBlending, ...o});
function pass(m,to){ flatQuad.material = m; bg.setRenderTarget(to); bg.render(flatScene,flat); }
const mipped = {minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true, anisotropy:4};

// ---------- horneado: mar lejano ----------
const seaBake = full(GLN+`uniform vec2 R; uniform float bedH;
  vec3 st(float x){ vec3 a = vec3(86,190,218), b = vec3(38,150,194), c = vec3(16,106,156), d = vec3(9,72,116), e = vec3(15,70,100);
    return x<.1?mix(a,b,x/.1):x<.35?mix(b,c,(x-.1)/.25):x<.7?mix(c,d,(x-.35)/.35):mix(d,e,sat((x-.7)/.3)); }
  void main(){ float X = v.x, y = 1.-v.y, S = 1000./max(700.,min(R.x,R.y*2.)), x = X*R.x*S, hor = (R.y-bedH*.86)/R.y, dark = 0.;
    vec3 c = st(y/hor); float murk = ns(vec2(x*.004+y*2.,y*5.+30.))*.6+ns(vec2(x*.011,y*11.+60.))*.4-.5;
    for(int i=0;i<3;i++){ vec4 r = i==0?vec4(.0022,.3,11.,.1):i==1?vec4(.0035,.21,47.,.2):vec4(.006,.12,83.,.34);          // montes hundidos en la bruma
      float top = hor-r.y*pow(ns(vec2(x*r.x+r.z,r.z)),1.7)-.035*ns(vec2(x*r.x*6.,r.z+9.))-.012*ns(vec2(x*r.x*22.,r.z+20.)); if(y > top-.004){ float e = min(1.,(y-top+.004)*160.), f = max(.25,1.-(y-top)*3.2), t = ns(vec2(x*.03+r.w*90.,y*46.))*.5+ns(vec2(x*.09,y*110.))*.5; dark = dark*(1.-e)+e*r.w*f*(.75+t*.5); } }
    float g = exp(-(pow((X-.42)/.34,2.)+pow((y+.08)/.42,2.)));
    c = c*(1.-.34*pow(abs(X-.42)/.58,2.2))*(1.+murk*.13)*(1.-dark)+g*vec3(62,52,34); gl_FragColor = vec4(c/255.,1.); }`);
// ---------- horneado: arena con dunas, ondas y rocas enterradas ----------
const NR = 22, SAND_UP = 1.4, rocksU = {value:Array.from({length:NR},() => V4())}, sandMode = {value:0}, nameT = {value:null}, nameBox = {value:V4(0,0,1,1)};
const sandBake = full(GLN+`uniform vec2 R; uniform float bedH,bedY; uniform vec4 rk[${NR}]; uniform int mode; uniform sampler2D nameT; uniform vec4 nameBox;
  float zoom(){ return 900./max(R.y,500.); }
  float rise(float x){ float X = (x-R.x*.5)*zoom(); return .03+.1*ns(vec2(X*.0035+40.,7.))+.025*ns(vec2(X*.013,90.)); }
  vec4 grd(vec2 p, out float dune){ float X = (p.x-R.x*.5)*zoom(), t = rise(p.x), q = ((p.y-bedY)/bedH-t)/(1.-t), z = 1./(max(q,0.)*.85+.15), wx = X*z*.01+37.37, wy = z*9.;
    float w = ns(vec2(wx*.55,wy*.5))*7.+ns(vec2(wx*1.7+30.,wy*1.3))*1.6, ph = wy*3.1+w+wx*.22, cr = sin(ph)+.35*sin(ph*2.+.9), pa = ns(vec2(wx*.35+80.,wy*.4+20.)); dune = ns(vec2(wx*.16+9.,wy*.22+60.));
    return vec4(q,cr*min(1.,q*2.6)*(.35+pa),pa,z); }
  // surco con el nombre: la arena se desmorona en las orillas
  float cut(vec2 p){ vec2 u = (p-nameBox.xy)/nameBox.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; vec4 n = texture2D(nameT,vec2(u.x,1.-u.y)); return n.r*(.78+.44*ns((p-nameBox.xy)*vec2(.45,.6)+vec2(0.,30.)))-n.g*.55; }
  void main(){ vec2 p = vec2(v.x*R.x,bedY+bedH-v.y*bedH*${SAND_UP}); float du,d2; vec4 g = grd(p,du); float q = g.x, a = q>0.?min(1.,q*9.):0., gr = rn(ivec2(gl_FragCoord.xy)), g2 = rn(ivec2(gl_FragCoord.yx*1.7+31.));
    float l = .82+.1*q+(du-.5)*.3+(g.z-.5)*.16+(gr-.5)*(.06+.16*q); if(g2>.996) l += .3*q; else if(g2<.005) l -= .35*q;
    vec3 al = mix(vec3(48,92,110),vec3(214,188,138),min(1.,.12+q*1.05))*l*mix(vec3(1.),vec3(1.03,.98,.9),g.y*.3);
    vec4 gx = grd(p+vec2(1.,0.),d2), gy = grd(p+vec2(0.,1.),d2); float k = .62*min(1.,q*2.4);
    vec3 n = vec3(-(gx.y-g.y)*k*2.2,(gy.y-g.y)*k*1.8,0.); n.x += (gr-.5)*.2*q; n.y += (g2-.5)*.2*q;
    float c0 = cut(p), cx = cut(p+vec2(1.,0.))-cut(p-vec2(1.,0.)), cy = cut(p+vec2(0.,1.))-cut(p-vec2(0.,1.)); n.x += cx*.8; n.y -= cy*1.25; al *= 1.-max(c0,0.)*.3;
    n = normalize(vec3(n.x,n.y+.62,.72)); float ro = .92-.12*g.z, ao = 1.-max(c0,0.)*.35;
    for(int i=0;i<${NR};i++){ vec4 r = rk[i]; if(r.z <= 0.) continue; vec2 e = (p-r.xy)/r.z; e.y *= -1.; if(abs(e.x)>2.2||e.y>1.4||e.y<-.8) continue;
      float s = r.w*71.; ao *= 1.-.62*exp(-pow(length(vec2(e.x-.12,(e.y+.03)*3.1))/1.12,4.));                                    // sombra y hoyito al pie
      float an = atan(e.y,e.x), rad = .72+.42*ns(vec2(an*1.1+s,s))+.12*ns(vec2(an*4.+s,s+9.)), f = length(e*vec2(1.,1.35))/rad, bury = -.05+.17*(ns(vec2(e.x*2.4+s,s))-.35)+.05*ns(vec2(e.x*11.,s));
      float in_ = smoothstep(1.,1.-2.5/r.z,f)*smoothstep(bury-1.2/r.z,bury+1.2/r.z,e.y); if(in_ <= 0.) continue;
      vec2 u = e*3.+s; float h0 = fb(u*1.6)*.55+abs(ns(u*1.1)-.5)*.9, hx = fb((u+vec2(.05,0.))*1.6)*.55+abs(ns((u+vec2(.05,0.))*1.1)-.5)*.9, hy = fb((u+vec2(0.,.05))*1.6)*.55+abs(ns((u+vec2(0.,.05))*1.1)-.5)*.9;
      vec3 m = normalize(vec3(e.x/rad*1.05-(hx-h0)*13.,e.y*1.5/rad+.12-(hy-h0)*13.,sqrt(max(.04,1.-f*f)))); vec3 ba = barnacle(e*min(13.,r.z/9.)+s,.4*smoothstep(.45,.62,ns(e*2.2+s+40.)));
      vec3 rc = mix(vec3(70,76,74),vec3(142,132,114),fb(u*2.3))*(.72+.5*h0); float al_ = smoothstep(.42,.72,ns(u*1.3+60.)*.7+m.y*.42); rc = mix(rc,vec3(74,98,52)*(.7+.6*ns(u*9.)),al_*.75);
      rc = mix(rc,al,smoothstep(.55,.95,m.y)*smoothstep(.4,.6,ns(u*2.+11.))*.65); rc = mix(rc,vec3(138,138,124)*(1.-ba.z*.75),ba.y); rc *= .55+.45*smoothstep(bury,bury+.28,e.y);
      float far = smoothstep(.35,.0,(r.y-bedY)/bedH); rc = mix(rc,vec3(44,86,104),far*.22);
      al = mix(al,rc,in_); n = normalize(mix(n,m,in_)); ro = mix(ro,.62,in_); ao = mix(ao,1.,in_); a = max(a,in_); }
    gl_FragColor = mode==0 ? vec4(al/255.,a) : vec4(n.xy*.5+.5,ro,ao); }`,{rk:rocksU, mode:sandMode, nameT, nameBox});
// ---------- horneado: piedra y acero ----------
// del dibujo salen color, relieve, rugosidad y metal; encima van óxido, cicatrices, percebes, musgo y pintura gastada
const bk = {raw:{value:null}, bare:{value:null}, macro:{value:null}, box:{value:V4()}, res:{value:1}, kind:{value:0}, mode:{value:0}, guns:{value:0}};
const objBake = full(GLN+`uniform sampler2D raw,bare,macro; uniform vec4 box; uniform float res; uniform int kind,mode,guns;
  float deck(float x){ vec2 S[8]; S[0]=vec2(-192,-47);S[1]=vec2(-160,-40);S[2]=vec2(-125,-35);S[3]=vec2(-95,-33.5);S[4]=vec2(-60,-36);S[5]=vec2(80,-36);S[6]=vec2(130,-34);S[7]=vec2(190,-31);
    float y = S[7].y; for(int i=0;i<7;i++) if(x < S[i+1].x){ float u = sat((x-S[i].x)/(S[i+1].x-S[i].x)); y = mix(S[i].y,S[i+1].y,u*.5+u*u*(3.-2.*u)*.5); break; } return y; }
  // boquete: 1 adentro; y: anillo de plancha rota alrededor
  vec2 hueco(vec2 l){ if(kind!=1) return vec2(0.); float d = length((l-vec2(${BOQUETE.x.toFixed(1)},${BOQUETE.y.toFixed(1)}))/vec2(${BOQUETE.rx.toFixed(1)},${BOQUETE.ry.toFixed(1)})); return vec2(smoothstep(1.12,.95,d),smoothstep(1.75,1.05,d)); }
  vec4 tex(vec2 l){ return texture2D(raw,vec2((l.x-box.x)/box.z,1.-(l.y-box.y)/box.w)); }
  float scar(vec2 p, float s){ float a = s*2.4-1.1, c = cos(a), d = sin(a); vec2 q = vec2(c*p.x+d*p.y,c*p.y-d*p.x); float w = abs(ns(vec2(q.x*.045+s*31.,q.y*.85+s*17.))-.5); return smoothstep(.02,.004,w)*smoothstep(.6,.72,ns(vec2(q.x*.07+s*9.,q.y*.3+50.))); }
  // qué hay en cada punto: x altura, y óxido, z pintura caída, w percebe
  vec4 wear(vec2 l, out float hole, out float weed){ float h = dot(tex(l).rgb,vec3(.3,.5,.2)), rust = 0., bare_ = 0.; hole = 0.; weed = 0.; vec3 b;
    if(kind==1){ float top = deck(l.x), low = smoothstep(-25.,-5.,l.y); bool hull = l.y > top+.6;
      float run = ns(vec2(l.x*.95,l.y*.045+3.))*.65+ns(vec2(l.x*2.7,l.y*.09))*.35, fine = ns(l*2.6), big = fb(l*.16+vec2(7.,3.));
      if(hull){ rust = max(0.,run-.55)*3.*max(.3,1.1-(l.y-top)/33.); rust *= 1.-.45*low; weed = max(0.,ns(vec2(l.x*.16+7.,l.y*.3))*.6+fine*.4-.44)*1.9*low; } else rust = max(0.,ns(vec2(l.x*.5+11.,l.y*.22))*.7+fine*.3-.6)*1.9;
      bare_ = smoothstep(.6,.64,big*.72+fb(l*1.1)*.3+(hull?.01:-.02)); float sc = max(max(scar(l,.2),scar(l+40.,.55)),scar(l+90.,.83)*.8); bare_ = max(bare_,sc);
      rust = max(rust,smoothstep(.565,.62,big*.72+fb(l*1.1)*.3+(hull?.01:-.02))*.6*(1.-sc)); h -= bare_*.2+sc*.25; h += rust*fine*.45;
      b = barnacle(l*.52,(hull?mix(.03,.6,low):.0)*smoothstep(.42,.66,ns(l*.09+vec2(33.,5.)))); }
    else { float low = sat((l.y+95.)/95.), blot = ns(l*.07+vec2(20.,0.))*.6+ns(l*.3+vec2(0.,40.))*.4, fine = ns(l*2.2); weed = min(.7,max(0.,blot*.65+fine*.35-.6+low*.19)*2.7);
      float cr = smoothstep(.012,.003,abs(ns(l*.12+vec2(90.,7.))+ns(l*.6)*.25-.62)); bare_ = cr; h -= cr*.55; h += fine*.12+weed*.25*ns(l*5.); b = barnacle(l*.62,.5*smoothstep(-34.,-4.,l.y)*smoothstep(.42,.62,ns(l*.11+vec2(3.,71.)))); }
    vec2 hu = hueco(l); float lim = 1.-hu.x; rust = max(rust*lim,(hu.y-hu.x)*smoothstep(.35,.7,fb(l*.7+3.))*.8); bare_ *= 1.-hu.y; weed *= 1.-hu.y*.8; b *= 1.-hu.y;
    h += b.x*.95; hole = b.z; return vec4(h,min(.85,rust),bare_,b.y); }
  void main(){ vec2 l = vec2(box.x+v.x*box.z,box.y+(1.-v.y)*box.w); vec4 s = tex(l); float al = s.a;
    if(guns==1){ vec4 d = abs(s-texture2D(bare,v)); al *= smoothstep(.02,.06,d.r+d.g+d.b+d.a); }
    if(s.a < .02){ gl_FragColor = mode==0?vec4(0.):vec4(.5,.5,.8,0.); return; }
    float ho,we,x1,x2; vec4 w = wear(l,ho,we); vec4 ma = texture2D(macro,v); vec3 c = s.rgb/max(s.a,.01); float lu = dot(c,vec3(.3,.5,.2)), fine = ns(l*2.6);
    if(mode==0){
      if(kind==1){ float red = smoothstep(.06,.2,c.r-c.g); c *= mix(vec3(.62,.64,.66),vec3(.95),red)*(.84+fb(l*.09+50.)*.4); vec3 steel = vec3(.5,.53,.55)*(.7+.5*fine), ru = mix(vec3(.24,.095,.04),vec3(.62,.29,.1),fine*.75+ns(l*.7)*.3);
        c = mix(c,mix(steel,vec3(.36,.2,.13),red*.6),w.z*(1.-w.y*.8)); c = mix(c,ru*(.55+lu*.75),w.y*.88); c = mix(c,vec3(.24,.32,.18)*(.6+fine*.7),min(.6,we)); }
      else { c *= .86+(ns(l*.07+vec2(20.,0.))*.6+ns(l*.3)*.4)*.34; c *= 1.-max(0.,ns(vec2(l.x*.8+5.,l.y*.05))*.6+ns(vec2(l.x*2.4,l.y*.1))*.4-.56)*1.2; c *= 1.-w.z*.55; c = mix(c,vec3(.27,.36,.16)*(.5+lu*.9),we); }
      c = mix(c,vec3(.58,.56,.48)*(.68+.4*fine)*(1.-ho*.78),w.w); gl_FragColor = vec4(c,al); }
    else { float e = max(.16,1./res); vec3 n = vec3(ma.xy*2.-1.,0.); if(ma.a < .5) n = vec3(0.);
      if(kind==1 && l.y > deck(l.x)+.3){ float u = sat((l.y-deck(l.x))/38.); n.y = mix(.16,-.62,u*u); n.x = -.6*smoothstep(-130.,-190.,l.x)+.45*smoothstep(130.,190.,l.x); }
      n.xy *= 1.-hueco(l).x; float hx = wear(l+vec2(e,0.),x1,x2).x-w.x, hy = wear(l+vec2(0.,e),x1,x2).x-w.x; vec2 g = clamp(vec2(-hx,hy)/e*(kind==1?.42:.5),-1.3,1.3);
      n.z = sqrt(max(.08,1.-dot(n.xy,n.xy))); n = normalize(vec3(n.xy+g*n.z,n.z)); float ro, me;
      if(kind==1){ ro = mix(.44,.3,w.z); ro = mix(ro,.86,max(w.y,min(1.,we*1.5))); ro += (fine-.5)*.16; me = mix(.18,.85,w.z)*(1.-w.y)*(1.-min(1.,we*1.6)); }
      else { ro = mix(.74,.36,ma.b)+(fine-.5)*.18; ro = mix(ro,.9,we); me = 0.; } ro = mix(ro,.8,w.w); me *= 1.-w.w;
      gl_FragColor = vec4(n.xy*.5+.5,clamp(ro,.12,1.),me); } }`,bk);
