// Menú de todas las páginas. Lo que cambies aquí cambia en todas.

const PAGINAS = [            // nombre, carpeta
  ['Home',        ''],
  ['Atunes',      'Atunes/'],
  ['Patos',       'Patos/'],
  ['FightKnight', 'FightKnight/'],
];
const PROGRAMAS = [          // nombre, enlace
  ['TranslateScreen', 'https://github.com/Kronoku/TranslateScreen'],
];
const ASTRAL = 'https://astralkhaos.github.io/';

// dirección de una carpeta del sitio, sin importar desde qué página se pida
const RAIZ = new URL('../../', document.currentScript.src);
function ruta(carpeta){
  const u = new URL(carpeta, RAIZ);
  if(u.protocol === 'file:') u.pathname += 'index.html';   // para poder abrirlo con doble clic en la compu
  return u.href;
}

(() => {
  const enlace = (texto, href) => Object.assign(document.createElement('a'), {textContent:texto, href});
  const aqui = location.href.split(/[?#]/)[0].replace(/index\.html$/, '');

  const menu = document.createElement('details'); menu.id = 'menu';
  menu.innerHTML = '<summary aria-label="Abrir menú"><span></span><span></span><span></span></summary><nav></nav>';
  const nav = menu.querySelector('nav');
  for(const [nombre, carpeta] of PAGINAS){
    const a = enlace(nombre, ruta(carpeta));
    if(new URL(carpeta, RAIZ).href === aqui) a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  const sub = document.createElement('details');
  sub.append(Object.assign(document.createElement('summary'), {textContent:'Programas'}), ...PROGRAMAS.map(p => enlace(...p)));
  nav.append(sub);
  document.body.append(menu);

  const piezas = [menu];
  if(document.currentScript.dataset.astral !== 'no'){
    const k = enlace('Astral Khaos', ASTRAL); k.id = 'khaos'; document.body.append(k); piezas.push(k);
  }
  // que los clics del menú no activen cosas de la página
  for(const p of piezas) p.addEventListener('click', e => e.stopPropagation());
  // se cierra al tocar afuera o con Esc
  addEventListener('pointerdown', e => { if(!menu.contains(e.target)) menu.open = false; });
  addEventListener('keydown', e => { if(e.key === 'Escape') menu.open = false; });
})();
