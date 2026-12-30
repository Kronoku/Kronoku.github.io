// Chispas, pétalos, ondas y destellos

let chispas = [], ondas = [], anillos = [], destellos = [], sacude = 0, golpeT = 9;
function golpe(x,y,f){
  const n = (40+f*70)*(W<700?.7:1)|0;
  for(let i=0;i<n;i++){
    const a = Math.random()<.65 ? -PI/2+azar(-1.5,1.5) : azar(0,TAU), v = azar(.5,1)**2*(2.4+f*2.3), frio = Math.random()<.14;
    chispas.push({x,y,vx:cos(a)*v,vy:sin(a)*v,t:0,l:azar(.35,1.25)*(.8+f*.25),g:azar(.6,1.5),frio});
  }
  anillos.push({x,y,f,t:0,g:azar(0,PI)}); destellos.push({x,y,f,t:0,g:azar(0,PI)}); sacude = max(sacude,f*(calma?0:1)); golpeT = 0;
  ondas.push({x:x*.9,t:0,f}); if(f>1) ondas.push({x:x*.9,t:-.18,f});
  for(const p of petalos){ const dx = p.x-x, dy = p.y-y, d = hypot(dx,dy)+.25, k = f*.85/(d*d+.4); p.vx += dx/d*k; p.vy += dy/d*k; p.vg += azar(-7,7)*k; }
}
const nuevoPetalo = arriba => ({x:azar(-2.6,2.6)*max(1,W/H/1.4), y:arriba?azar(-1.7,-1.2):azar(-1.4,.9), vx:0, vy:0, g:azar(0,TAU), vg:0, s:azar(.014,.03), f:azar(0,TAU), z:azar(.35,1)});
const petalos = Array.from({length:46}, () => nuevoPetalo(false));
const ascuas = Array.from({length:36}, () => ({x:azar(-2.4,2.4), y:azar(-1,.9), v:azar(.05,.16), f:azar(0,TAU), s:azar(.002,.0055)}));

function mover(dt){
  for(const p of chispas){ p.t += dt; p.vy += 4.6*p.g*dt; const r = exp(-dt*1.1); p.vx *= r; p.vy *= r; p.x += p.vx*dt; p.y += p.vy*dt;
    if(p.y > PISO && p.vy > 0){ if(p.vy > 1.2 && ondas.length < 26 && Math.random()<.12) ondas.push({x:p.x,t:0,f:.12}); p.y = PISO; p.vy *= -azar(.25,.45); p.vx *= .6; p.t += .1; } }
  chispas = chispas.filter(p => p.t < p.l);
  for(const p of petalos){
    const r = exp(-dt*1.5); p.vx *= r; p.vy *= r; p.vg *= exp(-dt*1.2);
    p.x += (p.vx+sin(reloj*.8+p.f)*.07)*dt; p.y += (p.vy+.085*p.z)*dt; p.g += (p.vg+.5*sin(reloj*.6+p.f)+.35)*dt;
    if(p.y > PISO){ if(ondas.length < 26) ondas.push({x:p.x,t:0,f:.16}); Object.assign(p,nuevoPetalo(true)); }
    if(abs(p.x) > 4.5) Object.assign(p,nuevoPetalo(true));
  }
  for(const l of [anillos,destellos,ondas]) for(const o of l) o.t += dt;
  anillos = anillos.filter(o => o.t < .8); destellos = destellos.filter(o => o.t < .5); ondas = ondas.filter(o => o.t < 2.4);
}
function pintarChispas(){
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for(const p of chispas){
    const z = p.t/p.l, k = (1-z)**.8, l = .028, col = p.frio ? [120,215,255] : z<.25 ? [255,244,214] : z<.6 ? [255,190,90] : [252,94,3];
    c.strokeStyle = rgba(col,k); c.lineWidth = .0062*(1-z*.6); c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x-p.vx*l,p.y-p.vy*l); c.stroke();
  }
  for(const a of ascuas){ const y = .9-((.9-a.y+reloj*a.v)%2.1), x = a.x+sin(reloj*.5+a.f)*.1; c.fillStyle = `rgba(255,150,70,${.5*lim((y+1.2)*2)*(.55+.45*sin(reloj*3+a.f*5))})`; c.beginPath(); c.arc(x,y,a.s,0,TAU); c.fill(); }
  // destello en cruz y onda de choque
  for(const o of destellos){
    const k = exp(-o.t*(o.f>1.2?6:11)), R = (.32+.34*o.f)*(.6+k*.5); c.save(); c.translate(o.x,o.y);
    const m = c.createRadialGradient(0,0,0,0,0,R); m.addColorStop(0,`rgba(255,252,240,${k})`); m.addColorStop(.12,`rgba(255,220,150,${k*.7})`); m.addColorStop(.45,`rgba(252,120,30,${k*.2})`); m.addColorStop(1,'rgba(252,94,3,0)'); c.fillStyle = m; c.fillRect(-R,-R,R*2,R*2);
    c.rotate(o.g); c.fillStyle = `rgba(255,255,255,${k})`;
    for(let i=0;i<4;i++){ const l = R*(i%2?.8:1.5)*(.5+k*.7), w = .013*k*o.f+.002; c.rotate(PI/2); c.beginPath(); c.moveTo(0,-w); c.lineTo(l,0); c.lineTo(0,w); c.fill(); }
    c.restore();
  }
  for(const o of anillos){ const z = o.t/.8, r = (1-exp(-o.t*6))*(.45+.5*o.f); c.strokeStyle = `rgba(255,240,220,${.5*(1-z)**2})`; c.lineWidth = .028*(1-z)**2*min(1.6,o.f)+.001; c.beginPath(); c.ellipse(o.x,o.y,r,r*.82,o.g,0,TAU); c.stroke(); }
  c.restore();
}
function pintarPetalos(cerca){
  for(const p of petalos){ if((p.z>.7) !== cerca) continue; const s = p.s*p.z; c.save(); c.translate(p.x,p.y); c.rotate(p.g); c.scale(.45+.55*abs(sin(p.g*.7+p.f)),1); c.globalAlpha = .3+.6*p.z*(.6+.4*min(1,golpeT<.25?2-golpeT*4:1));
    c.beginPath(); c.moveTo(0,-s); c.quadraticCurveTo(s*.85,0,0,s); c.quadraticCurveTo(-s*.85,0,0,-s); c.fillStyle = '#f5f5f2'; c.fill(); c.restore(); }
}
