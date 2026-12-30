// Coreografía: en qué momento y en qué lugar va cada golpe

// Cada espada se describe desde su propio lado, mirando a la derecha; la rival va en espejo.
// Una clave: [t, x, y, ángulo de la hoja, tipo de movimiento]. Ángulo 0 = al frente, -90 = hacia arriba.
const FIN = 8.6, YO = [], EL = [], GOLPES = [];
const suave = {entra:u => u*u*u, sale:u => 1-(1-u)**3, va:u => u*u*(3-2*u)};
function clave(K,t,x,y,g,tipo='va',vuelta=0){                                         // toma el giro más corto desde la clave anterior
  if(K.length){ const a = K[K.length-1][3]; g += Math.round((a-g)/360)*360+vuelta*360; } K.push([t,x,y,g,tipo]);
}
function choque(t,x,y,a,b,fuerza=1,s=.6,tipo='entra'){                                // las hojas se cruzan justo en (x,y)
  clave(YO,t, x-s*cos(a*RAD), y-s*sin(a*RAD), a, tipo); clave(EL,t, -x-s*cos(b*RAD), y-s*sin(b*RAD), b, tipo);
  if(fuerza) GOLPES.push({t,x,y,fuerza});
}
const los2 = (t,a,b,tipo,va=0,vb=va) => { clave(YO,t,...a,tipo,va); clave(EL,t,...(b||a),tipo,vb); };
los2(0,   [-1.02,.45,-58]);
los2(.55, [-.98,-.02,-158],[-.92,.46,-72]);
choque(.82, .02,-.14, -26,-66, .8);                                                   // tajo desde arriba
los2(1.02,[-.95,.08,-72],[-.95,.33,-96],'sale');
los2(1.24,[-.9,.0,-40],[-.92,.36,132]);
choque(1.5, -.02,.26, 52,14, .8);                                                     // barrido bajo
los2(1.67,[-.82,0,-20],[-.86,.28,-34],'sale');
choque(1.9, .03,-.32, -52,-24, .6);                                                   // tres rápidos
los2(2.03,[-.76,.18,-102],[-.76,0,-82],'sale');
choque(2.2, -.04,.0, -6,-60, .6);
los2(2.33,[-.72,.24,58],[-.76,.08,-112],'sale');
choque(2.52, .02,.1, -40,8, .9);
los2(3.15,[-1.28,.22,-152],null,'sale',-1);                                           // salto atrás con giro
los2(3.5, [-1.36,.1,-168]);
choque(3.82, 0,-.12, -42,-42, 1.5, .58);                                              // hojas trabadas
choque(4.25, .06,-.09, -37,-47, 0,.58,'va'); choque(4.65, -.06,-.14, -48,-37, 0,.58,'va'); choque(5.0, .02,-.1, -40,-44, 0,.58,'va');
choque(5.2, 0,-.12, -43,-43, 2.4, .56,'va');                                          // estalla
los2(5.8, [-1.42,-.12,-128],null,'sale',-1);
los2(6.35,[-1.0,.42,166]);
los2(6.75,[-1.12,.44,174]);
choque(7.0, 0,.08, -12,-34, 2, .6);                                                   // se cruzan de lado a lado
los2(7.28,[1.16,.36,40],[1.1,.3,52],'sale');
los2(7.95,[1.22,.4,48],[1.18,.34,60]);
los2(FIN, [1.02,.45,238]);
const TRABA = [3.82,5.2];

function pose(K,t){
  t = lim(t,0,FIN); let i = 0; while(i < K.length-2 && K[i+1][0] <= t) i++;
  const a = K[i], b = K[i+1], u = suave[b[4]](lim((t-a[0])/(b[0]-a[0])));
  return [mez(a[1],b[1],u), mez(a[2],b[2],u), mez(a[3],b[3],u)*RAD];
}
// al terminar quedan del lado contrario, así que en la siguiente vuelta cambian los papeles
let ronda = 0;
function lugar(n,t){
  const izq = (n+ronda)%2 === 0; let [x,y,g] = pose(izq?YO:EL,t);
  y += sin(reloj*1.7+n*2)*.012;
  if(t > TRABA[0] && t < TRABA[1]){ const k = (t-TRABA[0])/(TRABA[1]-TRABA[0])*(calma?0:1); x += sin(reloj*83+n)*.006*k; y += cos(reloj*97+n)*.006*k; }
  return izq ? [x,y,g] : [-x,y,PI-g];
}
