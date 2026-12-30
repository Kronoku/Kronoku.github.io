// Piezas comunes para los animales 3D: cuerpo, aletas, ojos y cómo se doblan

// ---------- piezas comunes para animales 3D ----------
// largo recorrido sobre la piel: evita que la textura se estire en el hocico
function arcOf(P,end){
  const n = 900, l = new Float32Array(n+1); let ph = 0;
  const S = i => end*(i/n)**2;
  for(let i=1;i<=n;i++){ const [a,b] = profile(S(i),P), h = (a+b)/2; l[i] = l[i-1]+Math.hypot(S(i)-S(i-1),h-ph); ph = h; }
  return {total:l[n], at:s => { const f = Math.sqrt(Math.max(0,Math.min(1,s/end)))*n, i = Math.min(n-1,f|0); return (l[i]+(l[i+1]-l[i])*(f-i))/l[n]; },
    inv:u => { let a = 0, b = n; while(b-a>1){ const m = (a+b)>>1; if(l[m] < u*l[n]) a = m; else b = m; } return S(a+(u*l[n]-l[a])/(l[b]-l[a]||1)); }};
}
// cuerpo torneado; o.skin(s,v) empuja la piel hacia adentro (boca) y o.lift(s) sube el eje
function lathe(P,end,arc,N,M,o){
  const pos = [], uv = [], idx = [];
  for(let i=0;i<=N;i++){
    const u = (i/N)**1.25, s = arc.inv(u), [top,bot] = profile(s,P), wide = (top+bot)*o.wide(s), up = o.lift ? o.lift(s) : 0;
    for(let j=0;j<=M;j++){
      const a = j/M*Math.PI*2, v = Math.sin(a), [k,back] = o.skin(s,v);
      pos.push(.5-s-back, up+v*(v>0?top:bot)*k, Math.cos(a)*wide*k); uv.push(u,(v+1)/2);
      if(i<N && j<M){ const n = i*(M+1)+j; idx.push(n,n+1,n+M+1,n+1,n+M+2,n+M+1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal;                    // une la costura de la malla
  for(let i=0;i<=N;i++){ const a = i*(M+1), b = a+M, x = nr.getX(a)+nr.getX(b), y = nr.getY(a)+nr.getY(b), z = nr.getZ(a)+nr.getZ(b), l = Math.hypot(x,y,z)||1;
    nr.setXYZ(a,x/l,y/l,z/l); nr.setXYZ(b,x/l,y/l,z/l); }
  return g;
}
// aleta con grosor: borde de ataque redondeado y borde de salida fino (y hacia abajo)
function blade(lead,trail,thick,o={}){
  const N = o.n||18, M = o.m||8, pos = [], uv = [], idx = [], q = (p,t,n) => (1-t)**2*p[0][n]+2*t*(1-t)*p[1][n]+t*t*p[2][n];
  for(const face of [1,-1]) for(let i=0;i<=N;i++) for(let j=0;j<=M;j++){
    const u = 1-(1-i/N)**1.5, tipR = u>.86 ? Math.sqrt(Math.max(0,1-((u-.86)/.14)**2)) : 1, w = .4+((j/M)**1.6-.4)*tipR, x = q(lead,u,0)+(q(trail,u,0)-q(lead,u,0))*w, y = -(q(lead,u,1)+(q(trail,u,1)-q(lead,u,1))*w);
    const z = face*thick*(1+(o.raiz||0)*(1-u)**3)*Math.sqrt(j/M)**1.6*(1-(j/M)**1.6)*2.6*(1-u*.8)*tipR;
    pos.push(x,y,(o.z?o.z(x,y,u):0)+z); uv.push(...(o.planar?[x*o.planar,y*o.planar]:[w,u]));
    if(i<N && j<M){ const n = (face>0?0:(N+1)*(M+1))+i*(M+1)+j; idx.push(n,n+1,n+M+1,n+1,n+M+2,n+M+1); }
  }
  const half = idx.length/2; for(let i=half;i<idx.length;i+=3) [idx[i],idx[i+1]] = [idx[i+1],idx[i]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx); g.computeVertexNormals();
  // las normales deben mirar hacia afuera en cada cara
  const nr = g.attributes.normal, h = nr.count/2; let sum = 0; for(let i=0;i<h;i++) sum += nr.getZ(i);
  if(sum < 0) for(let i=0;i<nr.count;i++) nr.setXYZ(i,-nr.getX(i),-nr.getY(i),-nr.getZ(i));
  return g;
}
// reflejos de la superficie bailando sobre el lomo
const cTex = new THREE.CanvasTexture(caustic), cTime = {value:0};
cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping;
function wetMat(o,size,power){
  const m = new THREE.MeshPhongMaterial({side:THREE.DoubleSide, ...o});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {cMap:{value:cTex}, cT:cTime, cS:{value:size}, cK:{value:power}});
    sh.fragmentShader = 'uniform sampler2D cMap; uniform float cT, cS, cK;\n' + sh.fragmentShader.replace('#include <output_fragment>', `
      vec2 cq = vec2(-vViewPosition.x, vViewPosition.y*.45 - vViewPosition.z*.9)/cS;
      float ca = texture2D(cMap, cq+vec2(cT*.03,cT*.02)).a * texture2D(cMap, cq*1.27+vec2(-cT*.026,.4)).a;
      outgoingLight += (diffuseColor.rgb*.8+vec3(.03,.06,.07)) * ca * cK * smoothstep(-.15,.85,normal.y);
      #include <output_fragment>`);
  };
  return m;
}
function addPart(group,g,m){
  g.userData.base = g.attributes.position.array.slice(); g.userData.nor = g.attributes.normal.array.slice();
  const e = new THREE.Mesh(g,m); e.frustumCulled = false; group.add(e);
}
// dobla todo el animal a lo largo de una curva z(s); también gira las normales
const spineX = new Float32Array(98), spineZ = new Float32Array(98);
function bendBody(group,z,flex=0){
  spineX[0] = .5;
  for(let i=0;i<98;i++){ spineZ[i] = z(i/80); if(i){ const d = spineZ[i]-spineZ[i-1]; spineX[i] = spineX[i-1]-Math.sqrt(Math.max(0,1/6400-d*d)); } }
  for(const m of group.children){
    const g = m.geometry, b = g.userData.base; if(!b) continue;
    const a = g.attributes.position.array, nr = g.attributes.normal.array, bn = g.userData.nor;
    for(let i=0;i<a.length;i+=3){
      const f = Math.max(0,Math.min(96.99,(.5-b[i])*80)), n = f|0, u = f-n;
      const ex = spineX[n+1]-spineX[n], ez = spineZ[n+1]-spineZ[n], dx = ex*80, dz = ez*80;
      a[i] = spineX[n]+ex*u+b[i+2]*dz; a[i+1] = b[i+1]; a[i+2] = spineZ[n]+ez*u-b[i+2]*dx+(flex && b[i]<-.34 ? flex*(-.34-b[i])*Math.abs(b[i+1])*8 : 0);
      nr[i] = -bn[i]*dx+bn[i+2]*dz; nr[i+2] = -bn[i]*dz-bn[i+2]*dx;
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
}
// ojo: iris metálico, pupila y brillo
function eyeMat(iris,edge,pupil){
  const k = layer(128,128), q = k.getContext('2d'), g = q.createRadialGradient(64,64,0,64,64,64);
  [[0,'#020406'],[pupil,'#05090d'],[pupil+.05,iris],[.78,edge],[.9,'#1a2730'],[1,'#0c151c']].forEach(s => g.addColorStop(...s));
  q.fillStyle = g; q.fillRect(0,0,128,128);
  for(let i=0;i<90;i++){ const a = Math.random()*7; q.strokeStyle = i%2?'#ffffff1c':'#0000001c'; q.beginPath(); q.moveTo(64+Math.cos(a)*64*(pupil+.05),64+Math.sin(a)*64*(pupil+.05)); q.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50); q.stroke(); }
  const s = q.createRadialGradient(50,42,0,50,42,11); s.addColorStop(0,'#fffffff0'); s.addColorStop(.5,'#ffffff99'); s.addColorStop(1,'#ffffff00'); q.fillStyle = s; q.fillRect(0,0,128,128);
  return new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(k), shininess:120, specular:0x8fa6b0});
}
function eyeBall(x,y,z,r,side){
  const g = new THREE.SphereGeometry(r,28,20), p = g.attributes.position, u = [];
  for(let i=0;i<p.count;i++) u.push(p.getX(i)/r*.5+.5, p.getY(i)/r*.5+.5);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.scale(1,1,.42); g.translate(x,y,z); return g;
}
const mix = (a,b,u) => a+(b-a)*u, clamp = x => Math.max(0,Math.min(1,x));
// boca pintada con grosor real, aunque el hocico se cierre en punta
function paintMouth(q,X,Y,P,line,len,open,cols){
  const band = (o0,o1,col) => { q.beginPath(); const pts = [];
    for(let i=0;i<=40;i++){ const s = .0004+len*(i/40)**1.5, [t,b] = profile(s,P), h = Math.max(.002,(t+b)/2), k = Math.sqrt(1-(i/40)**2.5); pts.push([s,k/h]); }
    pts.forEach(([s,k]) => q.lineTo(X(s),Y(Math.min(.95,line(s)+o0*k)))); pts.reverse().forEach(([s,k]) => q.lineTo(X(s),Y(Math.max(-.95,line(s)+o1*k))));
    q.fillStyle = col; q.fill(); };
  band(open*2.1,open*.4,cols[0]); band(-open*.4,-open*2.6,cols[1]); band(open*.62,-open*.62,cols[2]);
}
