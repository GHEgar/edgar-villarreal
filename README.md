# eavp.win

Página personal de presentación de Edgar Villarreal, en línea en [eavp.win](https://eavp.win).
Sitio estático con Astro sobre Cloudflare Workers: una escena con fondos interactivos y cuatro
secciones (Trayectoria, Proyectos, Tecnologías y Quién soy). Versión 1.0.1.

Es un sitio personal, no una librería: el código es MIT y el contenido personal no se reutiliza
(ver [Licencia](#licencia)). Para sugerencias o errores, abre un issue.

## Requisitos

- [Bun](https://bun.sh) y Node 22.22 o superior

## Stack

- [Astro](https://astro.build) 7 — build estático; el cliente solo carga la escena, el campo de
  partículas y el relieve, unos 11 KB comprimidos
- TypeScript en modo `strict`
- [Tailwind CSS](https://tailwindcss.com) 4 vía `@tailwindcss/vite`
- Bun como gestor de paquetes

## Desarrollo

```bash
bun install
bun run dev        # http://localhost:4321
bun run build      # genera dist/
bun run preview    # sirve dist/ localmente
bun run lint       # ESLint con @npmegar/eslint-config
bun run iconos     # regenera favicon.ico, apple-touch-icon.png e icon-512.png desde public/favicon.svg
bun run calles     # descarga de Overpass las calles del centro de Guadalajara a src/data/calles.json
bun run v-nativa   # recorta de calles.json la traza y el hexbin que usa la V (src/data/v-nativa.json)
```

Para probar con las cabeceras de `public/_headers` y la página 404 tal como las sirve Cloudflare:

```bash
bun run build && bunx wrangler dev
```

## Atajos

| Tecla | Acción |
|---|---|
| ← ↑ → ↓ | Abrir Trayectoria, Proyectos, Quién soy y Stack desde el centro |
| Clic | Disparar desde la P hacia ese punto |
| Doble clic | Abrir la sección del borde que toca el proyectil |
| Clic en la P | Disparar hacia la derecha |
| Quieto 5 s fuera del nombre | Atraer el polvo y abrir la sección de ese lado |
| E | Cambiar el tema |
| A | Cambiar el color de las partículas |
| V | Cambiar el fondo (rota solo cada 30 s) |
| Rosa de los vientos | Dentro de una sección: el centro regresa y cada punta abre la sección de ese lado |
| Escape | Volver al centro |
| Alt+Shift+T | Cambiar entre tema claro y oscuro |

## Contenido

El contenido vive en `src/data/`, separado del marcado:

- `perfil.ts` — nombre, rol, trayectoria y la sección Quién soy
- `stack.ts` — tecnologías agrupadas por categoría; el ícono de Simple Icons se usa para las marcas
  de los perfiles
- `proyectos.ts` — proyectos con descripción, etiquetas y tecnologías
- `librerias.ts` — librerías propias: repositorio, descripción y tecnologías. El
  ícono sale de `src/assets/proyectos/<repo>.svg` y los enlaces a la demo y al
  código se derivan del nombre del repositorio

- `secciones/` — geometría de las secciones calculada en el build: perfil de elevación,
  constelación, territorio y leyenda

El build falla si un proyecto lista una tecnología que no está en `stack.ts`.

La tipografía de títulos es [Rotulo](https://www.npmjs.com/package/rotulo),
importada desde npm en `src/styles/global.css`.

## Estructura

```
src/layouts/Layout.astro    meta tags, Open Graph, canonical, JSON-LD y precarga de fuentes
src/pages/index.astro       página única: compone el nombre y los cuatro paneles
src/pages/404.astro         página de error que Cloudflare sirve para rutas inexistentes
src/components/             Nombre y un componente por panel
src/data/                   contenido del sitio
src/styles/global.css       tema, variables de color y tipografías
src/styles/escena/          estilos de la escena por sección, globales porque
                            dependen del estado de #escena
src/scripts/escena/         navegación (rueda, teclado, deslizar, disparo con
                            clic y doble clic), entrada del nombre, tema,
                            interacción de las secciones y lupa del stack,
                            unidos por un contexto compartido
src/scripts/campo/          campo de partículas: orquestador, orígenes, color,
                            bordes y partículas; se detiene cuando no dibuja nada
src/scripts/fondos/         fondos que cambia la V: curvas de nivel, hexágonos,
                            viento, calles y retícula; un administrador común
                            para los proyectiles, los impactos, el calor que
                            deja el cursor, la respiración y el fundido
src/config/campo.ts         parámetros del campo
src/scripts/campo/v/        la V de cada fondo: cimas, ecualizador, algas, traza
                            con tráfico y coordenadas
src/config/fondos.ts        parámetros de los fondos
src/data/calles.json        calles del centro de Guadalajara (© OpenStreetMap,
                            ODbL), generadas con bun run calles
src/dev/afinador/           panel de ajuste del campo, solo en desarrollo con
                            ?afinar
public/                     favicons, manifest, robots.txt y _headers
```

## Ramas

- `develop` — rama de trabajo (default); genera despliegues de vista previa
- `production` — rama estable; genera el despliegue de producción en eavp.win

## Despliegue

Cloudflare Workers Builds, conectado al repositorio por Git. `wrangler.jsonc`
publica `dist/` como archivos estáticos y corre `bun run build` antes de subirlo.
Sin ese archivo, Cloudflare inyecta el adaptador `@astrojs/cloudflare` en cada
build, y el sitio no lo necesita porque es estático.

| Ajuste | Valor |
|---|---|
| Build | `build.command` en `wrangler.jsonc` |
| Salida | `dist` |
| Rama de producción | `production` |
| Node | `.node-version` (24); Astro 7.4 exige 22.22 o superior |

El dominio `eavp.win` usa los nameservers de Cloudflare, por lo que los registros
DNS se crean automáticamente al añadir el dominio personalizado.

`public/_headers` define las cabeceras de seguridad (CSP, HSTS, `nosniff`,
`Referrer-Policy`, `Permissions-Policy`) y la caché de un año para `/_astro/*`.

### El hash del script del tema

La CSP solo permite un script en línea: el de `src/layouts/Layout.astro` que fija el
tema antes de pintar. Lo permite por su hash SHA-256, escrito en `public/_headers`
(`script-src 'self' 'sha256-…'`). Si ese script cambia, aunque sea un espacio, el
navegador lo bloquea y la página carga sin tema hasta que corre el resto del JS.

Después de editarlo hay que recalcular el hash con el HTML ya compilado:

```bash
bun run build
python3 - <<'PY'
import base64, hashlib, re
html = open('dist/index.html').read()
for js in re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*type="application/(?:ld\+)?json")[^>]*>(.*?)</script>', html, re.S):
    print("'sha256-" + base64.b64encode(hashlib.sha256(js.encode()).digest()).decode() + "'")
PY
```

y sustituir el valor en `public/_headers`. Se comprueba con `bunx wrangler dev`: si la
consola del navegador no muestra errores de Content-Security-Policy, el hash es
correcto.

Tres ajustes viven en el panel de Cloudflare y no en el repositorio:

- SSL/TLS → Overview: **Automatic SSL/TLS**. Aquí no hay servidor de origen (el sitio
  lo sirve el propio Worker), así que el modo de cifrado con el origen no aplica.
- SSL/TLS → Edge Certificates → **Always Use HTTPS**, para redirigir HTTP a HTTPS.
- Rules → Redirect Rules: de `www.eavp.win/*` a `https://eavp.win/${1}` con 301.

## Licencia

El código es [MIT](LICENSE). El contenido personal (textos, datos del perfil, logo EAVP, imágenes
y CV) queda con todos los derechos reservados. Las calles son © colaboradores de OpenStreetMap
(ODbL).
