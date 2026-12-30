// Los que viajan con el tiburón ballena: peces piloto a rayas y rémoras pegadas a la piel

const PILOTO = [[0,0,0],[.01,.02,.018],[.05,.052,.05],[.14,.09,.094],[.3,.114,.12],[.48,.1,.102],[.66,.062,.06],[.82,.026,.025],[.9,.017,.017],[.95,.001,.001]];
const REMORA = [[0,0,0],[.008,.014,.018],[.04,.028,.032],[.12,.042,.042],[.24,.054,.054],[.42,.052,.054],[.62,.038,.039],[.8,.021,.021],[.9,.013,.013],[.95,.001,.001]];
// peces piloto: adelante, abajo y a los lados. [x, y, z, largo] en medidas del tiburón
const PILOTOS = [[.5,-.1,.06,.052],[.4,-.135,.02,.058],[.3,-.15,.07,.052],[.1,-.145,-.02,.05],[-.02,-.13,.05,.058],[-.12,-.105,.02,.05]];
// rémoras pegadas: s = qué tan atrás (0 nariz, 1 cola), v = altura en el cuerpo (-1 panza, 1 lomo)
const PEGADAS = [{s:.27,v:-.52,l:.062},{s:.42,v:-.34,l:.054},{s:.37,v:-.68,l:.058}];

function* pielPez(P,arc,pinta){
  const w = 1024, h = 256, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data, S = Float32Array.from({length:w},(_,i) => arc.inv(i/w));
  for(let j=0;j<h;j++){ if(j%12===0) yield; const v = 1-j/h*2, ang = Math.asin(v);
    for(let i=0;i<w;i++){ const s = S[i], n = noise(i*.02,j*.05)*.6+noise(i*.09,j*.16)*.4, row = Math.floor(ang*22), fx = s*72+(row&1)*.5, dx = fx-Math.floor(fx)-.5, dy = ang*22-row-.5, o = (j*w+i)*4;
      const l = (.88+n*.24)*(1+(s>.2?.13:0)*(.45-Math.hypot(dx,dy))), col = pinta(s,v,n); for(let m=0;m<3;m++) px[o+m] = col[m]*l; px[o+3] = 255; } }
  q.putImageData(img,0,0); const X = s => arc.at(s)*w, Y = v => (1-v)*h/2;
  for(const [d,c0,lw] of [[.004,'#0a162277',7],[0,'#0a1622cc',2.5],[-.004,'#eef6f877',2]]){ q.strokeStyle = c0; q.lineWidth = lw; q.beginPath(); q.moveTo(X(.185+d),Y(.5)); q.quadraticCurveTo(X(.235+d),Y(0),X(.19+d),Y(-.62)); q.stroke(); }     // branquias
  paintMouth(q,X,Y,P,s => -.1-2.2*s,.05,.0042,['#8d999f99','#dfe7e8bb','#0b1116']);
  const t = new THREE.CanvasTexture(k); t.anisotropy = 4; return t;
}
const mezcla = (a,b,u) => a.map((x,i) => mix(x,b[i],clamp(u)));
// un pez molde: cuerpo, aletas y ojos. Mide 1 de largo y mira hacia +x
function* moldePez(P,o){
  const arc = arcOf(P,.95), g = new THREE.Group(), add = (geo,m) => addPart(g,geo,m), wet = x => wetMat({shininess:30, specular:0x33454f, ...x, ...o.piel},o.piel?460:300,o.piel?.55:1.3), fina = {n:8,m:4};
  const skin = yield* pielPez(P,arc,o.pinta); add(lathe(P,.95,arc,52,28,{wide:() => o.ancho, skin:() => [1,0]}),wet({map:skin})); yield;
  const fm = wet({map:finSkin(...o.aleta)}); for(const [a,b,th] of o.aletas) add(blade(a,b,th||.006,fina),fm);
  const [t,b] = profile(o.pecho[0],P), z0 = (t+b)*o.ancho*.93;
  for(const s of [-1,1]){
    const x = .5-o.pecho[0], L = o.pecho[1]; add(blade([[x,.012],[x-L*.5,.0],[x-L,.05]],[[x-.02,.05],[x-L*.45,.07],[x-L,.058]],.004,{...fina, z:(X,Y,u) => s*(z0+.09*u)}),fm);
    const [et,eb] = profile(o.ojo[0],P); add(eyeBall(.5-o.ojo[0],o.ojo[1]*et,s*((et+eb)*o.ancho*Math.sqrt(1-o.ojo[1]**2)-.002),o.ojo[2],s),o.iris);
  }
  yield; return g;
}
const copiaPez = g => { const n = new THREE.Group(); for(const m of g.children){ const e = new THREE.Mesh(m.geometry.clone(),m.material); e.frustumCulled = false; n.add(e); } n.matrixAutoUpdate = false; wScene.add(n); return n; };
const espejo = l => l.map(p => p.map(([x,y]) => [x,-y]));

let amigos = [];
function* makeAmigos(){
  // pez piloto: plateado con bandas oscuras
  const bandas = [.17,.3,.43,.56,.69,.81], cola = [[[-.36,-.008],[-.44,-.09],[-.6,-.17]],[[-.44,0],[-.47,-.06],[-.605,-.16]]];
  const piloto = yield* moldePez(PILOTO,{ancho:.3, iris:eyeMat('#d9dcc0','#8f9a94',.5), aleta:['#4a6b80','#3a586c','#d8e4e6'], pecho:[.25,.15], ojo:[.085,.22,.0175],
    pinta:(s,v,n) => { const e = v+(n-.5)*.16; let c = e > .1 ? mezcla([158,186,200],[46,86,124],(e-.1)/.5) : mezcla([158,186,200],[232,238,234],(.1-e)/.45);
      const d = Math.min(...bandas.map((b,i) => Math.abs(s-b-v*.012)-(.03-i*.0022))); return mezcla(c,[20,34,54],smooth(.007,-.007,d+(n-.5)*.008)*smooth(-.96,-.6,v)*.93); },
    aletas:[cola,espejo(cola),[[[.1,-.1],[.05,-.19],[-.03,-.165]],[[-.28,-.045],[-.16,-.075],[-.05,-.15]]],[[[-.05,.1],[-.09,.175],[-.14,.15]],[[-.28,.045],[-.2,.07],[-.15,.14]]],[[[.2,.1],[.17,.16],[.12,.17]],[[.14,.1],[.125,.13],[.115,.165]],.005]]});
  yield;
  // rémora: alargada, con su franja y la ventosa en la cabeza
  const colaR = [[[-.37,-.006],[-.43,-.05],[-.55,-.085]],[[-.44,0],[-.5,-.02],[-.56,-.07]]];
  const remora = yield* moldePez(REMORA,{ancho:.62, piel:{shininess:6, specular:0x0a1216, color:0x7f97a4}, iris:eyeMat('#a9b2a6','#66746f',.5), aleta:['#3d4b4f','#2b373b','#a7b5b6'], pecho:[.24,.13], ojo:[.075,-.05,.0105],
    pinta:(s,v,n) => { const e = v+(n-.5)*.14; let c = e > 0 ? mezcla([104,122,126],[58,72,78],e/.5) : mezcla([104,122,126],[112,130,136],-e/.6); c = mezcla(c,[150,170,176],smooth(.3,.2,Math.abs(e+.02))*.5); return mezcla(c,[26,36,42],smooth(.17,.1,Math.abs(e+.02))*.92); },
    aletas:[colaR,espejo(colaR),[[[-.02,-.045],[-.07,-.115],[-.13,-.1]],[[-.32,-.02],[-.24,-.035],[-.15,-.085]]],[[[-.02,.045],[-.07,.115],[-.13,.1]],[[-.32,.02],[-.24,.035],[-.15,.085]]]]});
  const vk = layer(128,64), vq = vk.getContext('2d'); vq.fillStyle = '#4c5a5d'; vq.fillRect(0,0,128,64); for(let x=4;x<128;x+=7){ vq.fillStyle = '#1b2528'; vq.fillRect(x,0,3,64); vq.fillStyle = '#a9b6b4'; vq.fillRect(x+3,0,1.5,64); }
  const vent = new THREE.SphereGeometry(1,24,12), vp = vent.attributes.position, vu = []; for(let i=0;i<vp.count;i++) vu.push(vp.getX(i)*.5+.5,vp.getZ(i)*.5+.5); vent.setAttribute('uv',new THREE.Float32BufferAttribute(vu,2)); vent.scale(.095,.012,.042); vent.translate(.375,.044,0);
  addPart(remora,vent,new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(vk), shininess:4, specular:0x080c0e, color:0x7f97a4})); yield;
  for(const [x,y,z,l] of PILOTOS) amigos.push({g:copiaPez(piloto), base:[x,y,z], l, f:rand(5.5,7.5), p:rand(0,7), libre:true});
  for(const r of PEGADAS) amigos.push({g:copiaPez(remora), ...r, f:rand(2.2,3), p:rand(0,7)});
  for(const a of [piloto,remora]) for(const m of a.children) if(m.material.map){ bg.initTexture(m.material.map); }
}
// se llama justo después de doblar al tiburón, para que sigan el movimiento de su cuerpo
const eX = new THREE.Vector3(), eY = new THREE.Vector3(), eZ = new THREE.Vector3(), eP = new THREE.Vector3(), eM = new THREE.Matrix4();
function stepAmigos(tibu,L){
  tibu.updateMatrixWorld(); const X = spineX.slice(), Z = spineZ.slice(), cara = whale.dir;             // la espalda doblada del tiburón
  for(const a of amigos){
    let b, up;
    if(a.libre){ b = [a.base[0]+Math.sin(t*.5+a.p)*.014, a.base[1]+Math.sin(t*.8+a.p*2)*.007, a.base[2]*cara+Math.sin(t*.6+a.p)*.01]; up = [0,1,0]; }
    else { const [tp,bt] = profile(a.s,WP), h = a.v>0?tp:bt, w = (tp+bt)*wWide(a.s), c0 = Math.sqrt(1-a.v*a.v), n = [0,a.v/h,c0/w*cara], ln = Math.hypot(...n), nn = n.map(e => e/ln);
      b = [.5-a.s, a.v*h+wLift(a.s)+nn[1]*a.l*.04, c0*w*cara+nn[2]*a.l*.04]; up = nn.map(e => -e); }                      // la ventosa contra la piel
    // sigue la curva del cuerpo; adelante de la nariz sigue derecho
    const f = Math.max(0,Math.min(96.9,(.5-b[0])*80)), i = f|0, u = f-i, ex = X[i+1]-X[i], ez = Z[i+1]-Z[i], k = a.libre ? .35 : 1, dx = ex*80, dz = ez*80, fuera = Math.max(0,b[0]-.5);
    eP.set(X[i]+ex*u+b[2]*dz*k+fuera, b[1], (Z[i]+ez*u)*k-b[2]*(a.libre?-1:dx));
    eX.set(-dx,0,-dz*k).normalize(); if(a.libre) eX.y = Math.cos(t*.8+a.p*2)*.05; eX.normalize(); eY.set(...up); eZ.crossVectors(eX,eY).normalize(); eY.crossVectors(eZ,eX);
    eM.makeBasis(eX,eY,eZ).scale(new THREE.Vector3(a.l,a.l,a.l)).setPosition(eP); a.g.matrix.multiplyMatrices(tibu.matrixWorld,eM); a.g.matrixWorldNeedsUpdate = true;
    const ph = t*a.f+a.p, am = a.libre ? .075 : .04; bendBody(a.g, s => (.006*Math.max(0,1-s*3)+am*Math.max(0,(s-.25)/.75)**1.8)*Math.sin(ph-s*3.6), .1*Math.cos(ph-4));
  }
}
