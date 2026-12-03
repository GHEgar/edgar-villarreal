# Registro de cambios

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto se
adhiere al [Versionado Semántico](https://semver.org/lang/es/).

## [1.0.6] - 2026-12-03

### Cambiado

- Los videos de proyecto pueden tener un nombre de archivo propio (`video` en el proyecto) en lugar
  del nombre del proyecto; el video del visor de mapas pasa a `visor-de-mapas.webm`.

## [1.0.5] - 2026-12-03

### Cambiado

- Fichas de proyectos montadas al abrirse, con su video recargado al montarse. El DOM inicial baja de
  5 900 a 5 000 elementos.

## [1.0.4] - 2026-12-03

### Cambiado

- Ecosistema: de las nueve variantes del diagrama solo se monta la que corresponde a la pantalla; las
  demás esperan en `<template>` y se montan al cambiar de tamaño.
- Fichas de componentes del ecosistema montadas al abrirse. El DOM inicial baja de 11 600 a 5 900
  elementos.

## [1.0.3] - 2026-12-03

### Cambiado

- Video de proyecto recomprimido en VP9 a 960 px: de 1.8 MB a 0.7 MB. Los otros dos ya estaban
  optimizados y se quedan igual.

## [1.0.2] - 2026-12-03

### Cambiado

- Diálogos de novedades y de salida declarativos: `commandfor`/`command` y `closedby="any"`, con
  respaldo en JS solo donde el navegador no los soporta.
- Retardo de aparición de la isla con `sibling-index()` en lugar de una regla por posición.
- Arreglos con `toSorted()` y `toReversed()`, y listas vaciadas con `replaceChildren()`.
- CSS en línea en el HTML para quitar las hojas que bloqueaban el primer render.

### Corregido

- Esc cierra el diálogo abierto en lugar de mover la escena al inicio.
- Botón de versión: área táctil de 24 px y nombre accesible que incluye el texto visible.

## [1.0.1] - 2026-12-01

### Corregido

- Novedades: la lista del sitio incluye las versiones 0.24.0 y 1.0.0.

## [1.0.0] - 2026-11-30

### Agregado

- Repositorio público con licencia MIT para el código; el contenido personal queda con todos los
  derechos reservados.
- Primera versión estable.

## [0.24.0] - 2026-11-27

### Agregado

- Ecosistema: caso «Servicio nuevo, credencial nueva» en el panel de casos: la bóveda crea la
  credencial de base de un servicio nuevo, viaja cifrada por TLS y caduca sola.

## [0.23.1] - 2026-11-27

### Cambiado

- Inicio: la vitrina de proyectos vuelve a crecer de chica y gris a grande y a color con el scroll o
  el hover, con el nombre y el puesto pegados arriba y subiendo con ella; el texto de cada tarjeta
  conserva su tamaño y la descripción y las tecnologías aparecen al crecer.
- Inicio: la vitrina se mueve con scroll lateral y deslizamiento sin avanzar el parallax, y regresa
  a su estado chico al volver arriba.
- Celular: npm y PyPI comparten una fila en la actividad del inicio.
- Rol y puesto del perfil reordenados (IA agéntica antes de la geoespacial); el CV se regenera.

### Corregido

- Celular: el nombre ya no queda separado de la vitrina por un hueco al estar chica.

## [0.23.0] - 2026-11-24

### Agregado

- Celular: las hojas inferiores (Ecosistema, casos de uso, fichas de Proyectos y Trayectoria) se
  minimizan sin cerrarse; un toque las vuelve a abrir. Con un caso sonando, la hoja minimizada
  muestra el paso en curso y ese paso deja de ir arriba.
- Celular: los cuatro botones de sección del menú van en una píldora de vidrio con el color
  secundario; en Contacto el logo alterna con una flecha para volver arriba.
- Celular: la hoja de ajustes rotula cada botón (ícono a la izquierda): ver solo el fondo, el color
  de las partículas y la red que va pasando en el ciclo de redes.
- Transición en el menú mientras una sección termina de fijarse: el botón de la siguiente se va
  llenando (hexágono en celular, subrayado en escritorio) y dibuja su ícono en 3D mientras el
  actual se descolora y vuelve a 2D; al salir del inicio el menú se construye botón por botón.
- Proyectos: deslizar a los lados (dedo o trackpad) sobre una hilera la mueve 1:1 avanzando el
  mismo scroll del parallax, con inercia; la hilera contraria responde en su sentido.
- El nombre completo, el menú y el CV toman el color secundario de la tinta del polvo en turno y
  cambian juntos con la misma transición; la tinta sigue al polvo también en rotación automática.
- Las fichas de proyecto animan su imagen: video cuando lo hay y acercamiento lento si es fija.
- Sello discreto «En producción» abajo a la derecha de las tarjetas de Mapalab, Portalito,
  Imagescence y REPD público (en celular, «Prod» a la altura del título); al tocar la píldora de la
  ficha, un diálogo pregunta si abrir el sitio en otra pestaña o en esta; en sus fichas es una píldora como Demo y Código, con el favicon del
  sitio y enlace cuando hay dominio.
- CV como botón con texto sobre el color secundario; en la hoja de ajustes de celular va primero,
  sólido y en blanco.
- Celular: hojas, ajustes y redes con el vidrio de la píldora del menú (sin borde y más opaco). Con
  una hoja abierta, la hoja se pega a la píldora, que cuadra sus esquinas superiores y se une con
  curvas cóncavas. La hoja de ajustes tiene ancho fijo.
- Celular: al dar play a un caso de uso la hoja se minimiza sola, con repetir, pausa, expandir y
  cerrar alineados y el paso en curso a dos líneas fijas; la leyenda de pulsos vive dentro de la
  hoja expandida. Al salir de una sección se cierra su hoja.
- Viento: el cursor deja rastro de calor (también en WebGL, con la rejilla de calor como textura).
- Calles: el clic suelta un meteorito, una onda que corre una vez por todas las calles.

### Cambiado

- Celular: el escudo del WAF pasa a la caja de Borde y el diagrama sube para ocupar el espacio bajo
  el título.
- Colores secundarios de cada tinta sobrios y contrastados, de un tono distinto al de su polvo.
- Celular: se quitó el botón de volver arriba del pie; el logo del menú cumple esa función.
- El proyectil pasó de calles a ASCII, con su estela de polvo; ASCII ya no estalla al clic.
- Reposo entre secciones más corto (inicio 1,2 vistas, Trayectoria 1, Proyectos 1, resto 0,7).
- Celular: la píldora del menú cubre el alto del ícono elegido, tiene más vidrio y el logo ya no se
  marca como elegido; la hoja de ajustes no tiene sombra.
- Celular: en las hojas el título va primero, alineado con minimizar y cerrar, que miden lo mismo.
- Celular: lienzos de fondo a densidad 1,5 como máximo, sin desenfoque bajo el texto de las
  tarjetas y con las animaciones del ecosistema en pausa mientras se desplaza.
- El nombre del inicio escala con unidades de contenedor y el calendario se encoge con `scale`:
  ya no se mide el texto en cada cuadro.

### Corregido

- Celular: el inicio y los escenarios usan `dvh`; ya no queda un hueco bajo la vitrina al ocultarse
  la barra del navegador, y ese cambio de alto ya no reubica el scroll.
- Ecosistema: el latido y el envío de las puertas animaban `scale` y `translate` dentro del SVG y
  forzaban un layout por cuadro aun en reposo; ahora son opacidad y `stroke-dashoffset`.
- Casos de uso en celular: los pulsos viajan en una capa HTML encima del SVG, sin relayout del
  diagrama en cada cuadro.
- Lecturas de layout en cada evento de scroll (sección de contacto e inicio fuera de vista).
- El botón de cerrar se encimaba con pausa en la hoja de casos de uso.

## [0.22.1] - 2026-11-24

### Corregido

- Inicio: la animación por scroll ya no mueve el layout (CLS de 0,48 a 0 en escritorio y de 0,60 a 0
  en celular). La descripción se revela con `translate`, `opacity` y `clip-path`; las tarjetas de la
  vitrina tienen tamaño fijo y toman color en un solo paso.

## [0.22.0] - 2026-11-23

### Agregado

- Inicio: la descripción se abre con el scroll dentro de su caja (`scroll-edges`) y el puesto se
  retira al aparecer. Las tarjetas de proyectos empiezan chicas, en gris y solo con el nombre, y
  crecen a color con descripción y tecnologías con el scroll o el hover.
- Inicio: barras de contribuciones por mes sobre la cifra; con hover o clic se abren con meses,
  años y valores. Clic en un proyecto: baja a Proyectos, lo centra en su hilera y abre su ficha.
- Trayectoria: la descripción del puesto vigente se abre sola en un panel lateral con botón para
  cerrarlo; los años arrancan cuando el título llega a su lugar y el clic en un puesto los lleva a
  su periodo.
- Casos de uso: personajes fijos (atacante, guardia, agente de IA) que se encienden al actuar,
  el paso en curso junto al título, botón para reiniciar, ráfagas con contador y despliegue azul
  y verde al 10, 50 y 100 %.
- Videos de navegación en las tarjetas de dos proyectos; corren solos mientras están a la vista y
  las capturas fijas se acercan despacio.
- Fondos: el viento se mece y el clic suelta una ráfaga con calor; las curvas de nivel se elevan
  y calientan al clic o con el tabulador; calles dispara un proyectil con calor; ASCII estalla
  con polvo en una forma irregular al clic, sin rastro al pasar el cursor.
- Pie: colofón con enlaces (Astro, Rotulo Sans, tesela, OpenStreetMap, GitHub) y origen con
  bandera.
- Las acciones de la cabecera y de las secciones esquivan la cadena de la barra de progreso.

### Cambiado

- Margen único del viewport (`--orilla`) en todos los bordes y como separación de las tarjetas.
- Tarjetas de proyecto con una barra de vidrio esmerilado a todo lo ancho para nombre,
  descripción y tecnologías.
- Inicio: avatar más grande, una sola cifra, calendario de alto completo con la versión en una
  píldora y proyectos hasta el calendario; logo y menú aparecen en cuanto asoma Trayectoria.
- Proyectos: a todo lo ancho en dos hileras que corren en sentidos opuestos: arriba los que
  tienen captura (animados primero), abajo tarjetas con un patrón de sus tecnologías.
- Casos de uso: monitoreo recibe cada aviso por su enlace, la rotación de secretos se integra en
  «Credencial robada», color secundario para mensajes y personajes, y el fondo se pausa mientras
  corre un caso.
- Menú: íconos del mismo tamaño en plano y 3D; Proyectos usa tarjetas y cambia a constelación o
  pirámide según la vista.
- Celular: el inicio llena el alto, el nombre ocupa el ancho libre, la cifra va a la derecha y
  abre una hoja, el calendario respeta el carrusel, las acciones de Proyectos y Ecosistema quedan
  en la fila del título, menú de ajustes vertical, pie en una línea con «Volver arriba» en la
  esquina y firma con el fondo antes de la versión.
- Pie en escritorio: el colofón se alinea a la izquierda de su columna.

### Corregido

- Menú: el desplazamiento suave a una sección ya no se queda a medio camino si la inercia del
  trackpad o un cambio de altura lo interrumpe.
- Los paneles de descripción en celular quedaban recortados por el desplazamiento de la lámina.
- La rueda del mouse sobre la descripción del inicio ya no detiene el scroll de la página.
- El subrayado del puesto en Trayectoria ya no parpadea con el parallax.
- El pie ya no salta entero al pasar por las redes; solo se abre la red señalada.

## [0.21.0] - 2026-11-23

### Agregado

- Vista de tarjetas por defecto en Proyectos: captura, nombre, una línea y las tecnologías muy
  tenues, separadas en productos y librerías. Se recorre con el scroll.
- Botones sobre el título de Proyectos para ver la constelación o las tecnologías.
- Botón al inicio de los ajustes para ocultar el contenido y ver solo el fondo.
- Inicio con scroll: el avatar aparece arriba del nombre con un iris hexagonal, a la derecha entran
  cuatro cifras (contribuciones, librerías, productos y años) junto al calendario vertical, la vitrina
  avanza hacia la izquierda y la descripción se abre desde tres líneas hasta completa; después quedan
  dos vistas de reposo. La descripción también se abre con hover, clic o tap.
- Cada fondo tiene su distintivo: en curvas de nivel el cursor quieto deja una huella que se hunde y
  se recupera al moverse; en calles se dispara el proyectil; en ASCII el agujero negro de la
  permanencia.
- El viento se dibuja en GPU (WebGL2, instanciado) y fluye continuo; sin GPU se queda quieto.
- El botón de redes recorre lento los íconos de cada red y regresa al de compartir; se repite 10 s
  después de cada vuelta.
- Capturas verticales por proyecto en `src/assets/medios-movil/`: en celular se usan en lugar de la
  horizontal (por ahora solo Imagescence).

### Cambiado

- Acerca de deja de ser sección: su contenido vive en el inicio y el menú queda en Trayectoria,
  Proyectos, Ecosistema y Contacto.
- El inicio ya no muestra el logo ni el menú; ambos aparecen al llegar a Trayectoria. En la entrada
  la E se desvanece en el centro en lugar de viajar a la cabecera. Las redes
  viven en el botón de compartir de los ajustes.
- Trayectoria dura más en pantalla. El proyectil ya no es una letra: es un punto con estela.
- El fondo deja de abrir huecos para el logo y el menú mientras están ocultos.
- Tecnologías deja de ser sección: el mosaico es una vista de Proyectos y ya no se arma con el scroll.
- La constelación ya no se arma con el scroll.
- Trayectoria: los puestos ya no aparecen ni se acomodan; solo corren los años y se ilumina el puesto
  vigente.
- Se quita la banda de tecnologías del inicio y las capturas de la vitrina son más grandes y sin
  margen; en celular todas tienen la misma altura.
- En celular el menú empieza con la E del logo para volver al inicio y termina con los ajustes; en
  las secciones el título ocupa el lugar del logo. En el inicio los ajustes van en fila bajo el logo,
  con la versión y el nombre del fondo más tenues debajo del logo.
- En celular el ícono 3D de Contacto es el avatar recortado en el hexágono.
- En celular el ícono de Proyectos tiene margen dentro del hexágono.
- El menú ya no regresa al inicio al tocar de nuevo la sección activa.

### Eliminado

- Retrato ASCII del fondo y rastro de calor del cursor.
- Sección Acerca de (la ruta `/quien-soy` lleva al final del inicio) y avatar flotante.

## [0.20.0] - 2026-11-20

### Agregado

- Eventos anónimos, sin cookies: descarga del CV, correos, copiar, redes, proyectos, secciones
  vistas, idioma y tema. Un Worker los recibe en `/e` y los guarda en Workers Logs y Analytics Engine.

### Cambiado

- En celular las redes son un solo botón que abre la lista, como en escritorio; las tecnologías del
  inicio bajan a ocupar su lugar.
- En celular el menú inferior aparece al deslizar y suma Ecosistema y Contacto.
- En celular la descripción de Quién soy se escribe antes y más rápido, y el avatar queda junto al
  nombre, a su misma altura; el calendario se acorta.
- En celular cada ícono del menú es plano y, al seleccionarlo, se vuelve su versión isométrica dentro
  del hexágono. El nombre del fondo sale un momento por detrás del menú, justo arriba de él.
- En pantallas angostas el nombre del inicio abrevia el segundo nombre (Edgar A. Villarreal Padilla).
- En celular el retrato ASCII del inicio va debajo del logo.
- El colofón y el © del pie usan la tipografía rotulo.

### Corregido

- Hash del script del tema en la CSP: el navegador lo bloqueaba.

## [0.19.3] - 2026-11-20

### Corregido

- Cabeceras `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` y
  `Cross-Origin-Embedder-Policy` en todas las páginas.
- `/.well-known/security.txt` con el contacto para reportar vulnerabilidades.

## [0.19.2] - 2026-11-20

### Cambiado

- De Proyectos a Ecosistema ya no hay barra azul ni nodos que se encogen y aparecen: con el scroll,
  Proyectos se desliza a la izquierda y Ecosistema entra desde la derecha hasta verse completo.

### Eliminado

- La presentación animada de las avenidas del Ecosistema al entrar.

## [0.19.1] - 2026-11-20

### Cambiado

- El avatar de Quién soy mide lo mismo que el nombre y el resumen juntos y respeta los márgenes de
  la sección. Sube pegado al final de Stack, se queda abajo de la pantalla hasta que su lugar lo
  alcanza, lo acompaña y sale con la sección, sin transparencia; ya no viaja al pie.

### Corregido

- Los cuadros del calendario de contribuciones ya no esperan quietos en gris dentro de la pantalla:
  salen de fuera de la vista.

## [0.19.0] - 2026-11-20

### Agregado

- Retrato ASCII en el fondo ASCII del inicio, colgado de cabeza bajo las acciones del encabezado y
  tan ancho como ellas, con la rampa invertida en tema oscuro. Brilla como la tela, el cursor lo
  prende y lo apaga por bloques y un clic sobre él lleva a Quién soy.
- Avatar sin fondo que sube pegado a la orilla derecha con parallax, se asienta al ras del resumen
  en Quién soy y al seguir bajando se va al pie, junto a «Volver arriba» (oculto en celular).

### Cambiado

- Entrada más corta: se quitó la presentación del nombre completo y queda la E que vuela a su lugar,
  las otras iniciales y el menú; el sitio está listo en unos 3 s en vez de 6,4.

## [0.18.1] - 2026-11-20

### Cambiado

- Titular del CV y rol del perfil: «Software Engineer (Full-Stack) | Forward Deployed Engineer |
  Geospatial Platforms (PostGIS, GeoServer) | Agentic AI · MCP · LLM | React · TypeScript · Python ·
  FastAPI · Docker». El resumen abre con «Software Engineer and Forward Deployed Engineer».

## [0.18.0] - 2026-11-19

### Agregado

- Presentación en el inicio: nombre completo, rol «Software Engineer» («Ingeniero de Software» en
  español) y un resumen; al tocarla lleva a Quién soy.
- Vitrina en el inicio: banda de proyectos (primero los que están en producción, luego los que
  tienen página) con su imagen en grises según el tema y a color al pasar el cursor, con el nombre
  discreto sobre la imagen; un proyecto reproduce su recorrido 3D. Banda de logos de tecnologías más
  ancha, que da un recorrido lento y fluido (en la GPU, ya con la página cargada) si no te mueves.
  Ambas ligadas al scroll, con flechas al pasar el cursor en escritorio. Cada tarjeta abre la ficha
  del proyecto y cada logo el detalle de la tecnología. En celular los proyectos son un carrusel que
  deja ver un tercio de la siguiente.
- Un portal institucional más en Proyectos, y captura de un proyecto en producción.
- Botón de redes en la cabecera de escritorio con la lista de perfiles (sin fondo en el inicio, con
  fondo en las secciones), que se abre hacia la derecha con sus íconos alineados al del botón; ya
  no van abajo a la izquierda.
- El nombre del fondo al cambiarlo aparece arriba, bajo la cabecera, para no tapar la vitrina.
- El fondo de calles gira un cuarto de vuelta: Periférico y López Mateos quedan a la derecha y la
  Minerva a la izquierda, fuera de las bandas.
- Las descripciones de los proyectos enlazan a las librerías propias en GitHub y a las tecnologías
  que mencionan (Astro, OpenStreetMap, GeoServer, MapLibre…).
- WhatsApp en el footer.

### Cambiado

- En escritorio la ficha de cada proyecto sigue el estilo del panel del Ecosistema: sin línea a la
  izquierda y con sus tecnologías como insignias bajo una etiqueta.
- Un solo margen de orilla (1rem) para todo lo que toca los bordes: logo, íconos de la cabecera,
  menú, presentación y bandas del inicio, redes, versión y crédito del mapa.
- El footer de escritorio reparte sus tres columnas dentro del margen de lectura: Escríbeme a la
  izquierda, Redes al centro y el colofón al final; el copyright y «Volver arriba» van en la orilla,
  y este último solo sube cuando aparece el crédito del mapa.
- Al llegar al footer la ruta pasa a Contacto y el menú lo oculta, como a la sección actual.
- En escritorio Ecosistema y Contacto van en el menú como secciones normales, sin submenú al pasar el
  cursor.
- En Tecnologías las teselas no reaccionan al cursor hasta que el mosaico termina de armarse.
- El resumen largo de Quién soy también dice «Software Engineer».
- En escritorio el menú de secciones no aparece en el inicio: entra al empezar a bajar.
- El rol pasa a «Software Engineer» en la pestaña, las tarjetas al compartir (también la imagen),
  el resumen y el CV en PDF.
- Las redes del inicio se van ocultando una por una conforme bajas, al ritmo del scroll.
- El botón de redes de la cabecera en celular lleva directo al footer.
- Íconos de la cabecera más grandes y alineados con el logo; en celular también los del menú.
- Todos los íconos de acciones de la cabecera tienen la misma altura visual: crecieron idioma,
  luna, partículas y los fondos de relieve, viento y ASCII.
- En celular el menú de ajustes desplegado fuera del inicio lleva fondo, y todos sus íconos miden
  igual.
- En celular el diagrama del Ecosistema también crece en alto cuando hay espacio y queda más pegado
  al título, y la constelación usa todo el ancho.
- En celular el título de Tecnologías se alinea con el logo, los nodos sin logo muestran su inicial
  y los grupos van abreviados.
- El fondo de calles se centra en el cruce real de Periférico Sur y López Mateos y en la Minerva,
  con calles en toda la zona visible también en celular.
- El ícono de idioma es una burbuja con la cola en el lado izquierdo, abajo, y siglas más
  grandes; el del CV ya no tiene esquina doblada y sus letras crecen.
- En celular los paneles de Proyectos, Tecnologías y Ecosistema ocupan más ancho, sin borde ni
  sombra y con el fondo del tema (Tecnologías conserva el tono de cada tecnología); su título queda
  fijo al desplazar y las insignias del Ecosistema se alinean con la X.
- En celular Quién soy separa más los renglones del nombre y el calendario llega hasta arriba.
- En celular la sección activa del menú se marca con el contorno del hexágono del Ecosistema, y el
  ícono de Proyectos se redibujó.

### Corregido

- El botón para reproducir cada caso ya no está dentro del `summary`, así que se alcanza bien con
  teclado y lectores de pantalla.
- El caso Pico de tráfico ya no se traba cuando escalan las réplicas y salen los puntos: el recorrido
  se precalcula en lugar de medir el diagrama en cada cuadro.

## [0.17.0] - 2026-11-19

### Agregado

- Botones de cabecera para tema, fondo, color de partículas, idioma y CV, todos como íconos con
  tooltip: el idioma es una burbuja con las siglas del actual (MX o US) y el CV un documento con
  sus siglas. El fondo rota solo y su ícono se va coloreando conforme se acerca el siguiente
  cambio; al elegirlo queda fijo y manteniéndolo presionado vuelve la rotación.
- En celular las acciones de la cabecera se apilan en vertical en el inicio y, al bajar, se van
  guardando en el botón de ajustes, cuyo ícono se dibuja trazo a trazo.
- Accesos a LinkedIn, GitHub, GitLab, npm, PyPI, Scilit, WhatsApp y Gmail en la esquina inferior izquierda
  del inicio; se desvanecen uno a uno al salir y en celular quedan en un botón junto a ajustes que
  los despliega en columna bajo su ícono, sobre el fondo.
- Menú con íconos en celular y botón para mostrar la leyenda del Ecosistema.
- Íconos con tooltip para las capas del Ecosistema cuando el ancho no alcanza o el panel está
  abierto.
- Tecnologías del CV que faltaban en el mosaico, con logos oficiales donde existen (PostGIS,
  GeoServer, PROJ, H3, PMTiles, Martin, deck.gl, SeaweedFS, Docker Compose, Playwright, Loki, mypy,
  systemd) y monograma en el resto.

### Cambiado

- El logo lleva al inicio jalando la cuerda; la E sigue tomando el color de las partículas, la P
  conserva el cañón, y la A y la V ya no cambian con el tema ni con el fondo.
- El título de cada sección llega desde su opción del menú, que se oculta y deja que el resto se
  reacomode.
- En celular los títulos esperan a que termine la animación del nombre y se alinean con el logo,
  las secciones ganan espacio arriba y margen abajo, el menú reparte sus íconos en partes iguales,
  la cuerda de progreso se aparta del botón de ajustes y las contribuciones bajan un poco.
- En celular la constelación y el diagrama se comprimen en vertical para ocupar todo el ancho en
  pantallas bajas, la constelación se reparte a lo ancho y el panel del Ecosistema usa el mismo
  estilo que las fichas de Proyectos y Tecnologías, con su X dentro.
- El fondo de calles muestra ahora desde el cruce de Periférico y López Mateos hasta la Minerva,
  encuadrados en cualquier pantalla; el crédito de OpenStreetMap va al pie, bajo los paneles, y en
  celular la cuerda de progreso se detiene antes de los botones de la cabecera.
- El submenú ofrece solo la otra opción (Ecosistema o Proyectos, Contacto). Contacto sale de la
  cabecera.
- El pico de tráfico escala de forma progresiva: una máquina se satura, se abre otra con su enlace
  y los pulsos se reparten, hasta cuatro. Las capas son rectángulos reales en lugar de filtros.
- El panel de una máquina muestra su red como insignia (Internet o Local), los requisitos en lista
  y solo las alternativas de software, como insignias de contorno.
- En celular el panel crece hasta tres cuartos de la pantalla y, al reproducir un caso, se reduce a
  los pasos con su botón para detener. Las acciones del Ecosistema van más chicas en la fila del
  título.
- Quién soy muestra el resumen completo del CV, con un ancho que se adapta a la sección.

### Corregido

- Volver al inicio desde el logo o desde «Volver arriba» ya no se detiene a medio camino.
- Las capas de las máquinas ya no se ven en la vista de Proyectos, y su título ya no reserva
  espacio para las acciones del Ecosistema.
- En pantallas táctiles los botones del Ecosistema ya no se quedan marcados tras tocarlos.
- Las ráfagas del pico de tráfico ya no se aplican al monitoreo ni a la réplica.

### Eliminado

- El dibujo de la V según el fondo y el neón de la A.

## [0.16.0] - 2026-11-18

### Agregado

- Casos de uso animados en el Ecosistema, por categoría: seguridad (intento de ataque, credencial de
  administrador robada, agente de IA fuera de sus permisos, rotación de secretos), resiliencia
  (falla de la base, recuperación ante desastre) y escala y entregas (pico de tráfico, despliegue
  sin caída). Se eligen desde el panel lateral, con pasos colapsables que se iluminan conforme
  avanza la animación. Un ícono recorre cada enlace según lo que viaja y queda como sello en el nodo
  destino, con contador cuando llega más de dos veces; las máquinas reaccionan en verde o rojo, las
  que escalan se ven apiladas y una leyenda de íconos aparece mientras corre el caso.
- Enlaces directos sin `#`: cada sección y caso tiene su ruta (`/ecosystem/attack`,
  `/es/ecosistema/ataque`), generada como página estática con canonical a la portada.
- Las máquinas que escalan muestran dos capas fijas (autoescalado con IaC) y en el pico de tráfico
  crecen a cuatro, con un enlace y una ráfaga de pulsos por réplica.
- Cada caso tiene botones de reproducir y plegar que aparecen al pasar el cursor o al elegirlo.
- Cada componente y máquina lista el software recomendado y sus alternativas de código abierto y
  comerciales.
- Submenús en la navegación como segundo renglón: Proyectos y Ecosistema, Quién soy y Contacto.
- Ventana de novedades al tocar la versión.

### Cambiado

- Las avenidas salen pronto de su propia máquina y guardan distancia de las ajenas.
- La versión usa el mismo gris que el nombre del fondo y el crédito de OpenStreetMap, y baja a su
  lugar cuando el fondo no lleva crédito.
- El crédito de OpenStreetMap es un enlace a su página de derechos.
- Quién soy presenta el resumen del CV; en celular conserva la versión corta.
- Contribuciones de GitHub actualizadas.
- Los botones de cerrar e íconos van sin borde ni fondo, con animación al pasar el cursor.
- El título de Proyectos muestra solo la etapa actual: el cambio a Ecosistema es parte del recorrido.
- El diagrama del Ecosistema ocupa también el alto disponible: elige entre cuatro proporciones y se
  reacomoda en vivo al cambiar el tamaño de la ventana, conservando la sección en pantalla.
- Las avenidas se calculan con una malla rasterizada, mucho más rápida en el build.

### Eliminado

- Los `#` en las URL; los enlaces anteriores con `#` siguen funcionando.

- El arrastre de nodos del Ecosistema y la instrucción que lo anunciaba.

## [0.15.0] - 2026-11-18

### Agregado

- Enlaces directos por sección con `#`, en inglés y español; el cambio de idioma conserva la
  sección.
- Configuración por URL: `theme`, `bg` y `particles`.
- El Ecosistema es una etapa del recorrido: al seguir bajando desde Proyectos se pasa a él.
- Botón para ver todas las conexiones del Ecosistema.

### Cambiado

- Las avenidas de enlaces esquivan las máquinas que no son origen ni destino.
- Sin preferencia guardada, el tema sigue al del sistema.
- La vista elegida se recuerda por la URL en lugar del almacenamiento de sesión.

## [0.14.0] - 2026-11-18

### Agregado

- Ecosistema con bastión y VPN, CDN, registro de imágenes, staging, bóveda de secretos, réplica en
  caliente y correo transaccional.
- Íconos que distinguen las máquinas que reciben tráfico de internet de las que solo salen.
- Especificaciones recomendadas al consultar cada máquina.
- El primer despliegue de enlaces se traza por avenidas compartidas.
- Al recargar se conserva la vista elegida entre Proyectos y Ecosistema.

### Cambiado

- Alertas y Correo reubicados entre las capas de plataforma y datos; diagrama móvil más compacto.
- Título de la sección con espacios iguales y sin subrayado en la vista secundaria.

## [0.13.0] - 2026-11-17

### Agregado

- Botón para cerrar el panel de información del Ecosistema.
- Al entrar al Ecosistema se dibujan todos los enlaces y luego se disipan hasta quedar solo los del
  componente o la máquina en foco.

### Cambiado

- Arquitectura de referencia más consistente: QGIS consume capas sin que el gateway lo exponga, el
  runner despliega el MCP, el MCP se autentica y el monitoreo vigila la identidad.
- El nodo de chats pasa a llamarse Alertas.

### Corregido

- Las siglas MX/US y PDF del encabezado no se veían por chocar con los estilos del logo.

## [0.12.0] - 2026-11-17

### Agregado

- Sitio en dos idiomas: inglés por defecto en `/` y español en `/es/`, con `hreflang` y `og:locale`
  por idioma.
- Botón de idioma junto a Contacto: «MX» lleva al español y «US» al inglés.
- Vista Ecosistema en Proyectos: arquitectura de referencia en cuatro capas y diez máquinas virtuales,
  con enlaces que aparecen al tocar un componente o una máquina, nodos arrastrables y vidrio
  esmerilado sobre cada máquina.

### Cambiado

- Rol, resumen, trayectoria, idiomas y «Quién soy» reescritos a partir del CV: Ingeniero Full-Stack
  y Forward Deployed Engineer, consultor independiente desde 2026.
- El CV descargable es el PDF del CV en inglés en lugar del generado en el build.
- `/llms.txt` y la página 404 pasan a inglés.

### Eliminado

- El generador de PDF propio (`src/lib/pdf.ts`) y su ruta.

## [0.11.4] - 2026-11-10

### Cambiado

- El título de las tarjetas al compartir es solo «Desarrollador de Software»: el nombre ya va en el
  banner.
- La descripción empieza por «Mapas web con…» para no repetir el rol del título.

## [0.11.3] - 2026-11-10

### Cambiado

- `og:site_name` es el dominio y no el nombre, para que las tarjetas de Telegram no lo repitan tres
  veces.

## [0.11.2] - 2026-11-10

### Cambiado

- La barra de en medio del favicon toma el tono de polvo elegido; con Gris queda como estaba.
- El título de la pestaña dice «Desarrollador de Software» en lugar de «Sistemas geoespaciales».
- En el banner al compartir la E es más grande y en tinta, y eavp.win va sin el punto azul.

## [0.11.1] - 2026-11-10

### Cambiado

- Banner al compartir nuevo: nombre en Rotulo sobre curvas de nivel en tema claro, «Desarrollador de
  Software» y la E con la barra de en medio en rojo tinto, con todo el texto abajo y el relieve desvanecido hacia él; pesa 90 KB.
- El texto alternativo del banner dice «Desarrollador de Software».

### Corregido

- Los íconos de contacto y PDF se separan del borde y entre sí.

## [0.11.0] - 2026-11-09

### Agregado

- Botones de Contacto y PDF a la derecha de la cabecera. Contacto baja al footer; PDF descarga un
  CV de dos páginas en texto simple (perfil, experiencia con logros, proyectos destacados,
  tecnologías, formación e idiomas), generado en el build, y sus letras caen al pulsarlo.
- `llms.txt` con todo el contenido del sitio en texto plano para agentes y buscadores.
- La versión del sitio aparece tenue abajo a la derecha, solo en el inicio.

### Cambiado

- El footer pasa a ser la sección de contacto: ocupa la pantalla con sus tres columnas, los correos
  un poco más grandes, y el © y «Volver arriba» en las esquinas inferiores.
- Tecnologías arranca con el mosaico revuelto y cada tesela se acomoda con el scroll. Claude Code es
  tesela grande y las de IA llegan al final a pegarse a su placa.
- Las teselas de un mismo tamaño miden siempre lo mismo, sin importar su ícono, y las de IA
  conservan la misma separación que las demás.
- Todas las secciones se arman como imán: las piezas se ven dispersas desde el principio y la rueda
  las atrae a su lugar, acelerando al acercarse y con un golpe al pegarse. Trayectoria con los
  puestos, Proyectos con los nodos y Quién soy con los cuadros del calendario.
- Cada sección se queda quieta un tramo de scroll después de terminar su animación.
- Menos espacio entre Quién soy y el footer.

## [0.10.0] - 2026-11-09

### Agregado

- Cada puesto de Trayectoria se selecciona y abre una ficha con el detalle de la etapa y sus
  tecnologías clave.
- Las herramientas de IA de Tecnologías empiezan dispersas y se abren paso entre las teselas hasta
  pegarse como una placa imantada alrededor de Claude Code, con los logos originales de cada una.
- «Volver arriba» jala la cuerda de la barra de progreso antes de subir.
- La barra de Chrome toma el color del polvo, o el de la superficie del tema si no hay polvo.

### Cambiado

- En celular la página se desplaza en el documento para que el navegador esconda su barra de
  direcciones, y el fondo no se regenera cuando la barra aparece o se oculta.
- Las fichas de Proyectos y Tecnologías comparten un mismo modal: en celular es una tarjeta sobre el
  menú, con botón de cerrar, y se cierra al cambiar de sección.
- Proyectos se reparte mejor en celular, y la animación del nombre deja más aire entre nombres y
  apellidos.
- En celular, el calendario de Quién soy es vertical y ocupa todo el alto de la sección.
- En celular el footer quita los botones de copiar y el correo explícito, y pone Gmail y Hotmail
  en una fila.

## [0.9.1] - 2026-11-05

### Agregado

- La cuenta de la cadena funciona como scrollbar: arrastrarla a la derecha baja y a la izquierda
  sube, con la cuerda vibrando según la velocidad. El jalón hacia abajo sigue regresando al inicio.

## [0.9.0] - 2026-11-05

### Agregado

- Las secciones se apilan en una sola página y se construyen con scroll: Trayectoria como un carrete
  de años con los puestos en pila, Proyectos con los nodos llegando de todos lados antes de enlazarse,
  Tecnologías con el mosaico aterrizando por grupos y Quién soy con el calendario de contribuciones
  de GitHub, donde cada cuadro muestra sus contribuciones al tocarlo. El menú salta a cada sección.
  Las secciones dejan ver el fondo, tienen aire entre ellas y las letras del logo funcionan en
  todas; el mosaico ocupa todo el ancho y resalta su grupo al pasar el cursor.
- Footer en tres columnas: Escríbeme (Gmail y Hotmail), Redes (con la URL completa al pasar el
  cursor) y colofón con un botón para volver arriba. Cada dirección lleva un botón redondo de copiar.
- En Quién soy el nombre completo y la descripción se escriben a la vez con máquina de escribir, cada
  uno con su ritmo, y el calendario tiene un deslizador con flechas para recorrer el año a mano.
- Las secciones empiezan a animar en cuanto su contenido asoma por abajo. En Trayectoria los años
  aparecen con el primer puesto y se quedan fijos en el margen hasta que el siguiente los empuja; en
  Proyectos cada enlace se traza en cuanto llegan sus dos nodos; con mouse, las teselas del mosaico
  se reacomodan arrastrándolas.
- Grupo IA en Tecnologías: Claude Code, garita, ponytail, Context7, anatomy y find-skills, con un
  distintivo de plugin, MCP o skill en la esquina.
- Barra de progreso arriba de la pantalla, en el color de contraste del tema: vibra como una cuerda
  según la velocidad del scroll, en C al principio y en S después del 30 %. De su punta cuelga una
  cadena con una cuenta del color del polvo; al jalarla, la cuerda se despega del borde con
  resistencia y, si el jalón es largo, la página regresa al inicio.
- Trayectoria, Proyectos y Tecnologías muestran su título.
- Los nodos de la constelación se pueden arrastrar, y la constelación ocupa todo el ancho.
- La constelación distingue proyectos grandes (hexágonos), medianos (cuadrados) y librerías
  (triángulos), y sus enlaces llevan pulsos en el color del polvo que viajan de nodo en nodo desde
  que se traza el primero.
- La P dispara su proyectil con partículas también dentro de las secciones.
- Script `bun run github` para refrescar el calendario de contribuciones (`src/data/github.json`).
- Navegación fija en todas las pantallas, con el nombre de las cuatro secciones. La opción activa va
  en negritas y con el color del polvo, las demás se atenúan, en celular el menú es una barra inferior, y las curvas, los hexágonos y el viento se deforman alrededor del menú y del logo.

### Cambiado

- El nombre deja el centro de la pantalla: las iniciales EAVP quedan como logo a la izquierda de la
  navegación y conservan sus funciones en el inicio. Dentro de una sección, el logo o un clic en la
  opción marcada regresan al inicio. La E nace al centro y viaja a la esquina, ahí se escribe el
  nombre, con los apellidos en otra línea en celular, se recoge en las iniciales y después aparece el menú. En las curvas de nivel, la opción
  activa o la letra del logo levantan un cerro debajo. Mantener presionada la V fija el fondo.

- Fondo nuevo de caracteres ASCII: empieza en blanco y el cursor o el dedo lo van tejiendo. Los
  caracteres cambian al aparecer y se asientan en una tela de dos tonos que cambia con el movimiento.
- El marco de cada sección queda fijo y el contenido se desplaza por dentro.

### Corregido

- Los fondos con interacción del menú ya no bajan de 60 cuadros por segundo.

### Eliminado

- El perfil de elevación, el territorio, la leyenda con el retrato y la regla de tiempo de la
  constelación; también la navegación con la rueda, el deslizar y las flechas del teclado.
- El agujero negro, la explosión y la vibración de las letras en la carga por permanencia, que
  tampoco abre ya una sección: el polvo se junta en un remolino que al final se frena y se abre
  durante 6 s.
- El doble clic y el doble toque, que disparaban hacia un borde para abrir su sección.
- Fondos de hexágonos y retícula: la rotación queda en curvas de nivel, viento, calles y ASCII.
- Píldora de letras de las secciones, botón de regreso y rosa de los vientos: la navegación fija los
  sustituye.
- Estilos, símbolos y datos de hexágonos que quedaron sin uso tras rehacer las secciones.
- Botones de salto ocultos para teclado.
- La barra de scroll: la barra de progreso la sustituye.

## [0.8.0] - 2026-10-26

### Agregado

- Proyectos parten desordenados sobre una regla de tiempo, horizontal en escritorio y vertical en
  celular: la posición de cada punto sobre el eje sigue su fecha de inicio y la regla marca años y
  meses. Al elegir uno, sus conexiones
  se juntan a su alrededor y los demás se apartan; al soltarlo o elegir otro vuelven a su lugar.
- Guía punteada del punto a su marca en la regla al pasar el cursor o enfocar.
- Stack en celular es un mosaico de logos sin huecos: cada tesela es una tecnología, más grande
  entre más proyectos la usan, y el grupo se insinúa con un tinte. Al tocarla, una onda recorre el
  mosaico y una ficha nace de la tesela con el grupo, el conteo, una barra y los proyectos que la
  usan. Quieto 4 s, un visor recorre el mosaico a saltos y abre fichas hasta que se toca algo.

### Cambiado

- La E cambia el color del polvo: su barra media toma ese color y se vuelve a trazar al cambiar, sin
  moverse. La A cambia el tema y su neón es blanco en oscuro y negro en claro.
- El tema por defecto es claro; el oscuro solo se usa si se eligió antes.
- El neón de la A queda dentro de la letra: llena la punta del triángulo interior y se difumina
  hacia abajo.
- El botón para volver queda fijo en las secciones.
- La isla EAVP sustituye al título de cada sección: la sección activa es la píldora con su nombre y
  las otras iniciales lo despliegan al pasar el cursor o enfocar. Queda fija al desplazarse, a la
  altura del botón para volver, y en celular Stack se nombra corto.
- Quién soy es una sección como las demás, en celular y en escritorio, con las fuentes en la barra
  lateral; deja de ser un cajón.
- En escritorio, Quién soy cierra con un retrato en teselas: llegan girando, arman un busto y se
  encienden una por año en informática, en color las de los años programando.

### Eliminado

- El anillo y el punto que acompañaban al agujero negro durante la carga.
- La rosa de los vientos fuera del centro.
- Los textos de ayuda de Proyectos: la ficha de «Elige uno» y la nota de la regla.
- El cajón de Quién soy, su velo y su botón de cerrar.
- La lupa del mapa de Stack en celular.

## [0.7.0] - 2026-10-21

### Agregado

- La carga por permanencia se dibuja como un agujero negro: horizonte, anillo de fotones, disco de
  acreción que gira con un lado más brillante y halo de lente; el polvo entra en espiral achatada y
  desaparece al cruzar el horizonte.

## [0.6.0] - 2026-10-21

### Agregado

- Catorce proyectos de trabajo: visores, portales, servicios internos e infraestructura.
- Quién soy es un cajón que se abre desde la derecha sobre el inicio o cualquier sección, con
  entrada escalonada y botón para cerrar.
- En el stack las curvas derivan despacio como en el inicio, se iluminan alrededor del cursor y un
  pulso marca la tecnología elegida en la barra lateral; las cimas toman el color de las partículas.
- El perfil de Trayectoria marca con puntos, sobre la zona rayada, el inicio de cada proyecto.
- Animaciones sutiles en el stack: curvas que respiran, fronteras que avanzan y cotas altas que
  laten.
- Cada ficha de proyecto muestra una imagen o GIF de lo que hace y su año de inicio.
- Botón para volver al inicio junto al título de cada sección; aparece al mover el cursor, tocar o
  desplazar.
- En escritorio las secciones ocupan la pantalla completa, con barra lateral: la etapa y el inicio
  de los proyectos por año en Trayectoria, y los grupos con su uso en Stack.
- En el stack de escritorio aparecen también los nombres de las tecnologías menos usadas.

### Cambiado

- tukun es el proyecto elegido al abrir Proyectos.
- La constelación une cada librería con los productos que de verdad la usan y los productos que
  trabajan juntos.
- Las tecnologías sin uso ya no aparecen en el stack.
- Las tecnologías de cada proyecto pasan a una línea discreta.
- Coordinador de representaciones visuales abarca 2025 — 2026.
- El neón de la A llena el triángulo de la letra, más difuminado y sin salir de su contorno.
- Quién soy une la nota y el cierre en un solo texto y cuenta los años: 19 en informática y 6
  programando, con cifras que suben y una barra animada; la hoja ya no lleva divisiones.
- Las letras que no son iniciales del nombre se ven más tenues.

### Eliminado

- Las notas de acción («conexiones en la constelación», «Pasa por una cota») y los rótulos de
  leyenda dentro de los mapas.
- La ubicación, el norte y la escala de seis años en Quién soy.
- Código sin uso: siglas y etiquetas de proyectos.

### Corregido

- El cursor ya no se oculta sobre Quién soy: la carga por permanencia se detiene con el cajón
  abierto.

## [0.5.0] - 2026-10-20

### Agregado

- Las secciones hablan el mismo lenguaje cartográfico que el inicio, con el color del polvo como
  acento:
  - Trayectoria como perfil de elevación: curvas de nivel, cima teñida, un caminante que recorre la
    ruta y banderines que abren cada etapa.
  - Proyectos como constelación: productos en la órbita interior, librerías junto al producto con el
    que más tecnología comparten, polvo viajando por los enlaces y una ficha con demo, código y
    tecnologías compartidas.
  - Quién soy como hoja de leyenda: nota, principios con símbolos animados, fuentes con los íconos
    oficiales de cada perfil, escala y norte.
  - Stack como territorio: cada grupo es una región, la elevación es el uso y las cimas se tiñen.
- Rosa de los vientos para moverse entre secciones: el nombre se pliega en una brújula sencilla abajo a la derecha,
  el centro regresa al inicio y cada punta abre la sección de ese lado.
- Versión para celular de las secciones:
  - Trayectoria como sendero vertical que arranca pegado a la izquierda y se abre al subir, con la
    ficha de la etapa fija abajo.
  - Proyectos con la constelación estirada en vertical, con nombres, y una hoja que plegada muestra nombre y descripción; al
    tocarla o subir el asa aparecen enlaces, tecnologías y vecinos.
  - Stack como territorio vertical: al mantener el dedo aparece un círculo de aumento por encima con
    los nombres de esa zona, y se va al soltar.
- Seis librerías nuevas en Proyectos: tequio (con demo), urdimbre, calco, sacbe, eslint-config y
  garita. Los productos públicos enlazan a su código.

### Cambiado

- tukun, el geoportal propio, toma el lugar de MapaMex Docs entre los productos.
- Trayectoria: los roles actuales son Coordinador de representaciones visuales y Forward Deployed
  Engineer.
- El color del polvo se define en el documento y no solo en el nombre, para que lo usen las
  secciones.

### Eliminado

- El nombre acomodado en el borde de cada sección, reemplazado por la rosa.
- El mosaico del stack, las tarjetas y el detalle con carrusel de proyectos, y su script de encaje.

### Corregido

- El demo de Imagescence apuntaba al dominio anterior.
- El sprite de símbolos de Proyectos ocupaba espacio sobre el título.

## [0.4.0] - 2026-10-20

### Cambiado

- La A cambia el color de las partículas y lo muestra como un neón en el borde inferior de sus
  trazos, sin pintarla y sin pasar del borde superior; la V cambia el fondo.
- La V se arma con el material de cada fondo, animada y con acentos del color del polvo: cimas de un
  relieve calculado, un hexbin en relieve que sube y baja como ecualizador con la densidad real de
  calles, algas que ondulan, la traza real del centro de Guadalajara con tráfico y una retícula con
  pin de ubicación. Sus datos se cargan aparte, solo cuando hacen falta.
- E, A, V y P miden lo mismo que el asta de las minúsculas (0,91 em en vez de 0,7 em), con el trazo
  ajustado para conservar el grosor.
- En pantallas de hasta 640 px el nombre va en dos líneas, más grande y con más aire entre ellas, y
  el barrido de la entrada las recorre en orden de lectura.
- En pantallas táctiles el doble toque ya no dispara: arranca la carga donde se tocó (un núcleo que
  vibra y atrae el polvo) hasta abrir la sección de ese lado; un toque en otro lado la cancela.

### Corregido

- Los proyectiles salían del extremo derecho del nombre y no de la P; ahora parten de la letra, también
  en celular con el nombre en dos líneas.

## [0.3.0] - 2026-10-20

### Agregado

- Entrada del nombre: la E aparece grande al centro y viaja despacio a su lugar, luego entran A, V
  y P y al final el resto del nombre con un barrido suave de izquierda a derecha. Una tecla o un toque la adelantan, y con movimiento reducido
  el nombre aparece directo.
- Relieve de curvas de nivel en el fondo, con curva maestra cada cinco. Respira despacio por su
  cuenta, se revela desde el centro durante la entrada y sigue el tema.
- El cursor y los proyectiles dejan un rastro de calor que ilumina las líneas del fondo y se apaga
  en 1,6 s; en los hexágonos pinta las celdas de blanco.
- Un clic en la pantalla central dispara un proyectil desde la P hacia ese punto. A su paso empuja
  el relieve y al chocar con el borde deja una onda que se abre y se apaga.
- Doble clic hacia un lado: el proyectil abre la sección del borde que toca.
- Un clic en la P dispara hacia la derecha; un doble clic en la P abre Quién soy.
- Quedarse quieto cinco segundos fuera del nombre, entre él y un borde, hace vibrar el cursor y atrae
  hacia él todo el polvo de la pantalla mientras las letras tiemblan cada vez más; al completarse
  estalla y la sección de ese lado se abre en un círculo desde ese punto, con el polvo
  dispersándose ya dentro. Solo se activa al terminar la entrada del nombre, y un clic la cancela.
- La E cambia el tema: su palo sale por la izquierda, un círculo nace en la E y llena la pantalla
  (a claro) o la pantalla clara se contrae hasta la E (a oscuro), y el palo vuelve con el tono del
  tema nuevo, negro en claro.
- La A cambia el fondo, con un fundido que nace en ella y un rótulo breve: curvas de nivel,
  hexágonos, viento, calles de Guadalajara (OpenStreetMap, cargadas bajo demanda) y retícula de
  coordenadas. El fondo inicial es aleatorio y rota solo cada 30 s; la A reinicia la cuenta y toma
  la textura del fondo activo. Con el viento, el polvo se deja llevar por el flujo.
- La V cambia el color de las partículas (gris, cobre, jade, fucsia, ámbar, violeta y turquesa)
  con una bocanada del nuevo color y se tiñe de él; las partículas que ya estaban conservan el suyo
  y la elección se recuerda.
- La P gira hacia donde sale cada proyectil y se endereza al segundo.
- `bun run calles` regenera `src/data/calles.json` desde Overpass.
- Cuatro botones de salto a las secciones, visibles al enfocarlos con el teclado.

### Cambiado

- En la pantalla central las letras ya no navegan; dentro de las secciones siguen siendo la barra
  de navegación.
- La rueda y las flechas del teclado disparan desde la P hacia la sección.
- El polvo en tema claro es más oscuro (`#8a919b`) para que se vea sobre el fondo.

### Eliminado

- Botón de tema de la esquina; el tema se cambia con la E o con Alt+Shift+T.
- Recorrido de flechas al cargar, disparo al pasar sobre una letra y arrastre de letras.

## [0.2.0] - 2026-10-20

### Agregado

- Las cuatro iniciales del nombre se pueden pulsar desde 24rem: el nombre largo
  sustituye al corto en el centro y, dentro de los paneles, siempre se ven E, A, V
  y P. En pantallas más estrechas se navega deslizando el dedo o con los botones de
  salto que aparecen al enfocarlos con el teclado.
- Botón para cerrar el detalle de proyecto; Escape lo cierra antes de salir del
  panel y el foco va al detalle al abrirlo y vuelve a la tarjeta al cerrarlo.
- Botón de tema en la pantalla central; sin preferencia guardada, el tema sigue al
  sistema. El atajo pasa de `t` a Alt+Shift+T, para no dispararse al teclear.
- `<main>`, `<header>` y `<nav>`, `aria-expanded` en las tarjetas, `aria-pressed`
  en el mosaico, región viva para la tecnología seleccionada y foco al cambiar de
  panel.
- JSON-LD de persona, `theme-color`, manifest, precarga de fuentes y página 404.
- `public/_headers` con CSP, HSTS y caché larga para los archivos con hash.
- Three.js en el stack y en alebrije.
- vobo e Imagescence en Proyectos, en lugar de los tres proyectos de relleno.
- Enlaces a LinkedIn, GitHub, GitLab, npm, PyPI y Scilit en Quién soy y en el JSON-LD.
- Trayectoria y Quién soy con contenido real en lugar del texto de relleno.
- El stack refleja lo que usan los repos: entran ESLint, Playwright, Pytest, Ruff,
  Pydantic, SQLAlchemy, React Router, Zod, H3, LangChain, LangGraph, MCP, pandas y
  PyPI, además de Google Cloud y OpenID Connect del CV; salen las tecnologías sin
  uso real. Las tecnologías de cada proyecto salen
  de sus dependencias y configuración.
- Trece librerías propias en Proyectos (tesela, rotulo, telar, biombo,
  scroll-edges, cartela, tamiz, teodolito, zootropo, panal, traza, alzado y
  alebrije), cada una con su ícono en la tarjeta y en la previsualización.
- Enlaces a la demo y al código en el detalle de proyecto, con íconos de tesela
  renderizados en tiempo de build.
- ESLint con `@npmegar/eslint-config` y `eslint-plugin-astro`; `bun run lint`.

### Cambiado

- Sangría de 4 espacios en todo el código y el registro de cambios pasa a
  `docs/CHANGELOG.md`.
- La tipografía de títulos pasa de Space Grotesk a Rotulo, instalada desde npm.
- El HTML pasa de 233 KB a 97 KB: los íconos del stack van en un sprite externo
  y los de las librerías y de tesela se definen una sola vez como símbolos.
- Título y descripción más cortos y propios.
- tesela 0.7.0 y rotulo 0.3.0: centrado óptico de íconos, descendentes más
  largos y trazo más grueso en los títulos.
- `index.astro` se divide en componentes por panel, datos en `src/data/`,
  estilos por sección en `src/styles/escena/` y el script en módulos de
  `src/scripts/escena/`, sin cambios visibles.
- El campo de partículas se divide en `src/scripts/campo/` (orquestador, color,
  bordes y partículas) y el afinador en `src/dev/afinador/`, con su hoja de
  estilos en un archivo CSS, sin cambios visibles.

### Corregido

- El build de Cloudflare usaba Node 22.16 y Astro 7.4 exige 22.22 o superior;
  `.node-version` fija Node 24.
- Tras arrastrar una letra dejaban de responder los clics en el mosaico y en las
  tarjetas.
- El título y el nombre del stack tapaban tecnologías; ahora reservan sus celdas
  en la rejilla y la selección se desplaza a una posición visible.
- Un chip pulsado durante una transición dejaba un detalle o un filtro aplicado en
  un panel oculto.
- Los atajos de teclado ignoran Alt, Ctrl y Cmd, la repetición de tecla y los
  campos de texto; Alt+← vuelve a funcionar como "Atrás".
- Detalle de proyecto, proyectos y Trayectoria se adaptan a móvil vertical y
  horizontal; el carrusel ya no tapa la información.
- Siglas de proyecto repetidas en el stack (TE, AL).
- Contraste del mosaico al filtrar: se atenúa el ícono y no el texto.
- El ajuste de espaciado de las letras A y V no se aplicaba.
- Los rellenos de las rejillas volvían a `display: contents` desde la división de
  `index.astro`.
- El campo de partículas ya no dibuja a 60 fps cuando no hay nada que pintar.
- Dependencias de build con vulnerabilidades conocidas: astro 7.4,
  simple-icons 16.35, `overrides` de undici y source-map-js y sharp 0.35.5
  como dependencia directa.
- El build de Cloudflare fallaba al prerenderizar con el adaptador
  `@astrojs/cloudflare` que se inyectaba solo. `wrangler.jsonc` publica el
  sitio como archivos estáticos sin adaptador.

## [0.1.0] - 2026-08-25

### Agregado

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
- Ningún dato personal en el HTML publicado: el correo de contacto queda como
  marcador de posición hasta configurar reenvío en el propio dominio.

### Corregido

- El modo claro nunca se aplicaba: Tailwind 4 aplana un `@theme` anidado dentro
  de una media query, y los valores oscuros sobrescribían a los claros.
- El clic sobre el nombre no respondía porque `setPointerCapture` redirigía el
  evento al contenedor.
- El trackpad navegaba en sentido contrario al arrastre por un desajuste de
  signos entre `deltaY` y el vector del gesto.
- Los bloques fijos se desalineaban de la retícula al desplazarse.
- Las tarjetas ocultas bajo el nombre anclado en la retícula de proyectos.
