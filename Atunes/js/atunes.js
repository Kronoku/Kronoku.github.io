// Los atunes, y las piezas comunes para animales 3D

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
    const z = face*thick*Math.sqrt(j/M)**1.6*(1-(j/M)**1.6)*2.6*(1-u*.8)*tipR;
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
function bendBody(group,z){
  spineX[0] = .5;
  for(let i=0;i<98;i++){ spineZ[i] = z(i/80); if(i){ const d = spineZ[i]-spineZ[i-1]; spineX[i] = spineX[i-1]-Math.sqrt(Math.max(0,1/6400-d*d)); } }
  for(const m of group.children){
    const g = m.geometry, b = g.userData.base; if(!b) continue;
    const a = g.attributes.position.array, nr = g.attributes.normal.array, bn = g.userData.nor;
    for(let i=0;i<a.length;i+=3){
      const f = Math.max(0,Math.min(96.99,(.5-b[i])*80)), n = f|0, u = f-n;
      const ex = spineX[n+1]-spineX[n], ez = spineZ[n+1]-spineZ[n], dx = ex*80, dz = ez*80;
      a[i] = spineX[n]+ex*u+b[i+2]*dz; a[i+1] = b[i+1]; a[i+2] = spineZ[n]+ez*u-b[i+2]*dx;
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

// ---------- atunes ----------
const tunaP = [[0,0,0],[.006,.0135,.0125],[.03,.039,.037],[.07,.068,.066],[.13,.101,.098],[.21,.128,.122],[.31,.14,.132],[.45,.128,.122],
               [.6,.093,.088],[.74,.048,.045],[.84,.022,.021],[.9,.013,.013],[.955,.001,.001]];
const tunaArc = arcOf(tunaP,.955), tunaMouth = s => -.03-3.1*s, tunaWide = s => .345-.06*clamp((s-.6)/.3);
function tunaSkin(){
  const w = 2048, h = 1024, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data;
  const cols = [[-1,222,224,204],[-.72,238,240,230],[-.2,240,245,245],[.02,196,212,222],[.17,122,156,186],[.31,44,86,136],[.55,20,42,82],[1,8,14,30]];
  const S = Float32Array.from({length:w},(_,i) => tunaArc.inv(i/w));
  for(let j=0;j<h;j++){
    const v = 1-j/h*2, ang = Math.asin(v);
    for(let i=0;i<w;i++){
      const s = S[i], o = (j*w+i)*4, n = noise(i*.012,j*.018)*.6+noise(i*.05,j*.06)*.4;
      // pinceladas verticales donde el lomo se funde con el costado
      const brush = noise(i*.21+j*.05,j*.02)*.65+noise(i*.55+j*.12,j*.045)*.35-.5, near = Math.exp(-(((v-.16)/.26)**2));
      const e = v+(n-.5)*.09+brush*.42*near*clamp((s-.13)*12); let m = 0; while(m<cols.length-2 && cols[m+1][0]<e) m++;
      const a = cols[m], b = cols[m+1], u = clamp((e-a[0])/(b[0]-a[0]));
      let c0 = mix(a[1],b[1],u), c1 = mix(a[2],b[2],u), c2 = mix(a[3],b[3],u), l = .93+n*.14+(Math.random()-.5)*.035;
      const body = clamp((s-.2)*30);
      // escamas pequeñas en filas alternadas
      const sx = s*150, sy = ang*46, row = Math.floor(sy), fx = sx+(row&1)*.5-Math.floor(sx+(row&1)*.5)-.5, fy = sy-row-.5;
      l *= 1+body*(.1*(.5-Math.sqrt(fx*fx+fy*fy))+.07*(rnd[((row+99)&255)<<8|(Math.floor(sx+(row&1)*.5))&255]-.5))*(1.15-clamp(s-.6));
      // irisado: rosa, dorado y verde agua sobre el plateado
      const sheen = Math.exp(-(((v+.02)/.3)**2))*.1, hue = noise(i*.006+3,j*.012)*7+v*5;
      c0 *= 1+sheen*Math.sin(hue); c1 *= 1+sheen*.8*Math.sin(hue+2.1); c2 *= 1+sheen*Math.sin(hue+4.2);
      const gold = Math.exp(-(((v-.2)/.07)**2))*body*.3; c0 += (196-c0)*gold; c1 += (170-c1)*gold*.8; c2 += (96-c2)*gold*.5;
      // hileras tenues en la panza
      const bar = Math.max(0,Math.sin(s*165+v*2.2))**6*clamp((-.12-v)*5)*clamp((v+.85)*4)*clamp((s-.36)*9)*clamp((.82-s)*9); l *= 1-bar*.1;
      const head = clamp((.215-s)*28)*clamp((.42-v)*3)*clamp((v+.95)*3)*.4; c0 += (150-c0)*head; c1 += (152-c1)*head; c2 += (152-c2)*head;
      px[o] = c0*l; px[o+1] = c1*l; px[o+2] = c2*l; px[o+3] = 255;
    }
  }
  q.putImageData(img,0,0);
  const X = s => tunaArc.at(s)*w, Y = v => (1-v)*h/2;
  const curve = (pts,col,lw) => { q.beginPath(); pts.forEach((p,i) => { if(i===0) q.moveTo(X(p[0]),Y(p[1])); else if(i%2===0) q.quadraticCurveTo(X(pts[i-1][0]),Y(pts[i-1][1]),X(p[0]),Y(p[1])); }); q.strokeStyle = col; q.lineWidth = lw; q.lineCap = 'round'; q.stroke(); };
  // opérculo y mejilla, con sombra y borde claro
  for(const [d,col,lw] of [[.006,'#0b182455',16],[.002,'#0b1824bb',5],[-.003,'#f2f8fa77',5]])
    curve([[.176+d,.55],[.228+d,.05],[.19+d,-.62]],col,lw);
  for(const [d,col,lw] of [[.002,'#0b182455',5],[-.002,'#ffffff44',4]]) curve([[.137+d,.12],[.15+d,-.3],[.122+d,-.52]],col,lw);
  curve([[.2,.5],[.32,.46],[.45,.2],[.62,.1],[.9,.06]],'#0c1c2e40',3);   // línea lateral
  // cuenca del ojo
  const [ex,ey] = [X(.1),Y(.17)], g = q.createRadialGradient(ex,ey,18,ex,ey,74); g.addColorStop(0,'#0a1620cc'); g.addColorStop(.45,'#22343f55'); g.addColorStop(1,'#22343f00');
  q.save(); q.translate(ex,ey); q.scale(1,2); q.translate(-ex,-ey); q.fillStyle = g; q.fillRect(ex-90,ey-90,180,180); q.restore();
  paintMouth(q,X,Y,tunaP,tunaMouth,.076,.0026,['#7d8890cc','#e4eaeadd','#0d1015']);
  curve([[.03,-.02],[.066,-.12],[.083,-.33]],'#5b666dbb',5); curve([[.032,.02],[.07,-.08],[.087,-.31]],'#e9eff066',4);   // maxilar
  q.fillStyle = '#0d151c'; q.beginPath(); q.ellipse(X(.052),Y(.26),5,9,.3,0,7); q.fill();                               // narina
  const t = new THREE.CanvasTexture(k); t.anisotropy = 8; return t;
}
// aleta: color de base a punta, radios en abanico y borde de ataque firme
function finSkin(root,mid,tip){
  const k = layer(256,512), q = k.getContext('2d'), g = q.createLinearGradient(0,512,0,0);
  g.addColorStop(0,root); g.addColorStop(.45,mid); g.addColorStop(1,tip); q.fillStyle = g; q.fillRect(0,0,256,512);
  for(let i=0;i<34;i++){ const x = i/33*256; for(const [d,col,lw] of [[0,'#00000038',2.4],[2.4,'#ffffff26',1.6]]){
    q.beginPath(); q.moveTo(x+d,512); q.quadraticCurveTo(x+d+rand(-3,3),256,x*.96+d+5,0); q.strokeStyle = col; q.lineWidth = lw; q.stroke(); } }
  for(let i=0;i<700;i++){ q.fillStyle = i%2?'#ffffff0d':'#00000014'; q.fillRect(Math.random()*256,Math.random()*512,rand(1,5),rand(4,26)); }
  const e = q.createLinearGradient(0,0,256,0); e.addColorStop(0,'#0a121a99'); e.addColorStop(.16,'#0a121a00'); e.addColorStop(.86,'#ffffff00'); e.addColorStop(1,'#ffffff33');
  q.fillStyle = e; q.fillRect(0,0,256,512);
  const t = new THREE.CanvasTexture(k); t.anisotropy = 4; return t;
}
const wet = {shininess:40, specular:0x17232a}, dry = {shininess:16, specular:0x26323a};
const tunaMats = {
  skin:wetMat({...wet,map:tunaSkin()},330,1.15), tail:wetMat({...dry,map:finSkin('#23364a','#5d6238','#181f22')},330,1.1),
  first:wetMat({...dry,map:finSkin('#7d7a4c','#d09a35','#8b6420')},330,1.1), second:wetMat({...dry,map:finSkin('#5f6240','#b98f2c','#2a2616')},330,1.1),
  anal:wetMat({...dry,map:finSkin('#c3c4b0','#c7a040','#3a3018')},330,.8), pec:wetMat({...dry,map:finSkin('#33485a','#3f4a3a','#14191d')},330,1),
  finlet:wetMat({...dry,map:finSkin('#d8b23c','#e2bb3f','#6d5a22')},330,1), keel:wetMat({...wet,color:0x2b4a66},330,1), eye:eyeMat('#d8c878','#8d8f78',.5)};
function makeTuna(){
  const group = new THREE.Group(), M = tunaMats, add = (g,m) => addPart(group,g,m);
  add(lathe(tunaP,.955,tunaArc,90,60,{wide:tunaWide, skin:(s,v) => {
    if(s > .08) return [1,0];
    const near = 1-s/.08, d = v-tunaMouth(s), h = Math.max(.004,(profile(s,tunaP)[0]));
    return [1-.1*near*Math.exp(-((d*h/.0028)**2))*Math.min(1,h/.012), d<0 ? -.004*near*clamp(-d*4) : 0]; }}), M.skin);
  const sym = (l,sg) => l.map(([x,y]) => [x,y*sg]);
  for(const sg of [1,-1]) add(blade(sym([[-.385,-.008],[-.455,-.145],[-.6,-.235]],sg),sym([[-.482,.002],[-.525,-.1],[-.604,-.229]],sg),.0075),M.tail);
  add(blade([[.18,-.125],[.105,-.205],[.03,-.213]],[[.04,-.122],[.062,-.165],[.024,-.205]],.005),M.first);
  add(blade([[-.025,-.112],[-.07,-.195],[-.178,-.245]],[[-.125,-.08],[-.112,-.155],[-.181,-.24]],.006),M.second);
  add(blade([[-.05,.1],[-.095,.18],[-.198,.222]],[[-.148,.062],[-.132,.135],[-.2,.217]],.006),M.anal);
  for(const sg of [-1,1]) for(let s=.665;s<.9;s+=.036){                    // pínulas amarillas
    const h = profile(s,tunaP)[sg<0?0:1]-.005, x = .5-s, k = 1.15-(s-.66)*1.6;
    add(blade([[x,sg*h],[x-.01*k,sg*(h+.021*k)],[x-.033*k,sg*(h+.024*k)]],[[x-.02*k,sg*(h-.003)],[x-.02*k,sg*(h+.009*k)],[x-.034*k,sg*(h+.021*k)]],.003,{n:6,m:4}),M.finlet);
  }
  const wall = (x,y) => { const s = .5-x, [t,b] = profile(s,tunaP); return (t+b)*tunaWide(s)*Math.sqrt(Math.max(0,1-(y/(y>0?t:b))**2)); };
  for(const side of [-1,1]){
    add(blade([[.252,.012],[.12,.008],[-.035,.082]],[[.226,.052],[.115,.078],[-.036,.086]],.004,{z:(x,y,u) => side*(wall(x,y)+.003+.03*u*u)}),M.pec);
    add(blade([[.2,.112],[.155,.165],[.1,.176]],[[.155,.112],[.135,.145],[.098,.172]],.004,{z:() => side*.022}),M.anal);
    const kl = new THREE.SphereGeometry(1,24,12); kl.scale(.05,.0045,.017); kl.translate(-.385,0,side*.004); add(kl,M.keel);
    const y = .17*profile(.1,tunaP)[0]; add(eyeBall(.4,y,side*(wall(.4,y)-.0015),.0165,side),M.eye);
  }
  // zona invisible que detecta el mouse, un poco más amplia que el pez
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1,16,12), new THREE.MeshBasicMaterial());
  hit.scale.set(.57,.17,.1); hit.position.x = -.05; hit.visible = false;
  group.add(hit); group.userData.hit = hit;
  scene.add(group); return group;
}
// coleteo: la onda crece hacia la cola, como nada un atún
function wiggle(group,t){ bendBody(group, s => (.006+.075*s*s*s)*Math.sin(t*7-s*4)); }
lead.mesh = makeTuna(); lead.angle = 0;
mate.mesh = makeTuna(); mate.angle = Math.PI;
