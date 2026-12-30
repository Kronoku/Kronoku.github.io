// El castillo, modelado en 3D

// ---------- castillo 3D ----------
// se modela con volumen real, se hornea una sola vez (color, relieve, sombras y luz de ventanas) y luego se ilumina como todo lo demás
const GATE_Z = 80, PITCH = .27, CGIRO = .56, CLEJOS = 900, CC = Math.cos(PITCH), CS = Math.sin(PITCH), LAMPS = 60;
const castleMesh = (() => {
  const P = [], N = [], T = [], K = [], C = [], I = [], lamps = [];
  // un vértice: posición, normal, coordenadas de la superficie, clase de material y tinte
  const vert = (p,n,u,k,t=[1,1,1,999]) => { P.push(...p); N.push(...n); T.push(...u); K.push(k); C.push(...t); return P.length/3-1; };
  const quad = (a,b,c,d) => I.push(a,b,c,b,d,c);
  // superficie de revolución: perfil [radio, altura] de abajo hacia arriba
  const lathe = (x,z,prof,k,o={}) => { const M = o.seg||44, L = [0]; for(let i=1;i<prof.length;i++) L.push(L[i-1]+Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1])); const R = o.R||Math.max(...prof.map(p => p[0]));
    for(let i=0;i<prof.length-1;i++){ const [r0,y0] = prof[i], [r1,y1] = prof[i+1], l = Math.hypot(r1-r0,y1-y0)||1, ny = (r0-r1)/l, nr = (y1-y0)/l; let last;
      for(let j=0;j<=M;j++){ const a = j/M*Math.PI*2, s = Math.sin(a), c = Math.cos(a), n = [s*nr,ny,c*nr], u = a*R; const A = vert([x+s*r0,y0,z+c*r0],n,[u,k===1?L[i]:y0],k,o.t), B = vert([x+s*r1,y1,z+c*r1],n,[u,k===1?L[i+1]:y1],k,o.t); if(j) quad(last[0],A,last[1],B); last = [A,B]; } } };
  const disc = (x,z,r,y,k=0) => { const c0 = vert([x,y,z],[0,1,0],[x,z],k); let l; for(let j=0;j<=30;j++){ const a = j/30*Math.PI*2, v = vert([x+Math.sin(a)*r,y,z+Math.cos(a)*r],[0,1,0],[x+Math.sin(a)*r,z+Math.cos(a)*r],k); if(j) I.push(c0,l,v); l = v; } };
  // bloque con giro opcional
  const box = (x0,x1,y0,y1,z0,z1,k=0,rot=0,cx=0,cz=0,t) => { const c = Math.cos(rot), s = Math.sin(rot), W3 = ([x,y,z]) => [cx+x*c+z*s,y,cz-x*s+z*c], D = ([x,y,z]) => [x*c+z*s,y,-x*s+z*c];
    for(const [n,q,uv] of [[[0,0,-1],[[x1,y0,z0],[x0,y0,z0],[x1,y1,z0],[x0,y1,z0]],p=>[p[0]+cx,p[1]]],[[0,0,1],[[x0,y0,z1],[x1,y0,z1],[x0,y1,z1],[x1,y1,z1]],p=>[p[0]+cx,p[1]]],[[1,0,0],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z1],[x1,y1,z0]],p=>[p[2]+cz,p[1]]],[[-1,0,0],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z0],[x0,y1,z1]],p=>[p[2]+cz,p[1]]],[[0,1,0],[[x0,y1,z1],[x1,y1,z1],[x0,y1,z0],[x1,y1,z0]],p=>[p[0]+cx,p[2]+cz]]]){
      const v = q.map(p => vert(W3(p),D(n),uv(p),k,t)); quad(v[0],v[1],v[2],v[3]); } };
  // adorno plano pegado a una pared: ventana, rosetón, saetera o arco
  const decal = (x,y,z,a,w,h,k,lamp=0) => { const c = Math.cos(a), s = Math.sin(a), v = [[-1,0],[1,0],[-1,1],[1,1]].map(([i,j]) => vert([x+c*i*w/2,y+j*h,z-s*i*w/2],[s,0,c],[i,j],k,[w,h,lamps.length%12,999])); quad(...v); if(lamp && lamps.length < LAMPS) lamps.push([x+s*2.5,y+h*.45,z+c*2.5,lamp]); };
  const onTower = (x,z,r,y,a,w,h,k,l) => decal(x+Math.sin(a)*(r+.35),y,z+Math.cos(a)*(r+.35),a,w,h,k,l);
  const ring = (x,z,r,n,f) => { for(let i=0;i<n;i++){ const a = (i+.5)/n*Math.PI*2; f(x+Math.sin(a)*r,z+Math.cos(a)*r,a); } };
  const roof = (x,z,r,y,h) => { const p = []; for(let i=0;i<=16;i++){ const u = i/16; p.push([Math.max(.05,r*(.84*(1-u)**1.12+.16*(1-u)**6)),y+h*u]); } lathe(x,z,[[r*.86,y-.6],[r,y]],0); lathe(x,z,p,1,{R:r});
    lathe(x,z,[[.9,y+h-3],[.55,y+h],[.35,y+h+3],[1.5,y+h+4.4],[1.5,y+h+5.4],[.3,y+h+7],[.25,y+h+15],[.7,y+h+16],[.05,y+h+18]],2,{seg:12}); };
  const flag = (x,z,y,d=1) => { let l; for(let i=0;i<=10;i++){ const u = i/10, w = Math.sin(u*6)*1.3*u, a = vert([x+d*u*17,y+w-u*1.5,z+Math.cos(u*6)*2*u],[-.5*Math.cos(u*6),0,.86],[u,0],3), b = vert([x+d*u*17,y+w+6.5-u*2.6,z+Math.cos(u*6)*2*u],[-.5*Math.cos(u*6),0,.86],[u,1],3); if(l) quad(l[0],a,l[1],b); l = [a,b]; } };
  // corona volada: ménsulas, pasillo y almenas
  const crown = (x,z,r,y,o={}) => { const n = Math.round(r*2.1), R = r+2.6; ring(x,z,r+1.2,n,(X,Z,a) => { box(-.75,.75,y-3.4,y,-1.6,1.6,0,a,X,Z); box(-.6,.6,y-5.4,y-3.3,-1.6,.5,0,a,X,Z); }); lathe(x,z,[[R,y],[R+.6,y+.2],[R+.6,y+1.3],[R,y+1.5],[R,y+6.4]],0); disc(x,z,R,y+4.6);
    const m = Math.max(8,Math.round(R*.95)); ring(x,z,R-.7,m,(X,Z,a) => { const w = R*Math.PI/m*.56; box(-w,w,y+6.2,y+10,-.95,.95,0,a,X,Z); box(-w-.35,w+.35,y+10,y+10.9,-1.25,1.25,0,a,X,Z); }); };
  const bands = (x,z,r,ys) => { for(const y of ys) lathe(x,z,[[r,y-.5],[r+.95,y],[r+.95,y+1.2],[r,y+1.9]],0); };
  const tower = (x,z,r,top,h,wins=[],o={}) => { const b = o.base===undefined ? -24 : o.base; if(o.hang) lathe(x,z,[[.6,b-r*2.6],[r*.5,b-r*1.5],[r*.55,b-r*1.3],[r*.95,b-r*.2],[r,b]],0); lathe(x,z,o.hang ? [[r,b],[r,top]] : [[r+2.6,b],[r+2.6,4],[r+.4,15],[r,17],[r*(o.taper||1),top]],0,{t:o.t});
    if(o.broken) return; crown(x,z,r*(o.taper||1),top); if(h){ lathe(x,z,[[r*.86,top+4],[r*.86,top+12]],0); roof(x,z,r+1.8,top+12,h); } bands(x,z,r*(o.taper||1)*.5+r*.5,(o.bands||[.42,.74]).map(f => mix(Math.max(b,0),top,f)));
    for(const [y,a,w=4.2,hh=11] of wins) { onTower(x,z,r,y,a,w,hh,4,w>3 ? 1 : .6); onTower(x,z,r,y,a-1.15,w,hh,4,0); } };
  const wall = (x0,x1,z,top,th=9) => { box(x0,x1,-24,top,z-th/2,z+th/2); box(x0,x1,top,top+1.6,z-th/2-1,z+th/2+1.2); const n = Math.round((x1-x0)/8.4), s = (x1-x0)/n; for(let i=0;i<n;i++){ const x = x0+(i+.5)*s; box(-2.6,2.6,top+1.6,top+8,z+th/2-1.6,z+th/2+.8,0,0,x,0); box(-3,3,top+8,top+9,z+th/2-2,z+th/2+1.2,0,0,x,0); }
    for(let x=x0+2;x<x1-1;x+=4.2) box(-.8,.8,top-3.4,top,z+th/2-.5,z+th/2+1.4,0,0,x,0); box(x0,x1,top*.62,top*.62+1.3,z,z+th/2+.9); box(x0,x1,-24,9,z,z+th/2+1.6); };
  // techo a dos aguas con la cumbrera a lo largo de x
  const gable = (x0,x1,z0,z1,y,h) => { const m = (z0+z1)/2, d = z1-m, l = Math.hypot(d,h); for(const s of [1,-1]){ const n = [0,d/l,s*h/l], v = [[x0-1.5,y,m+s*(d+1.5)],[x1+1.5,y,m+s*(d+1.5)],[x0-1.5,y+h,m],[x1+1.5,y+h,m]].map((p,i) => vert(p,n,[p[0],i<2?0:l],1)); quad(...v); }
    for(const [x,s] of [[x0,-1],[x1,1]]){ const v = [[x,y,z0],[x,y,z1],[x,y+h,m]].map(p => vert(p,[s,0,0],[p[2],p[1]],0)); I.push(...v); } box(x0-1,x1+1,y+h-.6,y+h+.9,m-.7,m+.7,2); };

  // --- plano general ---
  // el gran torreón: base cuadrada, rosetón, y la torre mayor encima
  box(-35,35,-24,128,-52,10); for(const [x,w] of [[-35,5],[-13.5,3],[13.5,3],[35,5]]){ box(-w/2,w/2,-24,112,0,3.6,0,0,x,10); box(-w/2-.5,w/2+.5,112,114,0,4.2,0,0,x,10); box(-w/2+.5,w/2-.5,114,122,0,2,0,0,x,10); }
  box(-36.5,36.5,126,129,-53,12); for(let x=-34;x<=34;x+=4) box(-.9,.9,122,126,0,2,0,0,x,10); for(let i=0;i<9;i++) { box(-2.4,2.4,129,136,-1.4,1,0,0,-31+i*7.75,11); box(-2.8,2.8,136,137,-1.8,1.4,0,0,-31+i*7.75,11); }
  box(-35,35,86,87.6,10,12.2); decal(0,92,11.2,0,25,25,8,1.9); for(const x of [-24.5,24.5]){ decal(x,94,10.4,0,8,22,4,1.1); decal(x,64,10.4,0,7,18,4,1); } decal(-6,60,10.4,0,8,22,4,1); decal(6,60,10.4,0,8,22,4,0);
  lathe(0,-18,[[21,126],[21,134],[18.5,140],[18,206]],0); bands(0,-18,18.2,[152,178]); crown(0,-18,18,206); lathe(0,-18,[[14.5,210],[14.5,226]],0); bands(0,-18,14.5,[219]); for(const a of [-1,-.5,0,.5,1]) onTower(0,-18,14.5,217,a*1.1,2.8,7,4,.5); roof(0,-18,17.5,226,74); flag(0,-18,309);
  for(const a of [-.62,.62]){ onTower(0,-18,18.2,156,a,5,16,4,1.1); onTower(0,-18,18.2,183,a,4.4,13,4,1); } onTower(0,-18,18.2,182,0,5.4,17,4,1.3); onTower(0,-18,18.2,155,0,6,18,4,1.3);
  for(const [a,y,h] of [[-1.15,184,30],[1.15,172,28]]) tower(Math.sin(a)*21,-18+Math.cos(a)*21,4.6,y+16,h,[[y+4,a,2.2,7]],{base:y,hang:true,bands:[]});
  for(const s of [-1,1]) tower(s*36,10,5.4,146,32,[[126,s*.25,2.8,9]],{base:112,hang:true,bands:[]});
  // torres hermanas, unidas al torreón por puentes
  tower(-61,-16,11.5,176,54,[[156,-.2,4.6,13],[128,.35,4.4,12],[100,-.1,4.4,12],[78,.3,4.2,11]]); flag(-61,-16,257,-1); tower(63,-26,10.5,154,50,[[134,.15,4.4,12],[108,-.3,4.2,11],[84,.2,4.2,11]]); flag(63,-26,231);
  const bridge = (x0,x1,y,z) => { const n = 14, r = (x1-x0)/2, m = (x0+x1)/2; box(x0,x1,y,y+3.4,z-3.6,z+3.6); box(x0,x1,y+3.4,y+7,z+2.6,z+3.8); for(let i=0;i<n;i++){ const a = Math.PI*(i/n), b = Math.PI*((i+1)/n), xa = m-Math.cos(a)*r, xb = m-Math.cos(b)*r, ya = y-r*.8+Math.sin(a)*r*.8, yb = y-r*.8+Math.sin(b)*r*.8, v = [[xa,ya],[xb,yb],[xa,y],[xb,y]].map(([x,q]) => vert([x,q,z+3.6],[0,0,1],[x,q],0)); quad(...v); const w = [[xa,ya,z+3.6],[xb,yb,z+3.6],[xa,ya,z-3.6],[xb,yb,z-3.6]].map(p => vert(p,[Math.cos(a)*.7,-.7,0],[p[2],p[0]],0)); quad(...w); } };
  bridge(-52,-34,118,-14); bridge(34,54,108,-20); bridge(-52,-34,74,-14);
  // torres del fondo
  tower(-92,-66,12,132,50,[[112,.25,4.4,12],[86,-.2,4.2,11]]); tower(94,-66,12.5,120,52,[[100,-.25,4.4,12],[74,.2,4.2,11]]); tower(-30,-74,9,196,46,[[178,0,3.4,10]]); tower(33,-72,8.5,184,42,[[166,0,3.4,10]]);
  // salón y capilla dentro de la muralla
  box(40,88,-24,72,-34,22); gable(40,88,-34,22,72,30); for(const x of [50,64,78]) decal(x,50,22.4,0,6.4,18,4,.9); box(-88,-44,-24,64,-20,24); gable(-88,-44,-20,24,64,26); for(const x of [-78,-66,-54]) decal(x,44,24.4,0,5.6,16,4,.8);
  for(const x of [52,76]){ box(-3.2,3.2,78,87,0,14,0,0,x,2); decal(x,78.6,16.4,0,3.4,7,4,.5); }
  // muralla del frente y torres de las esquinas; la derecha está derrumbada
  wall(-100,-24,52,56); wall(24,100,52,56); for(const s of [-1,1]){ box(-4.5,4.5,-24,56,-58,52,0,0,s*100,0); for(let z=-50;z<48;z+=9) box(-4.8,4.8,56,63,-2.6,2.6,0,0,s*100,z); for(const x of [48,75]){ box(-3.4,3.4,-24,40,0,7.5,0,0,s*x,56); box(-2.6,2.6,40,47,0,4,0,0,s*x,56); } for(const x of [37,61.5,86]) decal(s*x,26,56.9,0,4,12,10); }
  tower(-103,54,15.5,96,50,[[76,.1,5,13],[50,-.35,4.6,12],[50,.55,4.6,12],[24,.1,4.6,12]]); flag(-103,54,176,-1);
  tower(103,54,15.5,104,0,[],{broken:true,t:[1,1,1,82]}); lathe(103,54,[[12.4,20],[12.4,104]],0,{t:[.55,.55,.55,80]}); disc(103,54,13,58); bands(103,54,15.5,[40]); for(const [y,a] of [[52,-.3],[52,.5],[22,0]]) onTower(103,54,15.5,y,a,4.8,12.5,4,a===.5?0:1);
  // el costado izquierdo, que ahora también se ve: contrafuertes, saeteras y ventanas
  { const L = -Math.PI/2; for(const z of [-44,-18,8,30]){ box(-4,0,-24,40,-3.4,3.4,0,0,-104.5,z); box(-2.6,0,40,47,-2.6,2.6,0,0,-104.5,z); } for(const z of [-31,-5,19]) decal(-104.9,26,z,L,4,12,10); for(let z=-54;z<48;z+=4.2) box(-1.4,.5,52.6,56,-.8,.8,0,0,-104.5,z); box(-1.6,0,-24,9,-58,52,0,0,-104.5,0);
    for(const z of [-40,-21,-2]){ decal(-35.4,94,z,L,7,20,4,.8); decal(-35.4,66,z,L,6,15,4,0); } box(-37.2,-35,86,87.6,-52,10); box(-37.2,-35,114,116,-52,10); decal(-88.4,38,2,L,7,18,4,.8); decal(-88.4,66,2,L,9,9,8,.6); for(const z of [-12,16]) decal(-88.4,34,z,L,4.6,13,4,0); }
  // casa de la puerta
  box(-22,22,-24,74,54,GATE_Z-2); box(-23,23,74,76.2,53,GATE_Z-.4); for(let i=0;i<5;i++){ box(-2.6,2.6,76.2,83,-1.6,.8,0,0,-15.2+i*7.6,GATE_Z-2); box(-3,3,83,84,-2,1.2,0,0,-15.2+i*7.6,GATE_Z-2); } for(let x=-20;x<=20;x+=4) box(-.9,.9,70,74,0,2,0,0,x,GATE_Z-2);
  decal(0,-3,GATE_Z-1.6,0,40,50,9); decal(0,51,GATE_Z-1.5,0,13,16,11);
  for(const s of [-1,1]){ tower(s*28,GATE_Z-6,9.5,84,34,[[60,s*-.1,3.6,10],[30,s*.1,3.6,10]],{bands:[.5,.86]}); onTower(s*28,GATE_Z-6,9.5,44,s*-.1,3.4,10,10); lamps.push([s*15.5,24,GATE_Z+4,1.7]); lathe(s*15.8,GATE_Z+1.5,[[.2,17],[1.6,20],[2.2,23],[1.9,23.4]],2,{seg:12}); decal(s*15.8,21.5,GATE_Z+3.9,0,4.6,8,12); }
  // roca madre, derrumbe y corales
  const rock = (x,y,z,r,sy=.7,k=5) => { const g = new THREE.IcosahedronGeometry(1,4), p = g.attributes.position, b = P.length/3, s = Math.random()*50; const D = (X,Y,Z) => 1+.42*(noise(X*1.3+s,Y*1.3+Z*1.7+s)-.5)+.3*(noise(X*2.7+Z*2+s,Y*2.7+s)-.5); for(let i=0;i<p.count;i++){ const v = [p.getX(i),p.getY(i),p.getZ(i)], d = D(...v)*r, q = [x+v[0]*d,y+v[1]*d*sy,z+v[2]*d]; vert(q,[v[0],v[1]/sy,v[2]].map(e => e/Math.hypot(v[0],v[1]/sy,v[2])),[q[0]+q[2]*.6,q[1]],k); } for(let i=0;i<p.count;i+=3) I.push(b+i,b+i+1,b+i+2); };
  for(const [x,y,z,r,s] of [[-128,2,48,17,.8],[-116,-2,74,13,.6],[-82,-3,72,14,.55],[-56,-4,74,10,.6],[130,4,44,19,.85],[116,-1,76,14,.65],[84,-3,74,15,.6],[58,-4,72,10,.55],[-140,-2,66,9,.7],[143,-2,64,9,.8],[-46,-5,82,7,.6],[45,-5,82,7,.6]]) rock(x,y,z,r,s);
  for(let i=0;i<16;i++){ const s = rand(2,4.2), x = 103+rand(-1,1)*34, z = 78+rand(-6,14); box(-s,s,-4,rand(1,6),-s*.8,s*.8,0,rand(0,3),x,z); }
  const coral = (x,y,z,l,a,b,w,t,d=0) => { const X = x+Math.sin(a)*Math.cos(b)*l, Y = y+Math.cos(a)*l, Z = z+Math.sin(a)*Math.sin(b)*l, ux = Math.cos(a), uy = -Math.sin(a); const v = []; for(let j=0;j<=6;j++){ const q = j/6*Math.PI*2, c = Math.cos(q), s = Math.sin(q); for(const [px,py,pz,r] of [[x,y,z,w],[X,Y,Z,w*.74]]) v.push(vert([px+ux*c*r,py+uy*c*r,pz+s*r],[ux*c,uy*c,s],[q*w,py],7,t)); if(j) quad(v[j*2-2],v[j*2],v[j*2-1],v[j*2+1]); } if(d<4) for(const e of [-.5,.45]) coral(X,Y,Z,l*rand(.66,.86),a+e+rand(-.2,.2),b+rand(-1,1),w*.74,t,d+1); };
  for(const [x,y,z,l,t] of [[-90,5,84,6,[.86,.25,.3]],[-124,10,66,5.5,[.95,.5,.16]],[-66,2,82,4.6,[.72,.24,.56]],[74,5,86,6,[.95,.5,.16]],[124,10,68,6,[.72,.24,.56]],[96,6,88,5,[.86,.25,.3]],[50,1,88,4,[.95,.62,.2]]]) for(const a of [-.6,0,.55]) coral(x,y,z,l,a,rand(0,6),l*.17,[...t,999]);
  const g = new THREE.BufferGeometry(); for(const [n,a,s] of [['position',P,3],['nor',N,3],['uv',T,2],['kd',K,1],['tint',C,4]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,s)); g.setIndex(I);
  return {g, lamps};
})();
const SUNW = new THREE.Vector3(-.36,.62,.68).normalize(), SX = new THREE.Vector3(0,1,0).cross(SUNW).normalize(), SY = SUNW.clone().cross(SX);
const cu = {mode:{value:0}, box:{value:V4()}, dep:{value:null}, sha:{value:null}, SX:{value:SX}, SY:{value:SY}, SW:{value:SUNW}, res:{value:V2()}, lamp:{value:Array.from({length:LAMPS},(_,i) => V4(...(castleMesh.lamps[i]||[0,0,0,0])))}};
// de unidades del castillo a la hoja del dibujo: girado, con perspectiva, y con el pie de la puerta en (0,0)
const CGc = Math.cos(CGIRO).toFixed(5), CGs = Math.sin(CGIRO).toFixed(5);
const proyC0 = (x,y,z) => { const a = x*CGc+z*CGs, b = z*CGc-x*CGs, vz = b*CC+y*CS, f = CLEJOS/(CLEJOS-vz); return [a*f,-(y*CC-b*CS)*f]; }, CO = proyC0(0,0,GATE_Z), proyC = (x,y,z) => { const p = proyC0(x,y,z); return [p[0]-CO[0],p[1]-CO[1]]; };
// silueta por columnas para los clics, y la caja que ocupa
const CBOX = [1e9,1e9,0,0], castleCol = new Map(); { const p = castleMesh.g.attributes.position; let X1 = -1e9, Y1 = -1e9; for(let i=0;i<p.count;i++) if(p.getY(i) > -3){ const [x,y] = proyC(p.getX(i),p.getY(i),p.getZ(i)), k = Math.floor(x/4), c = castleCol.get(k)||[1e9,-1e9]; castleCol.set(k,[Math.min(c[0],y),Math.max(c[1],y)]); CBOX[0] = Math.min(CBOX[0],x); CBOX[1] = Math.min(CBOX[1],y); X1 = Math.max(X1,x); Y1 = Math.max(Y1,y); } CBOX[0] -= 4; CBOX[1] -= 4; CBOX[2] = X1+4-CBOX[0]; CBOX[3] = Y1+4-CBOX[1]; cu.box.value.set(...CBOX); }
// el plano de la puerta, como matriz: de sus unidades a la hoja
const GATE_A = (() => { const o = proyC(0,0,GATE_Z), a = proyC(12,0,GATE_Z), a0 = proyC(-12,0,GATE_Z), b = proyC(0,36,GATE_Z); return new DOMMatrix([(a[0]-a0[0])/24,(a[1]-a0[1])/24,(o[0]-b[0])/36,(o[1]-b[1])/36,o[0],o[1]]); })();
const castleMat = new THREE.ShaderMaterial({uniforms:{...U,...cu}, side:THREE.DoubleSide, blending:THREE.NoBlending, extensions:{derivatives:true},
  vertexShader:`attribute vec3 nor; attribute float kd; attribute vec4 tint; uniform int mode; uniform vec4 box; uniform vec3 SX,SY,SW; varying vec3 P,G,Nw; varying vec2 u; varying vec4 tn; varying float kk,dz;
    void main(){ P = position; Nw = nor; u = uv; tn = tint; kk = kd; G = vec3(P.x*${CGc}+P.z*${CGs},P.y,P.z*${CGc}-P.x*${CGs}); vec3 V = vec3(G.x,G.y*${CC.toFixed(5)}-G.z*${CS.toFixed(5)},G.z*${CC.toFixed(5)}+G.y*${CS.toFixed(5)}); dz = V.z; float w = 1.-V.z/${CLEJOS}.; vec2 q = vec2((V.x-(box.x+${CO[0].toFixed(3)})*w)/box.z*2.-w,w-(-V.y-(box.y+${CO[1].toFixed(3)})*w)/box.w*2.);
      gl_Position = mode==4 ? vec4(dot(G,SX)/240.,(dot(G,SY)-90.)/240.,-dot(G,SW)/700.,1.) : vec4(q,2.5*w-2.1,w); if(mode==4) dz = dot(G,SW); }`,
  fragmentShader:GLN+`uniform int mode; uniform sampler2D dep,sha; uniform vec3 SX,SY,SW; uniform vec2 res; uniform vec4 box,lamp[${LAMPS}]; varying vec3 P,G,Nw; varying vec2 u; varying vec4 tn; varying float kk,dz;
  // arco ojival: negativo adentro
  float ogive(vec2 p, float w, float h){ float s = h-w*1.35; p.x = abs(p.x); if(p.y < s) return p.x-w; vec2 c = vec2(-w*.42,s); return length(p-c)-w*1.42; }
  // sillares: x relieve, y identidad de la piedra, z junta
  vec3 stone(vec2 q, float H0, float W0){ float r = floor(q.y/H0), o = rn(ivec2(int(r),7)); float x = q.x/W0+o+mod(r,2.)*.5, i = floor(x); float j0 = (rn(ivec2(int(i),int(r)))-.5)*.36, j1 = (rn(ivec2(int(i)+1,int(r)))-.5)*.36, f = x-i; if(f < j0){ i -= 1.; f += 1.; j1 = j0; j0 = (rn(ivec2(int(i),int(r)))-.5)*.36; } else if(f > 1.+j1){ i += 1.; f -= 1.; j0 = j1; j1 = (rn(ivec2(int(i)+1,int(r)))-.5)*.36; }
    float e = min(min(f-j0,1.+j1-f)*W0,min(fract(q.y/H0),1.-fract(q.y/H0))*H0), chip = (fb(q*1.7)-.45)*.7; float m = smoothstep(.02,.42,e+chip*.45); float id = rn(ivec2(int(i)+40,int(r)+90)); return vec3(m*(.75+.35*id)+fb(q*2.3+id*40.)*.34*m,id,1.-m); }
  void main(){ float bk = ns(vec2(atan(P.x-103.,P.z-54.)*2.6+20.,3.))*22.+ns(vec2(P.x*.5,P.z*.5+P.y*.02))*7.; if(tn.w < 500. && P.y > tn.w-18.+bk-6.*floor(rn(ivec2(floor(vec2(u.x/5.5,u.y/3.))))*2.)*.5) discard;
    int k = int(kk+.5); vec2 q = u; float id = 0., h = 0., ro = .8, wet = 0., em = 0., joint = 0.; vec3 c = vec3(1.);
    vec3 N = normalize(Nw); vec3 gN = vec3(N.x*${CGc}+N.z*${CGs},N.y,N.z*${CGc}-N.x*${CGs}), vN = vec3(gN.x,gN.y*${CC.toFixed(5)}-gN.z*${CS.toFixed(5)},gN.y*${CS.toFixed(5)}+gN.z*${CC.toFixed(5)});
    float puerta = smoothstep(46.,24.,length(P.xz-vec2(0.,90.))), alto = P.y-mix((ns(P.xz*.045+vec2(5.,9.))-.35)*9.+(ns(P.xz*.21)-.5)*2.4,0.,puerta)-(ns(P.xz*.8)-.5)*.5; if(alto < 0.) discard; if(vN.z < 0.){ vN = -vN; N = -N; }
    float grime = ns(vec2(P.x*.5+P.z*.31,P.y*.035))*.6+ns(vec2(P.x*1.7+P.z,P.y*.07))*.4, big = fb(vec2(P.x+P.z*.7,P.y)*.035+9.);
    if(k==4||k==8||k==9||k==10||k==11||k==12){ vec2 s = vec2(u.x*tn.x*.5,u.y*tn.y); float fr = 0.;
      if(k==4){ float w = tn.x*.5-1.1, d = ogive(s-vec2(0.,1.2),w,tn.y-2.6); if(d > 1.05 || s.y < .1) discard; if(d > 0. || s.y < 1.2){ fr = 1.; h = .8*smoothstep(1.05,.6,d)*smoothstep(-.1,.35,d)+.3*fb(s*2.); } else { float m = min(abs(s.x),w>1.7?abs(fract((s.y-1.2)/2.8)-.5)*2.8:9.); m = min(m,abs(length(vec2(s.x,s.y-tn.y+w*1.7+1.4))-w*.5)); float g = smoothstep(.1,.32,m)*smoothstep(0.,-.35,d); em = g*(.7+.45*smoothstep(1.,.0,u.y)+.2*ns(s*1.3)); c = mix(vec3(.1,.09,.08),vec3(.55,.36,.12),g); ro = .16; h = -.5+(1.-g)*.5; } }
      else if(k==8){ vec2 r = vec2(s.x,s.y-tn.y*.5); float R = tn.x*.5, l = length(r)/R, a = atan(r.y,r.x); if(l > 1.) discard; if(l > .84){ fr = 1.; h = .7+.4*cos((l-.92)*36.)+.2*step(.5,fract(a*3.82)); } else { float pet = abs(sin(a*6.)), g = smoothstep(.1,.22,pet*l*1.6)*smoothstep(.0,.05,.84-l)*smoothstep(.02,.05,abs(l-.3))*smoothstep(.02,.05,abs(l-.6)); if(l < .27) g = smoothstep(.1,.2,abs(sin(a*3.)))*smoothstep(.05,.1,l); em = g*(1.05-.35*l); id = floor((a+3.1416)/1.0472*1.)+floor(l*3.3)*3.; vec3 gcol = mod(id,3.)<1.?vec3(.75,.42,.1):mod(id,3.)<2.?vec3(.7,.16,.08):vec3(.12,.3,.55); c = mix(vec3(.1),gcol,g); ro = .15; h = (1.-g)*.6-.4; } }
      else if(k==9){ vec2 r = s-vec2(0.,3.); float d = ogive(r,12.,38.); if(d > 6.6 || d < -.4) discard; if(d < 2.4){ fr = 1.; h = 1.1-.55*step(1.2,d)+.2*fb(s); joint = 0.; } else { fr = 1.; float a = r.y < 21.8 ? r.y/3.6 : 6.+atan(r.y-21.8,abs(r.x)+5.)*5.4; id = rn(ivec2(int(floor(a)),r.x>0.?5:9)); float e = min(fract(a),1.-fract(a)); h = 1.7*smoothstep(.02,.12,e)*smoothstep(6.6,6.,d)*smoothstep(2.4,2.9,d)+.25*fb(s*2.); joint = 1.-smoothstep(.02,.1,e); } }
      else if(k==10){ float d = min(max(abs(s.x)-.42,abs(s.y-6.)-4.6),max(abs(s.x)-1.35,abs(s.y-7.2)-.42)); if(max(abs(s.x)-1.7,abs(s.y-6.)-5.6) > 0.) discard; if(d < 0.){ c = vec3(.02); ro = 1.; h = -1.2; } else { fr = 1.; h = .5+.25*fb(s*2.); } }
      else if(k==11){ vec2 r = vec2(s.x/6.,(s.y-8.)/7.4); float d = r.y > 0. ? max(abs(r.x)-.86,r.y-.92) : length(vec2(r.x*.93,r.y*.92))-.86+.1*abs(r.x); if(d > .1) discard; vec2 f = vec2(r.x*1.05,r.y-.05); float fish = max(length(vec2(f.x+.05,f.y*2.3))-.52,0.), tail = max(abs(f.y)-(f.x-.35)*.8,abs(f.x-.55)-.2); bool gold = d > -.03 || fish <= 0. || tail < 0.; c = gold ? vec3(.86,.62,.22) : vec3(.05,.16,.34); ro = gold ? .28 : .5; h = gold ? .9 : .2; if(length(f-vec2(-.33,.05))<.05) c = vec3(.05); wet = 1.; }
      else { vec2 r = vec2(s.x,s.y); float w = 1.7*sqrt(max(0.,r.y/8.))*(1.-pow(r.y/8.,1.4))*1.9, d = abs(r.x+.3*sin(r.y*1.4))-w; if(d > 0.) discard; em = 1.2*smoothstep(0.,-.9,d)+.45; c = vec3(1.,.6,.2); }
      if(fr > .5){ c = vec3(.6,.58,.52)*(.8+.25*fb(s*1.5))*(.88+.2*id)*(1.-joint*.6); k = 13; } }
    if(k==0){ vec3 s = stone(q,3.,5.6); h = s.x; id = s.y; joint = s.z; vec3 a = mix(vec3(.58,.58,.55),vec3(.8,.72,.58),rn(ivec2(int(id*250.),3))); c = a*(.68+.5*id)*(.74+.5*fb(q*1.1)); c = mix(c,vec3(.13,.14,.14),joint*.85); c *= tn.rgb; ro = .82-.12*id; }
    if(k==1){ float r = floor(q.y/2.1), x = q.x/2.3+mod(r,2.)*.5, f = fract(x), y = fract(q.y/2.1); id = rn(ivec2(int(floor(x)),int(r)+13)); float ed = min(f,1.-f)*2.3; h = (1.-y)*.75+id*.22-.7*(1.-smoothstep(.03,.2,ed))-.5*smoothstep(.0,.12,y)*0.; h -= .5*(1.-smoothstep(.0,.1,y)); c = mix(vec3(.13,.2,.29),vec3(.24,.34,.43),id)*(.75+.5*fb(q*1.4)); if(id > .95) c = vec3(.07,.09,.1); ro = .34+.2*id; wet = 1.; joint = 0.; }
    if(k==2){ c = vec3(.8,.58,.24)*(.7+.4*fb(P.xy*2.)); c = mix(c,vec3(.2,.42,.36),smoothstep(.5,.62,fb(P.xy*1.1+7.))*.8); ro = .32; }
    if(k==3){ float s = sin(u.x*18.); c = mix(vec3(.55,.08,.09),vec3(.75,.52,.2),step(.84,abs(u.y-.5)*2.))*(.85+.2*s); if(u.x > .86-.16*abs(u.y-.5)*0.+.1*ns(vec2(u.y*7.,2.)) ) discard; ro = .9; }
    if(k==5||k==7){ vec2 s = vec2(P.x+P.z*.6,P.y+P.z*.3); if(k==5){ h = fb(s*.35)*2.4+abs(ns(s*.22)-.5)*3.; c = mix(vec3(.27,.29,.28),vec3(.5,.46,.39),fb(s*.3))*(.7+.4*fb(s*1.4)); } else { h = ns(s*3.)*.3; c = tn.rgb*(.75+.4*ns(s*2.)); } ro = .85; }
    // el mar encima de todo: chorretes, grietas, musgo y percebes
    if(k==0||k==5||k==13||k==1){ vec2 s = vec2(P.x+P.z*.55,P.y+P.z*.35); c *= 1.-max(0.,grime-.5)*1.15; float cr = smoothstep(.014,.003,abs(ns(s*.075+vec2(90.,7.))+ns(s*.42)*.3-.66))*(k==1?0.:1.); c *= 1.-cr*.6; h -= cr*.9;
      float low = sat(1.-P.y/110.), mo = sat((big*.85+fb(s*.6)*.5+N.y*.34+low*.2-(k==1?1.02:.84))*4.); mo *= .55+.45*ns(s*2.); c = mix(c,mix(vec3(.12,.2,.07),vec3(.32,.4,.14),ns(s*3.1)),mo*.85); h += mo*ns(s*4.)*.5; ro = mix(ro,.95,mo); wet *= 1.-mo;
      vec3 b = barnacle(s*.46,.55*smoothstep(42.,4.,P.y)*smoothstep(.4,.6,ns(s*.09+33.))); h += b.x*1.5; c = mix(c,vec3(.6,.57,.49)*(1.-b.z*.8),b.y); ro = mix(ro,.8,b.y); }
    if(mode==4||mode==3){ gl_FragColor = vec4(dz+2000.,0.,0.,1.); return; }
    float al = smoothstep(0.,.5,alto); vec2 v = gl_FragCoord.xy/vec2(textureSize(dep,0));
    if(mode==0){ gl_FragColor = vec4(clamp(c,0.,1.)*al,al); return; }
    if(mode==2){ float g = 0.; for(int i=0;i<${LAMPS};i++){ if(lamp[i].w <= 0.) break; vec3 d = lamp[i].xyz-P; float l = length(d); g += lamp[i].w*sat(dot(N,d/l)*.75+.25)/(1.+l*l*.03)*sat(1.-l/34.); } gl_FragColor = vec4(em*.8,sat(g*.75),(tn.z+.5)/12.,1.); return; }
    // relieve a partir de la altura, sombra del sol y oclusión de los rincones
    vec3 X = dFdx(G), Y = dFdy(G); X = vec3(X.x,X.y*${CC.toFixed(5)}-X.z*${CS.toFixed(5)},X.y*${CS.toFixed(5)}+X.z*${CC.toFixed(5)}); Y = vec3(Y.x,Y.y*${CC.toFixed(5)}-Y.z*${CS.toFixed(5)},Y.y*${CS.toFixed(5)}+Y.z*${CC.toFixed(5)});
    float hx = clamp(dFdx(h),-.8,.8), hy = clamp(dFdy(h),-.8,.8); vec3 r1 = cross(Y,vN), r2 = cross(vN,X); float dt = dot(X,r1); vec3 n = normalize(abs(dt)*vN-sign(dt)*(hx*r1+hy*r2)*.62); if(n.z < .06) n = normalize(vec3(n.xy,.06));
    vec2 su = vec2(dot(G,SX)/240.,(dot(G,SY)-90.)/240.)*.5+.5; float my = dot(G,SW), sh = 0., oc = 0., rr = rn(ivec2(gl_FragCoord.xy))*6.283; for(int i=0;i<20;i++){ float a = float(i)*2.4+rr, d = sqrt((float(i)+.5)/20.); vec2 o = vec2(cos(a),sin(a))*d; sh += step(textureLod(sha,su+o*.0038,0.).r-2000.,my+1.1); }
    for(int i=0;i<34;i++){ float a = float(i)*2.4+rr, d = (float(i)+.5)/34.; vec2 o = vec2(cos(a),sin(a))*d*17./box.zw; float z = textureLod(dep,v+o,0.).r-2000.-dz; oc += smoothstep(.7,4.,z)*(1.-smoothstep(16.,60.,z)); }
    float ao = 1.-min(.9,oc/34.*1.45); gl_FragColor = vec4(n.xy*.5+.5,clamp(ro,.12,1.),mix(.22,1.,sh/20.)*mix(.25,1.,ao)); }`});
const castleScene = new THREE.Scene(); { const m = new THREE.Mesh(castleMesh.g,castleMat); m.frustumCulled = false; castleScene.add(m); }
function bakeCastle(o,res){
  for(const x of o.old) x.dispose(); const w = Math.round(CBOX[2]*res), h = Math.round(CBOX[3]*res), F = {type:THREE.FloatType, minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter, depthBuffer:true}; const run = (m,to,cl=[0,0]) => { cu.mode.value = m; bg.setRenderTarget(to); bg.setClearColor(...cl); bg.clear(); bg.render(castleScene,flat); };
  const dep = target(w,h,F), sha = target(2048,2048,F); cu.dep.value = cu.sha.value = null; run(3,dep); run(4,sha); cu.dep.value = dep.texture; cu.sha.value = sha.texture;
  const S = {...mipped, depthBuffer:true, samples:4}, a = target(w,h,S), b = target(w,h,S), e = target(w,h,{...S}); run(0,a); run(1,b,[0x8080cc,1]); run(2,e); dep.dispose(); sha.dispose(); cu.dep.value = cu.sha.value = null; o.old = [a,b,e]; o.u.A.value = a.texture; o.u.B.value = b.texture; o.u.E.value = e.texture;
}
