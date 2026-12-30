// Arranque, y lo que pasa en cada cuadro

// se arma una sola vez por tamaño de ventana
function paintSeabed(){
  bedH = Math.max(110, H*.24);
  U.R.value.set(W,H); U.bedY.value = H-bedH; U.bedH.value = bedH;
  carveName(); decor(); buildScene();
}
async function start(){
  await tick(30);                                      // deja que se pinte la vista previa
  const skin = tunaSkin(); await warm(); const s = await skin; Object.assign(tunaMats.skin.uniforms,{map:{value:s}, bump:{value:s.userData.bump}});
  await tick(); ready = true; paintSeabed(); requestAnimationFrame(frame);
}

let shown = 0;
function frame(now){
  const raw = (now-last)/1000, dt = Math.min(raw, .05) * speed; last = now; t += dt;

  if(gl.userW!==W || gl.userH!==H){ gl.setSize(W,H); gl.userW=W; gl.userH=H; }
  Object.assign(cam, {left:-W/2, right:W/2, top:H/2, bottom:-H/2}); cam.updateProjectionMatrix();
  stepGate(dt); stepGuns(dt);
  if(Math.random() < dt*1.1){ const q = new DOMPoint(...proy(BOQUETE.x+rand(-6,6),BOQUETE.y+3,26).slice(0,2)).matrixTransform(shipM); burst.push({x:q.x, y:q.y, r:rand(1,3.4), p:Math.random()*7, wait:0}); }   // aire que todavía se escapa del boquete
 
  if(enter && enter.cover >= 1){ gl.clear(); drawEnter(); requestAnimationFrame(frame); return; }
  drawWorld(now, dt, raw);
  c.clearRect(0,0,W,H); c.save(); if(enter){ c.translate(enter.cx,enter.cy); c.scale(enter.z,enter.z); c.translate(-enter.x,-enter.y); }   // la cámara cae hacia la puerta
  drawLife(dt); drawGateLight();
  drawFire(dt);
  drawBurst(dt);
  for(const b of bubbles){
    b.y -= dt*(.012+b.r*.016); if(b.y < -.02) b.y = 1.02;
    const r = b.r*1.5, wob = Math.sin(t*3+b.r*9)*.08;
    c.drawImage(bub, b.x*W+Math.sin(t*2+b.r*9)*5-r, b.y*H-r, r*2*(1+wob), r*2*(1-wob));
  }
  c.restore();

  const size = Math.min(W*.42, H*.7, 520);

  pasoBeso(dt);
  // cada atún lleva su propia velocidad, rumbo y altura
  for(const p of [mate, lead]){
    // nada a impulsos: unos coletazos fuertes y luego se deja ir
    const e = .5+.5*Math.sin(t*.45+p.beat*2)*Math.cos(t*.17+p.beat), ph = p.ph = (p.ph||p.beat)+dt*(4+4.8*e);
    const q = swimLoop(p, beso && !(p.b && p.b.fuera) ? 0 : dt*p.v*(beso?1:.72+.62*e)), sz = size*p.scale*q.near;
    const phase = t*p.bob + p.beat, y = mix(p.y,.42,q.deep*.55) + q.alto + Math.sin(phase)*(p.ocho?.035:.075)*q.near;
    p.mesh.position.set(q.x*W-W/2, H/2-H*y, -q.deep*DEEP+(p===mate?-60:60));
    // se inclina hacia adentro de la curva y arquea el cuerpo, como un avión
    p.mesh.rotation.set(-q.turn*.42+.04, q.yaw+Math.sin(t*.5+p.beat)*.1-Math.sin(ph+.5)*.03*(.4+e), Math.sin(phase)*-.05+q.nariz*.55, 'YZX');
    p.mesh.scale.setScalar(sz);
    let fuerza = Math.min(1,e+Math.abs(q.turn)*.45), dobla = q.turn;
    if(beso && !enter){ const m = p.mesh, r = posarBeso(p,{x:m.position.x, y:m.position.y, deep:q.deep, yaw:m.rotation.y, rx:m.rotation.x, rz:m.rotation.z, z0:p===mate?-60:60},size,dt); fuerza = r.e; dobla = r.turn; p.ph += dt*5*r.e; }
    if(enter && !calm){                                // también se los traga, en espiral
      const f = clamp((enter.t-(p===mate?.1:.3))/1.35)**2.2, m = p.mesh, a = f*4.5, X = m.position.x-(enter.cx-W/2), Y = m.position.y-(H/2-enter.cy), k = 1-f;
      m.position.x = enter.cx-W/2+(X*Math.cos(a)-Y*Math.sin(a))*k; m.position.y = H/2-enter.cy+(X*Math.sin(a)+Y*Math.cos(a))*k;
      m.rotation.z += a*1.3; m.scale.setScalar(Math.max(.001,sz*k)); m.visible = f < .995;
    }
    if(enter) p.mesh.position.z = 0;
    wiggle(p.mesh, p.ph, fuerza, dobla);
  }
  gl.setClearColor(0,0); gl.clear(); drawEnter();
  showName(size, now);
  if(!shown) shown = now; else if(!document.body.classList.contains('lista')){ document.body.classList.add('lista'); setTimeout(() => document.getElementById('espera').remove(),1500); }
  if(!whaleMesh && !enter && now > shown+1200) buildWhale();
  requestAnimationFrame(frame);
}
start();
