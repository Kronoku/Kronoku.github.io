// Lienzo, medidas, luces 3D, nombres al pasar el mouse y ayudas para dibujar

const cv = document.querySelector('canvas');
let c = cv.getContext('2d');
let W, H;
function resize(){
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  cv.width = W*d; cv.height = H*d; c.setTransform(d,0,0,d,0,0);
}
let redo;   // el fondo es costoso: se repinta cuando la ventana deja de cambiar
addEventListener('resize', () => { resize(); clearTimeout(redo); redo = setTimeout(paintSeabed, 150); });
resize();

const bubbles = Array.from({length:35}, () => ({x:Math.random(), y:Math.random(), r:1+Math.random()*4}));

let t = 0, last = 0;
const speed = matchMedia('(prefers-reduced-motion: reduce)').matches ? .35 : 1;

const lead = {name:'Kronoku', x:.3,  dir:1,  face:1,  y:.34, v:.09,  bob:.6,  beat:0,   scale:1};
const mate = {name:'Limo', x:.75, dir:-1, face:-1, y:.6,  v:.062, bob:.43, beat:2.1, scale:.82};

// ---------- atunes 3D ----------
const gl = new THREE.WebGLRenderer({alpha:true, antialias:true});
gl.setPixelRatio(Math.min(devicePixelRatio,2));
gl.domElement.style.cssText = 'position:fixed;inset:0';
document.body.appendChild(gl.domElement);
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1,1,1,-1,1,5000);
cam.position.z = 2000;
scene.add(new THREE.HemisphereLight(0xe2f6ff, 0x3f7f9e, .74));
const sun = new THREE.DirectionalLight(0xfaffff, .62); sun.position.set(.3,1,.75); scene.add(sun);
const rim = new THREE.DirectionalLight(0x7fd6ff, .4); rim.position.set(-.4,.15,-1); scene.add(rim);

// curva suave (Hermite monótona simple) entre los puntos del perfil
function profile(s, P = tunaP){
  let i = 0; while(i < P.length-2 && P[i+1][0] < s) i++;
  const a = P[i], b = P[i+1], h = b[0]-a[0], u = Math.max(0,Math.min(1,(s-a[0])/h));
  return [1,2].map(n => {
    const slope = j => (P[j+1][n]-P[j][n])/(P[j+1][0]-P[j][0]);
    const at = j => j===0 ? slope(0) : j===P.length-1 ? slope(j-1)
      : slope(j-1)*slope(j) <= 0 ? 0 : 2/(1/slope(j-1) + 1/slope(j));
    const u2 = u*u, u3 = u2*u;
    return (2*u3-3*u2+1)*a[n] + (u3-2*u2+u)*h*at(i) + (-2*u3+3*u2)*b[n] + (u3-u2)*h*at(i+1);
  });
}
// aleta curva: mismos puntos que el dibujo plano (y hacia abajo)
function fin(pts){
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], -pts[0][1]);
  for(let i=1;i<pts.length;i+=2){
    const c1 = pts[i], e = pts[(i+1)%pts.length];
    sh.quadraticCurveTo(c1[0], -c1[1], e[0], -e[1]);
  }
  return new THREE.ShapeGeometry(sh, 16);
}
// ---------- nombres al pasar el mouse ----------
const tag = document.getElementById('name'), ray = new THREE.Raycaster();
let mouse = null;
const track = e => { mouse = {x:e.clientX, y:e.clientY}; };
addEventListener('pointermove', track);
addEventListener('pointerdown', track);   // en pantallas táctiles, con un toque
document.documentElement.addEventListener('pointerleave', e => { if(e.pointerType==='mouse') mouse = null; });
function showName(size, now){
  let over = null;
  if(mouse){
    ray.setFromCamera({x:mouse.x/W*2-1, y:1-mouse.y/H*2}, cam);
    over = [lead, mate].find(p => ray.intersectObject(p.mesh.userData.hit, false).length);
  }
  if(notice && now > notice.until) notice = null;
  if(notice) over = null;
  tag.classList.toggle('on', !enter && !!(over || notice));
  cv.style.cursor = gl.domElement.style.cursor = over || onLemon(mouse) || onShip(mouse) || (gate.t<0 && onCastle(mouse)) || (gateReady() && onGate(mouse)) ? 'pointer' : '';
  if(notice){
    tag.textContent = notice.text(now);
    const x = Math.max(8, Math.min(W-tag.offsetWidth-8, lemonSpot.x-tag.offsetWidth/2));
    tag.style.transform = `translate(${x}px,${lemonSpot.y-lemonSpot.ry-tag.offsetHeight-6}px)`;
    return;
  }
  if(!over) return;
  tag.textContent = over.name;
  const p = over.mesh.position, w = tag.offsetWidth;
  const x = Math.max(8, Math.min(W-w-8, p.x + W/2 - w/2));
  const y = Math.max(8, H/2 - p.y - size*over.scale*.25 - tag.offsetHeight);
  tag.style.transform = `translate(${x}px,${y}px)`;
}

function box(x,y,w,h,color){ c.fillStyle = color; c.fillRect(x,y,w,h); }
function poly(color, ...pts){
  c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.fillStyle = color; c.fill();
}
function path(d, fill){ c.fillStyle = fill; c.fill(new Path2D(d)); }
function line(d, color, w){ c.strokeStyle = color; c.lineWidth = w; c.stroke(new Path2D(d)); }
function grad(x0,y0,x1,y1, ...stops){
  const g = c.createLinearGradient(x0,y0,x1,y1);
  stops.forEach((s,i) => g.addColorStop(i/(stops.length-1), s)); return g;
}
