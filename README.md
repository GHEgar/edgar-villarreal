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

El contenido vive en constantes al inicio de `src/pages/index.astro`:

- `perfil` — nombre, rol, resumen y enlaces de contacto
- `stack` — tecnologías agrupadas por categoría
- `proyectos` — listado de proyectos con etiquetas

Editar esas constantes no requiere tocar el marcado.

## Estructura

```
src/layouts/Layout.astro    meta tags, Open Graph, canonical
src/pages/index.astro       página única
src/styles/global.css       tema y variables de color
public/                     favicons y robots.txt
```

## Ramas

- `develop` — rama de trabajo (default); genera despliegues de vista previa
- `production` — rama estable; genera el despliegue de producción en eavp.win

## Despliegue

Cloudflare Pages, conectado al repositorio por Git.

| Ajuste | Valor |
|---|---|
| Build command | `bun run build` |
| Output directory | `dist` |
| Production branch | `production` |

El dominio `eavp.win` usa los nameservers de Cloudflare, por lo que los registros
DNS los crea Pages automáticamente al añadir el dominio personalizado.
