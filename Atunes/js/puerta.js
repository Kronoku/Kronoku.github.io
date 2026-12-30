// La puerta del castillo, el rastrillo, la niebla y el remolino

// rastrillo de la puerta: va aparte para que pueda subir
function drawBars(){
  for(let x=-10;x<=10;x+=4){ line(`M${x}-40V-2`,'#5b4a3c',1.1); line(`M${x-.25}-40V-2`,'#a08a70',.3); path(`M${x-.8}-2h1.6l-.8 3Z`,'#6b594a'); }
  for(let y=-34;y<-3;y+=4.6){ line(`M-12 ${y}H12`,'#54443a',.95); line(`M-12 ${y-.25}H12`,'#96806a',.25);
    for(let x=-10;x<=10;x+=4){ c.beginPath(); c.arc(x,y,.75,0,7); c.fillStyle = '#8c755d'; c.fill(); } }
}
// musgo y humedad del rastrillo, que se pinta aparte
function weathered(draw,X0,Y0,w,h,out){
  const m = c.getTransform();
  const res = Math.min(Math.hypot(m.a,m.b)*1.25, Math.sqrt(2.6e6/(w*h)));
  const k = layer(w*res,h*res), main = c; lights = [];
  c = k.getContext('2d', {willReadFrequently:true}); c.scale(res,res); c.translate(-X0,-Y0); draw(); c = main;
  const q = k.getContext('2d'), img = q.getImageData(0,0,k.width,k.height), px = img.data;
  for(let j=0;j<k.height;j++) for(let i=0;i<k.width;i++){
    const o = (j*k.width+i)*4; if(px[o+3] < 8) continue;
    const x = X0+i/res, y = Y0+j/res;
    const blot = noise(x*.07+20,y*.08)*.6 + noise(x*.3,y*.3+40)*.4, fine = noise(x*2.2,y*2.2), run = noise(x*.8+5,y*.05)*.6 + noise(x*2.4,y*.1)*.4;
    let l = .8 + blot*.34 + (fine-.5)*.2 + (Math.random()-.5)*.09;
    l -= Math.max(0, run-.56)*1.1;                                           // humedad que escurre
    if(Math.abs(noise(x*.12+90,y*.12+7)+noise(x*.6,y*.6)*.25-.62) < .006) l *= .55;   // grietas
    const low = Math.max(0, Math.min(1,(y+95)/95));
    const moss = Math.min(.62, Math.max(0, blot*.65+fine*.35-.6+low*.17)*2.6);
    const alga = [84,104,56], sea = [22,80,114], lum = .4+px[o+1]/210;
    for(let n=0;n<3;n++){ let v = px[o+n]*l; v += (alga[n]*lum-v)*moss; v += (sea[n]-v)*.1; px[o+n] = v; }
  }
  q.putImageData(img,0,0);
  // luz cálida en las ventanas
  for(const [x,y,a,b] of lights){
    const cx = x+a/2, cy = y+b/2, p = new Path2D(gothic(x,y,a,b)), g = q.createRadialGradient(cx,cy+b*.15,0,cx,cy,b*.8);
    g.addColorStop(0,'#fff0b4'); g.addColorStop(.5,'#f6bf56'); g.addColorStop(1,'#b8702a'); q.fillStyle = g; q.fill(p);
    q.save(); q.clip(p); q.strokeStyle = '#3a2a1c'; q.lineWidth = .45; q.beginPath(); q.moveTo(cx,y); q.lineTo(cx,y+b);
    for(let v=y+a;v<y+b;v+=2.6){ q.moveTo(x,v); q.lineTo(x+a,v); } q.stroke(); q.restore();
    const s = q.createRadialGradient(cx,cy,0,cx,cy,b*1.5); s.addColorStop(0,'#ffb84a4d'); s.addColorStop(1,'#ffb84a00');
    q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = s; q.fillRect(cx-b*1.5,cy-b*1.5,b*3,b*3); q.restore();
  }
  if(out){ out.imageSmoothingQuality = 'high'; out.drawImage(k,X0,Y0,w,h); }
  return k;
}

// ---------- la puerta del castillo ----------
// clic en el castillo: sube el rastrillo y aparece la niebla; otro clic y vuelve a bajar. clic en la niebla: te absorbe y carga la otra página
const DESTINO = ruta('FightKnight/'), OPEN_TIME = 1.7, CLOSE_TIME = 1.3, ENTER_TIME = 3.3;
const GX = -13, GY = -41, GW = 26, GH = 46;          // caja de la puerta, en unidades del castillo
let castleM = new DOMMatrix(), gateM = new DOMMatrix(), bars = null, gateMask = null, gateCv = null, enter = null, sparks = [];
const gate = {t:-1, k:0, u:0, dir:1};                            // t: segundos desde que se abrió; k: qué tan arriba va el rastrillo
const smooth = (a,b,x) => { const u = clamp((x-a)/(b-a)); return u*u*(3-2*u); };
const enPuerta = (x,y) => [gateM.a*x+gateM.c*y+gateM.e, gateM.b*x+gateM.d*y+gateM.f];       // la puerta está de lado: su plano se inclina con el castillo
const gateMid = () => enPuerta(0,-19);
// silueta visible de la puerta: el arco, menos lo que tapa la arena
function cutGate(){
  const d = devicePixelRatio || 1, k = castleM.a*d, w = GW*castleM.a, h = GH*castleM.a;
  gateMask = layer(w*d,h*d); gateCv = layer(w*d,h*d);
  const q = gateMask.getContext('2d'); q.setTransform(k,0,0,k,-GX*k,-GY*k); q.fill(new Path2D(gothic(-12,-38,24,46)));
  q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.moveTo(-14,9); for(let x=-14;x<=14;x+=.7) q.lineTo(x,.4-noise(x*.3+7,2)*1.6); q.lineTo(14,9); q.fill();     // la arena del umbral
}
const onCastle = p => { if(!p || !bars) return false; const x = (p.x-castleM.e)/castleM.a, y = (p.y-castleM.f)/castleM.a, k = castleCol.get(Math.floor(x/4)); return !!k && y > k[0] && y < k[1]; };
const onGate = p => { if(!p || !bars) return false; const {x,y} = new DOMPoint(p.x,p.y).matrixTransform(gateM.inverse()), e = 9/castleM.a; return Math.abs(x)<12+e && y>-38-e && y<4+e; };
const gateReady = () => gate.k > .92 && !enter;

const NOISE = `
  precision highp float;
  float h2(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(p); p = mat2(1.6,1.2,-1.2,1.6)*p+3.1; a *= .5; } return s; }
  // cortina de niebla dorada: velos que se doblan sobre sí mismos, con hebras encendidas
  vec3 mist(vec2 p, float t){
    vec2 q = vec2(fbm(p*.8+vec2(0.,-t*.2)), fbm(p*.8+vec2(5.2,t*.15)));
    float n = fbm(p*vec2(1.5,.55)+q*1.5+vec2(0.,-t*.26));
    float v = pow(1.-abs(2.*fbm(p*vec2(1.7,.5)+q*1.6+vec2(t*.05,-t*.14))-1.),3.5);
    vec3 c = mix(vec3(.66,.40,.13),vec3(.97,.74,.36),smoothstep(.25,.6,n));
    return mix(c,vec3(1.,.96,.82),clamp(v*.5+smoothstep(.5,.8,n)*.7,0.,1.));
  }`;
const quad = (frag,uniforms) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({uniforms, transparent:true, depthTest:false, depthWrite:false,
    vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader:NOISE+frag}));
  m.frustumCulled = false; const sc = new THREE.Scene(); sc.add(m); return sc;
};
// niebla de la puerta: dos velos pintados una sola vez, que luego solo se deslizan (así no frena la página)
let veils = null;
function makeVeils(){
  const w = 96, h = 320, f2 = (x,y) => noise(x,y)*.55+noise(x*2.1+9,y*2.1)*.28+noise(x*4.3,y*4.3+7)*.17;
  veils = [0,1].map(n => {
    const k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data;
    const at = (x,y) => { const a = f2(x*.022+n*40,y*.016+n*13)*2.4; return f2(x*.035+a+n*70,y*.013+a*.8+20); };
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const m = clamp((y-h*.6)/(h*.4)), v = m ? mix(at(x,y),at(x,y-h),m*m*(3-2*m)) : at(x,y), o = (y*w+x)*4;       // el final empata con el inicio
      if(n){ const e = Math.max(0,1-Math.abs(v-.5)*7)**1.6; px[o] = 255; px[o+1] = 244; px[o+2] = 212; px[o+3] = 215*e; }
      else { const e = smooth(.3,.68,v); px[o] = mix(178,255,e); px[o+1] = mix(108,216,e); px[o+2] = mix(38,138,e); px[o+3] = 255; }
    }
    q.putImageData(img,0,0); return k;
  });
}
// remolino que se traga la pantalla. C: centro de la puerta, A: medio ancho del arco, en píxeles
const eU = {T:{value:0}, R:{value:new THREE.Vector2()}, C:{value:new THREE.Vector2()}, A:{value:1}, k:{value:0}, far:{value:0}, cover:{value:0}, flash:{value:0}, arco:{value:new THREE.Vector4(1,0,0,1)}};
const enterScene = quad(`uniform float T,A,k,far,cover,flash; uniform vec2 R,C; uniform vec4 arco;
  float ray(float a, float l, float n){                                                            // hebras que giran sin costura
    float x = fract(a/6.28318)*n, i = floor(x), f = fract(x); f = f*f*(3.-2.*f); float j = floor(l), g = fract(l); g = g*g*(3.-2.*g);
    float i2 = mod(i+1.,n); return mix(mix(h2(vec2(i,j)),h2(vec2(i2,j)),f),mix(h2(vec2(i,j+1.)),h2(vec2(i2,j+1.)),f),g); }
  void main(){
    vec2 px = gl_FragCoord.xy-C, p = vec2(dot(arco.xy,px),dot(arco.zw,px))/A; float r = length(px)/length(R), l = log(r+.012), a = atan(px.y,px.x);
    float s = a+l*1.5+T*1.1;
    // arco de la puerta
    float y = 12.*(1.583-p.y), q = clamp((-12.+sqrt(144.+33.6*max(y,0.)))/16.8,0.,1.), half_ = 1.-(1.-q)*(1.-q);
    float soft = .03+.5*far, in_ = smoothstep(-soft,soft,half_-abs(p.x))*smoothstep(0.,.5,y)*smoothstep(-1.75-far*3.,-1.5,p.y);
    // por dentro: primero la cortina, luego el túnel
    vec2 d = vec2(cos(s),sin(s)); vec3 tun = vec3(0.), col = vec3(0.);
    if(in_ > .001 && far < 1.) col = mist(vec2(p.x,p.y+1.583),T*.8);
    if(max(in_*far,cover) > .001){ float n = fbm(d*1.7+vec2(l*1.3+T*1.5,l*.6-T*.4)), n2 = fbm(d*3.1+vec2(-l,l*2.4+T*2.6));
    tun = mix(vec3(.22,.1,.02),vec3(.95,.6,.2),smoothstep(.25,.7,n)); tun = mix(tun,vec3(1.,.95,.8),pow(n2,2.2)*1.3+smoothstep(.35,.0,r)*.75); }
    col = mix(col,tun,far);
    // por fuera: luz arrastrada hacia la puerta
    float st = pow(ray(s,l*3.2+T*3.4,46.),6.)*1.1+pow(ray(s*1.+1.3,l*2.1+T*2.3,23.),5.)*.7, reach = smoothstep(1.1*k,.0,r)*k;
    float out_ = clamp(st*reach*1.3+exp(-r*9.)*k*.55,0.,.95);
    float al = max(in_*min(1.,k*2.5),out_); vec3 c = mix(vec3(1.,.8,.42),col,in_);
    al = max(al,cover); c = mix(c,tun,cover*(1.-in_)); c = mix(c,vec3(.953,.875,.682),flash); al = max(al,flash);
    gl_FragColor = vec4(c,al);
  }`, eU);

// cada clic en el castillo cambia el rumbo: si está abajo sube, si está arriba baja
function moveGate(){ if(gate.t < 0){ gate.t = 0; gate.dir = 1; } else gate.dir *= -1; }
function goIn(){
  if(enter) return; const [x,y] = gateMid(); enter = {t:0, x, y, z:1, cx:x, cy:y, gone:false}; document.body.classList.add('entra');
  gl.setPixelRatio(1);                               // en pantallas muy finas, el remolino no necesita tanto detalle
}
// al volver con «atrás», todo regresa a su lugar
addEventListener('pageshow', e => { if(!e.persisted) return; enter = null; gl.setPixelRatio(Math.min(devicePixelRatio,2)); document.body.classList.remove('entra'); lead.mesh.visible = mate.mesh.visible = true; });
function stepGate(dt){
  if(gate.t >= 0){
    gate.t += dt; if(gate.t > .08) gate.u = clamp(gate.u+gate.dir*dt/(gate.dir>0?OPEN_TIME:CLOSE_TIME));          // sube o baja seguido, con un pulso leve de cadena
    const u = gate.u, before = gate.k, bub1 = (n,y0,y1,r1) => { for(let i=0;i<n;i++){ const [x,y] = enPuerta(rand(GX,GX+GW),GY+GH*rand(y0,y1)); burst.push({x, y, r:rand(1,r1), p:Math.random()*7, wait:0}); } };
    gate.k = u >= 1 ? 1 : u <= 0 ? 0 : clamp(u*u*(3-2*u)+.009*Math.sin(u*44)*Math.sin(u*Math.PI));
    if(gate.k !== before && gate.k < 1 && Math.random() < dt*26) bub1(1,.75,.95,3.6);
    if(gate.dir < 0 && u <= 0){ gate.t = -1; bub1(12,.86,.97,4.5); }                         // golpe al cerrar
    if(gate.k > .3 && Math.random() < dt*(enter?60:15)*gate.k){ const s = castleM.a; sparks.push({x:rand(-11,11), y:rand(-32,0), vx:rand(-5,5), vy:rand(-9,-1), s:rand(.25,.75)*Math.max(1,1.3/s), t:0, l:rand(1.4,3.4), p:Math.random()*7}); }
  }
  for(const p of sparks){ p.t += dt; p.x += (p.vx+Math.sin(p.t*2+p.p)*4)*dt; p.y += p.vy*dt; }
  sparks = sparks.filter(p => p.t < p.l);
  if(enter && !enter.gone){
    const e = enter, t = e.t += dt/speed; if(calm){ e.k = 0; e.flash = smooth(0,.9,t); if(t > 1){ e.gone = true; location.href = DESTINO; } return; }
    const u = clamp((t-.5)/2.1)**2.3, m = smooth(.4,2.2,t);
    e.z = Math.exp(u*Math.log(1.7*Math.hypot(W,H)/(12*castleM.a))); e.cx = mix(e.x,W/2,m); e.cy = mix(e.y,H/2,m);
    e.cx = Math.max(W-(W-e.x)*e.z, Math.min(e.x*e.z,e.cx)); e.cy = Math.max(H-(H-e.y)*e.z, Math.min(e.y*e.z,e.cy));      // sin enseñar las orillas
    e.k = smooth(0,1,t); e.far = smooth(1.5,2.3,t); e.cover = smooth(2.1,2.6,t); e.flash = smooth(2.65,3.2,t);
    if(t > ENTER_TIME){ e.gone = true; location.href = DESTINO; }
  }
}
function drawGate(){
  if(!bars || (gate.t < 0 && gateCv.still)) return false;          // cerrada no cambia
  gateCv.still = gate.t < 0;
  const q = gateCv.getContext('2d'), w = gateCv.width, h = gateCv.height, k = w/GW, fog = smooth(.02,.75,gate.k);
  q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.fillStyle = '#070c10'; q.fillRect(0,0,w,h);
  const g = q.createLinearGradient(0,h,0,h*.2); g.addColorStop(0,'#c98a2e55'); g.addColorStop(1,'#c98a2e00'); q.fillStyle = g; q.fillRect(0,0,w,h);   // un brillo que asoma
  if(fog > 0){
    if(!veils) makeVeils();
    const roll = (v,speed,sway,a) => { const H2 = h*1.5, y = -((t*speed*h)%H2); q.globalAlpha = a; for(const o of [0,1,2]) q.drawImage(v,-w*.12+Math.sin(t*.7+sway)*w*.1,y+o*H2,w*1.24,H2+1); };
    roll(veils[0],.09,0,fog); roll(veils[1],.21,2,fog*.8); q.globalCompositeOperation = 'lighter'; roll(veils[1],.13,4,fog*.35);
    const e = q.createLinearGradient(0,0,w,0); e.addColorStop(0,'#ffb84a88'); e.addColorStop(.28,'#ffb84a00'); e.addColorStop(.72,'#ffb84a00'); e.addColorStop(1,'#ffb84a88'); q.globalAlpha = fog; q.fillStyle = e; q.fillRect(0,0,w,h);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  if(gate.k < 1) q.drawImage(bars,0,(0-gate.k*41)*k,26*k,44*k);
  q.globalCompositeOperation = 'destination-in'; q.drawImage(gateMask,0,0,w,h);
  return true;
}
// chispas que salen flotando (la luz dorada la pone la escena)
function drawGateLight(){
  const f = smooth(.02,.9,gate.k); if(!f) return;
  const s = castleM.a;
  c.save(); c.transform(gateM.a,gateM.b,gateM.c,gateM.d,gateM.e,gateM.f); c.globalCompositeOperation = 'lighter';
  for(const p of sparks){ const a = Math.min(1,p.t*3)*(1-p.t/p.l); c.globalAlpha = a; c.fillStyle = '#ffdc93'; c.beginPath(); c.arc(p.x,p.y,p.s,0,7); c.fill(); c.globalAlpha = a*.22; c.beginPath(); c.arc(p.x,p.y,p.s*3,0,7); c.fill(); }
  c.restore();
}
function drawEnter(){
  if(!enter) return; const e = enter, pr = gl.getPixelRatio();
  eU.T.value = e.t; eU.R.value.set(W*pr,H*pr); eU.C.value.set(e.cx*pr,(H-e.cy)*pr); eU.A.value = 12*castleM.a*e.z*pr; { const g = GATE_A, D = g.a*g.d-g.b*g.c; eU.arco.value.set(g.d/D,g.c/D,g.b/D,g.a/D); }     // el arco, inclinado igual que la puerta
  for(const n of ['k','far','cover','flash']) eU[n].value = e[n]||0;
  gl.autoClear = false; gl.render(enterScene,cam); gl.autoClear = true;
}
