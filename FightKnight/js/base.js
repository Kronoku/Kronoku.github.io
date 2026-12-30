// Lienzos, medidas y ayudas

const cv = document.querySelector('canvas'), main = cv.getContext('2d');
const act = document.createElement('canvas'), c = act.getContext('2d');              // aquí se pintan las espadas; de aquí salen el reflejo y el brillo
const blurA = document.createElement('canvas'), blurB = document.createElement('canvas');
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const {sin, cos, abs, min, max, hypot, exp, PI} = Math, TAU = PI*2, RAD = PI/180;
const lim = (v,a=0,b=1) => max(a,min(b,v)), mez = (a,b,u) => a+(b-a)*u, azar = (a,b) => a+Math.random()*(b-a);
let W, H, D, U, CX, CY, PISO;                                                         // U: largo de una hoja en píxeles
function medir(){
  D = min(devicePixelRatio||1, 2); W = innerWidth; H = innerHeight;
  for(const k of [cv,act]){ k.width = W*D; k.height = H*D; }
  blurA.width = max(1,W/5|0); blurA.height = max(1,H/5|0); blurB.width = max(1,W/18|0); blurB.height = max(1,H/18|0);
  U = min(W*.255, H*.40); CX = W/2; CY = H*.43; PISO = .92;
}
addEventListener('resize', medir); medir();
