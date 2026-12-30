// Arranque: pinta el fondo y repite cada cuadro

// arena y adornos no cambian: se pintan una sola vez por tamaño de ventana
function paintSeabed(){
  bedH = Math.max(110, H*.24);
  paintSea(); paintSand();
  glow = layer(W/2, bedH/2);
  const d = devicePixelRatio || 1, screen = c;
  decorLayer = layer(W*d, H*d);
  c = decorLayer.getContext('2d'); c.scale(d,d);
  decor();
  c = screen;
}
paintSeabed();

let shown = 0;
function frame(now){
  const dt = Math.min((now-last)/1000, .05) * speed; last = now; t += dt;

  if(gl.userW!==W || gl.userH!==H){ gl.setSize(W,H); gl.userW=W; gl.userH=H; }
  Object.assign(cam, {left:-W/2, right:W/2, top:H/2, bottom:-H/2}); cam.updateProjectionMatrix();
  stepGate(dt);
  if(enter && enter.cover >= 1){ gl.clear(); drawEnter(); requestAnimationFrame(frame); return; }
  c.save(); if(enter){ c.translate(enter.cx,enter.cy); c.scale(enter.z,enter.z); c.translate(-enter.x,-enter.y); }   // la cámara cae hacia la puerta
  c.drawImage(sea,0,0,W,H);
  cTime.value = t; drawWhale(now, dt);
  drawSurface(); drawShafts(); drawLife(dt);
  // arena, reflejos de luz y adornos
  c.drawImage(sand,0,H-bedH,W,bedH);
  drawCaustics();
  stepGuns(dt); { const [qx,qy] = quake(); c.save(); c.translate(qx,qy); drawGate(); c.drawImage(decorLayer,0,0,W,H); drawGuns(); drawGateLight(); c.restore(); }
  drawFire(dt);
  drawBurst(dt);
  for(const b of bubbles){
    b.y -= dt*(.012+b.r*.016); if(b.y < -.02) b.y = 1.02;
    const r = b.r*1.5, wob = Math.sin(t*3+b.r*9)*.08;
    c.drawImage(bub, b.x*W+Math.sin(t*2+b.r*9)*5-r, b.y*H-r, r*2*(1+wob), r*2*(1-wob));
  }
  c.restore();

  const size = Math.min(W*.42, H*.7, 520);

  // cada atún lleva su propia velocidad, rumbo y altura
  for(const p of [mate, lead]){
    const sz = size*p.scale, m = sz*.66/W;
    p.x += p.dir*dt*p.v;
    if(p.x > 1-m) p.dir = -1;
    if(p.x < m) p.dir = 1;
    p.angle += ((p.dir>0 ? 0 : Math.PI) - p.angle) * Math.min(dt*2, 1);
    const phase = t*p.bob + p.beat;
    p.mesh.position.set(p.x*W - W/2, H/2 - H*(p.y + Math.sin(phase)*.09), p===mate ? -400 : 400);
    p.mesh.rotation.set(.04, p.angle + Math.sin(t*.5+p.beat)*.3, -Math.cos(phase)*.07);
    p.mesh.scale.setScalar(sz);
    if(enter && !calm){                                // también se los traga, en espiral
      const f = clamp((enter.t-(p===mate?.1:.3))/1.35)**2.2, m = p.mesh, a = f*4.5, X = m.position.x-(enter.cx-W/2), Y = m.position.y-(H/2-enter.cy), k = 1-f;
      m.position.x = enter.cx-W/2+(X*Math.cos(a)-Y*Math.sin(a))*k; m.position.y = H/2-enter.cy+(X*Math.sin(a)+Y*Math.cos(a))*k;
      m.rotation.z += a*1.3; m.scale.setScalar(Math.max(.001,sz*k)); m.visible = f < .995;
    }
    wiggle(p.mesh, t + p.beat);
  }
  gl.render(scene, cam); drawEnter();
  showName(size, now);
  if(!shown) shown = now; else document.body.classList.add('lista');
  if(!whaleMesh && !enter && now > shown+1200) buildWhale();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
