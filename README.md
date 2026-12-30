<p align="center">
  <a href="https://kronoku.github.io"><img src="comun/img/banner.png" alt="Kronoku: una katana de luz clavada en el agua, entre pétalos que caen" width="100%"></a>
</p>

<h3 align="center">Cosas random y código que hago</h3>

<p align="center">
  Un rincón negro con pétalos cayendo.<br>
  Aquí subo lo que se me ocurre: animaciones, experimentos y programas.
</p>

<p align="center">
  <a href="https://kronoku.github.io"><img src="https://img.shields.io/badge/Entrar_a_la_página-000000?style=for-the-badge" alt="Entrar a la página"></a>
  <a href="https://github.com/Kronoku/TranslateScreen"><img src="https://img.shields.io/badge/TranslateScreen-fc5e03?style=for-the-badge" alt="TranslateScreen"></a>
  <a href="https://astralkhaos.github.io/"><img src="https://img.shields.io/badge/Astral_Khaos-03adfc?style=for-the-badge" alt="Astral Khaos"></a>
</p>

---

### Qué hay por aquí

| Página | Qué es |
|:--|:--|
| **[Home](https://kronoku.github.io)** | Calma. La katana, el agua y los pétalos. |
| **[Atunes](https://kronoku.github.io/Atunes/)** | Una pecera con dos atunes, un acorazado hundido, un castillo y un limón. Sí, un limón. |
| **[Patos](https://kronoku.github.io/Patos/)** | Un pato de hule cargando algo. En construcción. |
| **FightKnight** | Dos espadas que no se llevan bien. No sale en el menú: hay que encontrar la entrada. |

### Programas

**[TranslateScreen](https://github.com/Kronoku/TranslateScreen)**: traductor de pantalla para Windows, gratis.

<details>
<summary><b>Pistas para la pecera</b> (spoilers)</summary>
<br>

- Toca el limón y espera a ver quién llega.
- El barco todavía tiene munición.
- La puerta del castillo se abre. Lo que hay detrás también se puede tocar.

</details>

<details>
<summary><b>Cómo está hecho</b></summary>
<br>

HTML, CSS y JavaScript, sin frameworks. El logo, los atunes, el castillo y las espadas se dibujan con código. Los animales de la pecera usan [Three.js](https://threejs.org).

```
index.html, css/, js/    Home
Atunes/                  la pecera
Patos/                   en construcción
FightKnight/             las espadas
comun/                   menú e imágenes que comparten todas las páginas
```

El menú sale de un solo archivo, `comun/js/menu.js`: una línea nueva ahí aparece en todas las páginas.

</details>

---

<p align="center"><sub>Hecho por <b>Kronoku</b> · el caos también tiene su orden</sub></p>
