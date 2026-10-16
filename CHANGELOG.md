# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versionado según [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Trece librerías propias en Proyectos (tesela, rotulo, telar, biombo,
  scroll-edges, cartela, tamiz, teodolito, zootropo, panal, traza, alzado y
  alebrije), cada una con su ícono en la tarjeta y en la previsualización.
- Enlaces a la demo y al código en el detalle de proyecto, con íconos de tesela
  renderizados en tiempo de build.

### Changed

- La tipografía de títulos pasa de Space Grotesk a Rotulo, instalada desde npm.
- `index.astro` se divide en componentes por panel, datos en `src/data/`,
  estilos por sección en `src/styles/escena/` y el script en módulos de
  `src/scripts/escena/`, sin cambios visibles.
- El campo de partículas se divide en `src/scripts/campo/` (orquestador, color,
  bordes y partículas) y el afinador en `src/dev/afinador/`, con su hoja de
  estilos en un archivo CSS, sin cambios visibles.

### Fixed

- El build de Cloudflare fallaba al prerenderizar con el adaptador
  `@astrojs/cloudflare` que se inyectaba solo. `wrangler.jsonc` publica el
  sitio como archivos estáticos sin adaptador.

## [0.1.0] - 2026-08-25

### Added

- Sitio base con Astro 7, TypeScript en modo `strict` y Tailwind CSS 4.
- Navegación direccional: el nombre viaja hacia el borde del gesto y ancla ahí,
  liberando el espacio donde entra cada sección. Funciona con rueda, trackpad,
  arrastre y flechas del teclado.
- Cuatro secciones: Proyectos, Stack tecnológico, Trayectoria y Quién soy.
- Mosaico de 83 tecnologías a sangre completa, con 76 logotipos oficiales de
  Simple Icons incrustados en tiempo de build y siglas para las 7 restantes.
- Marcado de categoría al tocar una tecnología, con contorno continuo alrededor
  del grupo y atenuación del resto.
- Detalle de tecnología: al seleccionarla, el bloque de título crece una fila y
  muestra los proyectos donde se usó.
- Detalle de proyecto: la tarjeta elegida toma la pantalla con previsualización,
  título, descripción y tecnologías; el resto pasa a un carrusel inferior.
- Navegación cruzada entre tecnologías y proyectos en ambos sentidos.
- Transición por desenfoque: el nombre se difumina y reaparece enfocándose en su
  posición final, sin desplazamiento visible.
- Tipografías autohospedadas Space Grotesk e Inter, sin peticiones a terceros.
- Favicon con la letra E, adaptable a modo claro y oscuro, e imagen Open Graph.
- Sitemap y `robots.txt` apuntando a `eavp.win`.

### Fixed

- El modo claro nunca se aplicaba: Tailwind 4 aplana un `@theme` anidado dentro
  de una media query, y los valores oscuros sobrescribían a los claros.
- El clic sobre el nombre no respondía porque `setPointerCapture` redirigía el
  evento al contenedor.
- El trackpad navegaba en sentido contrario al arrastre por un desajuste de
  signos entre `deltaY` y el vector del gesto.
- Los bloques fijos se desalineaban de la retícula al desplazarse.
- Las tarjetas ocultas bajo el nombre anclado en la retícula de proyectos.

### Security

- Ningún dato personal en el HTML publicado: el correo de contacto queda como
  marcador de posición hasta configurar reenvío en el propio dominio.
