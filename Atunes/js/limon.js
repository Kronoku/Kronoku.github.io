// El limón

// limón: sólido de revolución iluminado píxel a píxel, con poros en relieve
function lemon(){
  const m = c.getTransform(), res = Math.max(4, Math.hypot(m.a,m.b)*1.6), X0 = -50, Y0 = -54, w = 104, h = 86;
  const k = layer(w*res,h*res), q = k.getContext('2d'), img = q.createImageData(k.width,k.height), px = img.data;
  const cap = (x,o,a,r) => r*Math.sqrt(Math.max(0, 1-((x-o)/a)**2));
  const R = x => Math.cbrt(cap(x,0,36,25.5)**3 + cap(x,-35,9,8)**3 + cap(x,33,5.5,7)**3);
  // nervio central de la hoja
  const rib = t => [(1-t)**2*43+2*t*(1-t)*26-t*t*25, -10*(1-t)**2-2*t*(1-t)*46-t*t*33];
  const wide = t => 10.5*Math.pow(Math.sin(Math.PI*Math.pow(t,.85)),.85)*(1-t*.18);
  const shade = Array.from({length:26},(_,i) => [...rib(i/25).map((v,n) => v+(n?7:3)), wide(i/25)]);
  const L = [-.42,-.72,.55], Hv = [-.24,-.41,.88], cell = 2.3;
  for(let i=0;i<k.width;i++){
    const x = X0+i/res, r = R(x); if(r <= 0) continue;
    const dr = Math.max(-6, Math.min(6, (R(x+.12)-R(x-.12))/.24)), slant = Math.sqrt(1+dr*dr);
    for(let j=0;j<k.height;j++){
      const y = Y0+j/res, edge = (r-Math.abs(y))/slant*res+.5; if(edge <= 0) continue;
      const s = Math.max(-1,Math.min(1,y/r)), f = Math.asin(s), z = Math.cos(f), v = f*Math.min(r,25);
      // poros: hoyitos repartidos al azar por la piel
      let gx = (noise(x*.24+9,v*.24)-.5)*.34, gv = (noise(x*.24+70,v*.24+5)-.5)*.34, pit = 0;
      const a0 = Math.floor(x/cell), b0 = Math.floor(v/cell);
      for(let a=a0-1;a<=a0+1;a++) for(let b=b0-1;b<=b0+1;b++){
        const n1 = rnd[((b+90)&255)<<8|(a+90)&255], n2 = rnd[((b+190)&255)<<8|(a+30)&255];
        const dx = x-(a+.15+n1*.7)*cell, dv = v-(b+.15+n2*.7)*cell, sz = .5+n1*.35, e = Math.exp(-(dx*dx+dv*dv)/(sz*sz));
        gx += dx*e*.62; gv += dv*e*.62; pit += e;
      }
      let nx = -dr/slant-gx, ny = s/slant-gv*z, nz = z/slant+gv*s; const nn = Math.hypot(nx,ny,nz); nx/=nn; ny/=nn; nz/=nn;
      let dif = Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2]+.25)/1.25);
      let sp = Math.max(0,nx*Hv[0]+ny*Hv[1]+nz*Hv[2]); 
      let d = 99; for(const g of shade) d = Math.min(d, Math.hypot(x-g[0],y-g[1])-g[2]);
      const sun = .45+.55*Math.max(0,Math.min(1,(d+1.5)/5)); dif *= sun;
      const blot = noise(x*.13+3,v*.13)*.65+noise(x*.6,v*.6+30)*.35;
      const tip = Math.min(1, Math.max(0,(Math.abs(x+1)-25)/17)*.8+Math.max(0,blot-.62)*.9);
      const base = [268-tip*62, 200+blot*26-tip*14, 14+blot*30+tip*14];
      const spot = noise(x*1.1+60,v*1.1)*noise(x*.3,v*.3+80) > .66 ? .8 : 1;
      const o = (j*k.width+i)*4, rim = Math.pow(1-Math.max(0,nz),3), up = Math.max(0,-ny), down = Math.max(0,ny);
      const amb = [.38+down*.14, .33+up*.05+down*.08, .5+up*.2], hot = (Math.pow(sp,60)*150+Math.pow(sp,11)*52)*sun;
      const add = [4,22,34];
      for(let n=0;n<3;n++)
        px[o+n] = base[n]*spot*(1-Math.min(.15,pit*.11))*(amb[n]+dif*[.95,.9,.7][n]) + hot*[1,1,.86][n] + rim*add[n]*1.4;
      px[o+3] = 255*Math.min(1,edge);
    }
  }
  q.putImageData(img,0,0);
  const main = c; c = q; c.scale(res,res); c.translate(-X0,-Y0);
  // cáliz y tallo leñoso
  for(let i=0;i<6;i++){ c.save(); c.translate(36.5,-.5); c.scale(.6,1); c.rotate(i*Math.PI/3+.3);
    path('M-1.8 0Q-1.6-3.6 0-5.4Q1.6-3.6 1.8 0Z',grad(0,-5,0,0,'#8a9a4a','#4d5f2a')); c.restore(); }
  c.lineCap = 'round';
  line('M36.5-.5Q41-2.5 43.5-10.5','#3f3a1c',3.6); line('M36.4-.8Q40.6-2.8 43-10.6','#77793a',2.4); line('M36-1.4Q39.8-3.4 42.4-10.8','#b3b570',.7);
  c.lineCap = 'butt';
  for(let i=0;i<5;i++){ const t = i/5; box(37.5+t*5,-2.4-t*t*7,1.3,.3,'#33301a99'); }
  // hoja: malla fina; cada trozo se ilumina según sus nervaduras
  const N = 150, M = 30, at = (t,s) => { const [x,y] = rib(t), [a,b] = rib(t+.004), l = Math.hypot(a-x,b-y)||1;
    const wv = wide(t)*(1+.05*Math.sin(t*46)*Math.abs(s)); return [x-(b-y)/l*s*wv, y+(a-x)/l*s*wv + s*s*1.6]; };
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){
    const t = i/N, s = j/M*2-1, S = Math.abs(s+1/M), u = t*10-S*1.5, fr = u-Math.floor(u), side = s<0?-1:1;
    const vein = Math.exp(-(((fr-.5)/.07)**2))*(1-S*.55), swell = Math.sin(fr*Math.PI*2)*.13;
    const mid = Math.exp(-((S*wide(t)/.5)**2)), net = noise(t*150,s*24)-.5;
    let v = .8 + side*.13 + swell*(1-S*.4) + net*.16 - S*.16 + .22*Math.exp(-(((t-.42)/.2)**2)-(((s-.3)/.35)**2));
    const g = Math.max(vein*.5,mid*.85), aged = Math.max(0,S-.86)*3*noise(t*20,4);
    const col = [44+aged*120,118+aged*50,38].map((b,n) => b*v+([158,190,92][n]-b*v)*g);
    c.beginPath(); for(const p of [[t,s],[t+1.35/N,s],[t+1.35/N,s+2.6/M],[t,s+2.6/M]]) c.lineTo(...at(Math.min(.996,p[0]),Math.min(1,p[1])));
    c.fillStyle = rgb(...col); c.fill();
  }
  c.beginPath(); for(let i=0;i<=60;i++) c.lineTo(...at(i/60*.996,1)); c.strokeStyle = '#16351a99'; c.lineWidth = .4; c.stroke();
  c.beginPath(); for(let i=0;i<=60;i++) c.lineTo(...at(i/60*.996,-1)); c.strokeStyle = '#c9e29a66'; c.lineWidth = .3; c.stroke();
  // tinte del agua
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#17608212'; c.fillRect(X0,Y0,w,h);
  c = main; c.imageSmoothingQuality = 'high'; c.drawImage(k,X0,Y0,w,h);
}
