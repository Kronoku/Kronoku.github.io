const cv = document.querySelector('canvas'), c = cv.getContext('2d');
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches ? .25 : 1;
let W, H;
function medir(){
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W*d; cv.height = H*d; c.setTransform(d,0,0,d,0,0);
}
addEventListener('resize', medir); medir();
const azar = (a,b) => a + Math.random()*(b-a), TAU = Math.PI*2;
const nueva = () => ({a:azar(0,TAU), r:azar(.3,1), v:azar(.15,.6)});
const particulas = Array.from({length:260}, nueva);
let t = 0, antes = 0, carga = 0, turbo = 0, ondas = [];
// clic o toque: modo turbo
cv.addEventListener('pointerdown', () => { turbo = 1; ondas.push(0); });

function ovalo(x,y,rx,ry,color,giro=0){
  c.beginPath(); c.ellipse(x,y,rx,ry,giro,0,TAU); c.fillStyle = color; c.fill();
}
// pato de hule, mirando a la derecha
function pato(x,y,s){
  c.save(); c.translate(x,y + Math.sin(t*3)*s*.07); c.rotate(Math.sin(t*2.2)*.08); c.scale(s/100,s/100);
  c.shadowColor = '#ffd23f'; c.shadowBlur = 40;
  c.beginPath(); c.moveTo(-72,-5); c.quadraticCurveTo(-92,-25,-82,-48); c.quadraticCurveTo(-55,-12,-20,-10);
  c.bezierCurveTo(40,-22,78,5,66,35); c.bezierCurveTo(50,72,-60,70,-72,-5); c.fillStyle = '#ffd23f'; c.fill();
  ovalo(32,-38,36,34,'#ffd23f');
  c.shadowBlur = 0;
  ovalo(-18,22,32,17,'#f2b51d',.2);
  ovalo(72,-30,22,9,'#ff8a1f',.1); ovalo(68,-20,15,6,'#e86c10',.1);
  ovalo(42,-47,7,8,'#111'); ovalo(45,-50,2.5,2.5,'#fff');
  c.restore();
}
function anillo(x,y,r,giro,trozos,ancho,color){
  c.strokeStyle = color; c.lineWidth = ancho; c.shadowColor = color; c.shadowBlur = 16;
  for(let i=0;i<trozos;i++){
    const a = giro + i*TAU/trozos;
    c.beginPath(); c.arc(x,y,r,a,a + TAU/trozos*.65); c.stroke();
  }
  c.shadowBlur = 0;
}
function cuadro(ahora){
  const dt = Math.min((ahora-antes)/1000, .05)*calma; antes = ahora;
  turbo = Math.max(0, turbo - dt*.5);
  const f = 1 + turbo*4; t += dt*f;
  // la carga nunca llega a 100: sigue en construcción
  carga += dt*f*(99-carga)*.25;
  if(carga > 98.9){ carga = 0; ondas.push(0); }

  const x = W/2, y = H*.45, R = Math.min(W*.34, H*.27);
  c.fillStyle = '#00000040'; c.fillRect(0,0,W,H);     // deja estela

  // vórtice de partículas que caen al centro
  c.globalCompositeOperation = 'lighter'; c.lineWidth = 1.5;
  const lejos = Math.hypot(W,H)*.6;
  for(const p of particulas){
    const x0 = x + Math.cos(p.a)*p.r*lejos, y0 = y + Math.sin(p.a)*p.r*lejos;
    p.a += dt*f*p.v*.8; p.r -= dt*f*p.v*.22;
    c.strokeStyle = p.v > .45 ? '#ffd23f' : '#7fd6ff';
    c.globalAlpha = Math.min(1,(1-p.r)*1.5);
    c.beginPath(); c.moveTo(x0,y0); c.lineTo(x + Math.cos(p.a)*p.r*lejos, y + Math.sin(p.a)*p.r*lejos); c.stroke();
    if(p.r < R*1.2/lejos) Object.assign(p, nueva(), {r:1});
  }
  c.globalAlpha = 1;

  anillo(x,y,R,     t*.9,   3, 5, '#ffd23f');
  anillo(x,y,R*1.13,-t*1.6, 8, 2, '#7fd6ff');
  anillo(x,y,R*1.25,t*.4,  40, 7, '#ffffff55');
  // rombos en órbita
  for(let i=0;i<6;i++){
    const a = -t*1.1 + i*TAU/6;
    c.save(); c.translate(x + Math.cos(a)*R*1.4, y + Math.sin(a)*R*1.4); c.rotate(t*3+i);
    c.fillStyle = '#fff'; c.fillRect(-5,-5,10,10); c.restore();
  }
  // ondas de choque
  ondas = ondas.map(o => o + dt).filter(o => o < 1);
  for(const o of ondas) anillo(x,y,R*(1+o*2.5),0,1,6*(1-o),`rgba(255,255,255,${(1-o)*.7})`);
  c.globalCompositeOperation = 'source-over';

  pato(x, y - R*.08, R*.75);

  // porcentaje y barra
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `${R*.2}px Georgia`;
  c.fillText(`${Math.floor(carga)}%`, x, y + R*.72);
  const ancho = Math.min(W*.7,520), bx = x-ancho/2, by = H*.83;
  c.fillStyle = '#222'; c.fillRect(bx,by,ancho,8);
  c.shadowColor = '#ffd23f'; c.shadowBlur = 18;
  c.fillStyle = '#ffd23f'; c.fillRect(bx,by,ancho*carga/100,8);
  c.shadowBlur = 0;
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
