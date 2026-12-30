// ---------- LOGO DE KRONOKU, dibujado por código ----------
// Todo está en un lienzo imaginario de 1000 x 1000. El agua queda en y = 704.
const PI = Math.PI, TAU = PI*2, NARANJA = '#fc5e03', CELESTE = '#03adfc';
const {sin, cos, abs, min, max, hypot, exp} = Math;
const K = .88, AGUA = 704.2, GIRO = .24;             // escala interior, línea del agua, inclinación de la katana
const ANILLO = {a:441, b:88, g:-.325}, MUNDO = {x:-318, y:162.7, r:53};
const lim = (v,a,b) => max(a, min(b, v));
const gris = v => { v = Math.round(v*255); return `rgb(${v},${v},${v})`; };
const serie = (n,f) => Array.from({length:n+1}, (_,i) => f(i/n, i));
const curva = (xs,ys) => x => { let i = 0; while(i < xs.length-2 && x > xs[i+1]) i++; return ys[i] + (ys[i+1]-ys[i])*lim((x-xs[i])/(xs[i+1]-xs[i]),0,1); };
const enElipse = ({a,b,g},t) => [a*cos(t)*cos(g)-b*sin(t)*sin(g), a*cos(t)*sin(g)+b*sin(t)*cos(g)];

function figura(g, pts, color){ g.fillStyle = color || '#fff'; g.beginPath(); for(const p of pts) g.lineTo(p[0],p[1]); g.closePath(); g.fill(); }
function normales(p){
  return p.map((_,i) => { const a = p[max(0,i-1)], b = p[min(p.length-1,i+1)], l = hypot(b[0]-a[0],b[1]-a[1]) || 1; return [-(b[1]-a[1])/l, (b[0]-a[0])/l]; });
}
// trazo cuyo grosor cambia a lo largo del camino
function trazo(g, p, grosor, color){
  const n = normales(p), w = p.map((_,i) => grosor(i/(p.length-1))/2);
  figura(g, [...p.map((q,i) => [q[0]+n[i][0]*w[i], q[1]+n[i][1]*w[i]]), ...p.map((q,i) => [q[0]-n[i][0]*w[i], q[1]-n[i][1]*w[i]]).reverse()], color);
}
// trazo que además cambia de brillo poco a poco
function trazoVivo(g, p, grosor, brillo){
  const n = normales(p), m = p.length-1;
  for(let i=0;i<m;i++){
    const j = min(i+2,m), a = grosor(i/m)/2, b = grosor(j/m)/2;
    figura(g, [[p[i][0]+n[i][0]*a,p[i][1]+n[i][1]*a],[p[j][0]+n[j][0]*b,p[j][1]+n[j][1]*b],[p[j][0]-n[j][0]*b,p[j][1]-n[j][1]*b],[p[i][0]-n[i][0]*a,p[i][1]-n[i][1]*a]], gris(brillo(i/m)));
  }
}
// trazo que nace y se apaga poco a poco
function trazoLuz(g, p, grosor, fuerza){
  const n = normales(p), m = p.length-1;
  for(let i=0;i<m;i++){ const a = grosor(i/m)/2, b = grosor((i+1)/m)/2, j = i+1;
    figura(g, [[p[i][0]+n[i][0]*a,p[i][1]+n[i][1]*a],[p[j][0]+n[j][0]*b,p[j][1]+n[j][1]*b],[p[j][0]-n[j][0]*b,p[j][1]-n[j][1]*b],[p[i][0]-n[i][0]*a,p[i][1]-n[i][1]*a]], `rgba(255,255,255,${min(1,fuerza((i+.5)/m))})`); }
}
function disco(g,x,y,r,color){ g.fillStyle = color || '#fff'; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
function hoja(g,x,y,s,giro,color,a,ancho=.42){
  g.save(); g.translate(x,y); g.rotate(giro); g.globalAlpha *= a; g.fillStyle = color; g.beginPath(); g.moveTo(0,-s);
  g.bezierCurveTo(s*(ancho*1.5+.18),-s*.35, s*(ancho*1.2+.18),s*.5, 0,s); g.bezierCurveTo(s*(.18-ancho*1.1),s*.45, s*(.18-ancho*1.4),-s*.3, 0,-s); g.fill(); g.restore();
}
function borrar(g,fn){ g.save(); g.globalCompositeOperation = 'destination-out'; fn(); g.restore(); }

// La katana: [v = a lo largo del filo, o = hacia los lados]. Punta en el agua, mango arriba
const CURVA = 1500, ANCHO = 1.12;                    // curva: más alto = más recta · ancho: grosor de la hoja
const filo = (v,o) => { const t = v/CURVA; return [-70-CURVA+(CURVA+o)*cos(t), (CURVA+o)*sin(t)]; };
const GUARDA = -206, POMO = -372;
// la punta queda justo donde la hoja toca el agua
const PUNTA = (() => { let v = 200; while(v < 330){ const [a,b] = filo(v,0); if(a*sin(GIRO)+b*cos(GIRO) > (AGUA-500)/K+3) break; v++; } return v; })();
const ENTRA = (([a,b]) => 500+K*(a*cos(GIRO)-b*sin(GIRO)))(filo(PUNTA-3,0));
const media = v => (6.1+1.5*(PUNTA-v)/(PUNTA-GUARDA))*ANCHO;                                   // medio ancho de la hoja
const orilla = v => { const k = lim((PUNTA-v)/34,0,1); return media(v)*(1-2*(1-k)**1.9); };    // el lado que corta, redondeado hacia la punta

// remolino de luz acostado dentro del anillo, girando alrededor de la katana
const GIROS = (() => {
  let n = 77; const az = (a=0,b=1) => { n = (n*16807)%2147483647; return a+(b-a)*(n/2147483647); }; for(let i=0;i<9;i++) az();
  const L = [];
  for(let i=0;i<62;i++){
    const s = .13+.76*az()**1.1, medio = az()<.68 ? az(-1.1,1.1) : az(0,TAU), largo = az(.8,2.1), ancho = az()<.2 ? az(4,8) : az(1,3.2);
    const lado = .30+.70*(.5+.5*cos(medio)), f = az(.35,1)*lado*(1.12-s)*.8;
    // las vueltas chicas rodean la katana; las grandes se acercan a la forma del anillo
    L.push({f, ancho:ancho*(.6+.6*s), p:serie(60, u => { const t = medio+(u-.5)*largo, q = s*(1.03-.06*u), g = ANILLO.g, x = ANILLO.a*.97*q*cos(t), y = ANILLO.b*.97*q*sin(t); return [-77*(1-q)+x*cos(g)-y*sin(g), 23*(1-q)+x*sin(g)+y*cos(g)]; })});
  }
  return L;
})();

// pétalos: x, y, tamaño, giro, brillo, color
const HOJAS = [[228,-96,12.3,-1.35,.74,'#fff'],[-187,104,16.5,.25,.97,'#fff'],[294,174,19.1,.65,1,CELESTE],[-218,-229,16.1,.93,1,NARANJA],[-329,-101,13.5,-.28,.81,'#fff'],[92,-264,9.9,.54,.61,'#fff']];

// pedazos del anillo roto, repartidos sobre el tramo que se quiebra
const ROTO = [-.8,1.46];
const ASTILLAS = (() => {
  const t = serie(1200, u => ROTO[1]+(ROTO[0]-ROTO[1])*u), p = t.map(v => enElipse(ANILLO,v)), n = normales(p), s = [0];
  for(let i=1;i<p.length;i++) s.push(s[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const total = s[s.length-1];
  const en = (d,o) => { let a = 0, b = s.length-1; d = lim(d,0,total); while(b-a>1){ const m = (a+b)>>1; s[m]<=d ? a = m : b = m; } return [p[a][0]-n[a][0]*o, p[a][1]-n[a][1]*o]; };
  const luz = d => { const k = .5+.5*sin(ROTO[1]+(ROTO[0]-ROTO[1])*d/total); return .62+.38*k*k*(3-2*k); };
  const largos = [92,64,70,50,56,40,34,30,26,28,34,44,52,70], suma = largos.reduce((a,b) => a+b);
  const lado = [0,-3.2,4.4,-4.6,4.2,-5,5.5,-3.5,6,-4.5,4.5,-3,2,0], grueso = [3.4,5,6,6,5.4,5.6,5.2,5,4.8,4.6,4.2,3.6,3,2.5], fin = largos.length-1;
  const r = []; let d = 0;
  largos.forEach((l,i) => {
    const a = d, b = d += l/suma*total, c = min(15,(b-a)*.36), h = grueso[i]/2*(i%3 ? 1 : -1), o = lado[i];
    const A = [i ? a+2.3+c : a-1, i<fin ? b-2.3+c*.25 : b+1], Z = [i ? a+2.3-c*.25 : a-1, i<fin ? b-2.3-c : b+1];
    r.push({pts:[...serie(14,u => en(A[0]+(A[1]-A[0])*u,o+h)), ...serie(14,u => en(Z[0]+(Z[1]-Z[0])*u,o-h)).reverse()], luz:luz((a+b)/2), mueve:i && i<fin ? 1.3 : 0});
  });
  for(const [u,o,l,z] of [[.2,14,14,3.2],[.33,-16,12,3],[.45,15,12,3],[.53,-15,9,2.6],[.6,17,11,3],[.66,-13,8,2.4],[.74,15,9,2.4],[.49,27,7,2],[.63,29,6,1.8],[.4,-28,6,1.8]]){
    const e = u*total; r.push({pts:[en(e-l/2,o),en(e+l*.12,o+z/2),en(e+l/2,o),en(e-l*.12,o-z/2)], luz:luz(e)*.92, mueve:3});
  }
  return r;
})();

let capas = null;                     // partes quietas, ya pintadas; se rehacen al cambiar el tamaño
function lienzo(px){ const l = document.createElement('canvas'); l.width = l.height = px; return l; }
function prepararLogo(px){
  const e = px/1000, tmp = lienzo(px), tg = tmp.getContext('2d');
  const centro = (g,k) => g.setTransform(e*k,0,0,e*k,px/2,px/2);
  // pinta algo con su resplandor; brillos = [desenfoque, fuerza]
  function pon(g, k, fn, brillos = [], girar = 0, soloLuz = false){
    tg.setTransform(1,0,0,1,0,0); tg.globalAlpha = 1; tg.clearRect(0,0,px,px); centro(tg,k); if(girar) tg.rotate(girar); tg.save(); fn(tg); tg.restore();
    g.save(); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation = 'lighter'; g.shadowOffsetX = px*2;
    for(const [d,f] of brillos) for(let q=f; q>.01; q-=1){ g.shadowBlur = d*2*e; g.shadowColor = `rgba(255,255,255,${min(1,q)})`; g.drawImage(tmp,-px*2,0); }
    g.restore();
    if(!soloLuz){ g.save(); g.setTransform(1,0,0,1,0,0); g.drawImage(tmp,0,0); g.restore(); }
  }
  // luz difusa, más alta que ancha
  function halo(g, x, y, rx, ry, f, p, girar = 0){
    g.save(); centro(g,K); g.rotate(girar); g.translate(x,y); g.scale(rx,ry); g.globalCompositeOperation = 'lighter';
    const d = g.createRadialGradient(0,0,0,0,0,3); for(let i=0;i<=16;i++) d.addColorStop(i/16, `rgba(255,255,255,${i<16 ? f*exp(-((i/16*3)**p)) : 0})`);
    g.fillStyle = d; g.fillRect(-3,-3,6,6); g.restore();
  }
  const escena = lienzo(px), g = escena.getContext('2d'), aros = lienzo(px), h = aros.getContext('2d');

  // remolino: solo su resplandor, sin orillas duras
  for(const tanda of [0,1]) pon(g, K, c => GIROS.forEach((h,i) => { if(i%2 === tanda)
    trazoLuz(c, h.p, u => h.ancho*sin(u*PI)**1.2+.05, u => h.f*sin(u*PI)**1.3); }), [[.9,.75],[3.5,.6],[12,.55],[34,.4]], 0, true);

  // el anillo: un solo trazo que pasa por detrás y por delante de la katana
  const anillo = (c,t0,t1) => { let tramo = []; const pinta = () => { if(tramo.length > 2){ const T = tramo, m = T.length-1, k = u => { const q = .5+.5*sin(T[Math.round(u*m)]); return q*q*(3-2*q); };
      trazoVivo(c, T.map(t => enElipse(ANILLO,t)), u => 2.3+1.1*k(u), u => .58+.42*k(u)); } tramo = []; };
    for(let i=0;i<=420;i++){ const t = t0+(t1-t0)*i/420, q = t > PI ? t-TAU : t; if(q > ROTO[0]+.012 && q < ROTO[1]-.012) pinta(); else tramo.push(t); } pinta(); };
  pon(g, K, c => anillo(c, PI-.01, TAU+.01), [[6,.42]]);

  // la hoja: oscura por dentro, con las orillas encendidas
  const lado = (v0,v1,fn) => serie(260, u => { const v = v0+(v1-v0)*u; return filo(v, fn(v)); });
  const claro = (c,v0,v1,...p) => { const d = c.createLinearGradient(...filo(v0,0),...filo(v1,0)); for(const [o,l,a=1] of p) d.addColorStop(o,`rgba(${l*255|0},${l*255|0},${l*255|0},${a})`); return d; };
  g.save(); centro(g,K); g.rotate(GIRO); borrar(g, () => figura(g, [...lado(POMO,PUNTA,v => 8.5), ...lado(PUNTA,POMO,v => -8.5)])); g.restore();
  pon(g, K, c => {
    figura(c, [...lado(GUARDA,PUNTA,orilla), ...lado(PUNTA,GUARDA,v => min(orilla(v)-1, media(v)*.42))], claro(c,GUARDA,PUNTA,[0,.86],[.42,1],[1,.92]));
    trazo(c, lado(GUARDA,PUNTA-6,v => -media(v)+.8), () => 1.7, '#bdbdbd');
  }, [[5,.45],[16,.35]], GIRO);
  // guarda: un arito como la órbita del mundo
  const [gx,gy] = filo(GUARDA,0), ga = GUARDA/CURVA;
  g.save(); centro(g,K); g.rotate(GIRO); g.translate(gx,gy); g.rotate(ga); g.scale(1,.24); borrar(g, () => disco(g,0,0,33)); g.restore();
  pon(g, K, c => { c.translate(gx,gy); c.rotate(ga); trazo(c, serie(120,u => [29*cos(u*TAU), 6.6*sin(u*TAU)]), u => 2.2+1.6*(.5+.5*sin(u*TAU)));
    c.globalAlpha = .9; c.scale(1,.24); disco(c,0,0,11*ANCHO); }, [[6,.5]], GIRO);
  // mango: luz que se pierde hacia arriba
  const m0 = GUARDA-9, alto = POMO-30, mango = v => 6.4*ANCHO*max(0,(v-alto)/(m0-alto))**.6;
  pon(g, K, c => figura(c, [...lado(m0,alto,mango), ...lado(alto,m0,v => -mango(v))], claro(c,m0,alto,[0,1],[.45,1,.6],[1,1,0])), [[6,.34]], GIRO);
  halo(g,-70,0,10,30,.22,1.7,GIRO); halo(g,-70,0,34,100,.15,1.5,GIRO); halo(g,-70,0,100,150,.055,1.5,GIRO);

  g.save(); centro(g,K); borrar(g, () => trazo(g, serie(200, u => enElipse(ANILLO,u*PI)), u => 11.4*min(1,sin(u*PI)*3))); g.restore();
  pon(g, K, c => anillo(c,0,PI), [[6,.42]]);
  pon(g, K, c => { for(const a of ASTILLAS) figura(c, a.pts, gris(a.luz)); }, [[6,.38]], 0, true);

  // el mundo
  const {x,y,r} = MUNDO;
  g.save(); centro(g,K); borrar(g, () => disco(g,x,y,r+7)); g.restore();
  pon(g, K, c => trazo(c, serie(200, u => [x+r*cos(u*TAU), y+r*sin(u*TAU)]), u => 1.7*(.75+.75*(.5+.5*cos(u*TAU-3.7))**2)), [[9,.5],[26,.3]]);
  // dentro del mundo: una luna con su borde de luz y una estrella
  pon(g, K, c => disco(c,x,y,16.2), [[1.6,.55],[5,.6],[12,.35]]);
  g.save(); centro(g,K); borrar(g, () => disco(g,x+1.7,y-1.7,15.2)); g.restore();
  pon(g, K, c => { c.translate(x,y); const p = [[0,-11.5],[6,0],[0,11.5],[-6,0]]; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(...p[0]);
    for(let i=0;i<4;i++){ const a = p[i], b = p[(i+1)%4]; c.bezierCurveTo(a[0]*.12,a[1]*.12,b[0]*.12,b[1]*.12,...b); } c.fill(); }, [[2,.6]]);

  // círculos de fuera, con el tajo de lado a lado
  const TAJO = {466:[[246,-397],[-268,383]], 411:[[-230,340]]};
  pon(h, 1, c => { for(const [R,t0,t1,w] of [[411,-.75,2.75,4.4],[411,3.25,4.9,4.4],[466,1.9,5.6,2.9]]){
    const m = 1400, ps = serie(m, u => { const t = t0+(t1-t0)*u; let s = 1e9;
      for(const [a,b] of TAJO[R]){ const q = ((((t-Math.atan2(b,a)+PI)%TAU)+TAU)%TAU-PI)*R; if(abs(q) < abs(s)) s = q; }
      return {t, s, w:(w*sin(u*PI)**.6+.15)/2, r:R-Math.sign(s)*2*exp(-abs(s)/34)}; });
    let ini = 0;
    for(let i=1;i<=m+1;i++) if(i > m || (ps[i].s > 0) !== (ps[i-1].s > 0)){
      const lejos = i <= m && abs(ps[i-1].s) > 5, k = ps.slice(ini, lejos ? i+1 : i), pos = k[0].s > 0, de = (q,sg) => [(q.r+sg*q.w)*cos(q.t),(q.r+sg*q.w)*sin(q.t)];
      const A = k.filter(q => abs(q.s) > (pos ? 27 : 10)).map(q => de(q,1)), Z = k.filter(q => abs(q.s) > (pos ? 10 : 27)).map(q => de(q,-1));
      if(A.length && Z.length) figura(c, [...A,...Z.reverse()]); ini = i;
    } } }, [[6,.4]]);
  const vivo = lienzo(px);
  return {px, e, escena, aros, vivo};
}

// se llama en cada cuadro: x,y = esquina, L = tamaño, t = segundos
function dibujarLogo(c, x, y, L, t){
  const {px, e, escena, aros, vivo} = capas, g = vivo.getContext('2d');
  g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.clearRect(0,0,px,px); g.drawImage(escena,0,0);
  g.setTransform(e*K,0,0,e*K,px/2,px/2);
  // astillas del anillo, flotando apenas
  ASTILLAS.forEach((a,i) => { g.save(); g.translate(sin(t*.7+i*1.9)*a.mueve, cos(t*.6+i*2.3)*a.mueve); figura(g,a.pts,gris(a.luz)); g.restore(); });
  HOJAS.forEach(([a,b,s,r,l,col],i) => hoja(g, a+sin(t*.5+i*2)*3, b+cos(t*.4+i)*4, s, r+sin(t*.6+i*1.7)*.12, col, l));
  // aros del mundo, girando
  g.save(); g.translate(MUNDO.x,MUNDO.y); g.rotate(-.3);
  for(const [r,a,b,w,vel,pa,pr,col] of [[30.9,.6,4.6,1.9,.22,.45,2.1,NARANJA],[38.3,3.5,7.6,1.45,-.15,7.75,1.5,CELESTE],[45.5,5.2,8.9,1.05,.1,5.1,1.3,'#fff']]){
    const G = t*vel; trazo(g, serie(48, u => { const q = a+(b-a)*u+G; return [r*cos(q), r*.96*sin(q)]; }), u => w*sin(u*PI)**.6+.12); disco(g, r*cos(pa+G), r*.96*sin(pa+G), pr, col);
  }
  g.restore();

  const k = L/1000;
  c.save(); c.translate(x,y); c.drawImage(vivo, 0,0,px,AGUA*e, 0,0,L,AGUA*k);   // solo lo que está sobre el agua
  // reflejo en el agua, solo dentro del círculo
  c.save(); c.beginPath(); c.arc(500*k,500*k,408*k,0,TAU); c.clip();
  for(let d=0; d<154; d+=2){
    const sy = AGUA-(d+2)/.62, f = .6*(1-d/155)**1.1*(.72+.28*sin(d*.95+t*2)); c.globalAlpha = max(0,f);
    c.save(); c.translate(sin(d*.42+.6*sin(d*.13)+t*1.4)*(.8+d*.045)*k, (AGUA+d+2)*k); c.scale(1,-1); c.drawImage(vivo, 0, sy*e, px, 2/.62*e, 0, 0, L, 2.2*k); c.restore();
  }
  // ondas que nacen donde el filo toca el agua
  c.globalAlpha = 1; c.beginPath(); c.rect(0,(AGUA-.8)*k,L,L); c.clip(); c.translate(ENTRA*k,(AGUA+3)*k); c.scale(k,k);
  for(let i=0;i<5;i++){ const u = (i/5+t*.045)%1, r = 18+360*u**1.15; c.globalAlpha = .95*(1-u)**.9*min(1,u*9);
    trazo(c, serie(80, q => { const n = -.05+(PI+.1)*q; return [r*cos(n), r*.24*sin(n)+u*9]; }), q => (3.3-2.3*u)*sin(q*PI)**.6+.15); }
  c.globalAlpha = 1;
  [[58,12.5,12.3,1.25,.95],[134,30,10.6,1.75,.8]].forEach(([a,b,s,r,l],i) => hoja(c, a+sin(t*.5+i)*2, b+sin(t*1.1+i*2)*1.2, s, r+sin(t*.7+i)*.06, '#fff', l, .36));
  c.restore();
  c.drawImage(aros,0,0,L,L); c.restore();
}
