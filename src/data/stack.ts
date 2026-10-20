import { createHash } from 'node:crypto';
import * as simpleIcons from 'simple-icons';
import type { SimpleIcon } from 'simple-icons';

const catalogo = new Map<string, { path: string; hex: string }>();
for (const ic of Object.values(simpleIcons) as unknown[]) {
    const si = ic as Partial<SimpleIcon> | null;
    if (si && typeof si === 'object' && si.title && si.path && si.hex) {
        catalogo.set(si.title.toLowerCase(), { path: si.path, hex: si.hex });
    }
}

const alias: Record<string, string> = {
    bash: 'gnu bash',
    traefik: 'traefik proxy',
    alpine: 'alpine linux',
    h3: 'h3 uber',
    'openid connect': 'openid',
};

export const icono = (nombre: string) =>
    catalogo.get(alias[nombre.toLowerCase()] ?? nombre.toLowerCase()) ?? null;

const siglas: Record<string, string> = {
    postgis: 'PG',
    geoserver: 'GS',
    proj: 'PJ',
    h3: 'H3',
    playwright: 'PW',
    systemd: 'SD',
    sql: 'SQL',
};

export const iniciales = (nombre: string) =>
    siglas[nombre.toLowerCase()] ?? nombre.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();

export const stack = [
    {
        grupo: 'Lenguajes',
        items: [
            'TypeScript',
            'JavaScript',
            'Python',
            'SQL',
            'Bash',
        ],
    },
    {
        grupo: 'Frontend',
        items: [
            'React',
            'Vite',
            'Astro',
            'Three.js',
            'Tailwind CSS',
            'MUI',
            'React Router',
            'Zod',
        ],
    },
    {
        grupo: 'Geoespacial',
        items: [
            'OpenLayers',
            'MapLibre',
            'PostGIS',
            'GeoServer',
            'QGIS',
            'PROJ',
            'H3',
        ],
    },
    {
        grupo: 'Backend',
        items: [
            'Node.js',
            'Bun',
            'FastAPI',
            'Pydantic',
            'SQLAlchemy',
            'Django',
            'Flask',
            'LangChain',
            'LangGraph',
            'Model Context Protocol',
            'OpenID Connect',
        ],
    },
    {
        grupo: 'Datos',
        items: [
            'PostgreSQL',
            'SQLite',
            'Redis',
            'DuckDB',
            'MinIO',
            'pandas',
        ],
    },
    {
        grupo: 'Infraestructura',
        items: [
            'Docker',
            'Kubernetes',
            'Nginx',
            'Traefik',
            'Terraform',
            'Google Cloud',
            'Cloudflare',
        ],
    },
    {
        grupo: 'Operación',
        items: [
            'Git',
            'GitHub Actions',
            'Make',
            'npm',
            'PyPI',
            'Vitest',
            'Playwright',
            'Pytest',
            'ESLint',
            'Ruff',
            'Biome',
            'Prometheus',
            'Sentry',
        ],
    },
    {
        grupo: 'Sistemas',
        items: [
            'Linux',
            'Ubuntu',
            'Debian',
            'Alpine',
            'systemd',
        ],
    },
];

export const stackPlano = stack.flatMap((b) => b.items.map((tec) => ({ tec, grupo: b.grupo })));

export const idIcono = (tec: string) => `si-${tec.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export const sprite = `<svg xmlns="http://www.w3.org/2000/svg">${stackPlano
    .map(({ tec }) => {
        const ic = icono(tec);
        return ic ? `<symbol id="${idIcono(tec)}" viewBox="0 0 24 24"><path d="${ic.path}"/></symbol>` : '';
    })
    .join('')}</svg>`;

export const rutaSprite = `/stack.svg?v=${createHash('sha256').update(sprite).digest('hex').slice(0, 10)}`;
