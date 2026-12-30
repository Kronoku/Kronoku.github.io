// Home: tamaño del lienzo, estrellas, pétalos, ondas y el cuadro que se repite

const cv = document.querySelector('canvas'), c = cv.getContext('2d');
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches ? .25 : 1;
let W, H, D, agua, cx, L, R;

function medir(){
  const d = D = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W*d; cv.height = H*d; c.setTransform(d,0,0,d,0,0);
  const movil = W <= 760;
  cx = W*(movil ? .5 : .69);
  agua = H*(movil ? .5 : .7);
  L = movil ? Math.min(W*.96, H*.64) : Math.min(W*.52, H*.95);   // tamaño del logo
  R = L/2;
}
let espera;
addEventListener('resize', () => { medir(); clearTimeout(espera); espera = setTimeout(() => capas = prepararLogo(Math.round(L*D)), 150); });
medir(); capas = prepararLogo(Math.round(L*D));

const azar = (a,b) => a + Math.random()*(b-a);
const estrellas = Array.from({length:110}, () => ({x:Math.random(), y:Math.random(), r:azar(.3,1.4), f:azar(0,7)}));
const nuevo = () => ({x:Math.random(), y:azar(-1,0), s:azar(3,8), v:azar(.03,.08), f:azar(0,7)});
const petalos = Array.from({length:28}, () => ({...nuevo(), y:Math.random()*.7}));
let ondas = [], chispas = [];

function petalo(x,y,s,giro,a){
  c.save(); c.translate(x,y); c.rotate(giro); c.globalAlpha = a;
  c.beginPath(); c.moveTo(0,-s); c.quadraticCurveTo(s*.8,0,0,s); c.quadraticCurveTo(-s*.8,0,0,-s);
  c.fillStyle = '#fff'; c.fill(); c.restore();
}

// clic o toque: onda en el agua y ráfaga de pétalos
cv.addEventListener('pointerdown', e => {
  ondas.push({x:e.clientX, y:Math.max(agua+8, e.clientY), t:0});
  for(let i=0;i<14;i++) chispas.push({x:e.clientX, y:e.clientY, vx:azar(-110,110), vy:azar(-160,30), s:azar(3,7), t:0});
});

let antes = 0, t = 0;
function cuadro(ahora){
  const dt = Math.min((ahora-antes)/1000, .05)*calma; antes = ahora; t += dt;
  c.fillStyle = '#000'; c.fillRect(0,0,W,H);
  c.fillStyle = '#fff';
  for(const e of estrellas){
    c.globalAlpha = .25 + .25*Math.sin(t*1.3+e.f);
    c.beginPath(); c.arc(e.x*W, e.y*H, e.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;

  // el agua del logo queda a la misma altura que la de la página
  dibujarLogo(c, cx-R, agua-L*AGUA/1000, L, t);

  // línea del agua con destello
  const g = c.createLinearGradient(0,0,W,0);
  g.addColorStop(0,'#fff0'); g.addColorStop(Math.min(.95,cx/W),'#ffffffcc'); g.addColorStop(1,'#fff0');
  c.fillStyle = g; c.fillRect(0, agua, W, 1);

  if(Math.random() < dt*1.5) ondas.push({x:cx+azar(-R,R)*1.6, y:agua+azar(6,R*.6), t:0});
  for(const o of ondas){
    o.t += dt;
    c.strokeStyle = `rgba(255,255,255,${Math.max(0,.4-o.t*.2)})`;
    c.beginPath(); c.ellipse(o.x, o.y, o.t*60, o.t*12, 0, 0, 7); c.stroke();
  }
  ondas = ondas.filter(o => o.t < 2);

  for(const p of petalos){
    p.y += p.v*dt;
    const x = p.x*W + Math.sin(t+p.f)*24, y = p.y*H;
    if(y > agua){ ondas.push({x, y:agua+3, t:.8}); Object.assign(p, nuevo(), {y:-.03}); continue; }
    petalo(x, y, p.s, t*.7+p.f, .75);
  }
  for(const p of chispas){
    p.t += dt; p.vy += 140*dt; p.x += p.vx*dt; p.y += p.vy*dt;
    petalo(p.x, p.y, p.s, p.t*5+p.vx, Math.max(0,1-p.t/1.6));
  }
  chispas = chispas.filter(p => p.t < 1.6);
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
