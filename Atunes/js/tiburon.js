// El tiburón ballena, y lo que pasa con cada clic

// ---------- tiburón ballena ----------
// Pasa al fondo cada 5 minutos, o al darle clic al limón.
const WHALE_EVERY = 5*60*1000, WHALE_CROSS = 72;   // milisegundos entre pasadas, segundos en cruzar
const WHALE_REST = 30*1000;                        // espera del limón desde que el tiburón se va
const WP = [[0,0,0],[.0025,.018,.02],[.01,.029,.036],[.03,.042,.056],[.07,.056,.075],[.15,.074,.096],[.28,.087,.106],[.42,.08,.09],
            [.58,.055,.058],[.72,.034,.034],[.81,.019,.019],[.86,.012,.012],[.9,.0008,.0008]];
const wArc = arcOf(WP,.9), wMouth = s => -.2*s-7*s*s, wLift = s => .017*Math.exp(-((s/.075)**2));   // boca al frente, cabeza plana arriba
const EYE_S = .084, EYE_V = .03;                    // ojo al nivel de la comisura de la boca
const wWide = s => .5+.17*Math.exp(-(((s-.05)/.09)**2));
const wScene = new THREE.Scene();
wScene.fog = new THREE.Fog(0x105c8c, 0, 5000);      // la distancia lo tiñe de azul
wScene.add(new THREE.HemisphereLight(0xd8f4ff, 0x0d3a58, .95));
const wSun = new THREE.DirectionalLight(0xe8fbff, .6); wSun.position.set(.25,1,.55); wScene.add(wSun);
let whale = null, nextWhale = WHALE_EVERY, whaleDir = -1;

function* whaleSkin(){
  const w = 4096, h = 1024, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data;
  for(let j=0;j<h;j++){ if(j%4===0) yield; for(let i=0;i<w;i++){          // lomo oscuro, panza clara
    const v = 1-j/h*2, n = noise(i*.012,j*.02)*.6+noise(i*.05,j*.07)*.4, o = (j*w+i)*4;
    const sb = wArc.inv(i/w), edge = -.42+.36*Math.exp(-(((sb-.03)/.13)**2)), b = Math.max(0,Math.min(1,(edge-v+(n-.5)*.2)/.26)), l = .82+n*.34+(Math.random()-.5)*.06, up = Math.max(0,v)*.22;
    [[50,78,96],[186,206,208]][0].forEach((a,m) => px[o+m] = (a*(1-up)*(1-b)+[176,198,202][m]*b)*l); px[o+3] = 255;
  } }
  yield;
  q.putImageData(img,0,0);
  const X = s => wArc.at(s)*w, Y = v => (1-v)*h/2;
  const dot = (s,v,r,a) => { const [t,b] = profile(s,WP), e = Math.sqrt(Math.max(.12,1-v*v));
    q.fillStyle = `rgba(226,244,240,${a})`; q.beginPath();
    q.ellipse(X(s), Y(v), r/wArc.total*w, Math.min(60, r/(v>0?t:b)*h/2*e), 0, 0, 7); q.fill(); };
  // quillas a lo largo del cuerpo
  for(const v of [.86,.6,.33,.08]){
    for(const [o,col,lw] of [[4,'#0a1c2a88',7],[-3,'#b9dbe044',4]]){
      q.beginPath(); for(let s=.17;s<=.86;s+=.01) q.lineTo(X(s),Y(v-Math.max(0,s-.5)*v*.5)+o); q.strokeStyle = col; q.lineWidth = lw; q.stroke(); } }
  // tablero: columnas de manchas alternadas con rayas verticales
  for(let s=.245,n=0;s<.86;s+=.0155,n++){
    const fade = 1-Math.max(0,s-.62)*1.6;
    if(n%2){ q.strokeStyle = `rgba(214,238,236,${.34*fade})`; q.lineWidth = 9; q.beginPath();
      for(let v=.98;v>-.12-noise(n*3.7,2)*.25;v-=.05) q.lineTo(X(s+(noise(n*5,v*4)-.5)*.006),Y(v)); q.stroke(); }
    else for(let v=.93;v>-.4;v-=.205) if(noise(n*2.3,v*9)>.16)
      dot(s+rand(-.002,.002), v+rand(-.035,.035), Math.min(.0036-Math.max(0,-v)*.0034, profile(s,WP)[0]*.062)*rand(.75,1.2), .88*fade);
  }
  // cabeza: muchas manchas pequeñas sin encimarse, lejos de la boca y del ojo
  const used = [];
  for(let i=0;i<14000 && used.length<900;i++){
    if(i%200===0) yield;
    const s = .007+Math.random()*.23, v = rand(-.36+.33*Math.exp(-(((s-.03)/.13)**2)),.97), [a,b] = profile(s,WP), h = v>0?a:b, y = Math.asin(v)*h, r = rand(.0009,.0017)*(.8+s*2);
    const m = (v-wMouth(s))*h; if(s<.062 && m<.0085) continue;
    if(Math.hypot(s-EYE_S,(v-EYE_V)*.06) < .0105 || Math.hypot(s-.114,(v-.07)*.066) < .006) continue;
    const l = wArc.at(s)*wArc.total; if(used.some(p => Math.hypot(p[0]-l,p[1]-y) < (p[2]+r)*1.4)) continue;
    used.push([l,y,r]); dot(s,v,r,rand(.55,.9));
  }
  // branquias, ojo y boca
  for(let i=0;i<5;i++){ const s = .183+i*.0135; for(const [o,col,lw] of [[0,'#06131dcc',9],[8,'#a9ccd255',4]]){
    q.beginPath(); q.moveTo(X(s)+o,Y(.42)); q.quadraticCurveTo(X(s+.012)+o,Y(0),X(s-.002)+o,Y(-.42)); q.strokeStyle = col; q.lineWidth = lw; q.stroke(); } }
  // piel más oscura alrededor del ojo, labios y narina
  { const ex = X(EYE_S), ey = Y(EYE_V), g = q.createRadialGradient(ex,ey,8,ex,ey,62); g.addColorStop(0,'#071521dd'); g.addColorStop(.5,'#0c2333aa'); g.addColorStop(1,'#0c233300');
    q.save(); q.translate(ex,ey); q.scale(1,1.5); q.translate(-ex,-ey); q.fillStyle = g; q.fillRect(ex-70,ey-70,140,140); q.restore(); }
  paintMouth(q,X,Y,WP,wMouth,.062,.0042,['#9fbcc4aa','#c9dcdfdd','#02070c']);
  // espiráculo: el orificio detrás del ojo
  q.fillStyle = '#9fbcc466'; q.beginPath(); q.ellipse(X(.114),Y(.07),17,19,0,0,7); q.fill();
  q.fillStyle = '#040b12'; q.beginPath(); q.ellipse(X(.1145),Y(.068),11,13,0,0,7); q.fill();
  q.fillStyle = '#06121bcc'; q.beginPath(); q.ellipse(X(.0085),Y(.3),12,9,.4,0,7); q.fill();
  // cicatrices y percebes: los mismos trazos van al color y al relieve
  const scars = Array.from({length:30},() => { const s = rand(.16,.8), v = rand(-.25,.9), a = rand(-.5,.5), l = rand(.02,.075); return {s,v,ds:Math.cos(a)*l,dv:Math.sin(a)*l*9,w:rand(1.5,4.5),n:Math.random()<.3?3:1}; });
  const crust = []; for(const [s,v,n,ds,dv] of [[.045,.55,16,.022,.3],[.13,.72,20,.03,.2],[.1,-.42,15,.03,.2],[.235,-.18,14,.02,.2],[.47,.8,16,.03,.16],[.8,.25,12,.03,.5]]) for(let i=0;i<n;i++) crust.push([s+(Math.random()+Math.random()-1)*ds,Math.max(-.9,Math.min(.95,v+(Math.random()+Math.random()-1)*dv)),rand(.0012,.0032)]);
  const marks = (q,w,h,relief) => { const X = s => wArc.at(s)*w, Y = v => (1-v)*h/2, z = w/4096; q.lineCap = 'round';
    for(const m of scars) for(let i=0;i<m.n;i++) for(const [o,col,lw] of relief ? [[0,'#4a4a4a',m.w*1.5],[m.w,'#a4a4a4',m.w*.6]] : [[1.2,'#0c1c28aa',m.w*1.3],[0,'#b4c6cab8',m.w]]){
      const e = i*m.w*4; q.strokeStyle = col; q.lineWidth = lw*z; q.beginPath(); q.moveTo(X(m.s),Y(m.v)+(e+o)*z); q.quadraticCurveTo(X(m.s+m.ds*.5),Y(m.v+m.dv*.5)+(e+o+m.w*4)*z,X(m.s+m.ds),Y(m.v+m.dv)+(e+o)*z); q.stroke(); }
    for(const [s,v,rr] of crust){ const [a,b] = profile(s,WP), rx = rr/wArc.total*w, ry = Math.min(rx*3,rr/(v>0?a:b)*h/2*Math.sqrt(Math.max(.12,1-v*v))), e = (f,dy,col) => { q.fillStyle = col; q.beginPath(); q.ellipse(X(s),Y(v)+dy*z,rx*f,ry*f,0,0,7); q.fill(); };
      if(relief){ e(1,0,'#a8a8a8'); e(.75,0,'#e8e8e8'); e(.36,0,'#505050'); } else { e(1.25,2,'#0a182299'); e(1,0,'#8f958c'); e(.78,-1,'#cdcbbb'); e(.36,0,'#2a2f30'); } } };
  marks(q,w,h,false); yield;
  const bw = 2048, bh = 512, bk2 = layer(bw,bh), bq = bk2.getContext('2d'), bi = bq.createImageData(bw,bh);
  for(let j=0;j<bh;j++){ if(j%8===0) yield; for(let i=0;i<bw;i++){ const n = 118+46*(noise(i*.05,j*.09)-.5)+34*(noise(i*.19,j*.3)-.5)+26*(noise(i*.6,j*.6)-.5), o = (j*bw+i)*4; bi.data[o] = bi.data[o+1] = bi.data[o+2] = n; bi.data[o+3] = 255; } }
  bq.putImageData(bi,0,0); marks(bq,bw,bh,true);
  const tx = new THREE.CanvasTexture(k); tx.anisotropy = 8; tx.userData = {bump:new THREE.CanvasTexture(bk2)}; return tx;
}
function whaleFinSkin(){
  const k = layer(512,512), q = k.getContext('2d'); q.fillStyle = '#466f88'; q.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){ q.fillStyle = i%2?'#ffffff0c':'#00000016'; q.fillRect(Math.random()*512,Math.random()*512,rand(3,30),rand(2,7)); }
  for(let i=0;i<46;i++){ q.fillStyle = `rgba(222,242,238,${rand(.35,.8)})`; q.beginPath(); q.arc(rand(12,500),rand(12,500),rand(3,8),0,7); q.fill(); }
  const tx = new THREE.CanvasTexture(k); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
}
// piel de la aleta pectoral: la misma del cuerpo, con manchas en filas, fibras a lo largo, borde gastado y cicatrices. Abajo va la raíz, a la izquierda el borde que corta el agua
function* pielPectoral(){
  const w = 768, h = 1536, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data, k2 = layer(w/2,h/2), q2 = k2.getContext('2d');
  for(let j=0;j<h;j++){ if(j%16===0) yield; const u = 1-j/h;
    for(let i=0;i<w;i++){ const x = i/w, n = noise(i*.02,j*.012)*.6+noise(i*.08,j*.05)*.4, fib = noise(i*.13+noise(i*.01,j*.01)*4,j*.008), o = (j*w+i)*4;
      const filo = Math.exp(-x*16)*.5, fino = Math.max(0,(x-.8)/.2), l = (.74+n*.42+(fib-.5)*.26+(Math.random()-.5)*.05)*(1-.55*Math.exp(-((u/.2)**2)))*(1-.16*u), m = filo*.4+fino*fino*.25;
      const c0 = [27,45,58]; for(let z=0;z<3;z++) px[o+z] = (c0[z]+([120,146,154][z]-c0[z])*m)*l; px[o+3] = 255; } }
  q.putImageData(img,0,0); q2.fillStyle = '#777'; q2.fillRect(0,0,w/2,h/2); q2.globalAlpha = .55; q2.filter = 'grayscale(1) contrast(2.2)'; q2.drawImage(k,0,0,w/2,h/2); q2.filter = 'none'; q2.globalAlpha = 1; yield;
  const mancha = (x,y,r,a) => { q.fillStyle = `rgba(226,244,240,${a})`; q.beginPath(); q.ellipse(x,y,r*.92,r*1.25,0,0,7); q.fill(); };
  for(let f=0;f<17;f++) for(let g=0;g<6;g++){ const u = .1+f*.053, x = .1+(g+(f%2)*.5)*.15; if(x > .92 || noise(f*3.1,g*5.7) < .24) continue; mancha((x+rand(-.022,.022))*w,(1-u+rand(-.008,.008))*h,rand(9,15)*(1.12-u*.55)*(1-Math.abs(x-.4)*.5),.55-u*.25); }
  for(let i=0;i<230;i++){ const u = Math.random()**1.3; mancha(rand(.01,.2)*w,(1-u)*h,rand(2,4.5),rand(.2,.45)); }                    // puntitos en el borde de ataque
  for(let i=0;i<5;i++){ const x = rand(.2,.75)*w, y = rand(.12,.9)*h, a = rand(-.7,.7), L = rand(40,150); for(const [z,s,c1,c2] of [[q,1,'#8fa6ae70','#0c1c2866'],[q2,.5,'#3a3a3a','#b0b0b0']]) for(const [d,col] of [[0,c1],[2.4,c2]]){ z.strokeStyle = col; z.lineWidth = 2.6*s; z.lineCap = 'round'; z.beginPath(); z.moveTo(x*s,(y+d)*s); z.quadraticCurveTo((x+Math.cos(a)*L*.5+9)*s,(y+Math.sin(a)*L*.5+d)*s,(x+Math.cos(a)*L)*s,(y+Math.sin(a)*L+d)*s); z.stroke(); } }
  // la raíz se desvanece sobre la panza: no se ve dónde empieza la aleta
  q.globalCompositeOperation = 'destination-out'; const g = q.createLinearGradient(0,h,0,h*.68); for(const [p,a] of [[0,1],[.35,1],[.6,.6],[.8,.18],[1,0]]) g.addColorStop(p,`rgba(0,0,0,${a})`); q.fillStyle = g; q.fillRect(0,0,w,h);
  const tx = new THREE.CanvasTexture(k); tx.anisotropy = 8; tx.userData = {bump:new THREE.CanvasTexture(k2)}; return tx;
}
const wEye = eyeMat('#6f8f98','#41606c',.6);
function* makeWhale(){
  const group = new THREE.Group(), phong = o => wetMat({shininess:9, specular:0x1c3440, ...o},460,1.7), add = (g,m) => addPart(group,g,m);
  const skin = yield* whaleSkin(); yield;
  add(lathe(WP,.9,wArc,150,112,{wide:wWide, lift:wLift, skin:(s,v) => {
    if(s > .062) return [1,0];
    const near = Math.sqrt(1-s/.062), d = v-wMouth(s), h = Math.max(.003,(profile(s,WP)[0]+profile(s,WP)[1])/2);
    return [1-.1*near*Math.exp(-((d*h/.0046)**2))*Math.min(1,h/.012), d<0 ? .006*near*clamp(-d*h/.004) : 0]; }}), phong({map:skin, bumpMap:skin.userData.bump, bumpScale:7}));
  yield;
  const fm = phong({map:whaleFinSkin()});
  yield;
  const pt = yield* pielPectoral(), pecho = phong({transparent:true, map:pt, bumpMap:pt.userData.bump, bumpScale:5}); yield;
  const flap = (l,t,th,z,m=fm) => add(blade(l,t,th,{planar:4,z}),m);
  flap([[-.32,-.006],[-.4,-.045],[-.502,-.205]],[[-.432,.004],[-.462,-.07],[-.512,-.196]],.008);
  flap([[-.32,.006],[-.385,.06],[-.462,.128]],[[-.432,-.004],[-.437,.05],[-.47,.12]],.008);
  flap([[.06,-.066],[.004,-.13],[-.034,-.135]],[[-.056,-.048],[-.024,-.09],[-.045,-.126]],.01);
  flap([[-.17,-.03],[-.2,-.063],[-.224,-.065]],[[-.236,-.02],[-.218,-.043],[-.23,-.059]],.006);
  flap([[-.08,.044],[-.11,.082],[-.142,.087]],[[-.138,.034],[-.13,.06],[-.149,.081]],.006);
  flap([[-.2,.026],[-.22,.054],[-.245,.058]],[[-.25,.018],[-.238,.04],[-.25,.053]],.005);
  for(const side of [-1,1]){
    // aleta pectoral: larga, curva y gruesa; la raíz se ensancha y se hunde en el cuerpo
    add(blade([[.305,.03],[.232,.092],[.045,.205]],[[.15,.035],[.185,.1],[.05,.214]],.0115,{n:48,m:22,raiz:1.6,z:(x,y,u) => side*(.036+.2*u-.07*u*u)}),pecho);
    const [t,bt] = profile(EYE_S,WP), y = EYE_V*t+wLift(EYE_S);
    add(eyeBall(.5-EYE_S,y,side*((t+bt)*wWide(EYE_S)-.0006),.0052,side),wEye);
  }
  yield* makeAmigos();                                   // sus acompañantes: js/acompanantes.js
  // se sube a la tarjeta gráfica por partes, para que no haya tirón al aparecer
  for(const m of [skin,skin.userData.bump,pt,pt.userData.bump,fm.map,wEye.map]){ yield; bg.initTexture(m); }
  yield; wScene.add(group); bg.compile(wScene,cam);
  yield; if(!veils) makeVeils();
  yield; gl.compile(enterScene,cam); return group;       // y lo de la puerta, para que no haya tirón al usarla
}
// nada desde la cola: la cabeza casi no se mueve, la onda nace a medio cuerpo, crece hacia atrás y la aleta llega tarde, doblada por el agua
const STROKE = 1.75;
function swimWhale(group,t){ bendBody(group, s => (.012*Math.max(0,1-s*3)**2+.15*Math.max(0,(s-.2)/.8)**1.7)*Math.sin(t*STROKE-s*4), .55*Math.cos(t*STROKE-4.6)); }
function callWhale(now){ whaleDir *= -1; whale = {k:0, dir:whaleDir, y:.36+Math.random()*.08}; nextWhale = now+WHALE_EVERY; }
let whaleReady = 0, notice = null, burst = [];
const onLemon = p => !!p && ((p.x-lemonSpot.x)/lemonSpot.rx)**2 + ((p.y-lemonSpot.y)/lemonSpot.ry)**2 < 1;
addEventListener('click', e => {
  const at = {x:e.clientX, y:e.clientY};
  if(enter) return;
  if(!onLemon(at)){
    const ya = performance.now(), pez = atunEn(at), cerca = pez && pez.mesh.position.z > WALL && ya >= besoListo;      // el atún que pasa por delante gana el clic
    if(cerca) pedirBeso(ya); else if(gateReady() && onGate(at)) goIn(); else if(onShip(at)) shoot(); else if(onCastle(at)) moveGate(); else if(pez) pedirBeso(ya);
    return;
  }
  const now = performance.now();
  if(whale) notice = {text:() => '...', until:now+1800};
  else if(now < whaleReady) notice = {text:n => `${Math.max(1,Math.ceil((whaleReady-n)/1000))} s`, until:now+1800};
  else {
    callWhale(now); notice = null;
    // el limón suelta burbujas para avisar que funcionó
    for(let i=0;i<16;i++) burst.push({x:lemonSpot.x+rand(-.6,.6)*lemonSpot.rx, y:lemonSpot.y-rand(0,.5)*lemonSpot.ry, r:rand(2,7), p:Math.random()*7, wait:Math.random()*.9});
  }
});
function drawBurst(dt){
  for(const b of burst){
    if((b.wait -= dt) > 0) continue;
    b.y -= dt*(55+b.r*13); c.drawImage(bub, b.x+Math.sin(t*4+b.p)*6-b.r, b.y-b.r, b.r*2, b.r*2);
  }
  burst = burst.filter(b => b.y > -10);
}
// el tiburón se arma en pedacitos cuando la pecera ya se ve; si lo llaman antes, entra en cuanto esté listo
let whaleMesh = null; const whaleWork = makeWhale();
function buildWhale(){
  const end = performance.now()+(whale ? 12 : 5);
  while(!whaleMesh && performance.now() < end){ const r = whaleWork.next(); if(r.done) whaleMesh = r.value; }
}
function drawWhale(now,dt){
  if(!whale && now >= nextWhale) callWhale(now);
  if(!whale || !whaleMesh) return false;
  const L = Math.max(W*1.12, H*1.15), run = W+L*1.25;
  whale.k += dt/WHALE_CROSS*(1+.24*Math.sin(t*STROKE*2-1));   // cada coletazo empuja
  if(whale.k >= 1){ whale = null; whaleReady = now+WHALE_REST; return false; }
  const x = -L*.625+run*whale.k, g = whaleMesh;
  g.position.set((x-W/2)*whale.dir, H/2-H*(whale.y+Math.sin(t*.22)*.018), 0);
  g.rotation.set(.13+Math.sin(t*STROKE*.5)*.02, (whale.dir>0?0:Math.PI)+whale.dir*(.45+Math.sin(t*.17)*.08)-Math.sin(t*STROKE-.4)*.028, Math.cos(t*.22)*.025+.02);
  g.scale.setScalar(L);
  swimWhale(g,t); stepAmigos(g,L);
  clear0(RT.whale); bg.render(wScene,cam); return true;
}
