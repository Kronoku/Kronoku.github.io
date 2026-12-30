// Arena, agua, luz, burbujas y dónde va cada adorno

// ruido suave en 2D para dunas, manchas y ondulaciones
const rnd = Float32Array.from({length:65536}, () => Math.random());
function noise(x,y){
  const i = Math.floor(x), j = Math.floor(y); let u = x-i, v = y-j;
  u = u*u*(3-2*u); v = v*v*(3-2*v);
  const at = (a,b) => rnd[(b&255)<<8 | a&255];
  const p = at(i,j), q = at(i,j+1);
  return (p + (at(i+1,j)-p)*u)*(1-v) + (q + (at(i+1,j+1)-q)*u)*v;
}
let bedH, sand, decorLayer, glow;
const layer = (w,h) => Object.assign(document.createElement('canvas'), {width:Math.ceil(w), height:Math.ceil(h)});

function paintSand(){
  const d = Math.min(devicePixelRatio||1, Math.sqrt(1.6e6/(W*bedH)));
  sand = layer(W*d, bedH*d);
  const q = sand.getContext('2d'), w = sand.width, h = sand.height;
  const img = q.createImageData(w,h), px = img.data, zoom = 900/Math.max(H,500);
  const far = [30,74,98], near = [205,180,132];
  for(let i=0;i<w;i++){
    const X = (i/d - W/2)*zoom;
    const top = .03 + .1*noise(X*.0035+40, 7) + .025*noise(X*.013, 90);   // horizonte de dunas
    for(let j=0;j<h;j++){
      const v = (j/h - top)/(1-top), o = (j*w+i)*4;
      if(v <= 0) continue;
      // perspectiva: arriba queda lejos, abajo queda cerca
      const z = 1/(v*.85+.15), wx = X*z*.01, wy = z*9;
      const warp = noise(wx*.55, wy*.5)*7 + noise(wx*1.7+30, wy*1.3)*1.6;
      const ph = wy*3.1 + warp + wx*.22, crest = Math.sin(ph) + .35*Math.sin(ph*2+.9);
      const patch = noise(wx*.35+80, wy*.4+20), dune = noise(wx*.16+9, wy*.22+60);
      const fade = Math.min(1, v*2.6);
      let l = .72 + .16*v + (dune-.5)*.38 + crest*.085*fade*(.35+patch) + (patch-.5)*.12;
      const grain = Math.random();
      l += (grain-.5)*(.05+.13*v);
      if(grain > .9965) l += .28*v; else if(grain < .004) l -= .3*v;   // conchitas y granos oscuros
      const k = Math.min(1, .12 + v*1.05);                              // bruma azul a lo lejos
      for(let n=0;n<3;n++) px[o+n] = (far[n]+(near[n]-far[n])*k)*l;
      px[o+3] = 255*Math.min(1, v*9);
    }
  }
  q.putImageData(img,0,0);
  // piedritas y conchas, más grandes cuanto más cerca
  q.scale(d,d);
  for(let i=0, n=Math.round(W/16); i<n; i++){
    const v = .25 + .73*Math.random(), x = Math.random()*W, y = bedH*v, r = (.8+Math.random()*2.6)*v*bedH/170;
    q.fillStyle = '#0a1c2866'; q.beginPath(); q.ellipse(x+r*.5,y+r*.45,r*1.5,r*.6,0,0,7); q.fill();
    q.fillStyle = ['#6d675a','#8d8570','#4d5254','#cfc0a0','#b08d78'][i%5];
    q.beginPath(); q.ellipse(x,y,r*1.2,r*.75,Math.random()-.5,0,7); q.fill();
    q.fillStyle = '#ffffff2e'; q.beginPath(); q.ellipse(x-r*.25,y-r*.25,r*.6,r*.28,0,0,7); q.fill();
  }
  carveName(q,d);
}
// "Astral Khaos" trazado en la arena: un surco con su orilla en sombra, la otra con luz y un borde de arena levantada
function carveName(q,d){
  const F = Math.max(19,Math.min(25,W*.016)), flat = .66, pad = 14, x0 = 8, m = layer(1,1).getContext('2d');
  m.font = `600 ${F}px Georgia,serif`; m.letterSpacing = '1px';
  const tw = m.measureText('Astral Khaos').width, bw = tw+pad*2+F*.3, bh = F*flat+pad*2, y0 = bedH-bh-2;
  const w = Math.ceil(bw*d), h = Math.ceil(bh*d), X = Math.round(x0*d), Y = Math.round(y0*d);
  const map = blur => { const k = layer(w,h), g = k.getContext('2d'); g.filter = `blur(${blur*d}px)`; g.setTransform(d,0,-.16*d,flat*d,(pad+F*.16)*d,(pad+F*flat*.8)*d);
    g.font = m.font; g.letterSpacing = m.letterSpacing; g.fillText('Astral Khaos',0,0); const a = g.getImageData(0,0,w,h).data, f = new Float32Array(w*h); for(let i=0;i<f.length;i++) f[i] = a[i*4+3]/255; return f; };
  const deep = map(.5), rim = map(2), img = q.getImageData(X,Y,w,h), px = img.data;
  // la arena se desmorona: las orillas no quedan perfectas
  const at = (i,j) => { const n = j*w+i; return deep[n]*(.78+.44*noise(i/d*.45,j/d*.6+30))-rim[n]*.55; };
  for(let j=1;j<h-1;j++) for(let i=1;i<w-1;i++){
    const n = j*w+i, dx = (at(i+1,j)-at(i-1,j))*d, dy = (at(i,j+1)-at(i,j-1))*d;
    const l = Math.max(.42,Math.min(1.5, 1-(dx*.35+dy*.95)*.62-deep[n]*.2)), wet = deep[n]*.12;
    px[n*4] *= l*(1-wet); px[n*4+1] *= l*(1-wet*.6); px[n*4+2] *= l;
  }
  q.putImageData(img,X,Y);
  const st = document.documentElement.style; [['--kx',x0],['--kb',2],['--kw',bw],['--kh',bh]].forEach(([k,v]) => st.setProperty(k,v+'px'));
}

// cada adorno usa unidades propias, con su base en (0,0); la arena le tapa el pie
function place(x, y, scale, half, draw){
  const rx = half*scale, ry = Math.min(rx*.16, bedH*.16);
  c.save(); c.translate(x,y); c.scale(scale,scale); draw(); c.restore();
  c.save(); c.beginPath(); c.moveTo(x-rx*1.15,H);          // borra el pie: queda hundido en la arena
  for(let i=0;i<=80;i++){
    const u = i/40-1, X = x+u*rx*1.15;
    c.lineTo(X, y + 6*scale - (noise(X*.018+x,3)*11 + noise(X*.07,x)*3 - 4)*scale*(1-u*u) + u*u*3*scale);
  }
  c.lineTo(x+rx*1.15,H); c.clip();
  c.clearRect(0,0,W,H); c.restore();
  if(draw === castle) cutGate();
  c.save(); c.globalCompositeOperation = 'destination-over'; c.translate(x,y); c.scale(1, ry/rx);          // sombra detrás
  const sh = c.createRadialGradient(0,0,rx*.3,0,0,rx*1.2);
  sh.addColorStop(0,'#020f1ccc'); sh.addColorStop(1,'#020f1c00');
  c.fillStyle = sh; c.fillRect(-rx*1.2,-rx*1.2,rx*2.4,rx*2.4); c.restore();
}

let lemonSpot = {x:0, y:0, rx:1, ry:1};      // zona donde se le puede dar clic
function decor(){
  // en pantallas angostas los adornos se escalonan en profundidad
  const tall = W < H, ground = v => H - bedH*(1-v);
  const cs = Math.min(W*(tall?.62:.3)/273, H*.52/240), ys = Math.min(W*(tall?.88:.465)/380, H*.52/182);
  place(W*(tall?.34:.18), ground(.42), cs, 135, castle);
  c.save(); c.globalCompositeOperation = 'destination-out'; c.drawImage(gateMask,...gateBox()); c.restore();   // hueco: la puerta se dibuja detrás
  place(W*(tall?.53:.745), ground(tall?.72:.62), ys, 190, () => { c.rotate(-.06); yamato(); });
  const ls = Math.min(W/780, H/800, 1.3);
  lemonSpot = {x:W*(tall?.8:.435), y:ground(tall?.88:.84)-24*ls, rx:Math.max(28,50*ls), ry:Math.max(26,40*ls)};
  place(W*(tall?.8:.435), ground(tall?.88:.84), ls, 40, () => { c.translate(0,-18); c.rotate(.28); lemon(); });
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
function drawCaustics(){
  const q = glow.getContext('2d'), w = glow.width, h = glow.height;
  q.globalCompositeOperation = 'copy';
  const wave = (sx, dx, dy) => {
    const p = q.createPattern(caustic,'repeat');
    p.setTransform(new DOMMatrix([sx,0,0,sx*.36,dx,dy])); q.fillStyle = p; q.fillRect(0,0,w,h);
    q.globalCompositeOperation = 'destination-in';
  };
  wave(.62, t*7, t*2); wave(.8, -t*6, Math.sin(t*.3)*8);
  const g = q.createLinearGradient(0,0,0,h);
  g.addColorStop(.12,'#0000'); g.addColorStop(.6,'#000'); q.fillStyle = g; q.fillRect(0,0,w,h);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3;
  c.drawImage(glow,0,H-bedH,W,bedH); c.restore();
}

// ---------- agua ----------
let sea, ceil;
function paintSea(){                         // color, resplandor y montes lejanos (fijo)
  const d = Math.min(devicePixelRatio||1, Math.sqrt(2e6/(W*H)));
  sea = layer(W*d,H*d); ceil = layer(W/2,H*.13);
  const q = sea.getContext('2d'), w = sea.width, h = sea.height, img = q.createImageData(w,h), px = img.data;
  const stops = [[0,86,190,218],[.1,38,150,194],[.35,16,106,156],[.7,9,72,116],[1,15,70,100],[1.4,15,66,92]];
  const hor = (H-bedH*.86)/H, rows = [];
  for(let j=0;j<h;j++){ const v = j/h/hor; let i = 0; while(i<4 && stops[i+1][0]<v) i++;
    const a = stops[i], b = stops[i+1], u = Math.min(1,(v-a[0])/(b[0]-a[0])); rows.push([1,2,3].map(n => a[n]+(b[n]-a[n])*u)); }
  const S = 1000/Math.max(700,Math.min(W,H*2));
  for(let i=0;i<w;i++){
    const x = i/d*S, X = i/w;
    // tres cordilleras submarinas, cada una más perdida en la bruma
    const ridge = [[.0022,.3,11,.1],[.0035,.21,47,.2],[.006,.12,83,.34]].map(([f,a,o,k]) =>
      [hor - a*Math.pow(noise(x*f+o,o),1.7) - .035*noise(x*f*6,o+9) - .012*noise(x*f*22,o+20), k]);
    const side = 1-.34*Math.pow(Math.abs(X-.42)/.58,2.2);
    for(let j=0;j<h;j++){
      const y = j/h, o = (j*w+i)*4, murk = noise(x*.004+y*2,y*5+30)*.6+noise(x*.011,y*11+60)*.4-.5;
      const glow = Math.exp(-(((X-.42)/.34)**2+((y+.08)/.42)**2));
      let l = side*(1+murk*.13), dark = 0;
      for(const [top,k] of ridge) if(y > top-.004){
        const e = Math.min(1,(y-top+.004)*160), fall = Math.max(.25, 1-(y-top)*3.2);
        const tex = noise(x*.03+k*90,y*46)*.5+noise(x*.09,y*110)*.5;
        dark = dark*(1-e) + e*k*fall*(.75+tex*.5);
      }
      l *= 1-dark; const grain = (Math.random()-.5)*2.6;   // grano: evita las bandas del degradado
      px[o] = rows[j][0]*l+glow*62+grain; px[o+1] = rows[j][1]*l+glow*52+grain; px[o+2] = rows[j][2]*l+glow*34+grain; px[o+3] = 255;
    }
  }
  q.putImageData(img,0,0);
}
// haz de luz difuso que se abre al bajar
const beam = (() => {
  const w = 128, h = 256, k = layer(w,h), q = k.getContext('2d'), img = q.createImageData(w,h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const v = y/h, u = (x/w-.5)*2/(.32+.68*v), o = (y*w+x)*4;
    const a = Math.max(0,1-u*u); img.data[o]=190; img.data[o+1]=236; img.data[o+2]=255;
    img.data[o+3] = 255*a*a*(.75+.25*Math.cos(u*9))*Math.pow(1-v,1.35)*Math.min(1,v*14);
  }
  q.putImageData(img,0,0); return k;
})();
const shafts = Array.from({length:11}, (_,i) => ({x:(i+.5)/11, w:.05+Math.random()*.1, p:Math.random()*6, s:.13+Math.random()*.2, l:.7+Math.random()*.5}));
function drawShafts(){
  c.save(); c.globalCompositeOperation = 'lighter';
  for(const b of shafts){
    const x = b.x + Math.sin(t*b.s*.6+b.p)*.03;
    c.globalAlpha = Math.max(0, .13+.12*Math.sin(t*b.s*2+b.p)+.05*Math.sin(t*.9+b.p*3));
    c.save(); c.translate(W*(.42+(x-.42)*1.05), -H*.03); c.rotate(-(x-.42)*.75+.1);
    const w = b.w*Math.max(W,H*.8)*1.7; c.drawImage(beam,-w/2,0,w,H*1.05*b.l); c.restore();
  }
  c.restore();
}
// la superficie vista desde abajo: olas en perspectiva
const ripple = layer(256,256);
function drawSurface(){
  const r = ripple.getContext('2d'), wave = (x,y) => {
    const p = r.createPattern(caustic,'repeat'); p.setTransform(new DOMMatrix([1,0,0,1,x,y])); r.fillStyle = p; r.fillRect(0,0,256,256); };
  r.globalCompositeOperation = 'copy'; wave(t*9,t*5);
  r.globalCompositeOperation = 'destination-in'; wave(-t*7+90,t*3+60);
  const q = ceil.getContext('2d'), w = ceil.width, h = ceil.height, p = q.createPattern(ripple,'repeat');
  q.clearRect(0,0,w,h);
  for(let i=0;i<h;i++){
    const v = i/h, near = 1.12-v, s = near*1.9;
    p.setTransform(new DOMMatrix([s,0,0,1,w*.42,i-78/near])); q.globalAlpha = Math.pow(1-v,1.7);
    q.fillStyle = p; q.fillRect(0,i,w,1);
  }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.imageSmoothingQuality = 'high';
  c.drawImage(ceil,0,0,W,H*.26); c.restore();
}
// partículas en suspensión y un cardumen a lo lejos
const motes = Array.from({length:130}, () => ({x:Math.random(), y:Math.random(), z:.3+Math.random()*.7, p:Math.random()*7}));
const school = Array.from({length:34}, () => ({x:(Math.random()+Math.random()-1)*.12, y:(Math.random()+Math.random()-1)*.055, s:.7+Math.random()*.5, p:Math.random()*7}));
function drawLife(dt){
  const k = Math.min(W,H*1.6), cx = ((t*.011+.45)%1.5-.25)*W, cy = H*(.3+Math.sin(t*.13)*.05);
  c.fillStyle = '#0a3f638c';
  for(const f of school){
    const x = cx+f.x*k+Math.sin(t*.5+f.p)*k*.008, y = cy+f.y*k*1.4+Math.sin(t*.7+f.p*2)*k*.005+Math.sin(t*.35+f.x*22)*k*.01;
    const L = k*.0075*f.s, b = Math.sin(t*8+f.p)*L*.18;
    c.beginPath(); c.moveTo(x+L,y); c.quadraticCurveTo(x,y-L*.55,x-L*.8,y+b*.4); c.lineTo(x-L*1.35,y-L*.38+b); c.lineTo(x-L*1.2,y+b);
    c.lineTo(x-L*1.35,y+L*.38+b); c.lineTo(x-L*.8,y+b*.4); c.quadraticCurveTo(x,y+L*.55,x+L,y); c.fill();
  }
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
