import { librerias } from './librerias';
import type { Idioma } from './idioma';
import { medioDe } from './medios';
import { descripcionesEn } from './proyectos-en';

export interface Proyecto {
    nombre: string;
    descripcion: string;
    en?: string;
    tecnologias: string[];
    inicio: string;
    usa?: string[];
    iconoId?: string;
    simbolo?: string;
    medio?: string;
    video?: string;
    demo?: string;
    codigo?: string;
    produccion?: number;
}

const propios: Proyecto[] = [
    {
        nombre: 'tukun',
        inicio: '2026-10',
        usa: [
            'tesela', 'rotulo', 'telar', 'biombo', 'scroll-edges', 'cartela', 'tamiz', 'teodolito', 'zootropo', 'panal',
            'traza', 'alzado', 'alebrije', 'urdimbre', 'eslint-config', 'sacbe',
        ],
        descripcion:
            'Geoportal propio que compone todas las librerías de mapas: MapLibre con PMTiles y globo, OpenLayers bajo demanda, capas por usuario y estado en la URL.',
        tecnologias: [
            'React', 'TypeScript', 'Vite', 'MapLibre', 'OpenLayers', 'Three.js', 'H3', 'DuckDB', 'PostgreSQL',
            'PostGIS', 'GeoServer', 'Python', 'FastAPI', 'Pydantic', 'Model Context Protocol', 'OpenID Connect',
            'Pytest', 'Ruff', 'Vitest', 'Playwright', 'ESLint', 'Docker', 'GitHub Actions', 'Make', 'Git',
        ],
    },
    {
        nombre: 'MapaEngine',
        inicio: '2026-06',
        usa: ['MapaMex'],
        codigo: 'https://github.com/GHEgar/mapaengine',
        descripcion: 'Stack configurable y adaptable para mapas georreferenciados.',
        tecnologias: [
            'React', 'TypeScript', 'Vite', 'MUI', 'Biome', 'OpenLayers', 'PostGIS', 'GeoServer',
            'PostgreSQL', 'Redis', 'MinIO', 'Python', 'FastAPI', 'Pydantic', 'Pytest', 'Ruff', 'Bun',
            'Docker', 'Nginx', 'Traefik', 'Make', 'Bash', 'SQL', 'Debian', 'Alpine', 'Linux', 'Git',
        ],
    },
    {
        nombre: 'MapaMex',
        inicio: '2026-07',
        codigo: 'https://github.com/GHEgar/mapamex',
        descripcion: 'Consulta cartográfica sobre datos abiertos de México.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'OpenLayers', 'PROJ',
            'PostGIS', 'GeoServer', 'PostgreSQL', 'SQLite', 'Redis', 'MinIO', 'Python', 'FastAPI',
            'Pydantic', 'SQLAlchemy', 'Model Context Protocol', 'Pytest', 'Ruff', 'Vitest', 'ESLint',
            'Prometheus', 'Docker', 'Nginx', 'GitHub Actions', 'Make', 'Bash', 'SQL', 'Ubuntu', 'Debian',
            'Alpine', 'Linux', 'Git',
        ],
    },
    {
        nombre: 'vobo',
        inicio: '2026-10',
        usa: ['tesela', 'rotulo', 'telar', 'tequio', 'eslint-config'],
        codigo: 'https://github.com/GHEgar/vobo',
        descripcion:
            'Validación guiada de un ciclo de cambios: casos paso a paso por persona y decisión por herramienta de desplegar o aplazar.',
        tecnologias: [
            'Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'SQLite', 'OpenID Connect', 'Pytest', 'Ruff', 'React',
            'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'Zod', 'ESLint', 'Docker', 'Nginx',
            'Make', 'Debian', 'Alpine', 'Git',
        ],
    },
    {
        nombre: 'Imagescence',
        produccion: 3,
        inicio: '2026-09',
        usa: ['eslint-config'],
        descripcion: 'Sitio de una asesora de imagen: servicios, presentación y formulario de contacto.',
        tecnologias: ['Astro', 'TypeScript', 'Cloudflare', 'Node.js', 'Docker', 'ESLint', 'Git'],
        demo: 'https://imagescence.eavp.win',
    },
    {
        nombre: 'SIEEJ',
        inicio: '2026-04',
        usa: ['biombo', 'mariachi', 'gateway'],
        codigo: 'https://github.com/iieg-oficial/sieej',
        descripcion:
            'Plataforma con la que las dependencias de Jalisco entregan datos, enlaces técnicos e inventario de sus bases de datos.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'Vitest', 'ESLint', 'Python', 'FastAPI',
            'PostgreSQL', 'Redis', 'Docker', 'Nginx', 'Git',
        ],
    },
    {
        nombre: 'MEL',
        inicio: '2026-07',
        usa: ['mariachi', 'gateway'],
        codigo: 'https://github.com/iieg-oficial/mariachi',
        descripcion:
            'Manual de Estilo y Lineamientos: identidad visual multimarca con tokens, fuentes y contraste WCAG exportados a CSS y DTCG.',
        tecnologias: [
            'React', 'Vite', 'Tailwind CSS', 'Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'PostgreSQL', 'Docker', 'Git',
        ],
    },
    {
        nombre: 'Vine',
        inicio: '2026-06',
        usa: ['eslint-config', 'mariachi', 'gateway'],
        descripcion:
            'Asistencias e incidencias del personal a partir de las checadas de un reloj biométrico, con reportes en Excel y PDF.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'MUI', 'React Router', 'Vitest', 'ESLint', 'Python', 'FastAPI', 'Pydantic',
            'SQLAlchemy', 'PostgreSQL', 'Pytest', 'OpenID Connect', 'Nginx', 'Docker', 'Make', 'Alpine', 'Git',
        ],
    },
    {
        nombre: 'Intranet',
        inicio: '2025-11',
        usa: ['biombo', 'eslint-config', 'mariachi'],
        descripcion:
            'Sistema web interno: directorio, calendario, documentos, galería, herramientas y estado de los servicios.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'React Router', 'Vitest', 'ESLint', 'Python', 'FastAPI',
            'Pydantic', 'SQLAlchemy', 'PostgreSQL', 'MinIO', 'Pytest', 'Ruff', 'OpenID Connect', 'Nginx', 'Docker',
            'Make', 'Alpine', 'Git',
        ],
    },
    {
        nombre: 'Mapalab',
        produccion: 1,
        inicio: '2025-12',
        usa: ['zootropo', 'eslint-config', 'mariachi', 'gateway', 'scroll-edges', 'biombo'],
        codigo: 'https://github.com/iieg-oficial/mapalab',
        video: 'visor-de-mapas',
        descripcion:
            'Visor de mapas institucional: catálogo de capas, series de tiempo, tabla de atributos, impresión, vista 3D y widget embebible.',
        en: 'Institutional map viewer: layer catalog, time series, attribute table, printing, 3D view and embeddable widget.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'OpenLayers', 'MapLibre', 'Three.js', 'H3', 'Vitest', 'ESLint',
            'Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'PostgreSQL', 'PostGIS', 'GeoServer', 'Docker', 'Nginx', 'Make', 'Git',
        ],
    },
    {
        nombre: 'Portalito',
        produccion: 4,
        inicio: '2026-04',
        usa: ['gateway'],
        codigo: 'https://github.com/iieg-oficial/sitio2026',
        descripcion:
            'Portal público institucional: sitio con CMS propio y datos abiertos en CKAN, detrás del gateway con su CSP y su despliegue.',
        en: 'Institutional public portal: site with its own CMS and CKAN open data, behind the gateway with its CSP and deployment.',
        tecnologias: [
            'React', 'JavaScript', 'Vite', 'Tailwind CSS', 'Python', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'SeaweedFS',
            'Docker', 'Nginx', 'Make', 'Git',
        ],
    },
    {
        nombre: 'Sextante',
        inicio: '2026-02',
        usa: ['dataengine', 'Mapalab', 'sacbe'],
        codigo: 'https://github.com/iieg-oficial/sextante',
        descripcion: 'Servidor de capas WMS y WFS: GeoServer sobre la imagen sacbe, con proxy, caché de teselas, fuentes y respaldos.',
        tecnologias: ['GeoServer', 'PostGIS', 'Nginx', 'Docker', 'Alpine', 'Bash', 'Make', 'Git'],
    },
    {
        nombre: 'mariachi',
        inicio: '2026-01',
        usa: ['gateway', 'dataengine'],
        codigo: 'https://github.com/iieg-oficial/mariachi',
        descripcion: 'API y administración central del ecosistema: catálogos, usuarios, contenido y servicios que consumen los visores.',
        tecnologias: [
            'Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'MinIO', 'Pytest', 'Ruff', 'React',
            'TypeScript', 'Vite', 'OpenLayers', 'Vitest', 'ESLint', 'Docker', 'Nginx', 'Make', 'Git',
        ],
    },
    {
        nombre: 'gateway',
        inicio: '2026-03',
        codigo: 'https://github.com/iieg-oficial/gateway-hub',
        descripcion: 'Puerta de entrada del ecosistema: Nginx que enruta, certifica y pone en mantenimiento cada servicio.',
        tecnologias: ['Nginx', 'Docker', 'Bash', 'Make', 'Git'],
    },
    {
        nombre: 'dataengine',
        inicio: '2026-02',
        descripcion: 'Base de datos central: PostgreSQL con pgbouncer, migraciones, respaldos y trabajos programados.',
        tecnologias: ['PostgreSQL', 'PostGIS', 'SQL', 'Python', 'SQLAlchemy', 'Docker', 'Bash', 'Make', 'Git'],
    },
    {
        nombre: 'acervo',
        inicio: '2026-01',
        usa: ['mariachi', 'gateway'],
        codigo: 'https://github.com/iieg-oficial/acervo',
        descripcion: 'Almacenamiento de objetos del ecosistema compatible con S3, con proxy, respaldos y restauración.',
        tecnologias: ['MinIO', 'Docker', 'Nginx', 'Bash', 'Make', 'Git'],
    },
    {
        nombre: 'huachicol',
        inicio: '2025-11',
        usa: ['mariachi', 'gateway'],
        codigo: 'https://github.com/iieg-oficial/huachicol',
        descripcion: 'Monitoreo y alertas del ecosistema: revisa servicios, versiones y salud, y avisa cuando algo falla.',
        tecnologias: ['Python', 'Docker', 'Alpine', 'Bash', 'Make', 'Git'],
    },
    {
        nombre: 'REPD público',
        produccion: 2,
        inicio: '2023-08',
        demo: 'https://version-publica-repd.jalisco.gob.mx',
        descripcion:
            'Versión pública del registro estatal de personas desaparecidas: consulta de cédulas e información para familias.',
        tecnologias: ['React', 'JavaScript', 'MUI', 'React Router', 'Docker', 'Nginx', 'Git'],
    },
    {
        nombre: 'REPD',
        inicio: '2023-01',
        usa: ['REPD público'],
        descripcion:
            'Registro estatal de personas desaparecidas: unifica registros, evita duplicados y se sincroniza con el registro nacional.',
        tecnologias: ['React', 'JavaScript', 'Python', 'Django', 'PostgreSQL', 'Nginx', 'Docker', 'Bash', 'SQL', 'Git'],
    },
    {
        nombre: 'Retinopatía',
        inicio: '2022-10',
        descripcion:
            'Plataforma web para el tamizaje de retinopatía diabética: carga de estudios, análisis asíncrono y consulta de resultados.',
        tecnologias: ['React', 'JavaScript', 'Python', 'FastAPI', 'Redis', 'Docker', 'Nginx', 'Google Cloud', 'Git'],
    },
];

export const proyectos: Proyecto[] = [
    ...propios.map((p) => ({ ...p, medio: medioDe(p.nombre.toLowerCase()) })),
    ...librerias,
];

export const proyectosDe = (idioma: Idioma): Proyecto[] =>
    idioma === 'es' ? proyectos : proyectos.map((p) => ({ ...p, descripcion: p.en ?? descripcionesEn[p.nombre] ?? p.descripcion }));
