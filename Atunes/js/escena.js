// Qué hay en la escena, los faros del barco, los efectos de pantalla y cómo se pinta cada cuadro

// ---------- piezas de la escena ----------
const world = new THREE.Scene(), occScene = new THREE.Scene(), eye = new THREE.OrthographicCamera(0,1,0,1,-10,10);
const quadGeo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2)); g.setAttribute('loc',new THREE.BufferAttribute(new Float32Array(8),2)); g.setIndex([0,1,2,1,3,2]); return g; };
function setQuad(g,X,Y,w,h,M=new DOMMatrix()){ [[X,Y],[X+w,Y],[X,Y+h],[X+w,Y+h]].forEach(([x,y],i) => { g.attributes.position.setXYZ(i,M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f,0); g.attributes.loc.setXY(i,x,y); }); g.attributes.position.needsUpdate = g.attributes.loc.needsUpdate = true; }
const put = (geo,mat,order,sc=world) => { const m = new THREE.Mesh(geo,mat); m.frustumCulled = false; m.renderOrder = order; sc.add(m); return m; };
const backGeo = quadGeo();
put(backGeo,shader(GLL+`uniform sampler2D whaleT,sandA,sandB; uniform vec4 sh[3],spot;
  void main(){ vec2 u = vec2(p.x/R.x,1.-p.y/R.y); vec3 c = lin(texture2D(sea,u).rgb)*mix(1.,.72,smoothstep(.1,.8,p.y/R.y)); vec4 ry = texture2D(rays,u);
    float y = p.y/(R.y*.26); if(y < 1.){ float near = 1.12-y; vec2 q = vec2((p.x*.5-R.x*.21)/(near*1.9),78./near)/256.;                       // la superficie, vista desde abajo
      float s = texture2D(cMap,q+vec2(-T*.035,-T*.02)).a*texture2D(cMap,q+vec2(T*.027,-T*.012+.4)).a; c += vec3(.42,.86,.95)*s*pow(1.-max(y,0.),1.7)*.95; }
    vec4 w = texture2D(whaleT,u); c = c*(1.-w.a)+lin(w.rgb)*1.08; c += vec3(.17,.5,.62)*ry.r*(1.-w.a*.5);
    float g = (bedY+bedH-p.y)/(bedH*${SAND_UP}); if(g < 1.){ vec2 k = vec2(u.x,g); vec4 a = texture2D(sandA,k); if(a.a > .003){ vec4 b = texture2D(sandB,k); vec3 n = vec3(b.xy*2.-1.,0.); n.z = sqrt(max(.05,1.-dot(n.xy,n.xy)));
        float q = sat((p.y-bedY)/bedH), z = 1./(q*.85+.2), ao = b.a; for(int i=0;i<3;i++){ vec2 e = (p-sh[i].xy)/sh[i].zw; ao *= 1.-.8*exp(-dot(e,e)*2.2); }
        vec3 al = lin(a.rgb), s = vec3(1.,.97,.9)*through(.24+(1.-q)*.75)*1.75*(1.-ry.g*.8);
        vec3 ca = caust(vec2((p.x-R.x*.5)*z*.0052*900./max(R.y,500.),z*1.25)*.62+.371)*smoothstep(0.,.35,q);
        vec3 r = al*(s*(sat(dot(n,SUN))*.8+ca*1.15)*mix(ao,1.,.15)+vec3(.06,.17,.23)*ao); r += .03*ggx(n,SUN,.55)*s*ao;
        for(int i=0;i<4;i++){ if(LP[i].w<=0.) continue; vec2 d = vec2(LP[i].x-p.x,(p.y-LP[i].y-LP[i].w*.12)*2.1); float t = length(d)/LP[i].w; r += al*LC[i]*pow(sat(1.-t/1.7),2.)*(.55+.45*n.z+n.x*sign(d.x)*.5)*.75; }
        { vec2 e = (p-spot.xy)/(spot.z*vec2(1.5,.5)); r += al*vec3(1.,.9,.62)*spot.w*1.25*exp(-dot(e,e)*1.6)*(.7+.5*n.z); }
        r = mix(water(p),r,smoothstep(-.12,.4,q)*.9+.1); c = mix(c,r,a.a); } }
    gl_FragColor = vec4(c,1.); }`,{},{transparent:false}),0);
// los atunes, cuando van por atrás
put(backGeo,shader('uniform sampler2D fishB; uniform vec2 R; void main(){ gl_FragColor = texture2D(fishB,vec2(p.x/R.x,1.-p.y/R.y)); }',{},{blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor}),4);
// cardumen lejano
const fishGeo = new THREE.BufferGeometry(), fishP = new Float32Array(school.length*18*3); fishGeo.setAttribute('position',new THREE.BufferAttribute(fishP,3)); fishGeo.setAttribute('loc',new THREE.BufferAttribute(new Float32Array(school.length*18*2),2)); fishGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(school.length*18*2),2));
put(fishGeo,shader(GLL+'void main(){ gl_FragColor = vec4(water(p)*.42,.8); }'),1);
function stepSchool(){
  const k = Math.min(W,H*1.6), cx = ((t*.011+.45)%1.5-.25)*W, cy = H*(.3+Math.sin(t*.13)*.05); let o = 0;
  for(const f of school){
    const x = cx+f.x*k+Math.sin(t*.5+f.p)*k*.008, y = cy+f.y*k*1.4+Math.sin(t*.7+f.p*2)*k*.005+Math.sin(t*.35+f.x*22)*k*.01, L = k*.0075*f.s, b = Math.sin(t*8+f.p)*L*.18;
    const A = [x+L,y], B = [x+L*.3,y-L*.27], C = [x-L*.3,y-L*.22], D = [x-L*.8,y+b*.4], E = [x-L*.3,y+L*.22], F = [x+L*.3,y+L*.27];
    for(const q of [A,B,F, B,C,F, C,E,F, C,D,E, D,[x-L*1.35,y-L*.38+b],[x-L*1.2,y+b], D,[x-L*1.2,y+b],[x-L*1.35,y+L*.38+b]]){ fishP[o++] = q[0]; fishP[o++] = q[1]; fishP[o++] = 0; }
  }
  fishGeo.attributes.position.needsUpdate = true;
}
// barco, castillo y limón
const OBJ = `uniform vec4 spot; uniform sampler2D A,B,E; uniform float kind,far; 
  void main(){ vec4 a = texture2D(A,v); if(a.a < .004) discard; vec4 b = texture2D(B,v), e = texture2D(E,v); vec3 al = lin(a.rgb), c; vec3 n = vec3(b.xy*2.-1.,0.); n.z = sqrt(max(.04,1.-dot(n.xy,n.xy)));
    if(kind > 1.5){ vec4 ry = texture2D(rays,vec2(p.x/R.x,1.-p.y/R.y)); c = al*vec3(.86,1.,1.)*(1.02-ry.g*.4)+al*caust(p/230.)*smoothstep(6.,-24.,L.y)*.9; c += al*vec3(1.,.92,.68)*spot.w*(.35+.75*sat((p.x-spot.x)/spot.z*.7+.5)*sat((spot.y-p.y)/spot.z+.55)); for(int i=0;i<4;i++) if(LP[i].w>0.) c += al*LC[i]*.4*pow(sat(1.-length(LP[i].xy-p)/(LP[i].w*2.4)),2.); }
    else { float foot = smoothstep(9.,-16.,L.y); if(kind < .5) al = lin(a.rgb/a.a); c = pbr(p,al,n,b.b,kind<.5?0.:b.a,mix(.45,1.,foot)*(kind<.5?mix(.35,1.,b.a):1.),far,300.,kind<.5?b.a:1.);
      if(kind < .5) c += vec3(.05,.2,.26)*pow(1.-n.z,2.)*sat(n.y*.6+.5)*b.a;
      float fl = .9+.1*ns(vec2(T*2.3,floor(e.b*12.+.5)*7.)); vec3 glow = kind > .5 ? vec3(1.,.72,.34) : vec3(1.,.6,.2); c += al*glow*e.g*2.6*fl+glow*mix(vec3(1.),vec3(1.,1.3,2.1),e.r*.35)*e.r*e.r*3.4*fl; }
    c = mix(c,water(p),far*.4); c += vec3(.16,.42,.52)*texture2D(rays,vec2(p.x/R.x,1.-p.y/R.y)).r*.4; gl_FragColor = vec4(c,a.a); }`;
const objs = ['castle','ship','lemon','guns'].map((name,i) => {
  const u = {A:{value:null}, B:{value:null}, E:{value:null}, kind:{value:[0,1,2,1][i]}, far:{value:[.1,.13,0,.13][i]}}, geo = quadGeo();
  return {name, u, geo, mesh:put(geo,shader(GLL+OBJ,u),[20,22,30,23][i]), old:[]};
}), [oCastle,oShip,oLemon,oGuns] = objs;
for(const o of [oCastle,oShip]) put(o.geo,shader('uniform sampler2D A; void main(){ gl_FragColor = vec4(0.,texture2D(A,v).a,0.,1.); }',{A:o.u.A},{blending:THREE.AdditiveBlending}),2,occScene);
put(backGeo,shader('uniform sampler2D whaleT; uniform vec2 R; void main(){ gl_FragColor = vec4(texture2D(whaleT,vec2(p.x/R.x,1.-p.y/R.y)).a,0.,0.,1.); }',{},{transparent:false}),0,occScene);
put(backGeo,shader('uniform sampler2D fishT; uniform vec2 R; void main(){ gl_FragColor = vec4(texture2D(fishT,vec2(p.x/R.x,1.-p.y/R.y)).a*.3,0.,0.,1.); }',{},{blending:THREE.AdditiveBlending}),1,occScene);   // los atunes también dan un poco de sombra
// los tubos: una tira por cañón, que se desliza dentro de su funda
{ const n = GUNS.length*3; oGuns.geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3)); oGuns.geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*8),2)); oGuns.geo.setAttribute('loc',new THREE.BufferAttribute(new Float32Array(n*8),2));
  oGuns.geo.setIndex(Array.from({length:n},(_,i) => [0,1,2,1,3,2].map(k => k+i*4)).flat()); }
function stepBarrels(){
  const g0 = oGuns.geo.attributes, M = shipM; let i = 0;
  for(const g of GUNS){ const [ax,ay] = g.ax, l = Math.hypot(ax,ay), nx = -ay/l*3*g.k, ny = ax/l*3*g.k, back = salvo ? recoil(salvo.t-g.at)*9*g.k : 0, [qx,qy] = shake(g);
    for(const [X,Y] of g.root) for(const [s,w] of [[4.6,-1],[BARREL+6,-1],[4.6,1],[BARREL+6,1]]){ const x = X+ax*s*g.k+nx*w, y = Y+ay*s*g.k+ny*w, u = x+ax*back, z = y+ay*back;
      g0.position.setXYZ(i,M.a*(x+qx)+M.c*(y+qy)+M.e,M.b*(x+qx)+M.d*(y+qy)+M.f,0); g0.loc.setXY(i,u,z); g0.uv.setXY(i,(u+205)/410,1-(z+156)/170); i++; } }
  for(const n of ['position','uv','loc']) g0[n].needsUpdate = true;
}
// la puerta se sigue pintando aparte; aquí entra como una textura pequeña
const gateU = {A:{value:null}, fog:{value:0}}, gateGeo = quadGeo(), gateMesh = put(gateGeo,shader(GLL+'uniform sampler2D A; uniform float fog; void main(){ vec4 a = texture2D(A,v); vec3 c = lin(a.rgb/max(a.a,.01)); gl_FragColor = vec4(c*mix(.5,1.9,fog),a.a); }',gateU),21);
// luces del barco: salen del propio acero. Las de este lado nacen como un resplandor en la plancha o en las ventanas;
// las del otro lado (atras) no se ven: solo su luz, que asoma por detrás del barco
// x, y: de dónde sale, en unidades del barco; a: hacia dónde (0 = popa, positivo = hacia abajo); sway: cuánto se mueve; len: alcance; k: fuerza; ancho: qué tanto se abre
const FAROS = [
  {x:-179, y:-38.5, limon:true, sway:.008, w:.31, k:.95, ancho:.05, tono:[1,.93,.7]},                 // proa: alumbran el limón, como si fuera el tesoro
  {x:-182, y:-43.5, limon:true, sway:.008, w:.23, k:.95, ancho:.05, tono:[1,.93,.7], atras:true},
  // torre: en cada nivel, una sale de las ventanas de este lado y otra del otro lado, a la misma altura
  {x:-3,    y:-122.6, a:Math.PI+.33, sway:.03, w:.15, len:250, k:.62, ancho:.08, tono:[1,.95,.8]},       // penúltimo nivel: hacia adelante y arriba
  {x:-11,   y:-122.6, a:Math.PI+.12, sway:.03, w:.15, len:250, k:.72, ancho:.08, tono:[1,.95,.8], atras:true},
  {x:-3,    y:-96.7,  a:Math.PI-.35, sway:.03, w:.17, len:240, k:.62, ancho:.08, tono:[1,.95,.8]},       // nivel del medio: hacia adelante y abajo
  {x:-11,   y:-96.7,  a:Math.PI-.13, sway:.03, w:.17, len:240, k:.72, ancho:.08, tono:[1,.95,.8], atras:true},
  {x:35.5,  y:-87,    a:.36, sway:.03, w:.13, len:220, k:.62, ancho:.08, tono:[.86,.97,.9]},             // chimenea, hacia atrás y abajo: una de este lado y otra del otro, a la misma altura
  {x:39.5,  y:-87,    a:.13, sway:.03, w:.13, len:220, k:.7,  ancho:.08, tono:[.86,.97,.9], atras:true},
];
for(const f of FAROS){
  f.geo = quadGeo(); f.u = {kb:{value:f.k}, fase:{value:f.x}, r0:{value:.01}, ancho:{value:f.ancho}, tono:{value:new THREE.Vector3(...f.tono)}, lejos:{value:f.limon?1:0}};
  put(f.geo,shader(GLL+`uniform float kb,fase,r0,ancho,lejos; uniform vec3 tono; void main(){ float x = L.x, w = r0+max(x,0.)*ancho, e = abs(L.y)/w; float d = fb(vec2(x*9.-T*.25+fase,L.y*16.+T*.1));
    float fade = mix(pow(max(0.,1.-x),1.6)/(1.+x*5.),smoothstep(1.,.8,x)/(1.+x*2.2),lejos), s = exp(-e*e*2.2)*fade*(.3+1.1*d)*smoothstep(-.002,.004,x);
    gl_FragColor = vec4(tono*through(x*.8)*s*kb,1.); }`,f.u,{blending:THREE.AdditiveBlending}),f.atras ? 21.5 : 25);
  if(f.atras) continue;
  f.ranura = quadGeo();                                          // sin lámpara ni marco: solo el resplandor donde nace la luz
  put(f.ranura,shader(GLL+`uniform vec3 tono; void main(){ float r = length(L*vec2(1.5,.85)); gl_FragColor = vec4(tono*(exp(-r*r*1.1)*1.7+exp(-r*.95)*.4)*smoothstep(6.,3.,length(L)),1.); }`,{tono:f.u.tono},{blending:THREE.AdditiveBlending}),24);
}
function stepBeams(){
  const s = Math.hypot(shipM.a,shipM.b), L0 = lemonSpot, tilt = Math.atan2(shipM.b,shipM.a); let glow = 0;
  for(const f of FAROS){
    const o = new DOMPoint(f.x,f.y).matrixTransform(shipM), dx = L0.x-o.x, dy = L0.y-o.y, dist = Math.hypot(dx,dy);
    const len = f.limon ? dist*1.18 : f.len*s, a = (f.limon ? Math.atan2(dy,dx) : f.a+tilt)+Math.sin(t*f.w*2)*f.sway, ca = Math.cos(a), sa = Math.sin(a);
    const lay = (geo,k,X0,X1,Y) => { const g = geo.attributes; [[X0,-Y],[X1,-Y],[X0,Y],[X1,Y]].forEach(([x,y],i) => { g.position.setXYZ(i,o.x+(x*ca-y*sa)*k,o.y+(x*sa+y*ca)*k,0); g.loc.setXY(i,x,y); }); g.position.needsUpdate = g.loc.needsUpdate = true; };
    f.u.r0.value = 1.7*s/len; lay(f.geo,len,-.01,1,(f.u.r0.value+f.ancho)*1.5); if(f.ranura) lay(f.ranura,s,-6,6,6); if(f.limon) glow += f.k*.55;
  }
  U.spot.value.set(L0.x,L0.y+L0.ry*.55,L0.rx*1.25,glow);        // la mancha de luz donde está el limón
}

// ---------- efectos de pantalla ----------
let Q = 1, RT = {}; const src = {value:null}, src2 = {value:null}, stepU = {value:V2()}, knee = {value:0};
// rayos de sol: cada punto mira hacia el sol y pregunta si algo se lo tapa
const raysMat = full(GLN+`uniform sampler2D src; uniform vec2 R; uniform float T; void main(){ vec2 p = vec2(v.x*R.x,(1.-v.y)*R.y), S = vec2(R.x*.42,-R.y*.5), d = S-p; float a = d.x/-d.y, L = p.y/-d.y, jit = rn(ivec2(gl_FragCoord.xy)), w = 0., s = 0.;
    for(int i=0;i<26;i++){ vec2 q = p+d*L*(float(i)+jit)/26.; vec2 m = textureLod(src,vec2(q.x/R.x,1.-q.y/R.y),0.).rg; w += m.r; s += m.g*(1.-float(i)/26.); }
    float hid = 1.-exp(-w*.34), wall = 1.-exp(-s*.13);
    float k = pow(ns(vec2(a*13.+T*.05,T*.13)),2.2)*.75+pow(ns(vec2(a*31.-T*.07,T*.19+40.)),3.)*.55+ns(vec2(a*4.,T*.08+9.))*.16, y = p.y/R.y;
    gl_FragColor = vec4(k*pow(max(0.,1.-y*.86),1.45)*(.72+.28*fb(vec2(p.x*.006,p.y*.004-T*.05)))*(1.-hid*.93)*(1.-wall*.6),hid,wall,1.); }`,{src});
const soft = full(`uniform sampler2D src; uniform vec2 stepU; void main(){ vec4 c = texture2D(src,v)*.227; c += (texture2D(src,v+stepU*1.38)+texture2D(src,v-stepU*1.38))*.316+(texture2D(src,v+stepU*3.23)+texture2D(src,v-stepU*3.23))*.0705; gl_FragColor = c; }`,{src,stepU});
const over = full('uniform sampler2D src; void main(){ gl_FragColor = texture2D(src,v); }',{src},{blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, transparent:true});
const bright = full(`uniform sampler2D src; uniform vec2 stepU; uniform float knee; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i%2,i/2)*2.-1.; vec3 s = min(texture2D(src,v+o*stepU).rgb,vec3(9.)); float m = max(s.r,max(s.g,s.b)); c += s*(knee>0.?max(0.,m-knee)/(m+.001):1.); } gl_FragColor = vec4(c*.25,1.); }`,{src,stepU,knee});
const grade = full(GLN+`uniform sampler2D src,b0,b1,b2,b3; uniform vec2 R; void main(){ vec3 c = texture2D(src,v).rgb; c += texture2D(b0,v).rgb*.2+texture2D(b1,v).rgb*.24+texture2D(b2,v).rgb*.24+texture2D(b3,v).rgb*.2;      // brillo
    c = 1.-exp(-c*1.36); float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l),c,1.13); c *= mix(vec3(.86,1.,1.1),vec3(1.05,1.,.94),smoothstep(.02,.55,l)); c = max(c,0.); c = mix(c,c*c*(3.-2.*c),.34);                              // sombras frías, luces cálidas
    vec2 q = (v-vec2(.45,.55))*vec2(1.,.9); c *= 1.-.62*smoothstep(.3,.86,length(q))*.7; c = pow(max(c,0.),vec3(1./2.2)); c += (rn(ivec2(gl_FragCoord.xy))-.5)/170.; gl_FragColor = vec4(c,1.); }`,{src,b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null}});
function sizeTargets(){
  for(const k in RT) RT[k].dispose(); const w = W*Q, h = H*Q; bg.setPixelRatio(1); bg.setSize(Math.round(w),Math.round(h),false);
  RT = {main:target(w,h,{type:HDR}), whale:target(w,h,{depthBuffer:true,samples:4}), ...Object.fromEntries(['fish','fishB'].map(k => [k,target(w,h,{type:HDR,depthBuffer:true,samples:Q>.6?4:0})])), occ:target(w/4,h/4), r1:target(w/4,h/4,{type:HDR}), r2:target(w/4,h/4,{type:HDR})};
  for(let i=0;i<4;i++){ RT['a'+i] = target(w/2**(i+1),h/2**(i+1),{type:HDR}); RT['c'+i] = target(w/2**(i+1),h/2**(i+1),{type:HDR}); grade.uniforms['b'+i].value = RT['a'+i].texture; }
  U.whaleT.value = RT.whale.texture; U.fishT.value = RT.fish.texture; U.fishB.value = RT.fishB.texture; U.rays.value = RT.r1.texture; RT.whale.dirty = true;
}
function blur(a,b){ src.value = a.texture; stepU.value.set(1/a.width,0); pass(soft,b); src.value = b.texture; stepU.value.set(0,1/a.height); pass(soft,a); }
const nada = new THREE.Scene(), clear0 = to => { bg.setRenderTarget(to); bg.setClearColor(0,0); bg.clear(); if(to && to.samples) bg.render(nada,flat); };   // pintar «nada» hace que el borrado se aplique de verdad

// ---------- armar todo para el tamaño de la ventana ----------
function bakeObject(o,k,macro,emis,b,kind,bare){
  for(const x of o.old) x.dispose(); const raw = canvasTex(k), ma = canvasTex(macro); raw.premultiplyAlpha = false; o.old = [raw,ma];
  bk.raw.value = raw; bk.macro.value = ma; bk.box.value.set(...b); bk.res.value = k.width/b[2]; bk.kind.value = kind; bk.guns.value = bare ? 1 : 0; bk.bare.value = bare||null;
  for(const [m,n] of [[0,'A'],[1,'B']]){ const r = target(k.width,k.height,mipped); bk.mode.value = m; pass(objBake,r); o.u[n].value = r.texture; o.old.push(r); }
  if(emis){ const e = canvasTex(emis); o.u.E.value = e; o.old.push(e); }
}
// dibuja en una hoja con las unidades propias del adorno
function sheet(b,res,draw){ const k = layer(b[2]*res,b[3]*res), main = c; c = k.getContext('2d'); c.setTransform(res,0,0,res,-b[0]*res,-b[1]*res); draw(); c = main; return k; }
// lámina de volumen: rojo y verde dicen hacia dónde mira cada superficie; azul, si es pizarra mojada
const cyl = (cx,r,y0,y1,ny=0,wet=0) => { const g = c.createLinearGradient(cx-r,0,cx+r,0); for(let i=0;i<=8;i++){ const x = i/4-1; g.addColorStop(i/8,rgb(128+118*x,128+127*ny,wet)); } c.fillStyle = g; c.fillRect(cx-r,y0,r*2,y1-y0); };
const wall = (x0,x1,y0,y1,ny=0) => { c.fillStyle = rgb(128,128+127*ny,0); c.fillRect(x0,y0,x1-x0,y1-y0); };
function shipShape(){
  wall(-48,84,-62,-36,.05); cyl(36,13,-104,-58,.05); for(let y=-59;y>-120;y-=1) cyl(-5-(-59-y)*.012,16.5-(-59-y)*.1,y-1.1,y+.1,.06); cyl(-5.5,18,-132,-126,.1);
  for(const g of GUNS){ cyl(g.x,9.7,g.y,g.y+g.base+4); for(const f of g.faces||[]){ c.beginPath(); f.q.forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = rgb(128+118*f.n[0],128+118*(f.n[1]*UP-f.n[2]*TILT),0); c.fill(); } }
}
// luces encendidas. rojo: el foco; verde: la luz que cae alrededor; azul: cuál es, para que titile por su cuenta
function shipLamps(){
  const dot = (x,y,r,v,h) => { const g = c.createRadialGradient(x,y,0,x,y,h); g.addColorStop(0,rgb(0,150*v,0)); g.addColorStop(1,'#000000'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x-h,y-h,h*2,h*2); c.globalCompositeOperation = 'source-over'; c.fillStyle = rgb(255*v,120,(Math.abs(x|0)%12)*21); c.beginPath(); c.arc(x,y,r,0,7); c.fill(); };
  for(const [x,y] of shipHoles) if(noise(x*.7+300,y*3.1) > .66) dot(x,y,.55,.62,3.6);
  for(const [y,a,b] of [[-76,-22.5,11],[-93,-21,9],[-119,-18,7]]) for(let x=a+4.2;x<b-5.4;x+=1.9) if(noise(x*3.3,y) > .42){ c.fillStyle = rgb(170,110,90); c.fillRect(x,y-4.4,1.2,1.8); }
}
let shipHoles = [];
function buildScene(){
  U.R.value.set(W,H); U.bedY.value = H-bedH; U.bedH.value = bedH; setQuad(backGeo,-2,-2,W+4,H+4); { const a = backGeo.attributes; for(let i=0;i<4;i++) a.uv.setXY(i,i%2,i<2?1:0); }
  const d = Math.min(devicePixelRatio||1,1.5), old = [U.sea.value,U.sandA.value,U.sandB.value]; for(const o of buildScene.rt||[]) o.dispose();
  const s1 = target(W*Math.min(1,1600/W),H*Math.min(1,1600/W),{type:HDR}), a = target(W*d,bedH*SAND_UP*d,mipped), b = target(W*d,bedH*SAND_UP*d,mipped); buildScene.rt = [s1,a,b];
  // rocas: grandes al fondo y a los lados, chicas regadas; ninguna encima del nombre ni del limón
  const L = lemonSpot, busy = (x,y,r) => (x-r < nameBox.value.x+nameBox.value.z+12 && y > nameBox.value.y-r) || (Math.abs(x-L.x) < L.rx*1.7+r && Math.abs(y-L.y-L.ry*.6) < L.ry*1.2+r*.6), list = [];
  for(let i=0,n=0;i<400 && n<NR;i++){ const v = n<7 ? rand(.12,.34) : rand(.3,.97), x = rand(.01,.99)*W, y = H-bedH*(1-v), r = (n<7 ? rand(.2,.42) : Math.random()<.35 ? rand(.14,.24) : rand(.035,.1))*bedH*(.55+v*.6); if(busy(x,y,r) || list.some(q => Math.abs(q[0]-x) < (q[2]+r)*.8 && Math.abs(q[1]-y) < (q[2]+r)*.35)) continue; list.push([x,y,r,Math.random()]); n++; }
  list.sort((p,q) => p[1]-q[1]); rocksU.value.forEach((r,i) => list[i] ? r.set(...list[i]) : r.set(0,0,0,0));
  pass(seaBake,s1); sandMode.value = 0; pass(sandBake,a); sandMode.value = 1; pass(sandBake,b); U.sea.value = s1.texture; U.sandA.value = a.texture; U.sandB.value = b.texture;
  // algas: bosque lejano atrás; matas y pastos adelante, junto a las rocas
  const back = [], front = [], u = Math.min(1.25,H/900), tall = W < H;
  for(let i=0;i<(tall?10:20);i++){ const v = rand(.08,.3), g = Math.floor(rand(0,5)); back.push({x:W*([.02,.36,.5,.63,.985][g]+rand(-.045,.045)), y:H-bedH*(1-v), h:H*rand(.12,.34)*(.7+v), far:.62-v*.9}); }
  // lo que nace detrás del pie del barco o del castillo se dibuja detrás de ellos
  const behind = (x,y) => U.sh.value.some((o,i) => i<2 && Math.abs(x-o.x) < o.z*1.08 && y < o.y+bedH*.03);
  for(const [x,y,r] of list) if(r > bedH*.05) for(let i=0;i<2;i++) (y < H-bedH*.62 || behind(x,y) ? back : front).push({grass:true, x:x+rand(-1.1,1.1)*r, y:y+rand(.02,.12)*r, h:r*rand(.45,.85), n:9, far:clamp(.5-(y-H+bedH)/bedH*.7)});
  for(let i=0;i<(tall?5:13);i++){ const v = rand(.35,.96), x = rand(.02,.99)*W, y = H-bedH*(1-v); if(!busy(x,y,26*u)) (behind(x,y) ? back : front).push({grass:true, x, y, h:rand(20,40)*u*(.5+v), n:15, far:.12*(1-v)}); }
  for(const f of tall ? [.93] : [.345,.985,.955]) front.push({x:W*f, y:H-bedH*(f<.5?.5:.12), h:H*rand(.16,.24), far:.04});
  for(const [m,p] of [[kelpBack,back],[kelpFront,front]]) growKelp(m,p.sort((q,w) => q.y-w.y));
  setQuad(gateGeo,...gateBox()); if(gateU.A.value) gateU.A.value.dispose(); gateU.A.value = canvasTex(gateCv); gateU.A.value.generateMipmaps = false; gateU.A.value.minFilter = THREE.LinearFilter;
  bg.setRenderTarget(null); sizeTargets();
}
let slow = 0, seen = 0;
function drawWorld(now,dt,raw){
  // si la compu va justa, baja un poco la resolución del fondo en vez de trabarse
  if(shown && now > shown+2500 && !document.hidden && raw < 1){ slow += raw; if(++seen >= 50 || slow > 2){ if(slow/seen > .027 && Q > .4){ Q = Math.max(.4,Q-(slow/seen > .06 ? .3 : .15)); sizeTargets(); } seen = slow = 0; } }
  U.T.value = cTime.value = t; stepSchool(); stepBeams(); stepBarrels();
  // luces: la puerta y los tres fogonazos
  const s = castleM.a, f = smooth(.02,.9,gate.k)*(.85+.1*Math.sin(t*1.7)+.05*Math.sin(t*4.3))*(enter ? 1+(enter.k||0)*.8 : 1); U.LP.value[0].set(castleM.e,castleM.f-14*s,26*s,f>0?80*s:0); U.LC.value[0].set(3.4*f,1.75*f,.6*f); gateU.fog.value = f;
  for(let i=0;i<3;i++){ const r = rings[rings.length-1-i], g = r ? Math.min(1,r.t/.05)*Math.exp(-r.t*3.2)*(calm?.3:1) : 0; U.LP.value[i+1].set(r?r.x:0,r?r.y:0,r?26*r.K:1,g>.01?130*r.K:0); U.LC.value[i+1].set(9*g,3.9*g,1.1*g); }
  if(drawWhale(now,dt)) RT.whale.dirty = true; else if(RT.whale.dirty){ clear0(RT.whale); RT.whale.dirty = false; }
  if(drawGate()) gateU.A.value.needsUpdate = true;
  Object.assign(eye,{left:0,right:W,top:0,bottom:H}); eye.updateProjectionMatrix(); bg.setRenderTarget(RT.occ); bg.render(occScene,eye);
  src.value = RT.occ.texture; pass(raysMat,RT.r1); blur(RT.r1,RT.r2);
  if(enter){ const e = enter, x = e.x-e.cx/e.z, y = e.y-e.cy/e.z; Object.assign(eye,{left:x,right:x+W/e.z,top:y,bottom:y+H/e.z}); eye.updateProjectionMatrix(); }   // la cámara cae hacia la puerta
  for(const [k,f] of [['fish',1],['fishB',-1]]){ clear0(RT[k]); U.part.value = f; if([lead,mate].some(p => (p.mesh.position.z-WALL)*f > -p.mesh.scale.x*.7)) bg.render(scene,cam); }
  bg.setRenderTarget(RT.main); bg.render(world,eye); src.value = RT.fish.texture; pass(over,RT.main);
  let from = RT.main; for(let i=0;i<4;i++){ src.value = from.texture; stepU.value.set(.5/from.width,.5/from.height); knee.value = i?0:.8; pass(bright,RT['a'+i]); from = RT['a'+i]; }
  for(let i=0;i<4;i++) blur(RT['a'+i],RT['c'+i]);
  src.value = RT.main.texture; pass(grade,null);
}
