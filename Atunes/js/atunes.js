// Los atunes: piel, cuerpo y cómo nadan

// ---------- atunes ----------
const tunaP = [[0,0,0],[.006,.0135,.0125],[.03,.039,.037],[.07,.068,.066],[.13,.101,.098],[.21,.128,.122],[.31,.14,.132],[.45,.128,.122],
               [.6,.093,.088],[.74,.048,.045],[.84,.022,.021],[.9,.013,.013],[.955,.001,.001]];
const tunaArc = arcOf(tunaP,.955), tunaMouth = s => -.03-3.1*s, tunaWide = s => .345-.06*clamp((s-.6)/.3);
async function tunaSkin(){
  const w = 2048, h = 1024, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h), px = img.data;
  const kb = layer(w,h), bq = kb.getContext('2d'), bi = bq.createImageData(w,h), bp = bi.data;
  const cols = [[-1,222,224,204],[-.72,238,240,230],[-.2,240,245,245],[.02,196,212,222],[.17,122,156,186],[.31,44,86,136],[.55,20,42,82],[1,8,14,30]];
  const S = Float32Array.from({length:w},(_,i) => tunaArc.inv(i/w));
  for(let j=0;j<h;j++){
    if(j%40===0) await tick();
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
      bp[o] = bp[o+1] = bp[o+2] = 120+body*(.55-Math.sqrt(fx*fx+fy*fy))*74*(1.1-clamp(s-.6))+(n-.5)*70+bar*16; bp[o+3] = 255;      // relieve de las escamas
    }
  }
  q.putImageData(img,0,0); bq.putImageData(bi,0,0);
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
  // branquias y maxilar en relieve, y unas cuantas cicatrices
  const dig = (pts,lw,sc) => { for(const [z,col,g,o] of [[bq,'#303030',lw,0],[bq,'#c8c8c8',lw*.5,lw],...(sc?[[q,'#dfe8ea99',lw*.7,0],[q,'#0a162088',lw*.5,lw*.7]]:[])]){ z.beginPath(); z.moveTo(X(pts[0][0])+o,Y(pts[0][1])); z.quadraticCurveTo(X(pts[1][0])+o,Y(pts[1][1]),X(pts[2][0])+o,Y(pts[2][1])); z.strokeStyle = col; z.lineWidth = g; z.lineCap = 'round'; z.stroke(); } };
  dig([[.176,.55],[.228,.05],[.19,-.62]],7); dig([[.137,.12],[.15,-.3],[.122,-.52]],4); dig([[.03,-.02],[.066,-.12],[.083,-.33]],4);
  dig([[.33,.42],[.36,.3],[.375,.12]],3,1); dig([[.345,.44],[.375,.31],[.39,.16]],2.4,1); dig([[.52,-.1],[.55,-.16],[.6,-.14]],2.6,1); dig([[.24,.62],[.27,.55],[.31,.56]],2.4,1);
  const t = new THREE.CanvasTexture(k); t.anisotropy = 8; t.userData = {bump:new THREE.CanvasTexture(kb)}; return t;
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

// ---------- atunes con la misma luz que el resto ----------
const fishMat = (map,o={}) => new THREE.ShaderMaterial({side:THREE.DoubleSide, extensions:{derivatives:true}, uniforms:{...U, map:{value:map}, bump:{value:o.bump||map}, ro:{value:o.ro||.5}, me:{value:o.me||0}, thin:{value:o.thin||0}, hk:{value:o.hk||0}},
  vertexShader:'uniform vec2 R; varying vec3 n,w; varying vec2 p,v; void main(){ vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; p = vec2(q.x+R.x*.5,R.y*.5-q.y); n = mat3(modelMatrix)*normal; v = uv; gl_Position = projectionMatrix*viewMatrix*q; }',
  fragmentShader:GLL+`uniform sampler2D map,bump; uniform float ro,me,thin,hk,part; varying vec3 n,w; varying vec2 p,v; void main(){ if((w.z-(${WALL}.))*part < 0.) discard; float deep = sat(-w.z/${DEEP}.); vec3 N = normalize(n), al = lin(texture2D(map,v).rgb); N.z = abs(N.z);
    if(hk > 0.){ float h = texture2D(bump,v).r; vec3 X = dFdx(w), Y = dFdy(w), a = cross(Y,N), b = cross(N,X); float d = dot(X,a); N = normalize(abs(d)*N-sign(d)*(dFdx(h)*a+dFdy(h)*b)*hk); if(N.z < .04) N = normalize(vec3(N.xy,.04)); }
    float l = dot(al,vec3(.3,.5,.2)), m = me*smoothstep(.08,.5,l); vec3 c = pbr(p,mix(al,al*1.25+.03,m),N,mix(ro,ro*.72,m),m,1.,deep*.55,300.,1.);
    c += al*thin*through(.35)*(.5+1.3*caust(p/260.))*.9;                                          // las aletas dejan pasar luz
    c += vec3(.1,.4,.5)*pow(1.-N.z,3.)*(.35+.65*sat(N.y))*.55+vec3(.17,.5,.62)*texture2D(rays,vec2(p.x/R.x,1.-p.y/R.y)).r*.16; c = mix(c*1.18,water(p),deep*.62); gl_FragColor = vec4(min(c,vec3(12.)),1.); }`});
const tunaMats = (() => { const f = (a,b,c,o) => { const m = finSkin(a,b,c); return fishMat(m,{ro:.42,thin:.5,hk:5,...o}); }; return {
  skin:fishMat(null,{ro:.36,me:.62,hk:3.4}), tail:f('#23364a','#5d6238','#181f22',{thin:.35}), first:f('#7d7a4c','#d09a35','#8b6420'), second:f('#5f6240','#b98f2c','#2a2616'),
  anal:f('#c3c4b0','#c7a040','#3a3018'), pec:f('#33485a','#3f4a3a','#14191d',{thin:.2}), finlet:f('#d8b23c','#e2bb3f','#6d5a22',{hk:0}), keel:f('#2b4a66','#2b4a66','#2b4a66',{thin:0}), eye:fishMat(eyeMat('#d8c878','#8d8f78',.5).map,{ro:.09})}; })();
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
// cada atún da vueltas de verdad: pasa al frente, gira hacia lo profundo, regresa allá atrás y vuelve
const loopOf = p => {                                  // óvalo aplanado, medido para nadar a velocidad pareja
  const w = p.a-p.de, d = Math.max(.3,w*.42), n = 480, P = [], L = [0], f = v => Math.sign(v)*Math.abs(v)**.78;
  // ∞: cruza de adelante hacia el fondo por el centro de la pantalla, y rodea cada lado
  for(let i=0;i<=n;i++){ const a = i/n*Math.PI*2; P.push(p.ocho ? [w/2*-Math.cos(a),d/2*(1-Math.sin(a*2))] : [w/2*-f(Math.cos(a)),d/2*(1+-f(Math.sin(a)))]); if(i) L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); }
  return {d, len:L[n], at:s => { s = ((s%1)+1)%1*L[n]; let a = 0, b = n; while(b-a>1){ const m = (a+b)>>1; if(L[m] < s) a = m; else b = m; } const u = (s-L[a])/(L[b]-L[a]||1); return [mix(P[a][0],P[b][0],u),mix(P[a][1],P[b][1],u)]; }};
};
function swimLoop(p,step){
  const o = p.loop = p.loop||loopOf(p), g = p.giro, h = .035; p.s += step/o.len;
  const dirAt = s => { const [x0,z0] = o.at(s-h), [x1,z1] = o.at(s+h); return Math.atan2(z1-z0,(x1-x0)*g); }, [x,z] = o.at(p.s), deep = z/o.d;
  let turn = dirAt(p.s+.03)-dirAt(p.s-.03); turn = Math.atan2(Math.sin(turn),Math.cos(turn));
  p.turn = (p.turn||0)+(turn-(p.turn||0))*.08;
  const sube = p.ocho ? (o.at(p.s+h)[1]-o.at(p.s-h)[1])/o.d : 0;                    // al irse al fondo sube, al volver baja: así el ∞ se nota de frente
  return {alto:p.ocho ? (.5-deep)*.24 : 0, nariz:sube, x:(p.de+p.a)/2+x*g*(1-.2*deep), deep, near:1/(1+1.05*deep), yaw:dirAt(p.s), turn:p.turn};
}
// nadan desde la cola: el cuerpo va firme, el golpe sale del pedúnculo y la aleta lo sigue tarde. e: qué tan fuerte va
function wiggle(group,ph,e,turn=0){ bendBody(group, s => -turn*.34*(s-.42)**2+(.009*Math.max(0,1-s*3)**2+(.05+.055*e)*Math.max(0,(s-.28)/.72)**2)*Math.sin(ph-s*3.6), .13*(.4+e)*Math.cos(ph-4.1)); }
lead.mesh = makeTuna(); lead.angle = 0;
mate.mesh = makeTuna(); mate.angle = Math.PI;
