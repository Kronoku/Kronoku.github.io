// El acorazado Yamato: cómo se dibuja

// ---------- acorazado Yamato ----------
// altura de la cubierta a lo largo del casco (proa a la izquierda)
const SHEER = [[-192,-47],[-160,-40],[-125,-35],[-95,-33.5],[-60,-36],[80,-36],[130,-34],[190,-31]];
function deck(x){
  let i = 0; while(i < SHEER.length-2 && SHEER[i+1][0] < x) i++;
  const [a,b] = [SHEER[i],SHEER[i+1]], u = Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
  return a[1] + (b[1]-a[1])*(u*.5 + u*u*(3-2*u)*.5);
}
const steel = (x0,x1) => grad(x0,0,x1,0,'#6d7981','#b4bfc5','#97a3aa','#69757e','#414c56');
const plate = (y0,y1) => grad(0,y0,0,y1,'#b9c3c8','#8c989f','#5d6972');
function block(x,y,w,h){                     // volumen de acero con canto iluminado y sombra
  box(x,y,w,h, plate(y,y+h));
  box(x-.8,y-.7,w+1.6,1.1,'#ced6d9'); box(x-.8,y+.4,w+1.6,.7,'#29333c88');
  for(let i=x+6;i<x+w-1;i+=6) box(i,y+1,.22,h-1,'#27313a66');
}
function rail(x0,x1,yf){                     // barandilla fina
  for(let x=x0;x<=x1;x+=3.2) box(x,yf(x)-3,.22,3,'#aab4b9bb');
  for(const o of [3,2,1]){
    c.beginPath(); for(let x=x0;x<=x1;x+=4) c.lineTo(x,yf(x)-o);
    c.strokeStyle = '#aab4b999'; c.lineWidth = .18; c.stroke();
  }
}
function barrel(x,y,dir,len,w,rise){         // cañón cónico con fuelle y boca
  c.save(); c.translate(x,y); c.scale(dir,1); c.rotate(-rise);
  path(`M0 ${-w*.62}L${len*.45} ${-w*.48}L${len} ${-w*.32}V${w*.32}L${len*.45} ${w*.48}L0 ${w*.62}Z`,
       grad(0,-w*.6,0,w*.6,'#c3ccd0','#87939a','#36414a'));
  box(len-1.1,-w*.42,1.3,w*.84,'#7c888f'); box(len+.1,-w*.2,.35,w*.4,'#0c1218');
  box(len*.45,-w*.52,.5,w*1.04,'#4c5861');
  path(`M-2 ${-w}Q3 ${-w*1.05} 4.5 ${-w*.55}V${w*.55}Q3 ${w*1.05} -2 ${w}Z`, grad(0,-w,0,w,'#d8d2c0','#8f8a7b'));
  c.restore();
}
let gunsOn = true;   // permite pintar el barco con y sin tubos
// torre triple: k=1 para los 460 mm, menor para la secundaria
function gunTurret(x,y,dir,k,base){
  box(x-9*k,y-1,18*k,base+1, steel(x-9*k,x+9*k));
  for(let i=-8;i<9;i+=2) box(x+i*k,y,.2,base,'#27313a55');
  c.save(); c.translate(x,y); c.scale(k,k);
  [[.1,-7.2],[.065,-6],[.03,-4.8]].forEach(([r,h]) => barrel(dir*12,h,dir,35,3,r));
  c.scale(dir,1);
  path('M-17-.5L-17.5-8.5L-15-11.6L4-12.2L12.5-9.4L15.5-2.5L13-.5Z', grad(0,-12,0,0,'#c4cdd1','#929ea5','#4f5b64'));
  path('M-15-11.6L4-12.2L12.5-9.4L-17.3-8.9Z','#d0d8db');
  path('M4-12.2L12.5-9.4 15.5-2.5 13-.5 7-.5Z','#ffffff1c');
  line('M4-12.2L7-.5M-6-9V-.6M-17.4-8.8L12.6-9.4','#2c363f88',.3);
  box(-13.5,-10.6,5.4,3.4,'#77838b'); box(-13.5,-10.6,5.4,.6,'#dde3e5'); box(-12.2,-9.4,2.8,1.4,'#141c24');  // telémetro
  for(let i=-16;i<13;i+=1.5) box(i,-1.7,.35,.35,'#2b353e88');
  line('M-3-.6V-9M-1.6-.6V-9M-3-2H-1.6M-3-3.6H-1.6M-3-5.2H-1.6M-3-6.8H-1.6','#d5dcdf99',.22);
  box(-18,-.7,34,.9,'#27313a');
  c.restore();
}
// ---------- torres principales, giradas y vistas en perspectiva ----------
// yaw: hacia dónde apuntan (0 = popa, 90 = hacia nosotros, 180 = proa); el: qué tan levantados van
const TILT = .38, UP = Math.sqrt(1-TILT*TILT), BARREL = 37;
const GUNS = [{x:-104,y:-37.3,yaw:150,k:1.02,base:4.5,el:.23,at:0}, {x:-65,y:-48.5,yaw:122,k:1.02,base:13.5,el:.36,at:.16}, {x:107,y:-40,yaw:40,k:1.02,base:6.5,el:.25,at:.36}];
for(const g of GUNS){
  const a = g.yaw*Math.PI/180; g.c = Math.cos(a); g.s = Math.sin(a);
  g.p = (f,l,h) => [g.x+(f*g.c-l*g.s)*g.k, g.y+(-h*UP+(f*g.s+l*g.c)*TILT)*g.k];           // punto 3D a dibujo
  g.ax = [g.c*Math.cos(g.el), g.s*Math.cos(g.el)*TILT-Math.sin(g.el)*UP];                  // eje del cañón en el dibujo
  g.face = g.s*Math.cos(g.el)*UP+Math.sin(g.el)*TILT;                                      // cuánto nos apunta
  g.root = [-5.8,0,5.8].map(l => g.p(10.5,l,5.6)).sort((p,q) => p[1]-q[1]);
}
function bigTurret(g){
  g.faces = []; const {k,p} = g, P3 = (pts,col) => { c.beginPath(); pts.forEach(v => c.lineTo(...v)); c.closePath(); c.fillStyle = col; c.fill(); };
  // barbeta cilíndrica y sombra
  const r = 9.5*k, by = g.y+g.base;
  c.fillStyle = '#0a121a66'; c.beginPath(); c.ellipse(g.x,by+.4,r*1.25,r*.42,0,0,7); c.fill();
  c.beginPath(); c.moveTo(g.x-r,g.y); c.lineTo(g.x-r,by-r*.1); c.ellipse(g.x,by-r*.1,r,r*TILT*.8,0,Math.PI,0,true); c.lineTo(g.x+r,g.y); c.closePath(); c.fillStyle = steel(g.x-r,g.x+r); c.fill();
  for(let a=.25;a<3;a+=.3) box(g.x-Math.cos(a)*r,g.y,.2,g.base-r*.1+Math.sin(a)*r*TILT*.8,'#27313a55');
  // caras de la torre: se dibujan solo las que miran hacia nosotros
  const L = [-.35,.8,.5], tone = n => .42+.62*Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]);
  const solid = (B,T,seams) => {                         // prisma con base B y tapa T: puntos [f,l,h]
    const w = v => [v[0]*g.c-v[1]*g.s, v[2], v[0]*g.s+v[1]*g.c], mid = [0,1,2].map(i => [...B,...T].reduce((m,v) => m+w(v)[i],0)/(B.length*2));
    const faces = B.map((_,i) => { const j = (i+1)%B.length; return [B[i],B[j],T[j],T[i]]; }); faces.push(T);
    for(const f of faces){
      const [a,b,d] = [w(f[0]),w(f[1]),w(f[2])], u = b.map((v,i) => v-a[i]), v = d.map((e,i) => e-b[i]);
      let n = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; const len = Math.hypot(...n)||1; n = n.map(e => e/len);
      if(n.reduce((m,e,i) => m+e*(a[i]-mid[i]),0) < 0) n = n.map(e => -e);
      if(n[1]*TILT+n[2]*UP <= .01) continue;
      const t = .62+.38*tone(n), q = f.map(e => p(...e)); g.faces.push({q,n}); const ys = q.map(e => e[1]), gr = c.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));
      gr.addColorStop(0,rgb(206*t,217*t,223*t)); gr.addColorStop(1,rgb(158*t,172*t,181*t)); P3(q,gr);
      c.strokeStyle = '#eef4f666'; c.lineWidth = .3; c.stroke();
      if(!seams) continue;
      const at = (s,e) => [0,1].map(m => mix(mix(q[0][m],q[1][m],s),mix(q[3][m],q[2][m],s),e));
      for(const s of [.25,.5,.75]){ const A = at(s,0), D = at(s,1); line(`M${A[0]} ${A[1]}L${D[0]} ${D[1]}`,'#27313a66',.25); }
      for(let s=.03;s<1;s+=.05) for(const e of [.07,.93]){ const [X,Y] = at(s,e); box(X-.15,Y-.15,.32,.32,'#1c262f77'); }
    }
  };
  const ear = l => solid([[-9,l,6.4],[-13,l,6.4],[-13,l*1.36,6.4],[-9,l*1.36,6.4]],[[-9,l,9.8],[-13,l,9.8],[-13,l*1.36,9.8],[-9,l*1.36,9.8]]);
  ear(g.c>0?-9.4:9.4);                               // telémetro del lado lejano
  solid([[15,-8.2,0],[15,8.2,0],[2,9.6,0],[-16,9.2,0],[-18,6,0],[-18,-6,0],[-16,-9.2,0],[2,-9.6,0]],
        [[7,-7.4,10.6],[7,7.4,10.6],[1,8.4,11.6],[-14.6,8.2,11.6],[-16.2,5.4,11.6],[-16.2,-5.4,11.6],[-14.6,-8.2,11.6],[1,-8.4,11.6]],true);
  ear(g.c>0?9.4:-9.4);
  // techo: juntas, escotillas y periscopios
  for(const f of [-10,-4]){ const a = p(f,-8,11.6), b = p(f,8,11.6); line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,'#27313a77',.28); }
  for(const [f,l] of [[-12,3],[-12,-3],[-1,5],[-1,-5]]){ const [X,Y] = p(f,l,11.7); c.beginPath(); c.ellipse(X,Y,1.5*k,.75*k,0,0,7); c.fillStyle = '#5d6972'; c.fill(); c.beginPath(); c.ellipse(X,Y-.35,1.4*k,.65*k,0,0,7); c.fillStyle = '#b4bfc5'; c.fill(); }
  // tres cañones, del más lejano al más cercano
  const [ax,ay] = g.ax, len = Math.hypot(ax,ay), nx = -ay/len, ny = ax/len, sg = ny<0 ? -1 : 1, ang = Math.atan2(ay,ax);
  for(const [X,Y] of g.root){
    const at = (s,w) => [X+ax*s*k+nx*w*k, Y+ay*s*k+ny*w*k], cross = (s,w,...st) => { const [a,b] = [at(s,-w*sg),at(s,w*sg)]; return grad(...a,...b,...st); };
    const ring = (s,w,col) => { const [a,b] = at(s,0); c.beginPath(); c.ellipse(a,b,w*k*g.face,w*k,ang,0,7); c.fillStyle = col; c.fill(); };
    const pipe = (s0,w0,s1,w1,...st) => { P3([at(s0,-w0),at(s1,-w1),at(s1,w1),at(s0,w0)],cross((s0+s1)/2,Math.max(w0,w1),...st)); };
    ring(0,3.1,'#0d151ccc');
    if(gunsOn){
      const G = ['#dfe7ea','#a9b5bc','#65727b','#2c3740'];
      pipe(1,2.05,15,1.7,...G); pipe(15,1.6,BARREL-2,1.12,...G); pipe(BARREL-2,1.3,BARREL,1.3,...G);
      ring(15,1.7,'#59656eaa'); ring(BARREL,1.3,'#c9d3d7'); ring(BARREL,.85,'#070b0f');
    }
    pipe(-.5,3,4.6,2.2,'#e6dfcc','#b9b19c','#6f6a5c'); ring(4.6,2.2,'#8f8979'); if(gunsOn) ring(4.7,1.85,'#7f8b93');
    for(const s of [1,2.3,3.5]){ const [a,b] = [at(s,-2.6),at(s,2.6)]; line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,'#4d493e66',.3); }
  }
}

function aaMount(x,y,dir){                   // montaje doble de 127 mm con escudo
  barrel(x+dir*2,y-3.4,dir,10,1,.62); barrel(x+dir*1.2,y-3,dir,10,1,.5);
  path(`M${x-3.6} ${y}V${y-3.4}Q${x-3} ${y-5.6} ${x} ${y-5.7}Q${x+3.2} ${y-5.5} ${x+3.6} ${y-3}V${y}Z`, steel(x-4,x+4));
  box(x-4.6,y-.3,9.2,1.3,'#5a666f');
}
function lightAA(x,y,dir){                   // ametralladora triple de 25 mm
  for(const r of [0,.7,1.4]) line(`M${x+r*.6*dir} ${y-1.8}l${dir*4.2} -3.4`,'#2f3a43',.38);
  box(x-1.5,y-2.2,3,2.2,'#59656e'); box(x-3,y-1.3,6,1.5,'#8a969d'); box(x-3,y-1.3,6,.3,'#ccd4d7');
}
function hullPath(){
  let d = 'M-192-47'; for(let x=-190;x<=190;x+=5) d += `L${x} ${deck(x)}`;
  return d + 'L188-20Q178-13 160-9Q138-2 112 4H-164Q-184 5-187-3Q-188-11-179-16Q-184-30-192-47Z';
}
// boquete del torpedo que lo hundió. x, y: centro; rx, ry: tamaño, en unidades del barco
const BOQUETE = {x:-34, y:-14.5, rx:12.5, ry:8.5};
function boquete(){
  const {x,y,rx,ry} = BOQUETE, az = (i,k) => noise(i*7.3+k*31,k*17.7+i*2.9), N = 24;       // azar fijo: sale igual cada vez que se pinta
  const pt = (i,f=1) => { const a = i/N*Math.PI*2, r = (.8+.36*az(i%N,1)+(i%3?.05:-.07))*f; return [x+Math.cos(a)*rx*r, y+Math.sin(a)*ry*r]; };
  const poli = (ps,col) => { c.beginPath(); ps.forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = col; c.fill(); }, borde = Array.from({length:N},(_,i) => pt(i));
  // quemado y plancha hundida alrededor
  c.save(); c.translate(x,y); c.scale(rx,ry); let g = c.createRadialGradient(0,0,.8,0,0,2.1); g.addColorStop(0,'#070809d0'); g.addColorStop(.28,'#0d0c0b66'); g.addColorStop(1,'#0d0c0b00'); c.fillStyle = g; c.fillRect(-2.2,-2.2,4.4,4.4); c.restore();
  for(let i=0;i<9;i++){ const a = az(i,5)*7+i*.7, r0 = .95, r1 = 1.3+az(i,6)*.75, p = (r,d) => [x+Math.cos(a+d)*rx*r,y+Math.sin(a+d)*ry*r], [A,B,C] = [p(r0,0),p((r0+r1)/2,(az(i,7)-.5)*.22),p(r1,(az(i,8)-.5)*.16)]; line(`M${A}L${B}L${C}`,'#050708cc',.5); line(`M${A[0]} ${A[1]+.35}L${B[0]} ${B[1]+.35}L${C[0]} ${C[1]+.35}`,'#b9826055',.25); }
  // adentro: oscuro, con cubiertas partidas, cuadernas y tubos
  c.save(); c.beginPath(); borde.forEach(p => c.lineTo(...p)); c.closePath(); c.clip();
  g = c.createLinearGradient(0,y-ry,0,y+ry); g.addColorStop(0,'#020405'); g.addColorStop(.6,'#0a1114'); g.addColorStop(1,'#141c1e'); c.fillStyle = g; c.fillRect(x-rx*1.4,y-ry*1.4,rx*2.8,ry*2.8);
  for(let i=-2;i<=2;i++) line(`M${x+i*5.2+1} ${y-ry*1.4}Q${x+i*4.4} ${y} ${x+i*5+1.5} ${y+ry*1.4}`,'#232d31',1.1);
  for(const [Y,a,b,d] of [[-3.4,-14,-1.5,1.6],[-3.6,4.5,15,-1.2],[3.2,-15,3.5,2.2]]){ poli([[x+a,y+Y],[x+b,y+Y+d],[x+b-.8,y+Y+d+1.5],[x+a,y+Y+1.3]],'#4b565a'); line(`M${x+a} ${y+Y}L${x+b} ${y+Y+d}`,'#8a979b',.35); }
  line(`M${x-13} ${y-6}Q${x-4} ${y-6.6} ${x-1.5} ${y-2.5}M${x+13} ${y+1}Q${x+6} ${y+.4} ${x+5.6} ${y+5}`,'#6b3f27',.95); line(`M${x+3} ${y-9}L${x+2.2} ${y-1.4}`,'#59656a',.6);
  c.restore();
  // jirones de plancha: la mayoría doblados hacia adentro, unos pocos hacia afuera
  for(let i=0;i<N;i++){
    if(az(i,9) < .2) continue; const fuera = az(i,2) > .8, w = .9+az(i,3)*.7, A = pt(i,1.06), B = pt(i+w,1.06), hondo = fuera ? 1.2+az(i,4)*.14 : .93-az(i,4)*.42, giro = (az(i,6)-.5)*.9;
    const T = pt(i+w*.3+giro,hondo), S = pt(i+w*.72+giro,hondo+(az(i,7)-.5)*.2), arriba = Math.sin(i/N*Math.PI*2) < .1;                       // punta rasgada, no en pico
    const h = c.createLinearGradient((A[0]+B[0])/2,(A[1]+B[1])/2,(T[0]+S[0])/2,(T[1]+S[1])/2+.01); h.addColorStop(0,arriba?'#30262300':'#4b302900'); h.addColorStop(.3,arriba?'#453934':'#7a5d50'); h.addColorStop(1,fuera?'#a3938a':arriba?'#1d2426':'#9d9087');
    c.beginPath(); c.moveTo(...A); c.quadraticCurveTo((A[0]+T[0])/2+.5,(A[1]+T[1])/2-.4,...T); c.lineTo((T[0]+S[0])/2+(az(i,8)-.5)*1.4,(T[1]+S[1])/2+(az(i,5)-.5)*1.2); c.lineTo(...S); c.quadraticCurveTo((B[0]+S[0])/2-.4,(B[1]+S[1])/2+.3,...B); c.closePath(); c.fillStyle = h; c.fill();
    line(`M${T}L${S}`,arriba?'#b5a69a88':'#e6d8cbaa',.3); line(`M${S}L${B}`,'#04060788',.3);
  }
}
function drawShip(){
  shipHoles = [];
  // hélices, ejes y timón
  line('M108-1L150 .5','#6b4a35',1.5); line('M124-6L134 .5M140-9L147 .5','#5b2b27',1.6);
  for(const x of [138,151]){
    for(const a of [.2,1.5,2.9,4.2,5.4]){ c.save(); c.translate(x,.5); c.scale(.5,1); c.rotate(a);
      c.beginPath(); c.ellipse(0,-3.6,1.7,3.8,.3,0,7); c.fillStyle = '#b08d4d'; c.fill();
      c.strokeStyle = '#5a421f'; c.lineWidth = .3; c.stroke(); c.restore(); }
    c.beginPath(); c.arc(x,.5,1.1,0,7); c.fillStyle = '#d9b873'; c.fill();
  }
  path('M160-11H175L172 4H162Z', grad(160,0,175,0,'#8a3a32','#4c2023')); line('M164-10V4','#2b1215',.3);

  // casco
  const hp = hullPath(), clip = new Path2D(hp);
  path(hp, grad(0,-46,0,5,'#a5b0b6','#8e9aa1','#7a868e','#66727b','#59656e'));
  c.save(); c.clip(clip);
  box(-200,-16,400,24, grad(0,-16,0,5,'#9c4037','#7e2f2b','#431b1f'));
  box(-200,-17.6,400,2,'#1b2228');                                         // línea de flotación
  const bow = c.createLinearGradient(-192,0,-120,0);
  bow.addColorStop(0,'#0a121a77'); bow.addColorStop(.25,'#0a121a22'); bow.addColorStop(.5,'#ffffff1f'); bow.addColorStop(1,'#ffffff00');
  c.fillStyle = bow; c.fillRect(-200,-60,90,70);
  const aft = c.createLinearGradient(120,0,190,0); aft.addColorStop(0,'#0a121a00'); aft.addColorStop(1,'#0a121a88');
  c.fillStyle = aft; c.fillRect(120,-60,80,70);
  // tracas de planchas que siguen la cubierta, con juntas y remaches
  const rows = 9, seam = (x,k) => { const top = deck(x); return top + (3-top)*k/rows; };
  for(let k=1;k<rows;k++){
    for(const [o,col] of [[0,'#10181f66'],[.3,'#ffffff24']]){
      c.beginPath(); for(let x=-192;x<=190;x+=4) c.lineTo(x,seam(x,k)+o);
      c.strokeStyle = col; c.lineWidth = .28; c.stroke();
    }
    for(let x=-190;x<190;x+=1.7) box(x,seam(x,k)-.7,.32,.32,'#10181f55');
  }
  for(let k=0;k<rows;k++) for(let x=-190+(k%2)*8;x<190;x+=16){
    const a = seam(x,k), b = seam(x,k+1);
    box(x,a,.26,b-a,'#10181f66'); box(x+.26,a,.2,b-a,'#ffffff22');
    c.fillStyle = noise(x*3.1,k*7.3)>.5 ? '#ffffff12' : '#00000014'; c.fillRect(x,a,16,b-a);
  }
  // cinturón blindado y cable desmagnetizador
  line('M-118-20H112M-118-12.5Q0-9.5 112-12.5','#10181f77',.5); line('M-118-20.5H112','#ffffff44',.3);
  c.beginPath(); for(let x=-186;x<=186;x+=4) c.lineTo(x,deck(x)+3.1);
  c.strokeStyle = '#47535c'; c.lineWidth = .8; c.stroke();
  // ojos de buey
  for(let x=-172;x<178;x+=4.6) for(const o of [6.6,10.6]){
    if((x>-112 && x<100 && o>7) || noise(x*2,o)>.74) continue;
    const y = deck(x)+o; shipHoles.push([x,y]); c.beginPath(); c.arc(x,y,.85,0,7); c.fillStyle = '#b9c3c8'; c.fill();
    c.beginPath(); c.arc(x,y+.1,.6,0,7); c.fillStyle = '#0b1218'; c.fill();
  }
  for(let i=0;i<7;i++) box(-176.5+i*.25,-15+i*2.4,1.6,.45,'#e8e4d8aa');    // marcas de calado
  boquete();
  c.restore();
  line(`M-192-47L-190-45.6${Array.from({length:76},(_,i)=>`L${-190+i*5} ${deck(-190+i*5)}`).join('')}`,'#b8935c',1.1);
  // emblema dorado, escobén y ancla
  for(let i=0;i<16;i++){ c.save(); c.translate(-188.3,-41.5); c.scale(.6,1); c.rotate(i*Math.PI/8);
    c.beginPath(); c.ellipse(0,-1.5,.42,1.2,0,0,7); c.fillStyle = '#e4bb4e'; c.fill(); c.restore(); }
  c.beginPath(); c.ellipse(-170,-35.6,1.9,1.4,0,0,7); c.fillStyle = '#10181f'; c.fill();
  line('M-170-35.4V-30M-173-31.6Q-172.6-28.6-170-28.8Q-167.4-28.6-167-31.6M-171.6-34H-168.4','#262f37',1);
  // cubierta: barandillas, cabrestantes, bitas y ventiladores
  rail(-188,-120,deck); rail(120,187,deck);
  for(const x of [-168,-160]){ box(x,deck(x)-3.2,3.4,3.4,'#55616a'); box(x-.4,deck(x)-3.6,4.2,.9,'#a9b4b9'); }
  line('M-184-44.4L-168-42.4','#2b343c',.7);
  for(const x of [-178,-150,-140,134,168]) box(x,deck(x)-1.6,1.1,1.8,'#39444d');
  path(`M-134-36.2L-131-41H-129.6V-35.6Z`,'#87939a');                     // rompeolas

  // superestructura escalonada
  block(-46,-45,128,10); block(-34,-53,104,8.4); block(-26,-60,46,7.4); block(28,-59,34,6.4);
  for(let x=-42;x<80;x+=5.2){ box(x,-42,1.3,1.3,'#111921'); }
  for(let x=-31;x<68;x+=11){ box(x,-50.6,2.4,5.6,'#56626b'); box(x+.3,-50.2,1.8,4.9,'#707c84'); box(x+5,-49.6,1.2,1.2,'#111921'); }
  line('M-10-45V-53M-8.6-45V-53M50-45V-53M51.4-45V-53','#d5dcdf88',.25);
  rail(-33,-26,()=>-53.6); rail(62,70,()=>-53.6); rail(70,82,()=>-45.6);

  // artillería
  gunTurret(66,-54,1,.58,2); bigTurret(GUNS[2]);
  gunTurret(-36,-54,-1,.58,2);
  bigTurret(GUNS[0]); bigTurret(GUNS[1]);

  // chimenea inclinada
  path('M22-58L30-101Q38-104 47-101L44-58Z', grad(23,0,46,0,'#7d8990','#b7c1c6','#8b979e','#4d5962','#343f48'));
  for(let i=0;i<6;i++){ const y = -64-i*6.6, k = (-58-y)/43; line(`M${22+8*k} ${y}Q${34+4*k} ${y+1.4} ${44+3*k} ${y}`,'#1f293155',.35); }
  path('M29.6-99L30.6-105Q39-109 48-105L47.4-99Q38-96.4 29.6-99Z', grad(30,0,48,0,'#3c464e','#59646c','#20282f'));
  c.beginPath(); c.ellipse(39.3,-105.4,8.6,1.7,0,0,7); c.fillStyle = '#0b0f13'; c.fill();
  line('M31-105.6Q39-110 47.6-105.6M36-107.4V-105M42-107.6V-105','#6c777f',.4);
  line('M27-60L34-101M29-60L35.6-101M43-60L45.6-100','#d0d8db77',.5);
  // torre de mando
  path('M-21-59C-19-78-17-96-15.5-120H4.5C5.5-98 8-78 12-59Z', grad(-20,0,11,0,'#8b979e','#c2cbd0','#a1adb3','#6b7780','#3f4a53'));
  for(let y=-63;y>-119;y-=4.6) line(`M${-20.4+(-59-y)*.085} ${y}Q-5 ${y+1} ${11-(-59-y)*.11} ${y}`,'#1f29314d',.28);
  for(const [y,a,b,win] of [[-68,-24,14,0],[-76,-22.5,11,1],[-85,-22,10,0],[-93,-21,9,1],[-102,-21,8,1],[-111,-19,8,0],[-119,-18,7,1]]){
    box(a+1,y+1,b-a-2,2.2,'#0f171e55');                                   // sombra bajo el balcón
    box(a,y-.4,b-a,1.5,grad(a,0,b,0,'#9aa6ad','#c6cfd3','#525e67'));
    rail(a,b,()=>y-.3);
    if(win){ box(a+3.5,y-5,b-a-8,2.7,'#0d151c'); for(let x=a+5.3;x<b-5;x+=1.9) box(x,y-5,.4,2.7,'#a7b2b8'); box(a+3.5,y-5,b-a-8,.35,'#8fc3da66'); }
    else for(let x=a+6;x<b-5;x+=4.4) box(x,y-4.4,1.2,1.2,'#111921');
  }
  line('M8-60L3-118M9.4-60L4.4-118','#d5dcdf88',.25);
  for(let y=-62;y>-117;y-=1.7){ const x = 8-(-60-y)*.086; box(x,y,1.4,.2,'#d5dcdf88'); }
  // director de tiro, telémetro de 15 m y radares
  box(-13,-127,15,8,steel(-13,2));
  path('M-23-126.4H12L13-130.6L10-131.6H-21L-24-130.6Z', grad(0,-132,0,-126,'#d0d8db','#95a1a8','#4c5861'));
  for(const x of [-24.5,11.4]){ box(x,-131.6,2.4,5.4,'#5d6972'); box(x+.5,-130.4,1.4,2,'#0d151c'); }
  box(-11,-136,11,4.8,steel(-11,0)); c.beginPath(); c.ellipse(-5.5,-136,5.4,2.4,0,Math.PI,0); c.fillStyle = '#a7b2b8'; c.fill();
  for(const x of [-20,3]){
    for(let i=0;i<=8;i+=1.6) line(`M${x+i} -138.6V-132`,'#c6cfd3bb',.28);
    for(let j=0;j<=6;j+=1.5) line(`M${x} ${-138.6+j}h8`,'#c6cfd3bb',.28);
  }
  line('M-5.5-138V-150M-9-145H-2','#8d999f',.6);

  // antiaéreos
  for(const [x,y,d] of [[-20,-60,-1],[-8,-60,-1],[6,-60,1],[34,-59,1],[52,-59,1]]) aaMount(x,y,d);
  for(const [x,y,d] of [[-42,-45,-1],[-12,-53,-1],[2,-53,1],[16,-53,1],[34,-53,1],[76,-45,1],[128,-34.6,1],[-122,-35,-1]]) lightAA(x,y,d);
  // botes
  for(const x of [20,40]) { path(`M${x-7} -48.6H${x+8}Q${x+6} -45 ${x+3} -45H${x-4}Q${x-7} -45.4 ${x-7} -48.6Z`, grad(0,-49,0,-45,'#c9b48a','#6d5a3c')); box(x-7,-49,15,.6,'#e4d8bb'); }

  // palo mayor en trípode, vergas y antenas
  line('M54-59L66-120M62-59L66-118M70-59L66.4-116','#77838b',1.3); line('M54-59L66-120','#c3ccd088',.4);
  line('M66-120L69-138','#8d999f',.8);
  for(const [y,w] of [[-112,13],[-122,9],[-95,7]]) line(`M${66-w} ${y}h${w*2}`,'#8d999f',.6);
  for(let i=0;i<5;i++) line(`M${57.5+i*1.6} ${-76-i*8}L${65.5+i*.2} ${-76-i*8}`,'#66727b',.4);
  line('M-5.5-148L69-137M-5.5-146L57-122M69-137L186-37M69-137L176-38M66-120L150-37M-5.5-148L-186-47M-14-131L-150-40','#c6d2d866',.28);
  for(let i=1;i<6;i++){ c.beginPath(); c.arc(69+117*i/6*.3,-137+100*i/6*.3,.5,0,7); c.fillStyle = '#d9d3c0'; c.fill(); }

  // catapulta, hidroavión y grúa de popa
  c.save(); c.translate(15,2.5);
  box(140,-37,24,1.6,'#6d7981'); line('M140-37l3 1.6 3-1.6 3 1.6 3-1.6 3 1.6 3-1.6 3 1.6 3-1.6','#28323b',.3); box(150,-35.6,3,2.6,'#4d5962');
  path('M142-42.4Q146-45.6 154-44.6L166-43.4L168-47.4H170L169.6-42.2Q156-40 145-40.4Z', grad(0,-46,0,-40,'#6d8064','#aab4a4'));
  line('M147-47.6H157M148.4-47.6L149-44M155.6-47.6L155-44M149-40.6L148-38.8M158-41L158-38.8','#4c5b48',.7);
  path('M143-39.4Q152-37 163-39.4Q152-38.6 143-39.4Z','#97a28f'); line('M141.6-46V-39.6','#2b343c',.4); c.restore();
  line('M186-31V-54M186-52L172-60M186-32.6L172-60M186-54L172-60','#84909a',.8); line('M172-60V-53','#2b343c',.3);
}
