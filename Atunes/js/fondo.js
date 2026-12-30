// Ruido, letrero en la arena, dónde va cada adorno, partículas y burbujas

// ---------- fondo marino ----------
// ruido suave en 2D para dunas, manchas y ondulaciones
const rnd = Float32Array.from({length:65536}, () => Math.random());
function noise(x,y){
  const i = Math.floor(x), j = Math.floor(y); let u = x-i, v = y-j;
  u = u*u*(3-2*u); v = v*v*(3-2*v);
  const at = (a,b) => rnd[(b&255)<<8 | a&255];
  const p = at(i,j), q = at(i,j+1);
  return (p + (at(i+1,j)-p)*u)*(1-v) + (q + (at(i+1,j+1)-q)*u)*v;
}
let bedH;
const layer = (w,h) => Object.assign(document.createElement('canvas'), {width:Math.ceil(w), height:Math.ceil(h)});

// "Astral Khaos" trazado en la arena: un surco con su orilla en sombra, la otra con luz y un borde de arena levantada
function carveName(){
  const d = Math.min(devicePixelRatio||1,2), F = Math.max(19,Math.min(25,W*.016)), flat = .66, pad = 14, x0 = 8, m = layer(1,1).getContext('2d');
  m.font = `600 ${F}px Georgia,serif`; m.letterSpacing = '1px';
  const tw = m.measureText('Astral Khaos').width, bw = tw+pad*2+F*.3, bh = F*flat+pad*2, w = Math.ceil(bw*d), h = Math.ceil(bh*d);
  const map = blur => { const k = layer(w,h), g = k.getContext('2d'); g.filter = `blur(${blur*d}px)`; g.setTransform(d,0,-.16*d,flat*d,(pad+F*.16)*d,(pad+F*flat*.8)*d);
    g.font = m.font; g.letterSpacing = m.letterSpacing; g.fillText('Astral Khaos',0,0); return g.getImageData(0,0,w,h); };
  // rojo: el surco; verde: la arena levantada alrededor
  const deep = map(.5), rim = map(2).data; for(let i=0;i<rim.length;i+=4){ deep.data[i] = deep.data[i+3]; deep.data[i+1] = rim[i+3]; deep.data[i+3] = 255; }
  const k = layer(w,h); k.getContext('2d').putImageData(deep,0,0); if(nameT.value) nameT.value.dispose(); nameT.value = canvasTex(k); nameBox.value.set(x0,H-bh-2,bw,bh);
  const st = document.documentElement.style; [['--kx',x0],['--kb',2],['--kw',bw],['--kh',bh]].forEach(([k,v]) => st.setProperty(k,v+'px'));
}

// borra el pie de un adorno siguiendo la arena: queda hundido. k: su hoja, b: caja en sus unidades, M: de sus unidades a la pantalla
function bury(k,b,M,x,y,scale,half,i){
  const res = k.width/b[2], q = k.getContext('2d'), v = M.inverse(), rx = half*scale;
  q.setTransform(res,0,0,res,-b[0]*res,-b[1]*res); q.transform(v.a,v.b,v.c,v.d,v.e,v.f); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.moveTo(x-rx*1.6,H*2); q.lineTo(x-rx*1.6,y+9*scale);
  for(let i=0;i<=80;i++){ const u = i/40-1, X = x+u*rx*1.15; q.lineTo(X, y + 6*scale - (noise(X*.018+x,3)*11 + noise(X*.07,x)*3 - 4)*scale*(1-u*u) + u*u*3*scale); }
  q.lineTo(x+rx*1.6,y+9*scale); q.lineTo(x+rx*1.6,H*2); q.fill(); q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation = 'source-over';
  U.sh.value[i].set(x,y,rx*1.12,Math.min(rx*.17,bedH*.17));
}
let lemonSpot = {x:0, y:0, rx:1, ry:1};      // zona donde se le puede dar clic
function decor(){
  // en pantallas angostas los adornos se escalonan en profundidad
  const tall = W < H, ground = v => H - bedH*(1-v), d = devicePixelRatio || 1, at = (x,y,k,a=0) => new DOMMatrix().translate(x,y).scale(k).rotate(a*180/Math.PI);
  const fine = (k,b) => Math.min(k*d*1.25, Math.sqrt(2.6e6/(b[2]*b[3])), 4000/b[2]);
  const cs = Math.min(W*(tall?.62:.3)/273, H*.66/330), ys = Math.min(W*(tall?.88:.465)/380, H*.52/182);
  { const b = CBOX, x = W*(tall?.34:.18), y = ground(.42), res = fine(cs,b); castleM = at(x,y,cs);
    const mask = sheet(b,res*.6,() => { c.fillStyle = '#fff'; c.fillRect(...b); }); bury(mask,b,castleM,x,y,cs,135,0);
    const main = c; c = layer(1,1).getContext('2d'); c.scale(cs*d,cs*d); bars = weathered(drawBars,-13,-41,26,44); c = main; cutGate(mask,b);
    bakeCastle(oCastle,mask,res); setQuad(oCastle.geo,...b,castleM); }
  { const b = [-205,-156,410,170], x = W*(tall?.53:.745), y = ground(tall?.72:.62), res = fine(ys,b); shipM = at(x,y,ys,-.06);
    gunsOn = false; const bare = sheet(b,res,drawShip); gunsOn = true; const raw = sheet(b,res,drawShip), shape = sheet(b,res*.6,shipShape), lamp = sheet(b,res*.6,shipLamps);
    for(const k of [raw,bare]) bury(k,b,shipM,x,y,ys,190,1); const bt = canvasTex(bare); bt.premultiplyAlpha = false;
    bakeObject(oShip,bare,shape,lamp,b,1); bakeObject(oGuns,raw,shape,null,b,1,bt); oGuns.old.push(bt); oGuns.u.E.value = oShip.u.E.value; setQuad(oShip.geo,...b,shipM); gunLayer = true; }
  { const b = [-50,-54,104,86], ls = Math.min(W/780, H/800, 1.3), x = W*(tall?.8:.435), y = ground(tall?.88:.84), M = at(x,y,ls).translate(0,-18).rotate(.28*180/Math.PI);
    lemonSpot = {x, y:y-24*ls, rx:Math.max(28,50*ls), ry:Math.max(26,40*ls)};
    const k = sheet(b,Math.max(2,ls*d*1.5),lemon); bury(k,b,M,x,y,ls,40,2); for(const o of oLemon.old) o.dispose(); const tx = canvasTex(k), no = canvasTex(sheet(b,.1,() => { c.fillStyle = 'rgb(128,128,200)'; c.fillRect(b[0],b[1],b[2],b[3]); }));
    tx.premultiplyAlpha = false; oLemon.old = [tx,no]; oLemon.u.A.value = tx; oLemon.u.B.value = oLemon.u.E.value = no; setQuad(oLemon.geo,...b,M); }
}

// red de luz que proyecta la superficie: celdas repetibles en mosaico
const caustic = (() => {
  const n = 256, k = layer(n,n), q = k.getContext('2d'), img = q.createImageData(n,n);
  const pts = Array.from({length:22}, () => [Math.random()*n, Math.random()*n]);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    let a = 1e9, b = 1e9;
    for(const p of pts){
      let dx = Math.abs(x-p[0]), dy = Math.abs(y-p[1]);
      dx = Math.min(dx,n-dx); dy = Math.min(dy,n-dy);
      const e = Math.sqrt(dx*dx+dy*dy);
      if(e<a){ b = a; a = e; } else if(e<b) b = e;
    }
    const o = (y*n+x)*4;
    img.data[o] = 200; img.data[o+1] = 240; img.data[o+2] = 255;
    img.data[o+3] = 255*(.22 + .78*Math.pow(Math.max(0, 1-(b-a)/22), 2));
  }
  q.putImageData(img,0,0); return k;
})();
// ---------- agua ----------
// partículas en suspensión y un cardumen a lo lejos
const motes = Array.from({length:130}, () => ({x:Math.random(), y:Math.random(), z:.3+Math.random()*.7, p:Math.random()*7}));
const school = Array.from({length:34}, () => ({x:(Math.random()+Math.random()-1)*.12, y:(Math.random()+Math.random()-1)*.055, s:.7+Math.random()*.5, p:Math.random()*7}));
function drawLife(dt){
  c.fillStyle = '#d5f1f5';
  for(const m of motes){
    m.y += dt*.006*m.z; m.x += dt*.004*m.z; if(m.y>1) m.y = 0; if(m.x>1) m.x = 0;
    c.globalAlpha = m.z*.3*(.6+.4*Math.sin(t*.8+m.p));
    c.beginPath(); c.arc(m.x*W+Math.sin(t*.4+m.p)*9*m.z, m.y*H, m.z*1.5, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
// burbuja con borde brillante y reflejo
const bub = (() => { const k = layer(64,64), q = k.getContext('2d'), ring = (x,y,r0,r1,...st) => {
    const g = q.createRadialGradient(x,y,r0,x,y,r1); st.forEach(s => g.addColorStop(...s)); q.fillStyle = g; q.fillRect(0,0,64,64); };
  ring(32,32,0,30,[0,'#d8f4ff08'],[.7,'#d8f4ff1c'],[.9,'#e6f9ffa8'],[.97,'#e6f9ff66'],[1,'#e6f9ff00']);
  ring(23,21,0,8,[0,'#ffffffee'],[.4,'#ffffff99'],[1,'#ffffff00']); ring(41,44,0,6,[0,'#ffffff66'],[1,'#ffffff00']); return k; })();
