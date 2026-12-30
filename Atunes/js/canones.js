// Los cañonazos del barco

let shipM = new DOMMatrix(), gunLayer = null, salvo = null, fire = [], rings = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onShip = p => {
  if(!p || !gunLayer) return false;
  const q = new DOMPoint(p.x,p.y).matrixTransform(shipM.inverse()), x = q.x, y = q.y;
  return (x>-192 && x<190 && y>-49 && y<6) || (x>-160 && x<158 && y>-62 && y<0) || (x>-48 && x<84 && y>-138 && y<0);
};
// nubes de fuego: 3 formas por 8 temperaturas, de humo oscuro a blanco incandescente
const HEAT = [[28,30,34],[52,40,36],[108,34,14],[196,66,12],[246,130,24],[255,190,62],[255,232,140],[255,252,226]];
const puffs = [0,1,2].map(f => {
  const n = 112, sh = new Float32Array(n*n*2);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const X = x/n*2-1, Y = y/n*2-1, o = f*37+5;
    const b = k => 1-Math.abs(noise(X*k+o,Y*k+o*2)*2-1), bil = b(2.6)*.5+b(5.5)*.3+b(12)*.2;   // bordes de coliflor
    const r = Math.hypot(X,Y)+(noise(X*2.2+o*3,Y*2.2+o)-.5)*.55-(bil-.5)*.3;
    sh[(y*n+x)*2] = clamp((.8-r)*4.5); sh[(y*n+x)*2+1] = (bil-.55)*2.6+(.42-r)*1.7-Y*.35;
  }
  return HEAT.map((_,h) => {
    const k = layer(n,n), q = k.getContext('2d'), img = q.createImageData(n,n);
    for(let i=0;i<n*n;i++){
      const v = Math.max(0,Math.min(6.99,h+sh[i*2+1]*(h<2?.8:1.5))), a = v|0;
      for(let m=0;m<3;m++) img.data[i*4+m] = mix(HEAT[a][m],HEAT[a+1][m],v-a);
      img.data[i*4+3] = 255*sh[i*2]*(h<2?.62:.94);
    }
    q.putImageData(img,0,0); return k;
  });
});
function fireGun(g){
  const k = g.k, [mx,my] = g.root[1];
  const u = Math.hypot(shipM.a,shipM.b), p = new DOMPoint(mx+g.ax[0]*(BARREL+1)*k, my+g.ax[1]*(BARREL+1)*k).matrixTransform(shipM);
  // entre más nos apunta, menos se aleja hacia el lado y más grande se ve
  const a = Math.atan2(shipM.b,shipM.a)+Math.atan2(g.ax[1],g.ax[0]), len = Math.hypot(...g.ax), cx = Math.cos(a)*(.25+len*.75), cy = Math.sin(a)*(.25+len*.75), K = k*u, big = 1+g.face*.35;
  for(let i=0;i<34;i++){
    const far = Math.random(), side = (Math.random()-.5)*(.35+far*.9), v = (26+far*205)*K;
    fire.push({x:p.x+rand(-2,2)*K, y:p.y+rand(-3,3)*K, vx:cx*v-cy*side*v*.75, vy:cy*v+cx*side*v*.75, s:rand(3,6)*K, S:rand(12,25)*K*big*(1.1-far*.3),
      age:-far*.05, life:rand(.9,1.9), heat:rand(6.2,7.6)-Math.abs(side)*2.2, f:i%3, rot:rand(0,7), spin:rand(-.7,.7), u:K});
  }
  rings.push({x:p.x+cx*8*K, y:p.y+cy*8*K, a, K, t:0});
  for(let i=0;i<14;i++) burst.push({x:p.x+cx*rand(5,60)*K, y:p.y+rand(-14,14)*K, r:rand(1.5,6.5), p:Math.random()*7, wait:rand(.35,1.5)});
}
function shoot(){ if(!salvo) salvo = {t:0, shot:0}; }
// retroceso: golpe seco hacia atrás y regreso lento
const recoil = s => s<=0 ? 0 : s<.07 ? s/.07 : Math.max(0, 1-(s-.07)/1.1)**2;
function stepGuns(dt){
  if(!salvo) return;
  salvo.t += dt;
  while(salvo.shot<GUNS.length && salvo.t>=GUNS[salvo.shot].at) fireGun(GUNS[salvo.shot++]);
  if(salvo.t > 2.2) salvo = null;
}
// el fondo tiembla apenas con cada disparo
function quake(){
  if(!salvo || calm) return [0,0];
  const f = GUNS.reduce((m,g) => { const s = salvo.t-g.at; return s>0 ? m+Math.exp(-s*6) : m; },0)*1.7;
  return [Math.sin(salvo.t*71)*f, Math.cos(salvo.t*57)*f*.7];
}
function drawGuns(){
  if(!gunLayer) return;
  c.save(); c.transform(shipM.a,shipM.b,shipM.c,shipM.d,shipM.e,shipM.f); c.imageSmoothingQuality = 'high';
  if(!salvo) c.drawImage(gunLayer,-205,-156,410,170);
  else for(const g of GUNS){
    // cada tubo se esconde dentro de su funda al retroceder
    const [ax,ay] = g.ax, l = Math.hypot(ax,ay), nx = -ay/l*3*g.k, ny = ax/l*3*g.k, back = recoil(salvo.t-g.at)*9*g.k;
    c.save(); c.beginPath();
    for(const [X,Y] of g.root){
      const p = (s,w) => [X+ax*s*g.k+nx*w, Y+ay*s*g.k+ny*w];
      c.moveTo(...p(4.6,-1)); c.lineTo(...p(BARREL+6,-1)); c.lineTo(...p(BARREL+6,1)); c.lineTo(...p(4.6,1)); c.closePath();
    }
    c.clip(); c.drawImage(gunLayer,-205-ax*back,-156-ay*back,410,170); c.restore();
  }
  c.restore();
}
function drawFire(dt){
  if(!fire.length && !rings.length) return;
  c.save();
  // resplandor cálido sobre el barco y la arena
  c.globalCompositeOperation = 'lighter';
  for(const r of rings){
    r.t += dt; const g = Math.min(1,r.t/.05)*Math.exp(-r.t*3.6)*(calm?.25:.6), R = 150*r.K;
    const gr = c.createRadialGradient(r.x,r.y,0,r.x,r.y,R); gr.addColorStop(0,`rgba(255,190,90,${g})`); gr.addColorStop(.35,`rgba(255,120,30,${g*.35})`); gr.addColorStop(1,'rgba(255,90,10,0)');
    c.fillStyle = gr; c.fillRect(r.x-R,r.y-R,R*2,R*2);
    const w = 1-Math.exp(-r.t*5), al = Math.max(0,.2-r.t*.4);      // onda de choque en el agua
    if(al > 0){ c.strokeStyle = `rgba(205,242,255,${al})`; c.lineWidth = (1-w)*7*r.K+.6; c.beginPath(); c.ellipse(r.x,r.y,w*46*r.K,w*62*r.K,r.a,0,7); c.stroke(); }
  }
  rings = rings.filter(r => r.t < 1.6);
  c.globalCompositeOperation = 'source-over';
  for(const p of fire){
    p.age += dt; if(p.age <= 0) continue;
    const drag = Math.exp(-dt*4.6); p.vx *= drag; p.vy = p.vy*drag-dt*13*p.u*(p.age>.4?1:0);
    p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.spin*dt;
    const z = p.age/p.life; p.h = Math.max(0,Math.min(7,p.heat*(1-z*1.25)+.4*(1-z))); p.z = z;
  }
  fire = fire.filter(p => p.age < p.life);
  // lo frío atrás y lo incandescente adelante
  for(const p of [...fire].sort((a,b) => (a.h||0)-(b.h||0))){
    if(p.age <= 0) continue;
    const R = p.s+(p.S-p.s)*(1-Math.exp(-p.age*5.5))+p.z*5*p.u, h = p.h|0, al = Math.min(1,p.age*30)*Math.min(1,(1-p.z)*2.2);
    c.save(); c.translate(p.x,p.y); c.rotate(p.rot);
    c.globalAlpha = al; c.drawImage(puffs[p.f][h],-R,-R,R*2,R*2);
    if(h < 7){ c.globalAlpha = al*(p.h-h); c.drawImage(puffs[p.f][h+1],-R,-R,R*2,R*2); }
    c.restore();
  }
  c.restore();
}
