// Clic en un atún: los dos nadan al centro, llegan al mismo tiempo, se dan un besito y cada quien sigue su camino

const BESO_ESPERA = 30000;                              // 30 segundos entre beso y beso
const LLEGAR = 3, BESAR = 1.25, VOLVER = 3.2;            // segundos de cada parte
let beso = null, besoListo = 0;
const giroA = (a,b,k) => a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;      // de un ángulo a otro por el lado corto
// curva suave entre dos puntos con rumbo de salida y de llegada; da también hacia dónde va
const curva = (A,a,B,b,u) => { const f = i => { const c = 3*(B[i]-A[i])-2*a[i]-b[i], d = 2*(A[i]-B[i])+a[i]+b[i]; return [((d*u+c)*u+a[i])*u+A[i], (3*d*u+2*c)*u+a[i]]; }; return [0,1,2].map(f); };
const atunEn = p => ray.setFromCamera({x:p.x/W*2-1, y:1-p.y/H*2}, cam) || [lead,mate].find(q => ray.intersectObject(q.mesh.userData.hit,false).length);
function pedirBeso(now){
  if(beso) return;
  if(now < besoListo){ notice = {pez:mate, text:n => { const s = Math.max(1,Math.ceil((besoListo-n)/1000)); return `Otro besito en ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }, until:now+2000}; return; }
  notice = null; besoListo = now+BESO_ESPERA; beso = {t:0, burb:0};
  const izq = lead.mesh.position.x <= mate.mesh.position.x ? lead : mate;    // el que está más a la izquierda llega por la izquierda
  for(const p of [lead,mate]){ const m = p.mesh, d = p.loop.d, z = Math.max(0,-m.position.z/DEEP)*d, y = m.rotation.y; p.b = {lado:p===izq?-1:1, A:[m.position.x/W,z,m.position.y/H], yaw:y, turn:0}; const q = Math.hypot(p.b.A[0],z)+.12; p.b.a = [Math.cos(y)*q,Math.sin(y)*q,0]; }
}
// por dónde conviene regresar a su vuelta: cerca y con el rumbo que ya lleva
function dondeVolver(p){
  const g = p.giro, d = p.loop.d, r = -p.b.lado; let best = 1e9, s0 = p.s;
  for(let i=0;i<72;i++){ const s = i/72, [x,z] = p.loop.at(s), [x2,z2] = p.loop.at(s+.02), X = ((p.de+p.a)/2+x*g*(1-.2*z/d))-.5, dx = (x2-x)*g, dz = z2-z, l = Math.hypot(dx,dz)||1, L = Math.hypot(X,z)||1;
    const costo = Math.abs(L-.36)*1.4+(1-(X*dx+z*dz)/(L*l))*.6+(1-r*X/L)*.8+(z/d)*.25; if(costo < best){ best = costo; s0 = s; } }
  return s0-p.v*VOLVER/p.loop.len;
}
// pone al atún donde le toca. Q: la pose que tendría en su vuelta normal; devuelve qué tanto dobla el cuerpo, o null si no hay beso
function posarBeso(p,Q,size,dt){
  const b = p.b, T = beso.t, d = p.loop.d, r = -b.lado, m = p.mesh, L = size*p.scale, frente = r>0?0:Math.PI, cy = .5-.43;
  let X, Z, Y, rumbo, fin = 0, cab = 0, e = .9;
  const puesto = gap => b.lado*(L*.5+gap*size)/W;                            // la nariz justo en el centro
  if(T < LLEGAR){
    const u0 = T/LLEGAR, u = u0*(1.45-.45*u0*u0), B = [puesto(.07),0,cy], q = Math.min(.55,Math.hypot(B[0]-b.A[0],b.A[1])*.8+.12), c = curva(b.A,b.a,B,[r*q,0,0],Math.min(1,u));
    [X,Z,Y] = c.map(v => v[0]); rumbo = Math.atan2(c[1][1],c[0][1]); fin = smooth(.72,1,u0); rumbo = giroA(rumbo,frente,fin); cab = Math.atan2(c[2][1]*H,Math.max(60,Math.hypot(c[0][1],c[1][1])*W))*.5*(1-fin); e = mix(1.25,.5,fin);
  } else if(T < LLEGAR+BESAR){
    const s = T-LLEGAR, toca = smooth(0,.24,s)*(1-smooth(BESAR-.3,BESAR,s)), pico = Math.max(0,Math.sin(clamp((s-.24)/.6)*Math.PI*2))*.012;      // se acercan de golpe, piquito, y se sueltan
    X = puesto(mix(.07,-.012,toca)-pico*toca); Z = 0; Y = cy; rumbo = frente; cab = .05*toca; e = .3;
    if(toca > .9 && !beso.burb){ beso.burb = 1; for(let i=0;i<11;i++) burst.push({x:W/2+rand(-9,9), y:H/2-cy*H+rand(-8,6), r:rand(1.4,4.6), p:Math.random()*7, wait:i*.045}); }
  } else if(!b.fuera){ b.fuera = true; [X,Z,Y] = b.A = [puesto(.07),0,cy]; p.s = dondeVolver(p); rumbo = frente; e = .4;      // aquí elige por dónde regresa
  } else {
    const u = (T-LLEGAR-BESAR)/VOLVER, w = u*u*(1.6-.6*u), D = Q.deep*d, B = [Q.x/W,D,Q.y/H], q = Math.hypot(B[0]-b.A[0],D)*.9+.1, a0 = r>0?-.9:.9, ry = Q.yaw;     // uno pasa por delante y el otro por detrás
    const c = curva(b.A,[Math.cos(a0)*r*q*.8,(r>0?-.34:.34)*q,0],B,[Math.cos(ry)*q,Math.sin(ry)*q,0],Math.min(1,w)); [X,Z,Y] = c.map(v => v[0]); fin = smooth(.72,1,u); rumbo = giroA(Math.atan2(c[1][1],c[0][1]),Q.yaw,fin); cab = mix(Math.atan2(c[2][1]*H,Math.max(60,Math.hypot(c[0][1],c[1][1])*W))*.5,0,fin); e = mix(1.1,.6,u);
  }
  const antes = b.yaw; { const k = Math.max(1-Math.exp(-dt*6.5),fin), D = Math.atan2(Math.sin(rumbo-b.yaw),Math.cos(rumbo-b.yaw))*k, tope = dt*(4.2+fin*60); b.yaw += Math.max(-tope,Math.min(tope,D)); } const vuelta = dt > 0 ? Math.atan2(Math.sin(b.yaw-antes),Math.cos(b.yaw-antes))/dt*.55 : 0; b.turn += (Math.max(-1.1,Math.min(1.1,vuelta))-b.turn)*(1-Math.exp(-dt*5));
  const deep = Math.max(-.12,Z/d), near = 1/(1+1.05*Math.max(0,deep)), v = T > LLEGAR+BESAR ? fin : 0;
  m.position.set(X*W,Y*H,-deep*DEEP+Q.z0*(T<LLEGAR?1-smooth(0,.4,T/LLEGAR):v)); m.scale.setScalar(L*near);
  m.rotation.set(-b.turn*.42+.04+(Q.rx-(-b.turn*.42+.04))*v, b.yaw, mix(cab,Q.rz,v), 'YZX');
  return posarBeso.ultimo = {e, turn:b.turn};
}
posarBeso.ultimo = {e:.3, turn:0};
function pasoBeso(dt){ if(beso && (beso.t += dt) >= LLEGAR+BESAR+VOLVER) beso = null; }
