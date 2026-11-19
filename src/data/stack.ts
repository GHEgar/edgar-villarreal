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
    openapi: 'openapi initiative',
    jwt: 'json web tokens',
};

export const icono = (nombre: string) =>
    catalogo.get(alias[nombre.toLowerCase()] ?? nombre.toLowerCase()) ?? null;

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
            'HTML5',
            'CSS',
            'TanStack',
            'SVG',
            'WebGL',
            'deck.gl',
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
            'GDAL',
            'OpenStreetMap',
            'PMTiles',
            'Martin',
            'tippecanoe',
            'GeoJSON',
            'OGC',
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
            'Rust',
            'Django REST Framework',
            'Alembic',
            'OpenAPI',
            'JWT',
            'Anthropic',
            'Ollama',
            'OpenCode',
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
            'SeaweedFS',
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
            'Docker Compose',
            'Proxmox',
            'Cloudflare Workers',
            'GitHub Pages',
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
            'Grafana',
            'Loki',
            'GlitchTip',
            'mypy',
            'pnpm',
            'Conventional Commits',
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
    {
        grupo: 'IA',
        items: [
            'Claude Code',
            'garita',
            'ponytail',
            'Context7',
            'anatomy',
            'find-skills',
        ],
    },
];

export interface Herramienta {
    tipo: 'plugin' | 'MCP' | 'skill';
    logo?: string;
    oscuro?: string;
    invertir?: boolean;
    sigla?: string;
}

export const herramientas: Record<string, Herramienta> = {
    garita: { tipo: 'plugin', logo: 'garita', oscuro: 'garita-oscuro' },
    ponytail: { tipo: 'plugin', logo: 'ponytail' },
    Context7: { tipo: 'MCP', logo: 'context7', invertir: true },
    anatomy: { tipo: 'skill', sigla: 'A' },
    'find-skills': { tipo: 'skill', logo: 'skills', invertir: true },
};

export const logosTec: Record<string, string> = {
    'deck.gl': 'deck-gl.png',
    PostGIS: 'postgis.svg',
    GeoServer: 'geoserver.png',
    PROJ: 'proj.png',
    H3: 'h3.svg',
    PMTiles: 'pmtiles.png',
    Martin: 'martin.png',
    SeaweedFS: 'seaweedfs.png',
    'Docker Compose': 'docker-compose.png',
    Playwright: 'playwright.svg',
    Loki: 'loki.png',
    mypy: 'mypy.svg',
    systemd: 'systemd.svg',
};

export const POLO = 'Claude Code';

export const stackPlano = stack.flatMap((b) => b.items.map((tec) => ({ tec, grupo: b.grupo })));
