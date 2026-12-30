// El castillo

const rgb = (r,g,b) => `rgb(${r|0},${g|0},${b|0})`, rand = (a,b) => a + Math.random()*(b-a);
let lights;   // ventanas encendidas: se pintan al final para que no se ensucien
// visto desde abajo, las hiladas de una torre redonda se curvan hacia arriba
const bend = (y,r) => (y+30)*.022*Math.min(1.3,r/13);
const lit = a => .34 + .74*Math.max(0, Math.cos(a+.55));

// sillares uno por uno; redondo = torre, plano = muro
function masonry(cx,r,y0,y1,round,batter=0,ch=4){
  const n = Math.max(1,Math.round((y1-y0)/ch)), h = (y1-y0)/n, R = round ? Math.PI/2 : r;
  for(let j=0;j<n;j++){
    const y = y0+j*h, rad = r + batter*Math.pow((j+1)/n,5), b = round ? bend(y,r) : 0;
    const X = a => cx + (round ? Math.sin(a)*rad : a*rad/r), Y = a => y + (round ? Math.cos(a)*b : 0);
    c.beginPath(); for(let i=-8;i<=8;i++) c.lineTo(X(R*i/8),Y(R*i/8)-.1);
    for(let i=8;i>=-8;i--) c.lineTo(X(R*i/8),Y(R*i/8)+h+.2);
    c.fillStyle = '#2b3032'; c.fill();
    let a = -R - rand(0,5)/(round?r:1);
    while(a < R){
      const e = a + rand(4.2,8.6)/(round?r:1), p = Math.max(-R,a), q = Math.min(R,e), m = (p+q)/2; a = e;
      const x0 = X(p)+.18, x1 = X(q)-.18; if(x1-x0 < .25) continue;
      const v = (round ? lit(m) : .9)*rand(.8,1.12)*158, warm = rand(-5,9), t = Y(p)+.18, u = Y(q)+.18, k = h-.36;
      const g = c.createLinearGradient(0,t,0,t+k);
      g.addColorStop(0,rgb(v*1.1+warm,v*1.09,v*1.02-warm)); g.addColorStop(1,rgb(v*.84+warm,v*.84,v*.8-warm));
      c.fillStyle = g; c.beginPath(); c.moveTo(x0+.3,t); c.quadraticCurveTo(X(m),2*Y(m)+.36-(t+u)/2,x1-.3,u); c.lineTo(x1,u+.4);
      c.lineTo(x1-.15,u+k-rand(0,.3)); c.lineTo(x0+.15,t+k-rand(0,.3)); c.lineTo(x0,t+.4); c.fill();
      c.fillStyle = '#ffffff2b'; c.fillRect(x0+.3,Math.min(t,u)+.05,x1-x0-.6,.28);
      c.fillStyle = '#0000003a'; c.fillRect(x0+.2,Math.max(t,u)+k-.45,x1-x0-.4,.35);
    }
  }
}
// moldura corrida
function ledge(cx,r,y,h,round){
  const b = round ? bend(y,r) : 0;
  c.beginPath(); for(let i=-10;i<=10;i++){ const a=i/10*Math.PI/2; c.lineTo(cx+(round?Math.sin(a):i/10)*r, y+Math.cos(a)*b); }
  for(let i=10;i>=-10;i--){ const a=i/10*Math.PI/2; c.lineTo(cx+(round?Math.sin(a):i/10)*r, y+h+Math.cos(a)*b); }
  c.fillStyle = round ? grad(cx-r,0,cx+r,0,'#8f948f','#c3c6bd','#8a8f8b','#494f50') : grad(0,y,0,y+h,'#bfc2b9','#7c817d'); c.fill();
}
// galería volada sobre ménsulas
function gallery(cx,r,y,h){
  const b = bend(y,r);
  c.fillStyle = '#12181b99'; c.beginPath(); c.ellipse(cx,y+1,r,4.5,0,0,7); c.fill();
  for(let a=-1.45;a<=1.46;a+=.29){
    const x = cx+Math.sin(a)*(r+1.6), Y = y+Math.cos(a)*b, w = 1.9*Math.cos(a)+.4, v = lit(a)*165;
    path(`M${x-w/2} ${Y-.5}h${w}v2.6q${-w*.1} 2.4 ${-w/2} 3q${-w*.4} -.6 ${-w/2} -3Z`, rgb(v,v*.99,v*.93));
  }
  masonry(cx,r+2.6,y-h,y,true,0,3); ledge(cx,r+3.2,y-1,1.3,true); ledge(cx,r+3.2,y-h-1,1.4,true);
}
// techo de pizarra, teja por teja
function slate(cx,y,r,h){
  const n = Math.round(h/1.9), half = t => r*(.86*Math.pow(1-t,1.22)+.14*Math.pow(1-t,5));
  c.beginPath(); for(let i=0;i<=20;i++) c.lineTo(cx-half(i/20),y-h*i/20); for(let i=20;i>=0;i--) c.lineTo(cx+half(i/20),y-h*i/20);
  c.fillStyle = '#18232d'; c.fill();
  for(let j=0;j<n;j++){
    const t = j/n, w = half(t), w2 = half((j+1.25)/n>1?1:(j+1.25)/n), b = bend(y,r)*w/r, y0 = y-h*t, y1 = y-h*Math.min(1,(j+1.25)/n);
    const st = Math.min(.8, 2.1/Math.max(w,.8));
    for(let a=-Math.PI/2-(j%2)*st/2;a<Math.PI/2;a+=st){
      const p = Math.max(-1.571,a), q = Math.min(1.571,a+st), m = (p+q)/2; if(q<=p) continue;
      const v = lit(m)*rand(.78,1.16), o = Math.cos(m)*b, xa = cx+Math.sin(p)*w, xb = cx+Math.sin(q)*w;
      c.beginPath(); c.moveTo(cx+Math.sin(p)*w2,y1+o); c.lineTo(xa+.08,y0+o-.5);
      c.quadraticCurveTo((xa+xb)/2,y0+o+.8,xb-.08,y0+o-.5); c.lineTo(cx+Math.sin(q)*w2,y1+o);
      c.fillStyle = rgb(80*v,112*v,146*v); c.fill(); c.strokeStyle = '#0a121999'; c.lineWidth = .16; c.stroke();
    }
  }
  // remate dorado y banderín
  const T = y-h; line(`M${cx} ${T+2}V${T-13}`,'#a98b45',.8);
  for(const [d,s] of [[0,1.7],[-3.4,1.1],[-13,.8]]){ c.beginPath(); c.arc(cx,T+d,s,0,7);
    const g = c.createRadialGradient(cx-s*.4,T+d-s*.4,.1,cx,T+d,s); g.addColorStop(0,'#ffeeb0'); g.addColorStop(1,'#8a6a24'); c.fillStyle = g; c.fill(); }
  path(`M${cx+.4} ${T-12}q4-1.6 7 .3t7 .2l-3.4 2 2.6 2.3q-4 1.2-7-.4t-6.2.3Z`, grad(cx,0,cx+14,0,'#a83a3a','#6e2230','#93303a'));
}
const gothic = (x,y,w,h) => `M${x} ${y+h}V${y+w*.85}Q${x} ${y+w*.25} ${x+w/2} ${y}Q${x+w} ${y+w*.25} ${x+w} ${y+w*.85}V${y+h}Z`;
function win(cx,y,w,h,on=true){
  const x = cx-w/2;
  path(gothic(x-1.3,y-1.7,w+2.6,h+2.2),'#3a4041'); path(gothic(x-1.1,y-1.5,w+2.2,h+1.8), grad(x-1,0,x+w+1,0,'#cfd1c7','#8b908c'));
  for(let j=2;j<h;j+=2.4) box(x-1.1,y+j,w+2.2,.22,'#30363855');
  path(gothic(x,y,w,h),'#0c1319'); box(x-1.9,y+h,w+3.8,1.2,'#b9bcb2'); box(x-1.9,y+h+1.2,w+3.8,.6,'#14191b88');
  if(on) lights.push([x,y,w,h]);
}
function slit(x,y){ box(x-1.1,y-.6,2.2,9.2,'#a9ada5'); box(x-.45,y,.9,8,'#0b1116'); box(x-1.7,y+3,3.4,.9,'#0b1116'); }
function merlons(x0,x1,y,step=9.4){
  const n = Math.round((x1-x0-5.4)/step), s = (x1-x0-5.4)/n;
  for(let i=0;i<=n;i++){ const x = x0+2.7+i*s; masonry(x,2.7,y-7,y,false,0,3.4); box(x-3.2,y-8,6.4,1.3,'#c1c4ba'); box(x-3.2,y-6.8,6.4,.4,'#14191b77'); box(x-.3,y-5,.6,3,'#0b1116'); }
}
// torre redonda completa
function roundTower(cx,r,top,roof,wins,base=0){
  masonry(cx,r,top,base,true,base===0?3:0);
  for(const f of [.36,.7]) ledge(cx,r+.7,top+(base-top)*f,1.3,true);
  gallery(cx,r,top,6.5);
  for(let a=-1.1;a<1.2;a+=.55) box(cx+Math.sin(a)*(r+2.6)-.4,top-5+Math.cos(a)*bend(top,r),.8,2.8,'#0b1116');
  slate(cx,top-7,r+4.4,roof);
  for(const y of wins) win(cx,y,r*.4,r*.95);
}
function rock(x,y,w,h){
  const n = 11, p = Array.from({length:n+1},(_,i) => { const a = Math.PI*(1+i/n), k = rand(.82,1.08); return [x+Math.cos(a)*w*k, y+Math.sin(a)*h*k]; });
  c.beginPath(); p.forEach(v => c.lineTo(...v)); c.lineTo(x+w,y+16); c.lineTo(x-w,y+16); c.closePath();
  c.fillStyle = grad(x-w*.5,y-h,x+w*.5,y+4,'#a3a79c','#6f766f','#343c3b'); c.fill();
  c.save(); c.clip();
  for(let i=0;i<n;i++){ const m = [x+rand(-.35,.35)*w, y-h*rand(.2,.6)];
    c.beginPath(); c.moveTo(...p[i]); c.lineTo(...p[i+1]); c.lineTo(...m); c.fillStyle = i<n*.55 ? `rgba(255,255,240,${rand(.02,.17)})` : `rgba(0,8,12,${rand(.05,.3)})`; c.fill(); }
  for(let i=0;i<4;i++) line(`M${x+rand(-.6,.6)*w} ${y-h*rand(.3,.8)}l${rand(-3,3)} ${rand(2,5)}l${rand(-3,3)} ${rand(2,6)}`,'#10181a77',.3);
  c.restore();
}
function kelp(x,y,h){                        // hoja larga con cintas
  const s = rand(-1,1), at = t => x + Math.sin(t*5+s*3)*h*.07*t + s*h*.12*t;
  for(let i=1;i<15;i++){
    const t = i/15, d = i%2?1:-1, X = at(t), Y = y-h*t, L = h*.17*(1.1-t*.5);
    path(`M${X} ${Y}q${d*L*.5} ${-L*.55} ${d*L} ${-L*.75}q${-d*L*.25} ${L*.7} ${-d*L} ${L*.75}Z`, grad(X,Y,X+d*L,Y-L*.7,'#2c5a35',i%3?'#5c8f45':'#86a04c'));
  }
  c.beginPath(); for(let t=0;t<=1;t+=.05) c.lineTo(at(t),y-h*t); c.strokeStyle = '#3d6b3a'; c.lineWidth = .9; c.stroke();
}
function coral(x,y,len,a,w,col){             // coral ramificado
  const X = x+Math.cos(a)*len, Y = y+Math.sin(a)*len;
  c.lineCap = 'round'; line(`M${x} ${y}L${X} ${Y}`,col,w); line(`M${x-w*.2} ${y}L${X-w*.2} ${Y}`,'#ffffff30',w*.3); c.lineCap = 'butt';
  if(len > 1.4) for(const d of [-.45,.4]) coral(X,Y,len*rand(.66,.82),a+d+rand(-.15,.15),w*.72,col);
}

function drawCastle(){
  // fondo: torre del homenaje y torres altas
  roundTower(-43,10.5,-146,46,[-134,-106,-80]);
  roundTower(43,9.5,-124,42,[-112,-86]);
  masonry(0,32,-112,-40,false); ledge(0,33,-90,1.5); ledge(0,33.4,-113,1.8); merlons(-33,33,-112);
  for(const x of [-30,30]){ masonry(x,2.6,-104,-40,false); path(`M${x-3.2}-104h6.4l-3.2-5Z`,'#b9bcb2'); }
  for(const x of [-21,21]) win(x,-106,4.4,9.5);
  // bruma: lo de atrás se ve un poco más azul
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#17507344'; c.fillRect(-150,-260,300,280); c.restore();
  roundTower(0,12.5,-166,54,[-153,-126,-99],-50);

  // muralla con contrafuertes
  masonry(0,97,-57,2,false,2); ledge(0,98,-42,1.5); 
  for(let x=-90;x<=90;x+=5) path(`M${x-1.2}-57h2.4v2.6l-1.2 1.8-1.2-1.8Z`,'#a7aba3');
  ledge(0,98,-58.6,1.9); merlons(-84,-28,-58); merlons(28,84,-58);
  for(const x of [-60,60]){ masonry(x,3.6,-48,2,false,1.5); path(`M${x-4.2}-47.5L${x}-54L${x+4.2}-47.5Z`,'#b9bcb2'); }
  for(const x of [-74,-46,46,74]) slit(x,-34);
  for(const x of [-74,-46,46,74]) { box(x-.2,-16,.5,5,'#1a2124'); }

  // puerta: arco con dovelas, rastrillo y dos torreones
  masonry(0,19,-64,2,false); ledge(0,20,-65,1.8); merlons(-19,19,-64,8);
  path(gothic(-15,-43,30,46),'#24292b');
  for(let i=0;i<=16;i++){                                                    // dovelas
    const u = i/8-1, s = Math.sign(u)||1, t = 1-Math.abs(u), x = s*13.6*(1-t*t), y = -15-25.5*(2*t-t*t)*.98;
    c.save(); c.translate(x,y+1); c.rotate(u*1.45); const v = rand(160,196); box(-1.5,-3.4,3,4.6,rgb(v,v*.98,v*.9)); box(-1.5,-3.4,3,.4,'#ffffff44'); c.restore();
  }
  for(let y=-14;y<2;y+=4) for(const x of [-15,12.2]){ const v = rand(150,190); box(x,y,2.8,3.7,rgb(v,v*.98,v*.9)); }
  path(gothic(-12,-38,24,40), grad(0,-38,0,2,'#05090c','#101a20'));
  path('M-4.6-57H4.6V-51.6Q4-47.6 0-46Q-4-47.6-4.6-51.6Z','#d4b45c'); path('M-3.8-56.3H3.8V-51.6Q3.2-48.4 0-47Q-3.2-48.4-3.8-51.6Z',grad(-4,0,4,0,'#2f5f86','#1a3a58'));
  path('M-2.6-50.6Q0-53.6 2.6-50.6Q0-48.6-2.6-50.6ZM2.2-50.6l1.4-1.2v2.4Z','#ecd48a');    // escudo con un pez
  for(const x of [-23.5,23.5]){ masonry(x,7,-72,2,true,1.6); ledge(x,7.6,-44,1.3,true); gallery(x,7,-72,5);
    for(const o of [-7.4,-2.6,2.6,7.4]) { masonry(x+o,1.7,-84,-77.6,false,0,3); box(x+o-2,-84.8,4,1.1,'#c1c4ba'); } slit(x,-64); win(x,-36,3.4,8); }

  // torres de las esquinas
  roundTower(-98,14.5,-96,40,[-82,-54,-27]); roundTower(99,13.5,-82,37,[-69,-42]);

  // rocas, algas y corales al pie
  for(const [x,h] of [[-129,46],[-121,64],[121,50],[130,34]]) kelp(x,4,h);
  for(const [x,y,w,h] of [[-118,4,18,16],[-92,6,17,12],[-70,7,14,9],[-50,8,13,8],[48,8,13,8],[68,7,15,11],[92,6,17,13],[119,4,19,18],[-131,9,9,8],[133,9,8,8],[-34,9,9,5],[33,9,9,5]]) rock(x,y,w,h);
  for(const [x,y,s,k] of [[-80,2,4.2,'#c2566a'],[-108,-6,3.6,'#d98a4a'],[80,1,4.2,'#d98a4a'],[108,-7,4,'#b4528c'],[-58,4,2.8,'#b4528c'],[57,4,3,'#c2566a']])
    for(const a of [-2,-1.57,-1.1]) coral(x,y,s,a,1.5,k);
  for(const [x,h] of [[-104,30],[-86,18],[74,16],[104,28],[-64,13]]) kelp(x,6,h);
}
// rastrillo de la puerta: va aparte para que pueda subir
function drawBars(){
  for(let x=-10;x<=10;x+=4){ line(`M${x}-40V-2`,'#5b4a3c',1.1); line(`M${x-.25}-40V-2`,'#a08a70',.3); path(`M${x-.8}-2h1.6l-.8 3Z`,'#6b594a'); }
  for(let y=-34;y<-3;y+=4.6){ line(`M-12 ${y}H12`,'#54443a',.95); line(`M-12 ${y-.25}H12`,'#96806a',.25);
    for(let x=-10;x<=10;x+=4){ c.beginPath(); c.arc(x,y,.75,0,7); c.fillStyle = '#8c755d'; c.fill(); } }
}
// alta resolución + musgo, humedad y grietas, igual que el barco
function castle(){
  const m = c.getTransform(), d = devicePixelRatio || 1;
  castleM = new DOMMatrix([m.a/d,m.b/d,m.c/d,m.d/d,m.e/d,m.f/d]);
  weathered(drawCastle,-152,-250,304,268,c);
  bars = weathered(drawBars,-13,-41,26,44);
}
function weathered(draw,X0,Y0,w,h,out){
  const m = c.getTransform();
  const res = Math.min(Math.hypot(m.a,m.b)*1.25, Math.sqrt(2.6e6/(w*h)));
  const k = layer(w*res,h*res), main = c; lights = [];
  c = k.getContext('2d', {willReadFrequently:true}); c.scale(res,res); c.translate(-X0,-Y0); draw(); c = main;
  const q = k.getContext('2d'), img = q.getImageData(0,0,k.width,k.height), px = img.data;
  for(let j=0;j<k.height;j++) for(let i=0;i<k.width;i++){
    const o = (j*k.width+i)*4; if(px[o+3] < 8) continue;
    const x = X0+i/res, y = Y0+j/res;
    const blot = noise(x*.07+20,y*.08)*.6 + noise(x*.3,y*.3+40)*.4, fine = noise(x*2.2,y*2.2), run = noise(x*.8+5,y*.05)*.6 + noise(x*2.4,y*.1)*.4;
    let l = .8 + blot*.34 + (fine-.5)*.2 + (Math.random()-.5)*.09;
    l -= Math.max(0, run-.56)*1.1;                                           // humedad que escurre
    if(Math.abs(noise(x*.12+90,y*.12+7)+noise(x*.6,y*.6)*.25-.62) < .006) l *= .55;   // grietas
    const low = Math.max(0, Math.min(1,(y+95)/95));
    const moss = Math.min(.62, Math.max(0, blot*.65+fine*.35-.6+low*.17)*2.6);
    const alga = [84,104,56], sea = [22,80,114], lum = .4+px[o+1]/210;
    for(let n=0;n<3;n++){ let v = px[o+n]*l; v += (alga[n]*lum-v)*moss; v += (sea[n]-v)*.1; px[o+n] = v; }
  }
  q.putImageData(img,0,0);
  // luz cálida en las ventanas
  for(const [x,y,a,b] of lights){
    const cx = x+a/2, cy = y+b/2, p = new Path2D(gothic(x,y,a,b)), g = q.createRadialGradient(cx,cy+b*.15,0,cx,cy,b*.8);
    g.addColorStop(0,'#fff0b4'); g.addColorStop(.5,'#f6bf56'); g.addColorStop(1,'#b8702a'); q.fillStyle = g; q.fill(p);
    q.save(); q.clip(p); q.strokeStyle = '#3a2a1c'; q.lineWidth = .45; q.beginPath(); q.moveTo(cx,y); q.lineTo(cx,y+b);
    for(let v=y+a;v<y+b;v+=2.6){ q.moveTo(x,v); q.lineTo(x+a,v); } q.stroke(); q.restore();
    const s = q.createRadialGradient(cx,cy,0,cx,cy,b*1.5); s.addColorStop(0,'#ffb84a4d'); s.addColorStop(1,'#ffb84a00');
    q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = s; q.fillRect(cx-b*1.5,cy-b*1.5,b*3,b*3); q.restore();
  }
  if(out){ out.imageSmoothingQuality = 'high'; out.drawImage(k,X0,Y0,w,h); }
  return k;
}
