import { librerias } from './librerias';

const propios = [
  {
    nombre: 'MapaEngine',
    descripcion: 'Stack configurable y adaptable para mapas georreferenciados.',
    tags: ['React', 'OpenLayers', 'Docker'],
    tecnologias: [
      'React', 'TypeScript', 'JavaScript', 'Vite', 'MUI', 'Biome', 'Sass', 'Storybook',
      'OpenLayers', 'Leaflet', 'PostGIS', 'Make', 'GitHub Actions', 'Ubuntu', 'systemd',
      'PostgreSQL', 'Docker', 'Kubernetes', 'Nginx', 'Bun', 'Git', 'Linux', 'GDAL',
    ],
  },
  {
    nombre: 'MapaMex',
    descripcion: 'Consulta cartográfica sobre datos abiertos de México.',
    tags: ['TypeScript', 'Tiles', 'PostGIS'],
    tecnologias: [
      'TypeScript', 'MapLibre', 'Mapbox', 'GeoServer', 'Tippecanoe', 'PostGIS', 'PostgreSQL', 'GDAL',
      'Bash', 'SQL', 'Caddy', 'MinIO', 'Proxmox', 'Alpine',
      'Python', 'Docker', 'Redis', 'Cloudflare', 'Nginx', 'Git', 'PROJ',
    ],
  },
  {
    nombre: 'MapaMex Docs',
    descripcion: 'Documentación operativa y runbooks del ecosistema.',
    tags: ['Astro', 'Markdown'],
    tecnologias: [
      'Astro', 'TypeScript', 'Tailwind CSS', 'Cloudflare', 'Git', 'Bun',
      'Vue', 'Svelte', 'Next.js', 'pnpm', 'Postman',
    ],
  },
  {
    nombre: 'Atlas Territorial',
    descripcion: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    tags: ['Python', 'GDAL'],
    tecnologias: [
      'Python', 'R', 'GDAL', 'PROJ', 'GeoPandas', 'DuckDB', 'Parquet', 'QGIS',
      'Django', 'Flask', 'Elasticsearch', 'Jenkins', 'NixOS',
      'FastAPI', 'PostgreSQL', 'Turf.js',
    ],
  },
  {
    nombre: 'Padrón Único',
    descripcion: 'Sed do eiusmod tempor incididunt ut labore et dolore.',
    tags: ['Node.js', 'Redis'],
    tecnologias: [
      'Node.js', 'Express', 'NestJS', 'Deno', 'PHP', 'Redis', 'MongoDB', 'SQLite', 'Docker',
      'RabbitMQ', 'Podman', 'Arch',
      'GraphQL', 'Vitest', 'npm', 'Sentry',
    ],
  },
  {
    nombre: 'Malla Vial',
    descripcion: 'Ut enim ad minim veniam, quis nostrud exercitation.',
    tags: ['Go', 'Kubernetes'],
    tecnologias: [
      'Go', 'Rust', 'C++', 'Lua', 'Kubernetes', 'Terraform', 'Ansible', 'Prometheus', 'Grafana',
      'Traefik', 'Vault', 'Linux', 'Debian', 'Kafka', 'ClickHouse',
    ],
  },
];

export type Proyecto = (typeof propios)[number] & {
  iconoId?: string;
  simbolo?: string;
  demo?: string;
  codigo?: string;
};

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
