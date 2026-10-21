import { librerias } from './librerias';

export interface Proyecto {
    nombre: string;
    descripcion: string;
    tags: string[];
    tecnologias: string[];
    iconoId?: string;
    simbolo?: string;
    demo?: string;
    codigo?: string;
}

const propios: Proyecto[] = [
    {
        nombre: 'MapaEngine',
        codigo: 'https://github.com/GHEgar/mapaengine',
        descripcion: 'Stack configurable y adaptable para mapas georreferenciados.',
        tags: ['React', 'OpenLayers', 'Docker'],
        tecnologias: [
            'React', 'TypeScript', 'Vite', 'MUI', 'Biome', 'OpenLayers', 'PostGIS', 'GeoServer',
            'PostgreSQL', 'Redis', 'MinIO', 'Python', 'FastAPI', 'Pydantic', 'Pytest', 'Ruff', 'Bun',
            'Docker', 'Nginx', 'Traefik', 'Make', 'Bash', 'SQL', 'Debian', 'Alpine', 'Linux', 'Git',
        ],
    },
    {
        nombre: 'MapaMex',
        codigo: 'https://github.com/GHEgar/mapamex',
        descripcion: 'Consulta cartográfica sobre datos abiertos de México.',
        tags: ['React', 'GeoServer', 'PostGIS'],
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'OpenLayers', 'PROJ',
            'PostGIS', 'GeoServer', 'PostgreSQL', 'SQLite', 'Redis', 'MinIO', 'Python', 'FastAPI',
            'Pydantic', 'SQLAlchemy', 'Model Context Protocol', 'Pytest', 'Ruff', 'Vitest', 'ESLint',
            'Prometheus', 'Docker', 'Nginx', 'GitHub Actions', 'Make', 'Bash', 'SQL', 'Ubuntu', 'Debian',
            'Alpine', 'Linux', 'Git',
        ],
    },
    {
        nombre: 'tukun',
        descripcion:
            'Geoportal propio que compone todas las librerías de mapas: MapLibre con PMTiles y globo, OpenLayers bajo demanda, capas por usuario y estado en la URL.',
        tags: ['MapLibre', 'OpenLayers', 'PostGIS'],
        tecnologias: [
            'React', 'TypeScript', 'Vite', 'MapLibre', 'OpenLayers', 'Three.js', 'H3', 'DuckDB', 'PostgreSQL',
            'PostGIS', 'GeoServer', 'Python', 'FastAPI', 'Pydantic', 'Model Context Protocol', 'OpenID Connect',
            'Pytest', 'Ruff', 'Vitest', 'Playwright', 'ESLint', 'Docker', 'GitHub Actions', 'Make', 'Git',
        ],
    },
    {
        nombre: 'vobo',
        codigo: 'https://github.com/GHEgar/vobo',
        descripcion:
            'Validación guiada de un ciclo de cambios: casos paso a paso por persona y decisión por herramienta de desplegar o aplazar.',
        tags: ['Python', 'FastAPI', 'React'],
        tecnologias: [
            'Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'SQLite', 'OpenID Connect', 'Pytest', 'Ruff', 'React',
            'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'Zod', 'ESLint', 'Docker', 'Nginx',
            'Make', 'Debian', 'Alpine', 'Git',
        ],
    },
    {
        nombre: 'Imagescence',
        descripcion: 'Sitio de una asesora de imagen: servicios, presentación y formulario de contacto.',
        tags: ['Astro', 'Cloudflare'],
        tecnologias: [
            'Astro', 'TypeScript', 'Cloudflare', 'Node.js', 'Docker', 'ESLint', 'Git',
        ],
        demo: 'https://imagescence.eavp.win',
    },
];

export const proyectos: Proyecto[] = [...propios, ...librerias];

const siglaBase = (nombre: string) => {
    const palabras = nombre.trim().split(/\s+/);
    if (palabras.length > 1) return palabras.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
    const mayus = nombre.replace(/[^A-Z]/g, '');
    return (mayus.length >= 2 ? mayus.slice(0, 2) : nombre.slice(0, 2)).toUpperCase();
};

const siglas = new Map<string, string>();
for (const p of proyectos) {
    const usadas = new Set(siglas.values());
    const letras = p.nombre.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    const candidatas = [siglaBase(p.nombre), ...[...letras.slice(1)].map((l) => letras[0] + l)];
    const libre = candidatas.find((c) => !usadas.has(c));
    if (!libre) throw new Error(`Sin sigla única para ${p.nombre}`);
    siglas.set(p.nombre, libre);
}

export const sigla = (nombre: string) => siglas.get(nombre) ?? siglaBase(nombre);

export const proyectosPorTec: Record<string, { nombre: string; sigla: string }[]> = {};
for (const p of proyectos) {
    for (const t of new Set(p.tecnologias)) {
        (proyectosPorTec[t] ??= []).push({ nombre: p.nombre, sigla: sigla(p.nombre) });
    }
}
