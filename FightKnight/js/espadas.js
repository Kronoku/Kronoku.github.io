// Cómo se dibujan las espadas y sus estelas

const ESPADAS = [
  {luz:[252,94,3],  alma:'255,150,70', cruz:'recta', ancho:.047},
  {luz:[3,173,252], alma:'110,214,255', cruz:'curva', ancho:.041},
];
const tono = (v,t=[1,1,1]) => `rgb(${lim(v*t[0],0,255)|0},${lim(v*t[1],0,255)|0},${lim(v*t[2],0,255)|0})`;
const rgba = (m,a) => `rgba(${m[0]},${m[1]},${m[2]},${lim(a)})`;
function forma(color,...p){ c.beginPath(); for(const q of p) c.lineTo(q[0],q[1]); c.closePath(); c.fillStyle = color; c.fill(); }
const MELLAS = Array.from({length:16}, () => [azar(.1,.88), azar(-.7,.7), azar(.02,.09), azar(-.4,.4)]);
function espada(n,[x,y,g],calor){
  const E = ESPADAS[n], rueda = .5+.5*abs(cos(g*.9+n)), w = E.ancho*(.5+.5*rueda), P = .86;      // w cambia: la hoja gira sobre sí misma
  c.save(); c.translate(x,y); c.rotate(g);
  // luz de arriba: cada cara de la hoja brilla según hacia dónde mira
  const arriba = -cos(g), A = 62+max(0,arriba)*128, B = 62+max(0,-arriba)*128;                   // A: cara y<0, B: cara y>0
  const cara = (sg,v) => { const m = c.createLinearGradient(0,0,1,0), f = (reloj*.23+n*.4+g*.3)%1;
    for(let i=0;i<=8;i++){ const u = i/8, d = min(abs(u-f),1-abs(u-f)); m.addColorStop(u, tono(v*(.72+.3*u)+90*exp(-((d/.09)**2)),[.96,.99,1.05])); }
    forma(m,[0,0],[0,sg*w],[.1,sg*w*.96],[P,sg*w*.74],[1,0]); };
  c.shadowColor = rgba(E.luz,.55); c.shadowBlur = 11*D; forma('#777',[0,-w],[P,-w*.74],[1,0],[P,w*.74],[0,w]); c.shadowBlur = 0;
  cara(-1,A); cara(1,B);
  // filos
  c.lineWidth = .0045; c.lineJoin = 'round';
  for(const sg of [-1,1]){ c.beginPath(); c.moveTo(0,sg*w); c.lineTo(.1,sg*w*.96); c.lineTo(P,sg*w*.74); c.lineTo(1,0); c.strokeStyle = `rgba(255,255,255,${.45+.5*max(0,sg*-arriba)})`; c.stroke(); }
  // canal con su luz
  const q = w*.3; forma(tono(44),[.0,-q],[.62,-q*.8],[.68,0],[.62,q*.8],[0,q]);
  c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
  for(const [a,l] of [[.1,q*2.2],[.4,q*1],[.95,q*.4]]){ const m = c.createLinearGradient(0,0,.68,0); m.addColorStop(0,rgba(E.luz,a)); m.addColorStop(.75,rgba(E.luz,a*(.55+.25*sin(reloj*3+n*2)))); m.addColorStop(1,rgba(E.luz,0)); c.strokeStyle = m; c.lineWidth = l; c.beginPath(); c.moveTo(.03,0); c.lineTo(.66,0); c.stroke(); }
  if(calor > 0){ const m = c.createRadialGradient(.58,0,0,.58,0,.24); m.addColorStop(0,`rgba(255,236,190,${calor})`); m.addColorStop(.4,`rgba(255,130,30,${calor*.7})`); m.addColorStop(1,'rgba(255,70,0,0)'); forma(m,[.3,-w],[P,-w*.74],[P,w*.74],[.3,w]); }
  c.globalCompositeOperation = 'source-over'; c.lineCap = 'butt'; c.lineWidth = .002;
  for(const [u,v,l,h] of MELLAS){ c.strokeStyle = h>0?'#ffffff40':'#0000004d'; c.beginPath(); c.moveTo(u,v*w); c.lineTo(u+l,v*w+h*w*.4); c.stroke(); }
  // guarda
  const metal = (y0,y1) => { const m = c.createLinearGradient(0,y0,0,y1); m.addColorStop(0,tono(60+A*.7)); m.addColorStop(.5,'#5a5d61'); m.addColorStop(1,tono(60+B*.7)); return m; };
  const L = .185*(.35+.65*rueda); c.fillStyle = metal(-L,L); c.strokeStyle = '#0009'; c.lineWidth = .003; c.beginPath();
  if(E.cruz === 'recta'){ c.moveTo(.012,-.02); c.lineTo(.006,-L*.9); c.lineTo(.024,-L); c.lineTo(-.03,-L); c.lineTo(-.014,-L*.9); c.lineTo(-.026,0); c.lineTo(-.014,L*.9); c.lineTo(-.03,L); c.lineTo(.024,L); c.lineTo(.006,L*.9); c.lineTo(.012,.02); }
  else { c.moveTo(.02,0); c.quadraticCurveTo(.0,-L*.6,.085,-L); c.quadraticCurveTo(-.03,-L*.8,-.03,0); c.quadraticCurveTo(-.03,L*.8,.085,L); c.quadraticCurveTo(.0,L*.6,.02,0); }
  c.closePath(); c.fill(); c.stroke();
  forma(tono(150),[.05,0],[0,-.028],[-.036,0],[0,.028]);
  // empuñadura forrada y pomo
  const e = .021; c.fillStyle = '#17120f'; c.fillRect(-.27,-e,.245,e*2);
  for(let i=0;i<11;i++){ const u = -.262+i*.0222; forma(i%2?'#4a3a30':'#5d4a3c',[u,-e*1.08],[u+.016,-e*1.08],[u+.024,e*1.08],[u+.008,e*1.08]); }
  c.fillStyle = `rgba(255,255,255,${.05+.16*max(0,arriba)})`; c.fillRect(-.27,-e,.245,e*.7); c.fillStyle = `rgba(255,255,255,${.05+.16*max(0,-arriba)})`; c.fillRect(-.27,e*.3,.245,e*.7);
  c.beginPath(); c.arc(-.297,0,.037,0,TAU); c.fillStyle = metal(-.037,.037); c.fill(); c.stroke();
  c.beginPath(); c.arc(-.297,0,.016,0,TAU); c.fillStyle = rgba(E.luz,1); c.fill(); c.beginPath(); c.arc(-.302,-.005,.005,0,TAU); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
// estela: se calcula con la propia coreografía, así sale lisa sin importar los cuadros por segundo
function estela(n,t){
  const E = ESPADAS[n], N = 34, dt = .0062, pts = [];
  for(let i=0;i<=N;i++){ const s = t-i*dt; if(s < 0) break; const [x,y,g] = lugar(n,s); pts.push([x+cos(g)*.3,y+sin(g)*.3,x+cos(g)*.99,y+sin(g)*.99, x+cos(g)*.8, y+sin(g)*.8]); }
  c.save(); c.globalCompositeOperation = 'lighter';
  for(let i=0;i<pts.length-1;i++){
    const a = pts[i], b = pts[i+1], v = lim((hypot(a[2]-b[2],a[3]-b[3])/dt-2.2)/9), k = (1-i/N)**2*v; if(k < .004) continue;
    const m = c.createLinearGradient(a[0],a[1],a[2],a[3]); m.addColorStop(0,rgba(E.luz,0)); m.addColorStop(.55,rgba(E.luz,k*.08)); m.addColorStop(.86,rgba(E.luz,k*.34)); m.addColorStop(.975,rgba(E.luz,k*.7)); m.addColorStop(1,`rgba(255,250,240,${k*.9})`);
    forma(m,[a[0],a[1]],[a[2],a[3]],[b[2],b[3]],[b[0],b[1]]);
  }
  c.restore();
}
