# eavp.win

Página personal de presentación de Edgar Villarreal.

## Stack

- [Astro](https://astro.build) 7 — build estático, cero JavaScript en el cliente
- TypeScript en modo `strict`
- [Tailwind CSS](https://tailwindcss.com) 4 vía `@tailwindcss/vite`
- Bun como gestor de paquetes

## Desarrollo

```bash
bun install
bun run dev        # http://localhost:4321
bun run build      # genera dist/
bun run preview    # sirve dist/ localmente
```

## Contenido

El contenido vive en `src/data/`, separado del marcado:

- `perfil.ts` — nombre, rol, trayectoria y la sección Quién soy
- `stack.ts` — tecnologías agrupadas por categoría y su ícono de Simple Icons
- `proyectos.ts` — proyectos con descripción, etiquetas y tecnologías
- `librerias.ts` — librerías propias: repositorio, descripción y tecnologías. El
  ícono sale de `src/assets/proyectos/<repo>.svg` y los enlaces a la demo y al
  código se derivan del nombre del repositorio

La tipografía de títulos es [Rotulo](https://www.npmjs.com/package/rotulo),
importada desde npm en `src/styles/global.css`.

## Estructura

```
src/layouts/Layout.astro    meta tags, Open Graph, canonical
src/pages/index.astro       página única: compone el nombre y los cuatro paneles
src/components/             Nombre y un componente por panel
src/data/                   contenido del sitio
src/styles/global.css       tema, variables de color y tipografías
src/styles/escena/          estilos de la escena por sección, globales porque
                            dependen del estado de #escena
src/scripts/escena/         navegación, tema, encaje de rejillas, stack y
                            proyectos, unidos por un contexto compartido
src/scripts/campo/          campo de partículas: orquestador, color, bordes y
                            partículas
src/config/campo.ts         parámetros del campo
src/dev/afinador/           panel de ajuste del campo, solo en desarrollo con
                            ?afinar
public/                     favicons y robots.txt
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

El dominio `eavp.win` usa los nameservers de Cloudflare, por lo que los registros
DNS se crean automáticamente al añadir el dominio personalizado.
