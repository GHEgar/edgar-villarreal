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
  vue: 'vue.js',
  kafka: 'apache kafka',
  parquet: 'apache parquet',
  arch: 'arch linux',
  alpine: 'alpine linux',
};

export const icono = (nombre: string) =>
  catalogo.get(alias[nombre.toLowerCase()] ?? nombre.toLowerCase()) ?? null;

const siglas: Record<string, string> = {
  postgis: 'PG',
  geoserver: 'GS',
  'turf.js': 'TF',
  tippecanoe: 'TP',
  proj: 'PJ',
  systemd: 'SD',
  sql: 'SQL',
};

export const iniciales = (nombre: string) =>
  siglas[nombre.toLowerCase()] ?? nombre.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();

export const stack = [
  {
    grupo: 'Lenguajes',
    items: ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'SQL', 'Bash', 'Lua', 'PHP', 'R', 'C++'],
  },
  {
    grupo: 'Frontend',
    items: [
      'React',
      'Next.js',
      'Vue',
      'Svelte',
      'Astro',
      'Vite',
      'Three.js',
      'Tailwind CSS',
      'Sass',
      'MUI',
      'Storybook',
      'Biome',
    ],
  },
  {
    grupo: 'Geoespacial',
    items: [
      'OpenLayers',
      'Leaflet',
      'MapLibre',
      'Mapbox',
      'PostGIS',
      'GDAL',
      'QGIS',
      'GeoServer',
      'GeoPandas',
      'Turf.js',
      'Tippecanoe',
      'PROJ',
    ],
  },
  {
    grupo: 'Backend',
    items: ['Node.js', 'Bun', 'Deno', 'FastAPI', 'Express', 'NestJS', 'Django', 'Flask', 'GraphQL'],
  },
  {
    grupo: 'Datos',
    items: [
      'PostgreSQL',
      'SQLite',
      'MongoDB',
      'Redis',
      'DuckDB',
      'ClickHouse',
      'Elasticsearch',
      'Kafka',
      'RabbitMQ',
      'Parquet',
      'MinIO',
    ],
  },
  {
    grupo: 'Infraestructura',
    items: [
      'Docker',
      'Podman',
      'Kubernetes',
      'Nginx',
      'Caddy',
      'Traefik',
      'Terraform',
      'Ansible',
      'Vault',
      'Cloudflare',
      'Proxmox',
    ],
  },
  {
    grupo: 'Operación',
    items: ['Git', 'GitHub Actions', 'Jenkins', 'Make', 'Grafana', 'Prometheus', 'Sentry', 'npm', 'pnpm', 'Vitest', 'Postman'],
  },
  {
    grupo: 'Sistemas',
    items: ['Linux', 'Ubuntu', 'Debian', 'Arch', 'Alpine', 'NixOS', 'systemd'],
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
