// Preparación rápida: deja listos los programas gráficos sin congelar la página

// los programas gráficos se mandan a preparar todos juntos y en segundo plano; hacerlo uno por uno congelaba la página la primera vez.
// se recorre la escena en seco para saber cuáles hacen falta, se espera a que estén, y luego three.js recibe los ya listos
async function warm(){
  const g = bg.getContext(), par = g.getExtension('KHR_parallel_shader_compile'); if(!par) return;
  const o = n => Object.getPrototypeOf(g)[n].bind(g), text = new Map(), parts = new Map(), done = new Map(), twin = new Map(), hook = {};
  const key = p => (parts.get(p)||[]).map(s => text.get(s)).join('//'), set = (n,f) => { hook[n] = 1; g[n] = f; }, source = o('shaderSource'), attach = o('attachShader'), build = o('compileShader'), link = o('linkProgram'), ask = o('getProgramParameter');
  set('shaderSource',(s,x) => { text.set(s,x); source(s,x); }); set('attachShader',(p,s) => { parts.set(p,[...(parts.get(p)||[]),s]); attach(p,s); });
  set('linkProgram',p => { link(p); done.set(key(p),p); }); set('getProgramParameter',(p,n) => n === g.LINK_STATUS ? true : 0); set('getProgramInfoLog',() => ''); set('getShaderInfoLog',() => ''); set('deleteProgram',() => {}); set('deleteShader',() => {});
  const tmp = new THREE.Scene(), geo = new THREE.PlaneGeometry(2,2); for(const m of [seaBake,sandBake,objBake,raysMat,soft,bright,grade,over]) tmp.add(new THREE.Mesh(geo,m));
  const used = new Set(); for(const sc of [tmp,castleScene,barcoScene,occScene,world,scene]){ bg.compile(sc,flat); sc.traverse(m => m.material && used.add(m.material)); } used.forEach(m => m.dispose());
  // de aquí en adelante, si piden un programa que ya está, se entrega ese
  set('compileShader',() => {}); set('linkProgram',p => { const q = done.get(key(p)); if(q) twin.set(p,q); else { for(const s of parts.get(p)) build(s); link(p); } });
  for(const n of ['getProgramParameter','getProgramInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','useProgram']){ const f = o(n); set(n,(p,...a) => f(twin.get(p)||p,...a)); } delete g.getShaderInfoLog; delete g.deleteShader; const kill = o('deleteProgram'); set('deleteProgram',p => { if(!twin.has(p)) kill(p); });
  warm.info = {total:done.size, twin}; const end = performance.now()+30000;
  while([...done.values()].some(p => !ask(p,par.COMPLETION_STATUS_KHR)) && performance.now() < end) await tick(30);
}
