// El acorazado Yamato, modelado en 3D: casco, cubierta, torres, cañones y el boquete del torpedo

// ---------- cómo quedó recostado en el fondo ----------
// unidades del barco: x de proa (-192) a popa (190), y hacia arriba desde la quilla, z hacia el lado que vemos
const POSE = {giro:.44, lado:.13, cabeceo:.035, camara:.33, lejos:780, hundido:3};   // giro: la proa viene hacia nosotros; lado: qué tan ladeado está; camara: desde qué tan arriba se ve
const SBOX = [-215,-190,430,235];
const giroM = (() => { const {giro:g,lado:l,cabeceo:t} = POSE, cg = Math.cos(g), sg = Math.sin(g), cl = Math.cos(l), sl = Math.sin(l), ct = Math.cos(t), st = Math.sin(t);
  return ([x,y,z]) => { let Y = y*cl-z*sl, Z = z*cl+y*sl; const X = x*ct+Y*st; Y = Y*ct-x*st; return [X*cg+Z*sg, Y, Z*cg-X*sg]; }; })();
// de unidades del barco a la hoja del dibujo (y hacia abajo), con perspectiva
function proy(x,y,z=0){ const w = giroM([x,y,z]), c = Math.cos(POSE.camara), s = Math.sin(POSE.camara), Y = w[1]+POSE.hundido, vy = Y*c-w[2]*s, vz = w[2]*c+Y*s, f = POSE.lejos/(POSE.lejos-vz); return [w[0]*f, -vy*f, f]; }

// ---------- formas del casco ----------
const SHEER = [[-192,47],[-160,40],[-125,35],[-95,33.5],[-60,36],[80,36],[130,34],[190,31]];
function deck(x){ let i = 0; while(i < SHEER.length-2 && SHEER[i+1][0] < x) i++; const [a,b] = [SHEER[i],SHEER[i+1]], u = clamp((x-a[0])/(b[0]-a[0])); return a[1]+(b[1]-a[1])*(u*.5+u*u*(3-2*u)*.5); }
const beam = u => 28*(u < .46 ? 1-(1-u/.46)**2.3 : u < .62 ? 1 : Math.sqrt(Math.max(0,1-((u-.62)/.38)**2.6)));
// punto del casco: u a lo largo, h de la quilla a la cubierta
function casco(u,h){
  const x0 = h > .42 ? mix(-180,-192,((h-.42)/.58)**1.25) : -180-7*Math.sin(h/.42*Math.PI)**1.4, x1 = mix(134,190,Math.min(1,h*2.1)**.7), x = mix(x0,x1,u), y = -4+h*(deck(x)+4);
  const lleno = u < .4 ? mix(.95,.1,smooth(0,.4,u)) : u > .7 ? mix(.1,.62,smooth(.7,1,u)) : .1, bulbo = 5.5*Math.exp(-((u/.03)**2))*Math.exp(-(((h-.2)/.13)**2))*Math.min(1,u*90);
  return [x,y,beam(u)*h**lleno+bulbo];
}
const uDe = x => (x+192)/382, borde = x => beam(uDe(x));
// boquete del torpedo que lo hundió: centro y tamaño; ORILLA es su contorno desgarrado
const BOQUETE = {x:64, y:15.5, rx:13.5, ry:8.6}, ORILLA = Array.from({length:24},(_,i) => .8+.36*noise(i*7.3+31,17.7+i*2.9)+(i%3?.05:-.07));

// ---------- torres principales ----------
// yaw: hacia dónde apuntan (0 = popa, 90 = hacia nosotros, 180 = proa); el: qué tan levantados van
const BARREL = 37, GUNS = [{x:-104,y:37.3,yaw:155,k:1.02,base:5.5,el:.17,at:0}, {x:-65,y:48.5,yaw:133,k:1.02,base:14,el:.27,at:.16}, {x:107,y:40,yaw:38,k:1.02,base:7.5,el:.2,at:.36}];
const enTorre = g => { const a = g.yaw*Math.PI/180, c = Math.cos(a), s = Math.sin(a); return (f,l,h) => [g.x+(f*c-l*s)*g.k, g.y+h*g.k, (g.z||0)+(f*s+l*c)*g.k]; };
for(const g of GUNS){
  const p = enTorre(g), ce = Math.cos(g.el), se = Math.sin(g.el), en = (l,s) => proy(...p(10.5+s*ce,l,5.6+s*se));
  g.root = [-5.8,0,5.8].map(l => en(l,0)).sort((a,b) => a[1]-b[1]); const A = en(0,0), B = en(0,BARREL); g.ax = [(B[0]-A[0])/BARREL/g.k,(B[1]-A[1])/BARREL/g.k];
  const d0 = giroM(p(0,0,0)), d1 = giroM(p(ce,0,se)); g.face = clamp((d1[2]-d0[2])/g.k);
}

// ---------- malla ----------
// clases: 0 acero pintado, 1 casco, 2 madera, 3 metal oscuro, 4 ventanas, 5 dorado, 6 lona, 7 cable y barandal, 8 bronce, 9 interior roto, 10 ojo de buey, 11 puerta, 12 bote
const barcoMesh = (() => {
  const mk = () => ({P:[],N:[],T:[],K:[],I:[]}), ship = mk(), guns = mk(); let M = ship;
  const vert = (p,n,u,k) => { const l = Math.hypot(...n)||1; M.P.push(...p); M.N.push(n[0]/l,n[1]/l,n[2]/l); M.T.push(...u); M.K.push(k); return M.P.length/3-1; };
  const quad = (a,b,c,d) => M.I.push(a,b,c,b,d,c), sub = (a,b) => a.map((v,i) => v-b[i]), cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit = a => { const l = Math.hypot(...a)||1; return a.map(v => v/l); };
  // malla de una función (i,j) → punto, con normales suaves
  const grid = (n,m,f,uv,k,flip=1) => { const id = [], e = .004; for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){ const a = i/n, b = j/m, p = f(a,b), N = cross(sub(f(Math.min(1,a+e),b),f(Math.max(0,a-e),b)),sub(f(a,Math.min(1,b+e)),f(a,Math.max(0,b-e)))).map(v => v*flip); id.push(vert(p,Math.hypot(...N) < 1e-9 ? [0,1,0] : N,uv(p,a,b),k)); if(i && j){ const q = i*(m+1)+j; quad(id[q-m-2],id[q-m-1],id[q-1],id[q]); } } };
  const cara = (pts,k,uv) => { const n = cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])), L = Math.hypot(...sub(pts[1],pts[0])), id = pts.map((p,i) => vert(p,n,uv ? uv(p,i) : [0,0],k)); for(let i=1;i<id.length-1;i++) M.I.push(id[0],id[i],id[i+1]); return L; };
  // tubo entre dos puntos
  const tubo = (a,b,r0,r1=r0,k=3,seg=8,tapa=false) => { const d = unit(sub(b,a)), u = unit(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])), v = cross(d,u), L = Math.hypot(...sub(b,a)); let l; for(let j=0;j<=seg;j++){ const q = j/seg*Math.PI*2, n = u.map((e,i) => e*Math.cos(q)+v[i]*Math.sin(q)), A = vert(a.map((e,i) => e+n[i]*r0),n,[q*r0,0],k), B = vert(b.map((e,i) => e+n[i]*r1),n,[q*r0,L],k); if(j) quad(l[0],A,l[1],B); l = [A,B]; }
    if(tapa) disco(b,d,r1,k); };
  const disco = (c,n,r,k,seg=14,uv=2) => { const u = unit(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])), v = cross(n,u), o = vert(c,n,[0,0],k); let l; for(let j=0;j<=seg;j++){ const q = j/seg*Math.PI*2, x = Math.cos(q), y = Math.sin(q), a = vert(c.map((e,i) => e+(u[i]*x+v[i]*y)*r),n,[x*uv,y*uv],k); if(j) M.I.push(o,l,a); l = a; } };
  // bloque de planta cualquiera [x,z], con pared y techo
  const bloque = (pl,y0,y1,k=0,techo=k) => { let s = 0; const n = pl.length; for(let i=0;i<n;i++){ const [a,b] = [pl[i],pl[(i+1)%n]], L = Math.hypot(b[0]-a[0],b[1]-a[1]), N = [b[1]-a[1],0,a[0]-b[0]], v = [[a,y0],[b,y0],[a,y1],[b,y1]].map(([p,y],j) => vert([p[0],y,p[1]],N,[s+(j%2)*L,y],k)); quad(...v); s += L; } const o = pl.map(p => vert([p[0],y1,p[1]],[0,1,0],[p[0],p[1]],techo)); for(let i=1;i<n-1;i++) M.I.push(o[0],o[i],o[i+1]); };
  const redondo = (x0,x1,w,r=5) => { const p = [], q = 5; for(const [cx,cz,a] of [[x1-r,w-r,0],[x0+r,w-r,1],[x0+r,r-w,2],[x1-r,r-w,3]]) for(let i=0;i<=q;i++){ const t = (a+i/q)*Math.PI/2; p.push([cx+Math.cos(t)*r,cz+Math.sin(t)*r]); } return p.reverse(); };
  const caja = (x0,x1,y0,y1,z0,z1,k=0) => bloque([[x0,z0],[x0,z1],[x1,z1],[x1,z0]].reverse(),y0,y1,k);
  // cuerpo de anillos ovalados: [y, cx, rx, rz]
  const anillos = (rs,k=0,cz=0,seg=48) => { for(let i=0;i<rs.length-1;i++){ const [A,B] = [rs[i],rs[i+1]]; let l; for(let j=0;j<=seg;j++){ const q = j/seg*Math.PI*2, c = Math.cos(q), s = Math.sin(q), dr = (A[2]-B[2])/((B[0]-A[0])||1e-6), n = Math.abs(B[0]-A[0])<1e-4 ? [0,1,0] : [c/A[2],clamp(dr,-9,9)/A[2],s/A[3]]; const a = vert([A[1]+c*A[2],A[0],cz+s*A[3]],n,[q*A[2],A[0]],k), b = vert([B[1]+c*B[2],B[0],cz+s*B[3]],n,[q*A[2],B[0]],k); if(j) quad(l[0],a,l[1],b); l = [a,b]; } } };
  const piso = (y,cx,rx,rz,k=0,cz=0) => { const o = vert([cx,y,cz],[0,1,0],[cx,cz],k); let l; for(let j=0;j<=40;j++){ const q = j/40*Math.PI*2, a = vert([cx+Math.cos(q)*rx,y,cz+Math.sin(q)*rz],[0,1,0],[cx+Math.cos(q)*rx,Math.sin(q)*rz],k); if(j) M.I.push(o,l,a); l = a; } };
  // barandal que sigue una lista de puntos
  const baranda = (ps,h=3) => { for(let i=0;i<ps.length;i++){ const p = ps[i]; if(noise(p[0]*.9+3,p[2]*.7+p[1]) < .13) continue; tubo(p,[p[0],p[1]+h,p[2]],.13,.13,7,4); const q = ps[i+1]; if(q) for(const o of [1,2,3]) tubo([p[0],p[1]+o*h/3,p[2]],[q[0],q[1]+o*h/3-.12,q[2]],.085,.085,7,3); } };
  const orbe = (y,cx,rx,rz,n) => Array.from({length:n+1},(_,i) => { const q = i/n*Math.PI*2; return [cx+Math.cos(q)*rx,y,Math.sin(q)*rz]; });
  const ojo = (x,y,z,n=[0,0,1],r=.8) => disco([x+n[0]*.12,y+n[1]*.12,z+n[2]*.12],n,r*1.35,10,14,1);
  const puerta = (x,y,z) => { const v = [[-1.2,0],[1.2,0],[-1.2,5.2],[1.2,5.2]].map(([a,b],i) => vert([x+a,y+b,z+.15],[0,0,1],[i%2*2-1,i>1?1:0],11)); quad(...v); };

  // --- casco, quilla y cubierta ---
  for(const s of [1,-1]) grid(210,46,(a,b) => { const u = a < .16 ? a*a/.16*.55+a*.45 : a, p = casco(u,b); return [p[0],p[1],p[2]*s]; },p => [p[0],deck(p[0])-p[1]],1,s);
  grid(200,10,(a,b) => { const u = a, x = mix(-191.4,189.4,u), w = beam(uDe(x))*.985; return [x,deck(x)-.5+.5*(1-(b*2-1)**2),(b*2-1)*w]; },p => [p[0],p[2]],2,-1);
  for(const s of [1,-1]){ const ps = []; for(let x=-190;x<=188.5;x+=2.5) ps.push([x,deck(x),borde(x)*s]); for(let i=0;i<ps.length-1;i++){ const [a,b] = [ps[i],ps[i+1]], up = (p,h,o) => [p[0],p[1]+h,p[2]-o*s]; for(const [q,r] of [[[a,b],[up(a,1.1,0),up(b,1.1,0)]],[[up(a,1.1,0),up(b,1.1,0)],[up(a,1.1,.9),up(b,1.1,.9)]],[[up(a,1.1,.9),up(b,1.1,.9)],[up(a,-.3,.9),up(b,-.3,.9)]]]){ const n = cross(sub(q[1],q[0]),sub(r[0],q[0])).map(e => e*s), v = [...q,...r].map(p => vert(p,n,[p[0],p[1]],0)); quad(...v); } }
    baranda(ps.filter((_,i) => i%2===0 && (i<34 || i>118)).slice(0,17).map(p => [p[0],p[1]+1.1,p[2]-.4*s])); baranda(ps.filter((p,i) => i%2===0 && p[0] > 122).map(p => [p[0],p[1]+1.1,p[2]-.4*s])); baranda(ps.filter((p,i) => i%2===0 && p[0] > -92 && p[0] < 92).map(p => [p[0],p[1]+1.1,p[2]-.4*s])); }
  // emblema dorado, anclas y escobenes
  { const c = casco(.004,.84), n = unit([-1,.1,0]); disco([c[0]-1,c[1],0],n,2.7,5,24); for(let i=0;i<16;i++){ const q = i/16*Math.PI*2; tubo([c[0]-1.1,c[1],0],[c[0]-1.2,c[1]+Math.cos(q)*3.4,Math.sin(q)*3.4],.55,.25,5,5); } tubo([c[0]-1,c[1],0],[c[0]-1.9,c[1],0],.9,.6,5,10,true); }
  for(const s of [1,-1]){ const u = uDe(-168), h = .72, p = casco(u,h), z = p[2]*s; tubo([p[0],p[1],z-2*s],[p[0],p[1]-.4,z+1.1*s],1.9,2.2,3,16,true); tubo([p[0],p[1],z+1.2*s],[p[0]+.4,p[1]-6.6,z+.6*s],.6,.75,3,8); tubo([p[0]-3.6,p[1]-4.4,z+1*s],[p[0]+.4,p[1]-7,z+.4*s],.45,.8,3,8); tubo([p[0]+4.4,p[1]-4.4,z+1.6*s],[p[0]+.4,p[1]-7,z+.4*s],.45,.8,3,8); }
  for(const z of [-5,5]){ for(let i=0;i<14;i++){ const x = -182+i*1.5; if(Math.abs(z) < borde(x)) tubo([x,deck(x)+.7,z*.8],[x+1.2,deck(x+1)+.7,z*.8],.42,.3,3,6); } tubo([-160,deck(-160),z],[-160,deck(-160)+3.4,z],2.1,1.7,0,16,true); tubo([-160,deck(-160)+3.3,z],[-160,deck(-160)+4,z],2.5,2.5,3,16,true); }
  for(const s of [1,-1]) for(const x of [-150,-138,-88,-20,30,96,130,150,168]){ const z = (borde(x)-3)*s; for(const d of [0,2.2]) tubo([x+d,deck(x),z],[x+d,deck(x)+2,z],.6,.75,3,8,true); }
  for(const s of [1,-1]) cara([[-141,deck(-141),0],[-127,deck(-127),17*s],[-128,deck(-127)+4.6,17*s],[-143,deck(-141)+5.2,0]],0,p => [p[0],p[1]]);          // rompeolas
  for(const [x,z] of [[-152,0],[-146,7],[-146,-7],[-130,-3],[124,9],[131,-6],[138,4]]) caja(x-2,x+2,deck(x),deck(x)+1.7,z-1.6,z+1.6);                       // escotillas

  // --- superestructura escalonada ---
  const nivel = (x0,x1,w,r,y0,y1,b=true) => { bloque(redondo(x0,x1,w,r),y0-1,y1); bloque(redondo(x0-1,x1+1,w+1,r+1),y1-.5,y1+.45); if(b){ const pl = redondo(x0-.6,x1+.6,w+.6,r+.6), ps = []; for(let i=0;i<=pl.length;i++){ const [a,c] = [pl[i%pl.length],pl[(i+1)%pl.length]], n = Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/4.4)); for(let j=0;j<n;j++) ps.push([mix(a[0],c[0],j/n),y1+.4,mix(a[1],c[1],j/n)]); } baranda(ps,2.6); } };
  nivel(-49,86,18.5,8,36,45); nivel(-37,72,14,7,45,53); nivel(-29,22,11,6,53,60); nivel(26,63,10,6,53,59);
  for(const s of [1,-1]){ for(let x=-40;x<80;x+=5.2) ojo(x,41.2,18.5*s,[0,0,s],.75); for(let x=-30;x<68;x+=11){ if(s>0) puerta(x,45.4,14); ojo(x+5,49.6,14*s,[0,0,s],.7); } for(let x=-22;x<18;x+=6) ojo(x,56.6,11*s,[0,0,s],.7); for(let x=33;x<60;x+=6) ojo(x,56.2,10*s,[0,0,s],.7); }
  for(const [x,y0,y1,z] of [[-10,45,53,14.4],[50,45,53,14.4],[14,53,60,11.4],[-46,36,45,18.9]]){ for(const d of [0,1.5]) tubo([x+d,y0,z],[x+d,y1+1,z],.14,.14,7,4); for(let y=y0+.6;y<y1;y+=1) tubo([x,y,z],[x+1.5,y,z],.1,.1,7,3); }
  // ventiladores y cajas de munición regados
  for(let i=0;i<46;i++){ const s = i%2?1:-1, L = i%3, x = [mix(-46,82,rnd[i+90]),mix(-34,68,rnd[i+90]),mix(-88,92,rnd[i+90])][L], y = [45.4,53.4,deck(x)][L], z = [16.4,12.4,22+rnd[i+300]*3][L]*s, r = .7+rnd[i+500]; if(rnd[i+700] > .5) caja(x-r*1.3,x+r*1.3,y,y+r*1.7,z-r*.8,z+r*.8); else { tubo([x,y,z],[x,y+2.6+r,z],r*.55,r*.55,0,10); tubo([x,y+2.4+r,z],[x,y+3.1+r,z],r,r*.7,0,10,true); } }

  // --- torretas ---
  function torre(g,canon){
    const p = enTorre(g), dir = (f,l,h) => sub(p(f,l,h),p(0,0,0)), k = g.k;
    tubo([g.x,g.y-g.base,0],[g.x,g.y-.6*k,0],9.6*k,9.6*k,0,48); tubo([g.x,g.y-.9*k,0],[g.x,g.y+.1,0],10.4*k,10.4*k,3,48,true);
    const B = [[15,-8.2,0],[15,8.2,0],[2,9.6,0],[-16,9.2,0],[-18,6,0],[-18,-6,0],[-16,-9.2,0],[2,-9.6,0]], T = [[7,-7.4,10.6],[7,7.4,10.6],[1,8.4,11.6],[-14.6,8.2,11.6],[-16.2,5.4,11.6],[-16.2,-5.4,11.6],[-14.6,-8.2,11.6],[1,-8.4,11.6]];
    const mid = p(-3,0,5), pon = (ps,uv,kk=0) => { const q = ps.map(e => p(...e)); let n = cross(sub(q[1],q[0]),sub(q[2],q[1])); const c = q.reduce((m,e) => m.map((v,i) => v+e[i]/q.length),[0,0,0]); if(n.reduce((m,v,i) => m+v*(c[i]-mid[i]),0) < 0) n = n.map(v => -v); const id = q.map((e,i) => vert(e,n,uv(ps[i],i),kk)); for(let i=1;i<id.length-1;i++) M.I.push(id[0],id[i],id[i+1]); };
    for(let i=0;i<8;i++){ const j = (i+1)%8, L = Math.hypot(B[j][0]-B[i][0],B[j][1]-B[i][1]); pon([B[i],B[j],T[j],T[i]],(e,n) => [(n===1||n===2?L:0)+i*20,e[2]]); } pon(T,e => [e[0],e[1]]);
    for(const s of [1,-1]){ const a = p(-11,7.6*s,8.4), b = p(-11,13*s,8.4); tubo(a,b,1.7*k,1.6*k,0,14,true); disco(b.map((e,i) => e+dir(0,.06*s,0)[i]),unit(dir(0,s,0)),1.05*k,10,12,1); for(const f of [-12,-3]){ const q = p(f,4*s,11.5); tubo(q,p(f,4*s,12.4),1.2*k,1.1*k,0,12,true); } for(let h=1;h<10;h+=1.4) tubo(p(-6,9.35*s-h*.08*s,h),p(-4.4,9.35*s-h*.08*s,h),.12*k,.12*k,7,3); }
    for(const f of [-9,-1]) tubo(p(f,-8,11.6),p(f,8,11.6),.16*k,.16*k,3,5);
    const ce = Math.cos(g.el), se = Math.sin(g.el), en = (l,s) => p(10.5+s*ce,l,5.6+s*se);
    for(const l of [-5.8,0,5.8]){ tubo(en(l,-2.5),en(l,1.4),3*k,3*k,6,16); tubo(en(l,1.4),en(l,3.2),3*k,2.6*k,6,16); tubo(en(l,3.2),en(l,5),2.6*k,2.05*k,6,16,true);
      if(canon) M = guns; tubo(en(l,2),en(l,15),2*k,1.72*k,3+20,18); tubo(en(l,15),en(l,BARREL-2.4),1.58*k,1.16*k,23,18); tubo(en(l,BARREL-2.4),en(l,BARREL),1.36*k,1.36*k,23,18); const q = en(l,BARREL), n = unit(sub(q,en(l,0))); disco(q,n,1.36*k,23,18); disco(q.map((e,i) => e+n[i]*.08),n,.9*k,9,18); M = ship; }
  }
  for(const g of GUNS) torre(g,true); torre({x:-40,y:54.5,yaw:168,k:.55,base:2,el:.16},false); torre({x:64,y:60.5,yaw:18,k:.55,base:2,el:.16},false);

  // --- chimenea inclinada, con su capucha y sus tubos ---
  const ch = y => { const u = (y-58)/47; return [y,mix(34,40,u),mix(11.4,9,u),mix(8,6.8,u)]; }; anillos([58,64,70,76,82,88,94,100].map(ch)); for(let y=66;y<99;y+=7){ const r = ch(y); anillos([[y-.3,r[1],r[2]+.05,r[3]+.05],[y,r[1],r[2]+.5,r[3]+.5],[y+.5,r[1],r[2]+.5,r[3]+.5],[y+.8,r[1],r[2]+.05,r[3]+.05]]); }
  { const r = ch(100), q = ch(106); anillos([[100,r[1],r[2]+.6,r[3]+.6],[106.5,q[1],q[2]+.9,q[3]+.9],[107,q[1],q[2]+.2,q[3]+.2]],3); anillos([[107,q[1],q[2]+.2,q[3]+.2],[101,r[1],r[2]-.4,r[3]-.4]],9); piso(102.5,r[1],r[2],r[3],9); for(let i=-3;i<=3;i++){ const w = Math.sqrt(1-(i/4)**2); tubo([q[1]+i*2.2,107.2,-q[3]*w],[q[1]+i*2.2,107.2,q[3]*w],.25,.25,3,5); } tubo([q[1]-q[2],107.2,0],[q[1]+q[2],107.2,0],.3,.3,3,5); }
  for(const [x,z] of [[25,6.4],[29,8],[40,8.6]]) for(const s of [1,-1]) tubo([x,59,z*s],[x+6.4,104,(z-1)*s],.6,.5,3,8,true); piso(82,37,14,11,0); anillos([[81,37,13.4,10.4],[82,37,14,11]],0); baranda(orbe(82,37,13.6,10.6,22),2.6);

  // --- torre de mando ---
  const tw = y => { const u = (y-58)/62; return [y,mix(-4.5,-5.4,u),mix(16.6,9.4,u**.75),mix(9.6,6.8,u**.8)]; }; anillos(Array.from({length:16},(_,i) => tw(58+i*4.2)));
  for(const [y,ex,win] of [[68,3.6,0],[76.4,2.7,1],[85,2.8,0],[93.4,3,1],[102,3.6,1],[111,3.2,0],[119.6,3.6,1]]){ const [,cx,rx,rz] = tw(y), X = rx+ex, Z = rz+ex; anillos([[y-1.4,cx,rx+.4,rz+.4],[y-.5,cx,X,Z],[y+.7,cx,X,Z]]); piso(y+.7,cx,X,Z); baranda(orbe(y+.7,cx,X-.3,Z-.3,Math.round(X*2)),2.5);
    if(win){ const w = tw(y+4); anillos([[y+2.6,cx,w[2]+1,w[3]+1],[y+5.6,cx,w[2]+.9,w[3]+.9]],4); anillos([[y+.7,cx,w[2]+1.1,w[3]+1.1],[y+2.6,cx,w[2]+1.1,w[3]+1.1]]); anillos([[y+5.6,cx,w[2]+1.5,w[3]+1.5],[y+6.5,cx,w[2]+1.3,w[3]+1.3],[y+6.7,cx,.1,.1]]); }
    else for(let i=0;i<9;i++){ const q = i/9*Math.PI*2+.3, w = tw(y+4), n = unit([Math.cos(q)/w[2],0,Math.sin(q)/w[3]]); ojo(cx+Math.cos(q)*w[2],y+4.4,Math.sin(q)*w[3],n,.75); } }
  for(const d of [0,1.5]) tubo([4+d*.6,60,9.4],[.5+d*.6,118,8.6],.16,.16,7,4); for(let y=61;y<117;y+=1.4){ const u = (y-60)/58; tubo([mix(4,.5,u),y,mix(9.4,8.6,u)],[mix(4.9,1.4,u),y,mix(9.4,8.6,u)],.1,.1,7,3); }
  // director de tiro y su telémetro de 15 m, girado, con los radares encima
  tubo([-5.5,125,0],[-5.5,131.5,0],7.6,7,0,32,true); { const a = .62, c = Math.cos(a), s = Math.sin(a), T = (x,y,z) => [-5.5+x*c-z*s,y,x*s+z*c]; tubo(T(-19,129,0),T(19,129,0),2.15,2.15,0,20,true); disco(T(-19,129,0),T(-1,0,0).map((v,i) => v-T(0,0,0)[i]),2.15,0); for(const e of [-19,19]){ tubo(T(e-1.6,129,0),T(e+1.6,129,0),2.8,2.8,0,20,true); disco(T(e-1.6,129,0),unit(sub(T(-1,0,0),T(0,0,0))),2.8,0); disco(T(e*.985,129,2.85),unit(sub(T(0,0,1),T(0,0,0))),1.3,10,14,1); }
    for(const e of [-14,7]){ for(let i=0;i<=5;i++) tubo(T(e+i*1.5,131,2.4),T(e+i*1.5,139,2.4),.16,.16,7,4); for(let j=0;j<=5;j++) tubo(T(e,131.4+j*1.5,2.4),T(e+7.5,131.4+j*1.5,2.4),.16,.16,7,4); } }
  tubo([-5.5,131,0],[-5.5,136,0],5,4.6,0,24); anillos([[136,-5.5,4.6,4.6],[137.6,-5.5,3.6,3.6],[138.5,-5.5,.1,.1]],0,0,24); tubo([-5.5,138,0],[-5.5,152,0],.5,.25,3,8); tubo([-5.5,146,-6],[-5.5,146,6],.25,.25,3,6);

  // --- antiaéreos ---
  const doble = (x,y,z,yaw,el=.5) => { const s = Math.sin(yaw), c = Math.cos(yaw), Q = (f,l,h) => [x+f*c-l*s,y+h,z+f*s+l*c]; tubo([x,y-3,z],[x,y,z],3.4,4.4,0,20,true); anillos([[y,x,3.7,3.7],[y+2.8,x,3.6,3.6],[y+4.6,x,2.9,2.9],[y+5.6,x,1.7,1.7],[y+5.9,x,.05,.05]],0,z,24); for(const l of [-1.1,1.1]) tubo(Q(2.4,l,3.2),Q(2.4+10*Math.cos(el),l,3.2+10*Math.sin(el)),.62,.42,23,10,true); };
  for(const s of [1,-1]) for(const [x,y,z,a] of [[-24,46.6,17.4,2.1],[-9,46.6,17.6,1.8],[6,46.6,17.6,1.5],[22,46.6,17.6,1.35],[38,46.6,17.6,1.1],[54,46.6,17.4,.9]]) doble(x,y+(rnd[x+60|0]>.5?4:3),z*s,a*s,.35+rnd[(x+99)|0]*.5);
  const triple = (x,y,z,yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), Q = (f,l,h) => [x+f*c-l*s,y+h,z+f*s+l*c]; for(const r of [2.9,2.6]) tubo([x,y,z],[x,y+1.9,z],r,r,0,18); tubo([x,y,z],[x,y+2,z],.7,.5,3,8,true); for(const l of [-.7,0,.7]) tubo(Q(-.6,l,2),Q(4.6,l,5),.26,.17,23,6); };
  for(const s of [1,-1]) for(const [x,y,z,a] of [[-86,34,18,2.2],[-128,35,9,2.5],[-44,45.4,11,2.4],[80,45.4,11,.5],[70,36,22.5,.9],[88,36,21,.7],[-30,60.4,7,2.2],[17,60.4,7,1.2],[126,34.5,17,.8],[142,34,14,.6],[180,31.6,5,.2]]) triple(x,y,z*s,a*s);

  // --- palo mayor en trípode, vergas y antenas ---
  tubo([64,59,0],[68,122,0],1,.7,3,10); for(const s of [1,-1]) tubo([50,59,6*s],[66.4,112,0],.8,.55,3,8); tubo([68,120,0],[70,140,0],.5,.2,3,8); for(const [y,w] of [[94,8],[110,13],[122,9]]) tubo([67+(y-94)*.05,y,-w],[67+(y-94)*.05,y,w],.36,.3,3,6); piso(98,67,3.4,3.4); baranda(orbe(98,67,3.2,3.2,8),2.2);
  for(const [a,b] of [[[-5.5,150,0],[69.6,138,0]],[[-5.5,146,-6],[67,122,-9]],[[-5.5,146,6],[67,122,9]],[[69.6,138,0],[187,37,2]],[[69.6,138,0],[180,36,-5]],[[67,122,8],[152,37,14]],[[-5.5,150,0],[-187,47,0]],[[-12,131,4],[-150,39,8]],[[-12,131,-4],[-150,39,-8]]]) for(let i=0,n=14;i<n;i++){ const q = u => { const e = mix(a[1],b[1],u)-Math.sin(u*Math.PI)*3.4; return [mix(a[0],b[0],u),e,mix(a[2],b[2],u)]; }; tubo(q(i/n),q((i+1)/n),.13,.13,7,4); }

  // --- popa: catapultas, hidroavión, grúa, hélices y timón ---
  for(const s of [1,-1]){ for(const h of [0,1.4]) for(const w of [-1,1]) tubo([142,36.6+h,(13+w)*s],[169,36.6+h,(8+w)*s],.24,.24,3,5); for(let i=0;i<12;i++){ const u = i/12, v = (i+1)/12; tubo([mix(142,169,u),36.6,mix(14,9,u)*s],[mix(142,169,v),38,mix(14,9,v)*s],.18,.18,3,4); } tubo([155,33,10.6*s],[155,36.6,10.6*s],2,1.5,0,12); }
  { const T = (x,y,z) => [155+x,41.4+y,10.8+z]; tubo(T(-9,.2,0),T(-3,0,0),.6,1.5,0,12); tubo(T(-3,0,0),T(6,0,0),1.5,1.7,0,12); tubo(T(6,0,0),T(8,0,0),1.8,1.3,3,12,true); for(const y of [-.6,4]) cara([T(1,y,-11),T(1,y,11),T(5,y,11),T(5,y,-11)],0,p => [p[0],p[2]]); for(const z of [-7,7]) for(const x of [1.6,4.4]) tubo(T(x,-.6,z),T(x,4,z),.16,.16,3,4); cara([T(-9,.4,-3.6),T(-9,.4,3.6),T(-6.6,.4,3),T(-6.6,.4,-3)],0); cara([T(-9.4,.4,0),T(-9,4,0),T(-7.6,3.6,0),T(-6,.6,0)],0); tubo(T(-3,-3.4,0),T(9,-3,0),.9,1,0,10,true); for(const x of [0,5]) tubo(T(x,-3,0),T(x,0,0),.2,.2,3,4); }
  tubo([185,30,0],[185,54,0],.9,.6,3,8); tubo([185,32,0],[172,60,7],.6,.4,3,6); tubo([185,54,0],[172,60,7],.2,.2,7,4); tubo([172,60,7],[172,50,7],.12,.12,7,4);
  for(const s of [1,-1]) for(const [x,z] of [[132,15],[146,7]]){ tubo([x-30,3,z*s],[x,-.5,z*s],1,1,3,10); tubo([x-1,-.5,z*s],[x+2.4,-.5,z*s],1.6,.4,8,12,true); for(let i=0;i<4;i++){ const q = i*Math.PI/2+.4; grid(6,6,(a,b) => { const r = 1+a*5.4, t = (b-.5)*1.5*Math.sin(Math.PI*(.18+a*.8)); return [x+t*1.5,-.5+Math.cos(q+t*.34)*r,z*s+Math.sin(q+t*.34)*r]; },p => [p[1],p[2]],8); } }
  bloque([[156,-.7],[156,.7],[172,.3],[172,-.3]].reverse(),-7,12,0);
  // botes, uno todavía en su lugar y otro caído
  for(const [x,y,z,a] of [[72,37.6,23,.05],[-58,36.6,22.6,.5]]) grid(14,8,(u,v) => { const q = Math.PI*v, w = 2.4*Math.sin(Math.PI*Math.min(1,u*.9+.08))**.6, X = (u-.5)*15, Y = -Math.sin(q)*w*1.1, Z = Math.cos(q)*w; return [x+X*Math.cos(a),y+2.6+Y+X*.0,z+Z+X*Math.sin(a)*.4]; },p => [p[0],p[1]],12);

  // --- boquete: por dentro se ven las cubiertas partidas, las cuadernas y los tubos ---
  { const {x,y,rx,ry} = BOQUETE, az = (i,k) => noise(i*7.3+k*31,k*17.7+i*2.9), zc = (X,Y) => { const u = uDe(X), h = clamp((Y+4)/(deck(X)+4),.01,1); return casco(u,h)[2]; }; caja(x-22,x+22,-3,33,2,5,9);
    for(const [Y,a,b,d,z0] of [[5.6,-22,-3,1.4,5],[5.2,6,22,-1.6,6],[-4.4,-22,2,1,5],[-3.6,8,22,.6,7]]){ const f = (u,v) => [x+mix(a,b,u),y+Y+(noise(u*5+a,v*4)-.5)*2.6*v+d*u*v,mix(z0,17.5+noise(u*9+a,3)*5,v)]; grid(16,8,f,p => [p[0],p[2]],13); grid(16,8,(u,v) => { const p = f(u,v); return [p[0],p[1]-.9,p[2]]; },p => [p[0],p[2]],9); grid(16,1,(u,v) => { const p = f(u,1); return [p[0],p[1]-.9*v,p[2]]; },p => [p[0],p[1]],13); }
    for(let i=-2;i<=2;i++) for(let j=0;j<7;j++){ const q = u => { const X = x+i*6.4+Math.sin(u*3+i)*.7, Y = mix(1,32,u); return [X,Y,zc(X,Y)-2.4-(i===0?7*Math.sin(u*3.1):0)]; }; tubo(q(j/7),q((j+1)/7),.65,.65,13,6); }
    for(const [A,B,C,r] of [[[-16,5,17],[-4,5.4,18],[-1,1,24],.75],[[16,-1,15],[7,-.6,18],[6,-5,25],.8],[[-12,-6,14],[0,-5,17],[4,-7,23],.6],[[3,12,16],[2.6,4,18],[1.6,2,22],.4]]){ const w = p => [x+p[0],y+p[1],p[2]]; tubo(w(A),w(B),r,r,13,8); tubo(w(B),w(C),r,r,13,8,true); }
    // plancha rasgada: la mayoría doblada hacia adentro, unos pocos jirones hacia afuera
    const N = 40, rad = q => { const f = ((q/Math.PI/2)%1+1)%1*24, i = Math.floor(f); return mix(ORILLA[i%24],ORILLA[(i+1)%24],f-i); };
    for(let i=0;i<N;i++){ const q0 = i/N*Math.PI*2, w = Math.PI*2/N*(1+az(i,3)*.5), fuera = az(i,2) > .74, l = fuera ? .2+az(i,4)*.26 : .18+az(i,4)*.4, tw = (az(i,6)-.5)*.35, pt = (u,v) => { const q = q0+w*(u-.0)*(1-v*.55)+tw*v, R = rad(q)*1.02, r = R*(1+(fuera?.35:-.7)*l*v*(1-v*.3)), X = x+Math.cos(q)*rx*r, Y = y+Math.sin(q)*ry*r; return [X,Y,zc(X,Y)+.05+(fuera?1:-1)*(l*11*v*v+.4*v)*(1+(u-.5)*.5)+Math.sin(u*6+i)*.35*v]; }; grid(4,6,pt,p => [p[0],p[1]],13); } }

  const geo = m => { const g = new THREE.BufferGeometry(); for(const [n,a,s] of [['position',m.P,3],['nor',m.N,3],['uv',m.T,2],['kd',m.K,1]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,s)); g.setIndex(m.I); return g; };
  // silueta por columnas, para saber si le dieron clic
  const col = Array.from({length:108},() => [999,-999]); for(let i=0;i<ship.K.length;i++) if(ship.K[i] !== 7){ const [X,Y] = proy(ship.P[i*3],ship.P[i*3+1],ship.P[i*3+2]), b = col[Math.floor((X-SBOX[0])/4)]; if(b){ b[0] = Math.min(b[0],Y); b[1] = Math.max(b[1],Y); } }
  return {ship:geo(ship), guns:geo(guns), col};
})();

// ---------- acero, madera y óxido ----------
const bu = {mode:{value:0}, box:{value:V4(...SBOX)}, dep:{value:null}, sha:{value:null}, SX:{value:SX}, SY:{value:SY}, SW:{value:SUNW}, res:{value:1}, ori:{value:ORILLA}, solo:{value:0}, gir:{value:(() => { const [a,b,c] = [[1,0,0],[0,1,0],[0,0,1]].map(giroM); return new THREE.Matrix3().set(a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]); })()}};
const PC = Math.cos(POSE.camara).toFixed(5), PS = Math.sin(POSE.camara).toFixed(5);
const barcoMat = new THREE.ShaderMaterial({uniforms:{...U,...bu}, side:THREE.DoubleSide, blending:THREE.NoBlending, extensions:{derivatives:true},
  vertexShader:`attribute vec3 nor; attribute float kd; uniform int mode; uniform vec4 box; uniform mat3 gir; uniform vec3 SX,SY,SW; varying vec3 P,G,Nw; varying vec2 u; varying float kk,dz;
    void main(){ P = position; u = uv; kk = kd; Nw = gir*nor; G = gir*position+vec3(0.,${POSE.hundido.toFixed(1)},0.); vec3 V = vec3(G.x,G.y*${PC}-G.z*${PS},G.z*${PC}+G.y*${PS}); dz = V.z; float w = 1.-V.z/${POSE.lejos.toFixed(1)};
      vec2 q = vec2((V.x-box.x*w)/box.z*2.-w,w-(-V.y-box.y*w)/box.w*2.); gl_Position = mode==4 ? vec4(dot(G,SX)/215.,(dot(G,SY)-50.)/215.,-dot(G,SW)/700.,1.) : vec4(q,2.5*w-2.1,w); if(mode==4) dz = dot(G,SW); }`,
  fragmentShader:GLN+`uniform int mode; uniform sampler2D dep,sha; uniform vec3 SX,SY,SW; uniform vec4 box; uniform float res,solo,ori[24]; varying vec3 P,G,Nw; varying vec2 u; varying float kk,dz;
  float orilla(vec2 e){ float f = fract(atan(e.y,e.x)/6.28319+1.)*24.; int i = int(f); return mix(ori[i%24],ori[(i+1)%24],f-float(i)); }
  // tracas de plancha con remaches: x relieve, y identidad, z junta
  vec3 plancha(vec2 q, vec2 t){ float r = floor(q.y/t.y), x = q.x/t.x+mod(r,2.)*.5, i = floor(x), fx = (x-i)*t.x, fy = fract(q.y/t.y)*t.y; float e = min(min(fx,t.x-fx),min(fy,t.y-fy)), j = 1.-smoothstep(.06,.2,e); float rv = 0., b = min(fy,t.y-fy), a = min(fx,t.x-fx);
    if(b < 1.) rv = smoothstep(.2,.1,length(vec2(fract(q.x/1.1)*1.1-.55,b-.6))); else if(a < 1.) rv = smoothstep(.2,.1,length(vec2(fract(q.y/1.1)*1.1-.55,a-.6))); float id = rn(ivec2(int(i)+30,int(r)+60)); return vec3(-j*.3+rv*.16+id*.1+(ns(q*.35+id*30.)-.5)*.3,id,j); }
  void main(){ int k = int(kk+.5); bool tubo = k==23; if(k > 19) k -= 20; vec2 q = u; vec3 N = normalize(Nw); vec3 c = vec3(.5); float h = 0., ro = .55, me = .5, em = 0., gl = 0., id = 0., rot = 0., mar = 1.; if(kk > 12.5 && kk < 13.5) k = 13;
    vec3 vN = vec3(N.x,N.y*${PC}-N.z*${PS},N.z*${PC}+N.y*${PS}); if(vN.z < 0.){ vN = -vN; N = -N; }
    // la arena lo tapa: más alta en unos lados que en otros
    float piso = (ns(G.xz*.035+vec2(9.,4.))-.4)*9.+(ns(G.xz*.13)-.5)*2.6+(ns(G.xz*.6)-.5)*.5+13.*smoothstep(95.,185.,P.x)-2.*smoothstep(28.,8.,abs(P.x-64.))+5.*smoothstep(-120.,-185.,P.x), alto = G.y-piso; if(alto < 0.) discard;
    float fino = ns(P.xy*2.6+P.z*1.9), big = fb(vec2(P.x+P.z*.4,P.y+P.z*.6)*.16+vec2(7.,3.)), chor = ns(vec2(P.x*.95+P.z*.7,P.y*.045+3.))*.65+ns(vec2(P.x*2.7+P.z*2.,P.y*.09))*.35; float hue = 0.;
    if(k==1){ vec2 e = (P.xy-vec2(${BOQUETE.x.toFixed(1)},${BOQUETE.y.toFixed(1)}))/vec2(${BOQUETE.rx.toFixed(1)},${BOQUETE.ry.toFixed(1)}); float d = 9.; if(P.z > 0.){ d = length(e)/orilla(e); if(d < 1.) discard; } hue = smoothstep(2.1,1.,d);
      vec3 s = plancha(vec2(q.x,q.y+.8),vec2(15.,4.4)); h = s.x; id = s.y; float rojo = step(P.y,16.), franja = step(16.,P.y)*step(P.y,17.8); c = mix(vec3(.62,.67,.7),vec3(.68,.25,.2),rojo); c = mix(c,vec3(.1,.11,.12),franja); c *= (.8+.3*id)*(1.-s.z*.5); ro = .5; 
      if(q.x > -118. && q.x < 112. && abs(P.y-17.) < 5.) h += .12;                                            // cinturón blindado
      float cab = abs(q.y-3.4); if(cab < .7){ h += .5*sqrt(1.-cab*cab/.49); c = vec3(.3,.34,.36); }              // cable desmagnetizador
      for(int f=0;f<2;f++){ float o = f==0?7.6:12.; if(q.x < -172. || q.x > 178. || (f==1 && q.x > -112. && q.x < 100.)) continue; float i = floor(q.x/4.6); if(rn(ivec2(int(i)+200,f+3)) > .76) continue; float l = length(vec2((fract(q.x/4.6)-.5)*4.6,q.y-o)); bool on = rn(ivec2(int(i)+90,f+31)) > .62;
        if(on) gl = max(gl,.62*pow(sat(1.-l/3.6),2.)); if(l < 1.15){ if(l < .72){ c = vec3(.03,.04,.05); h = -.4; ro = .2; mar = 0.; if(on){ em = .75; c = vec3(.6,.4,.15); id = rn(ivec2(int(i),7)); } } else { h += .3; c = vec3(.4,.42,.42); } } else c *= 1.-.35*smoothstep(1.1,.0,abs(q.x-(i+.5)*4.6))*smoothstep(0.,1.,q.y-o)*smoothstep(8.,1.,q.y-o)*.9; }
      rot = max(0.,chor-.5)*2.5*max(.35,1.1-q.y/34.); c = mix(c,vec3(.03),hue*hue*.75*(.5+.6*big)); rot = max(rot,hue*(1.-hue*.5)*smoothstep(.3,.65,fb(P.xy*.6+3.))); }
    else if(k==0){ vec3 s = plancha(q,vec2(7.,4.6)); h = s.x*.8; id = s.y; c = vec3(.45,.49,.52)*(.82+.28*id)*(1.-s.z*.4); rot = max(0.,chor-.52)*2.; }
    else if(k==2){ if(q.x > 118. || q.x < -152.){ vec3 s = plancha(q,vec2(8.,5.)); h = s.x*.7; c = vec3(.36,.39,.4)*(.8+.3*s.y); rot = max(0.,big-.42)*3.; }
      else { float r = floor(q.y/1.05), x = q.x/9.+rn(ivec2(int(r)+50,3)), i = floor(x), fy = fract(q.y/1.05), fx = fract(x)*9.; id = rn(ivec2(int(i)+20,int(r)+80)); float j = 1.-smoothstep(.03,.14,min(min(fy,1.-fy)*1.05,min(fx,9.-fx))); c = mix(vec3(.33,.26,.18),vec3(.52,.43,.3),id)*(.75+.35*ns(vec2(q.x*.7,q.y*9.))); c = mix(c,vec3(.3,.36,.3),smoothstep(.4,.62,big)*.55); h = -j*.35+id*.12; c *= 1.-j*.6; if(ns(vec2(i*3.1,r*1.7)) > .87){ c = vec3(.05,.06,.06); h = -.7; mar = 0.; } ro = .85; me = 0.; } }
    else if(k==3){ c = vec3(.3,.33,.35); if(tubo) c = vec3(.34,.37,.4); h = fino*.12; ro = .42; rot = max(0.,big-.45)*2.2; if(tubo) rot *= .7; }
    else if(k==4){ float m = min(fract(q.x/2.1),1.-fract(q.x/2.1))*2.1, e = min(q.y-floor(q.y),1.); float i = floor(q.x/2.1); bool on = rn(ivec2(int(i)+17,int(floor(P.y/6.))+70)) > .46; if(m < .2){ c = vec3(.42,.45,.47); h = .4; } else { mar = 0.; c = on ? vec3(.6,.42,.18) : vec3(.03,.05,.06); ro = .12; h = -.1; if(on){ em = .92; id = rn(ivec2(int(i),9)); } } gl = .3; }
    else if(k==5){ c = vec3(.86,.62,.2); ro = .25; me = .8; h = fino*.1; }
    else if(k==6){ c = vec3(.55,.51,.42)*(.8+.3*fino); ro = .9; me = 0.; h = sin(q.y*4.)*.25+fino*.2; }
    else if(k==7){ c = vec3(.4,.4,.37); rot = .35*fino; mar = 0.; }
    else if(k==8){ c = mix(vec3(.6,.44,.2),vec3(.2,.42,.34),smoothstep(.4,.6,big)); ro = .35; me = .8; }
    else if(k==9){ c = vec3(.045,.055,.06)*(.6+fino); me = 0.; ro = .9; mar = 0.; }
    else if(k==10){ float l = length(q); if(l > .74){ c = vec3(.42,.44,.44); h = .3; } else { bool on = rn(ivec2(int(P.x*1.7)+300,int(P.y*1.3)+int(P.z)+40)) > .58; mar = 0.; c = on ? vec3(.6,.4,.15) : vec3(.03,.04,.05); ro = .15; h = -.2; if(on){ em = .75; id = rn(ivec2(int(P.x),5)); } } }
    else if(k==11){ vec2 e = vec2(abs(q.x)*1.2,abs(q.y-.5)*5.2); float d = max(e.x-.8,e.y-2.2); h = d < 0. ? .3 : 0.; c = vec3(.36,.39,.41)*(d<0.?1.:.6); if(length(vec2(q.x*1.2-.5,(q.y-.5)*5.2)) < .22) h = .7; rot = max(0.,big-.4)*2.; }
    else if(k==12){ c = mix(vec3(.5,.42,.3),vec3(.3,.25,.18),step(.5,fract(q.y*1.2)))*(.8+.3*fino); me = 0.; ro = .85; }
    else if(k==13){ c = mix(vec3(.1,.09,.085),vec3(.27,.23,.21),fino); rot = .25+.5*big; h = fino*.3; mar = .3; }
    // pintura caída, óxido, raspones, sedimento, musgo y percebes
    float pint = 0.; if(k==0||k==1||k==11){ pint = smoothstep(.6,.64,big*.72+fb(P.xy*1.1+P.z)*.3); float bor = smoothstep(.555,.62,big*.72+fb(P.xy*1.1+P.z)*.3); rot = max(rot,bor*.75); h -= pint*.2; c = mix(c,vec3(.4,.42,.43)*(.7+.5*fino),pint*.7); }
    rot = min(.92,rot)*step(.01,mar+rot*.5)*(em>0.?0.:1.); c = mix(c,mix(vec3(.22,.09,.04),vec3(.56,.27,.1),fino*.75+ns(P.xy*.7+P.z)*.3),rot*.85); h += rot*fino*.4; ro = mix(ro,.9,rot); me *= 1.-rot;
    float arr = smoothstep(.35,.85,N.y), sed = arr*smoothstep(.36,.62,fb(G.xz*.09+vec2(3.,8.))+ns(G.xz*.9)*.18-.05)*mar; sed = max(sed,smoothstep(5.,0.,alto-ns(G.xz*.3)*3.)*.8); c = mix(c,vec3(.56,.5,.38)*(.75+.35*fino),sed*.72); ro = mix(ro,.95,sed); me *= 1.-sed; h *= 1.-sed*.6;
    float bajo = smoothstep(26.,4.,alto), mus = sat((ns(P.xy*.16+P.z*.1+7.)*.6+fino*.4-.47)*3.2)*max(bajo,arr*.45)*mar*(1.-hue); c = mix(c,mix(vec3(.12,.18,.08),vec3(.3,.37,.15),fino),mus*.7); h += mus*fino*.4; ro = mix(ro,.95,mus); me *= 1.-mus;
    if(k<4||k==13){ vec2 s = k==2 ? P.xz : P.xy+vec2(P.z*.7,0.); vec3 b = barnacle(s*.52,.6*mix(.1,1.,bajo)*smoothstep(.44,.66,ns(s*.09+33.))*mar*(1.-hue)); h += b.x*1.1; c = mix(c,vec3(.6,.58,.5)*(1.-b.z*.8),b.y); ro = mix(ro,.85,b.y); me *= 1.-b.y; }
    if(mode==4||mode==3){ gl_FragColor = vec4(dz+2000.,0.,0.,1.); return; }
    if(solo > .5){ vec2 v2 = gl_FragCoord.xy/vec2(textureSize(dep,0)); if(textureLod(dep,v2,0.).r-2000. > dz+.9) discard; }
    float al = smoothstep(0.,.5,alto); if(mode==0){ gl_FragColor = vec4(clamp(c,0.,1.)*al,al); return; }
    if(mode==2){ gl_FragColor = vec4(em,gl,(floor(id*12.)+.5)/12.,1.); return; }
    vec3 X = dFdx(G), Y = dFdy(G); X = vec3(X.x,X.y*${PC}-X.z*${PS},X.z*${PC}+X.y*${PS}); Y = vec3(Y.x,Y.y*${PC}-Y.z*${PS},Y.z*${PC}+Y.y*${PS});
    float hx = clamp(dFdx(h),-.6,.6), hy = clamp(dFdy(h),-.6,.6); vec3 r1 = cross(Y,vN), r2 = cross(vN,X); float dt = dot(X,r1); vec3 n = normalize(abs(dt)*vN-sign(dt)*(hx*r1+hy*r2)*.6); if(n.z < .06) n = normalize(vec3(n.xy,.06));
    vec2 su = vec2(dot(G,SX)/215.,(dot(G,SY)-50.)/215.)*.5+.5, v = gl_FragCoord.xy/(box.zw*res); float my = dot(G,SW), sh = 0., oc = 0., rr = rn(ivec2(gl_FragCoord.xy))*6.283; for(int i=0;i<20;i++){ float a = float(i)*2.4+rr, d = sqrt((float(i)+.5)/20.); vec2 o = vec2(cos(a),sin(a))*d; sh += step(textureLod(sha,su+o*.0026,0.).r-2000.,my+1.); }
    for(int i=0;i<34;i++){ float a = float(i)*2.4+rr, d = (float(i)+.5)/34.; vec2 o = vec2(cos(a),sin(a))*d*13./box.zw; float z = textureLod(dep,v+o,0.).r-2000.-dz; oc += smoothstep(.5,3.,z)*(1.-smoothstep(12.,44.,z)); }
    float ao = 1.-min(.9,oc/34.*1.35); if(k==9||k==13) ao *= .6; gl_FragColor = vec4(normalize(n+vec3(0.,k==1?.42*(1.-hue):.08,0.)).xy*.5+.5,clamp(ro,.12,1.),mix(k==1?.62:.34,1.,sh/20.)*mix(.25,1.,ao)); }`});
const barcoScene = new THREE.Scene(), barcoShip = new THREE.Mesh(barcoMesh.ship,barcoMat), barcoGuns = new THREE.Mesh(barcoMesh.guns,barcoMat); for(const m of [barcoShip,barcoGuns]){ m.frustumCulled = false; barcoScene.add(m); }
// se hornea una sola vez: el barco en unas hojas y los cañones en otras, para que puedan retroceder
function bakeShip(res){
  const w = Math.round(SBOX[2]*res), h = Math.round(SBOX[3]*res), F = {type:THREE.FloatType, minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter, depthBuffer:true}, run = (m,to,cl=[0,0]) => { bu.mode.value = m; bg.setRenderTarget(to); bg.setClearColor(...cl); bg.clear(); bg.render(barcoScene,flat); };
  const dep = target(w,h,F), sha = target(3072,3072,F), S = {...mipped, depthBuffer:true, samples:4}; bu.res.value = res; bu.dep.value = bu.sha.value = null; bu.solo.value = 0; barcoShip.visible = barcoGuns.visible = true; run(3,dep); run(4,sha); bu.dep.value = dep.texture; bu.sha.value = sha.texture;
  for(const [o,s] of [[oShip,0],[oGuns,1]]){ for(const x of o.old) x.dispose(); barcoShip.visible = !s; barcoGuns.visible = !!s; bu.solo.value = s; const a = target(w,h,S), b = target(w,h,S), e = target(w,h,S); run(0,a); run(1,b,[0x8080cc,1]); run(2,e); o.old = [a,b,e]; o.u.A.value = a.texture; o.u.B.value = b.texture; o.u.E.value = e.texture; }
  dep.dispose(); sha.dispose(); bu.dep.value = bu.sha.value = null; barcoShip.visible = barcoGuns.visible = true;
}
