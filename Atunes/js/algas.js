// Las algas y el pasto que se mecen

// ---------- algas que se mecen ----------
const kelpMat = shader(GLL+`varying vec3 tint; varying float far; void main(){ float e = abs(v.x); float a = smoothstep(1.,.72,e); vec3 c = tint*(.72+.35*smoothstep(.12,.0,e)+.16*sin(v.y*46.+e*7.)); vec4 ry = texture2D(rays,vec2(p.x/R.x,1.-p.y/R.y));
    vec3 l = through(.35+p.y/R.y*.4+far)*2.2*(1.-ry.g*.75); c = c*(l*(.42+.75*caust(p/vec2(210.,330.)))+vec3(.1,.27,.32)); c = mix(c,water(p),far); gl_FragColor = vec4(c,a); }`,{},{
  vertexShader:'uniform float T; attribute vec2 loc; attribute vec4 sway; attribute vec4 col; varying vec2 v,p,L; varying vec3 tint; varying float far; void main(){ v = uv; L = loc; tint = col.rgb; far = col.a; float h = sway.x, a = sin(T*.7+sway.y-h*2.1)*.75+sin(T*1.23+sway.y*1.7-h*3.4)*.3; p = position.xy+vec2(a*sway.z*h*h+sin(T*2.1+sway.w)*sway.z*.05*h,abs(a)*sway.z*h*h*.12); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,0.,1.); }'});
const kelpBack = put(new THREE.BufferGeometry(),kelpMat,5), kelpFront = put(new THREE.BufferGeometry(),kelpMat,28);
function growKelp(mesh,plants){
  const P = [], uv = [], sw = [], co = [], ix = [];
  // tira que sigue una curva; f(u) da [x, y, medio ancho, altura 0..1]
  const strip = (n,f,H0,ph,col,ph2) => { const b = P.length/3; for(let i=0;i<=n;i++){ const u = i/n, [x,y,w,h] = f(u), [x2,y2] = f(Math.min(1,u+.02)), [x1,y1] = f(Math.max(0,u-.02)), l = Math.hypot(x2-x1,y2-y1)||1, nx = -(y2-y1)/l*w, ny = (x2-x1)/l*w;
      for(const s of [-1,1]){ P.push(x+nx*s,y+ny*s,0); uv.push(s,u); sw.push(h,ph,H0*.17,ph2); co.push(...col); } if(i<n) ix.push(b+i*2,b+i*2+1,b+i*2+2,b+i*2+1,b+i*2+3,b+i*2+2); } };
  for(const p of plants){
    const lin = c => c.map(v => (v/255)**2.2), c1 = lin(p.grass ? [84,104,46] : [112,104,38]), ph = Math.random()*7;
    if(p.grass) for(let i=0;i<p.n;i++){ const x = p.x+rand(-1,1)*p.h*.42, h = p.h*rand(.45,1), lean = rand(-.3,.3)*h, k = rand(.7,1.25), w = Math.max(1.,p.h*.026); strip(8,u => [x+lean*u*u,p.y+rand(0,0)-h*u,w*(1-u*u)*.9+.2,u*h/p.h],p.h,ph+x*.02,[...c1.map(v => v*k),p.far],i); }
    else { const bow = rand(-.13,.13)*p.h, X = u => p.x+bow*u*u+Math.sin(u*6+ph)*p.h*.018, Y = u => p.y-p.h*u, n = Math.round(9+p.h/28);
      strip(16,u => [X(u),Y(u),Math.max(.8,p.h*.0065),u],p.h,ph,[...c1.map(v => v*.6),p.far],0);
      for(let i=1;i<=n;i++){ const u0 = .06+.94*i/n, d = i%2?1:-1, L = p.h*rand(.14,.2)*(1.15-u0*.45), k = rand(.75,1.3), up = rand(.35,.8);
        strip(7,u => [X(u0)+d*L*(u-.12*u*u),Y(u0)-L*(up*u-.75*u*u*(1-u0*.6)),L*.13*Math.sin(Math.PI*Math.min(1,u*.93+.07)**.7),u0],p.h,ph,[...c1.map(v => v*k),p.far],i*1.3); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('loc',new THREE.Float32BufferAttribute(new Float32Array(uv.length),2));
  g.setAttribute('sway',new THREE.Float32BufferAttribute(sw,4)); g.setAttribute('col',new THREE.Float32BufferAttribute(co,4)); g.setIndex(ix); mesh.geometry.dispose(); mesh.geometry = g;
}
