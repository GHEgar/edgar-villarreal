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

export const distintivos: Record<string, { tipo: 'plugin' | 'MCP' | 'skill'; sigla: string }> = {
    garita: { tipo: 'plugin', sigla: 'Ga' },
    ponytail: { tipo: 'plugin', sigla: 'Pt' },
    Context7: { tipo: 'MCP', sigla: 'C7' },
    anatomy: { tipo: 'skill', sigla: 'An' },
    'find-skills': { tipo: 'skill', sigla: 'Fs' },
};

export const stackPlano = stack.flatMap((b) => b.items.map((tec) => ({ tec, grupo: b.grupo })));
