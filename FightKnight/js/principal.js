// Cuadro: avanza el tiempo, pinta y se repite

let reloj = 0, T = 0, ritmo = 1, freno = 0, antes = 0, zoom = 1;
function avanzar(real){
  // cámara lenta: congela un instante en cada golpe y estira los momentos grandes
  freno -= real; const lento = T > TRABA[0]+.05 && T < TRABA[1]-.05 ? .8 : T > 6.93 && T < 7.12 ? .3 : 1;
  ritmo += ((freno > 0 ? .04 : lento)-ritmo)*min(1,real*(freno > 0 ? 60 : 9));
  const dt = real*ritmo*(calma?.45:1), t0 = T; reloj += real*(.35+.65*ritmo); T += dt;
  const esp = ronda%2 ? -1 : 1;
  for(const g of GOLPES) if(g.t > t0 && g.t <= T){ T = g.t; golpe(g.x*esp,g.y,g.fuerza); freno = .035+.05*g.fuerza; break; }
  if(T > TRABA[0]+.1 && T < TRABA[1] && Math.random() < real*70){                        // rechinido de las hojas trabadas
    const a = azar(-PI,0), v = azar(.6,2.6), p = cruce(); chispas.push({x:p[0],y:p[1],vx:cos(a)*v,vy:sin(a)*v,t:0,l:azar(.25,.8),g:1,frio:Math.random()<.2}); }
  if(T >= FIN){ T -= FIN; ronda++; }
  mover(dt*.75+real*.25); golpeT += real; sacude *= exp(-real*6.5);
  zoom += ((T > TRABA[0] && T < TRABA[1] ? 1.16 : T > 6.6 && T < 7.3 ? 1.06 : 1)-zoom)*min(1,real*2.6);
}
function cruce(){                                                                       // punto donde se tocan las hojas
  const [x,y,g] = lugar(0,T), [X,Y,G] = lugar(1,T), d = cos(g)*sin(G)-sin(g)*cos(G); if(abs(d) < .05) return [0,-.1];
  const s = lim(((X-x)*sin(G)-(Y-y)*cos(G))/d,.1,.95); return [x+cos(g)*s,y+sin(g)*s];
}
function pintar(){
  const tx = CX+sin(reloj*61)*sacude*7, ty = CY+cos(reloj*53)*sacude*5, u = U*zoom, piso = ty+PISO*u;
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,act.width,act.height); c.setTransform(u*D,0,0,u*D,tx*D,ty*D);
  c.save(); c.beginPath(); c.rect(-9,-9,18,9+PISO); c.clip();
  pintarPetalos(false);
  const trabado = T > TRABA[0] && T < TRABA[1] ? (T-TRABA[0])/(TRABA[1]-TRABA[0]) : 0, tibio = T >= TRABA[1] ? exp(-(T-TRABA[1])*2.2) : trabado;
  estela(0,T); estela(1,T); espada(1,lugar(1,T),tibio); espada(0,lugar(0,T),tibio);
  if(trabado){ const [x,y] = cruce(), r = .16+.3*trabado+.03*sin(reloj*40); c.globalCompositeOperation = 'lighter'; const m = c.createRadialGradient(x,y,0,x,y,r); m.addColorStop(0,`rgba(255,250,235,${.5+.5*trabado})`); m.addColorStop(.2,`rgba(255,200,120,${.5*trabado+.15})`); m.addColorStop(1,'rgba(252,94,3,0)'); c.fillStyle = m; c.fillRect(x-r,y-r,r*2,r*2); c.globalCompositeOperation = 'source-over'; }
  pintarChispas(); pintarPetalos(true); c.restore();

  // brillo: la misma imagen, encogida y estirada
  const a = blurA.getContext('2d'), b = blurB.getContext('2d'); a.imageSmoothingQuality = b.imageSmoothingQuality = 'high';
  a.clearRect(0,0,blurA.width,blurA.height); a.drawImage(act,0,0,blurA.width,blurA.height); b.clearRect(0,0,blurB.width,blurB.height); b.drawImage(blurA,0,0,blurB.width,blurB.height);

  const m = main; m.setTransform(D,0,0,D,0,0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.fillStyle = '#000'; m.fillRect(0,0,W,H);
  // neblina de fondo que se enciende con cada golpe
  const luz = exp(-golpeT*5), hx = tx, hy = ty-.05*u, R = u*2.3, h = m.createRadialGradient(hx,hy,0,hx,hy,R);
  h.addColorStop(0,`rgba(${150+luz*70|0},${150+luz*20|0},${160-luz*30|0},${.13+.12*luz+.12*trabado})`); h.addColorStop(.5,`rgba(90,100,120,${.05+.04*luz})`); h.addColorStop(1,'rgba(0,0,0,0)');
  m.fillStyle = h; m.fillRect(0,0,W,piso);
  m.drawImage(act,0,0,W,H); m.globalCompositeOperation = 'lighter'; m.imageSmoothingQuality = 'high'; m.globalAlpha = .16; m.drawImage(blurA,0,0,W,H); m.globalAlpha = .5; m.drawImage(blurB,0,0,W,H);
  // agua: reflejo por franjas, con vaivén
  m.save(); m.beginPath(); m.rect(0,piso,W,H-piso); m.clip();
  const alto = min(H-piso,u*1.5), paso = 3;
  for(let d=0; d<alto; d+=paso){
    const z = d/alto, sy = piso-(d+paso)*1.25; if(sy < 0) break; const mov = (sin(d*.19-reloj*2.6)*1.5+sin(d*.07+reloj*1.7)*3)*(.3+z*2.2)*(1+luz*1.6);
    m.globalAlpha = .5*(1-z)**1.5; m.save(); m.translate(mov,piso+d+paso); m.scale(1,-1); m.drawImage(act,0,sy*D,act.width,paso*1.25*D,0,0,W,paso+.6); m.globalAlpha *= .8; m.drawImage(blurB,0,sy/H*blurB.height,blurB.width,max(.01,paso*1.25/H*blurB.height),0,0,W,paso+.6); m.restore();
  }
  m.globalAlpha = 1;
  for(const o of ondas){ if(o.t < 0) continue; const z = o.t/2.4, r = u*(.05+o.t*(.35+.35*min(1.5,o.f))); m.strokeStyle = `rgba(255,255,255,${min(.5,.18+o.f*.3)*(1-z)**2})`; m.lineWidth = 1+o.f*(1-z); m.beginPath(); m.ellipse(tx+o.x*u,piso+u*.1,r,r*.13,0,0,TAU); m.stroke(); }
  m.restore();
  const l = m.createLinearGradient(0,0,W,0); l.addColorStop(0,'#fff0'); l.addColorStop(.5,`rgba(255,255,255,${.4+.5*luz})`); l.addColorStop(1,'#fff0'); m.fillStyle = l; m.fillRect(0,piso,W,1);
  // el estallido grande aclara toda la pantalla un instante
  const gran = destellos.find(o => o.f > 1.8); if(gran && !calma){ m.fillStyle = `rgba(255,236,205,${.3*exp(-gran.t*9)})`; m.fillRect(0,0,W,H); }
  m.globalCompositeOperation = 'source-over';
  const v = m.createRadialGradient(W/2,H*.45,min(W,H)*.45,W/2,H*.45,hypot(W,H)*.62); v.addColorStop(0,'#0000'); v.addColorStop(1,'#000d'); m.fillStyle = v; m.fillRect(0,0,W,H);
}
function cuadro(ahora){
  const real = min((ahora-antes)/1000,.04); antes = ahora; avanzar(real); pintar(); requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
