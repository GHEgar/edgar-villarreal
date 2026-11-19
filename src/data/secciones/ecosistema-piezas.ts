export type Capa = 'entrada' | 'aplicaciones' | 'plataforma' | 'datos' | 'externo';

export interface Componente {
    id: string;
    rol: string;
    detalle: string;
    capa: Capa;
    interna?: boolean;
    descripcion: string;
    tecnologias: string[];
}

const de = (id: string, rol: string, detalle: string, capa: Capa, descripcion: string, tecnologias: string[], interna = false): Componente =>
    ({ id, rol, detalle, capa, descripcion, tecnologias, interna });

export const capas: Array<{ id: Exclude<Capa, 'externo'>; nombre: string }> = [
    { id: 'entrada', nombre: 'Entrada' },
    { id: 'aplicaciones', nombre: 'Aplicaciones' },
    { id: 'plataforma', nombre: 'Plataforma' },
    { id: 'datos', nombre: 'Datos' },
];

export const componentes: Componente[] = [
    de('bastion', 'Bastión', 'VPN · SSH', 'entrada', 'Única puerta para administrar: VPN con MFA contra la identidad central y SSH con certificados de vida corta, todo auditado.', ['WireGuard', 'OpenSSH', 'MFA']),
    de('cdn', 'CDN', 'caché en el borde', 'entrada', 'Sirve el sitio estático y las teselas desde el borde, junto al WAF: el origen solo recibe lo que no está en caché.', ['CDN', 'Caché HTTP']),
    de('gateway', 'Gateway', 'proxy inverso · TLS', 'entrada', 'Única puerta pública: termina TLS, enruta por dominio y prefijo, limita peticiones y pone cada servicio en mantenimiento.', ['Nginx', 'TLS', 'Docker']),
    de('ci', 'CI/CD', 'pipeline', 'entrada', 'Cada push corre pruebas, construye imágenes y publica una versión etiquetada lista para desplegar.', ['GitHub Actions', 'Docker', 'Make']),
    de('registro', 'Registro', 'imágenes OCI', 'entrada', 'Guarda las imágenes que construye la CI, firmadas y escaneadas: producción solo corre lo que sale de aquí.', ['OCI', 'Cosign', 'Trivy']),
    de('runner', 'Runner', 'autoalojado', 'entrada', 'Runner propio dentro de la red interna: abre la conexión hacia la CI y pide trabajo, sin puertos abiertos.', ['GitHub Actions', 'Docker', 'Debian'], true),
    de('web', 'Sitio público', 'estático', 'aplicaciones', 'Sitio institucional generado en estático: el contenido llega del panel y se publica en cada cambio.', ['Astro', 'TypeScript', 'Nginx']),
    de('visor', 'Visor de mapas', 'OpenLayers · 3D', 'aplicaciones', 'Catálogo de capas, series de tiempo, tabla de atributos, impresión, vista 3D y widget embebible.', ['React', 'OpenLayers', 'MapLibre', 'TypeScript']),
    de('panel', 'Panel', 'administración', 'aplicaciones', 'Back-office único: usuarios, permisos, catálogos y contenido de todos los sistemas.', ['React', 'TypeScript']),
    de('qgis', 'QGIS', 'complemento', 'aplicaciones', 'Complemento de escritorio: lleva el catálogo de capas directo a QGIS, con la misma sesión que el visor.', ['Python', 'PyQt', 'QGIS']),
    de('api', 'API', 'REST', 'aplicaciones', 'Lógica de negocio y acceso a datos detrás de un solo contrato versionado.', ['Python', 'FastAPI', 'SQLAlchemy']),
    de('mcp', 'MCP', 'agentes de IA', 'aplicaciones', 'Servidor Model Context Protocol: los asistentes de IA consultan catálogo, capas y datos con las mismas reglas que una persona.', ['Python', 'FastAPI', 'Model Context Protocol']),
    de('intranet', 'Intranet', 'personal', 'aplicaciones', 'Directorio, calendario, documentos y estado de los servicios para el personal.', ['React', 'FastAPI'], true),
    de('asistencias', 'Asistencias', 'incidencias', 'aplicaciones', 'Asistencias e incidencias del personal, con reportes en Excel y PDF.', ['Python', 'FastAPI', 'React'], true),
    de('staging', 'Staging', 'preproducción', 'aplicaciones', 'Copia de producción con datos anonimizados: cada versión pasa por aquí antes de liberarse.', ['Docker', 'Proxmox'], true),
    de('sso', 'Identidad', 'OIDC · SSO', 'plataforma', 'Inicio de sesión único: autenticación OIDC, sesiones y roles para todos los sistemas.', ['OpenID Connect', 'Keycloak', 'PostgreSQL']),
    de('secretos', 'Secretos', 'bóveda', 'plataforma', 'Gestor de secretos: credenciales dinámicas de base de datos, llaves de objetos y certificados, con rotación y auditoría de cada lectura.', ['OpenBao', 'Vault']),
    de('mapas', 'Mapas', 'WMS · WFS · teselas', 'plataforma', 'Servidor OGC con caché de teselas: publica capas vectoriales y ráster.', ['GeoServer', 'GeoWebCache', 'Java']),
    de('cola', 'Caché y colas', 'Redis', 'plataforma', 'Caché de respuestas y cola de trabajos en segundo plano: reportes, importaciones y correos.', ['Redis', 'Python']),
    de('obs', 'Observabilidad', 'métricas · logs', 'plataforma', 'Métricas, logs centralizados, chequeos de salud y alertas cuando algo falla.', ['Prometheus', 'Grafana', 'Loki']),
    de('db', 'Base de datos', 'PostgreSQL + PostGIS', 'datos', 'Base central con pool de conexiones, migraciones versionadas y replicación en streaming.', ['PostgreSQL', 'PostGIS', 'pgbouncer']),
    de('replica', 'Réplica', 'hot standby', 'datos', 'Réplica lista para promoverse si cae la primaria. Los respaldos se toman de aquí para no cargarla.', ['PostgreSQL', 'Patroni']),
    de('s3', 'Objetos', 'compatible S3', 'datos', 'Archivos, rásters y adjuntos en almacenamiento de objetos con versiones.', ['S3', 'MinIO']),
    de('respaldo', 'Respaldos', 'fuera de sitio', 'datos', 'Copias cifradas e incrementales de base y objetos, con restauración probada.', ['restic', 'S3', 'cron'], true),
    de('alertas', 'Alertas', 'WhatsApp · Telegram · Discord', 'externo', 'Canales de guardia: reciben por webhook las alertas de observabilidad. El flujo va en un solo sentido.', ['WhatsApp', 'Telegram', 'Discord', 'Webhooks']),
    de('smtp', 'Correo', 'SMTP transaccional', 'externo', 'Proveedor de correo transaccional: avisos, recuperación de contraseña y reportes. Solo recibe.', ['SMTP', 'SPF', 'DKIM', 'DMARC']),
];

export interface Maquina extends Omit<Componente, 'capa'> {
    miembros: string[];
    exterior: boolean;
    entrante: boolean;
    escalable: boolean;
    specs: string[];
}

export const EXTERIOR = new Set(['vm-borde', 'vm-acceso', 'runner', 'cola', 'obs', 'respaldo']);
const SPECS: Record<string, string[]> = {
    'vm-acceso': ['1 vCPU', '1 GB RAM', '20 GB SSD'],
    'vm-borde': ['2 vCPU', '2 GB RAM', '20 GB SSD'],
    'vm-apps': ['2 vCPU', '4 GB RAM', '40 GB SSD'],
    'vm-servicios': ['4 vCPU', '8 GB RAM', '60 GB SSD'],
    'vm-identidad': ['2 vCPU', '4 GB RAM', '30 GB SSD'],
    'vm-secretos': ['2 vCPU', '2 GB RAM', '20 GB SSD'],
    'vm-mapas': ['8 vCPU', '16 GB RAM', '200 GB SSD'],
    'vm-obs': ['4 vCPU', '8 GB RAM', '200 GB SSD'],
    'vm-datos': ['8 vCPU', '32 GB RAM', '500 GB NVMe'],
    'vm-replica': ['8 vCPU', '32 GB RAM', '500 GB NVMe'],
    'vm-objetos': ['4 vCPU', '8 GB RAM', '2 TB HDD'],
    'vm-respaldo': ['2 vCPU', '4 GB RAM', '4 TB HDD'],
    'vm-interna': ['4 VM', '2–4 vCPU', '4–8 GB RAM', '40–80 GB SSD'],
};

export const ESCALABLES = new Set(['vm-apps', 'vm-servicios', 'vm-mapas']);
export const ENTRANTE = new Set(['vm-borde', 'vm-acceso']);

const vm = (id: string, rol: string, detalle: string, miembros: string[], descripcion: string, tecnologias: string[], interna = false): Maquina =>
    ({ id, rol, detalle, miembros, descripcion, tecnologias, interna, exterior: EXTERIOR.has(id), entrante: ENTRANTE.has(id), escalable: ESCALABLES.has(id), specs: SPECS[id] ?? [] });

export const maquinas: Maquina[] = [
    vm('vm-acceso', 'Acceso', 'VPN', ['bastion'], 'Expuesta solo por la VPN: es el único camino para administrar las demás máquinas.', ['Debian', 'WireGuard']),
    vm('vm-borde', 'Borde', 'DMZ', ['gateway'], 'Lo único expuesto a internet: detrás del WAF y sin nada más instalado.', ['Debian', 'Docker', 'Nginx']),
    vm('vm-apps', 'Frontends', 'sin estado', ['web', 'visor', 'panel'], 'Frontends estáticos y servidos por contenedor, sin estado propio.', ['Debian', 'Docker']),
    vm('vm-servicios', 'Servicios', 'API y trabajos', ['api', 'mcp', 'cola'], 'API, servidor MCP y la cola de trabajos que los descarga.', ['Debian', 'Docker']),
    vm('vm-identidad', 'Identidad', 'aislada', ['sso'], 'El proveedor de identidad vive solo: es la pieza que más se protege.', ['Debian', 'Docker']),
    vm('vm-secretos', 'Secretos', 'aislada', ['secretos'], 'La bóveda vive sola, sellada al arrancar y sin acceso salvo desde los servicios que la usan.', ['Debian', 'OpenBao']),
    vm('vm-mapas', 'Mapas', 'JVM', ['mapas'], 'Máquina dedicada al servidor de mapas, con memoria reservada para la caché de teselas.', ['Debian', 'Docker', 'Java']),
    vm('vm-obs', 'Monitoreo', 'fuera de banda', ['obs'], 'Observa a las demás desde fuera: si una máquina cae, el monitoreo sigue en pie.', ['Debian', 'Docker']),
    vm('vm-datos', 'Datos', 'red sin salida', ['db'], 'Base de datos en una red sin salida: solo entra quien la necesita.', ['Debian', 'PostgreSQL']),
    vm('vm-replica', 'Réplica', 'otro host', ['replica'], 'En otro host físico que la primaria: una falla de hardware no se lleva las dos.', ['Debian', 'PostgreSQL']),
    vm('vm-objetos', 'Objetos', 'almacenamiento', ['s3'], 'Almacenamiento de objetos con discos propios.', ['Debian', 'MinIO']),
    vm('vm-respaldo', 'Respaldo', 'otro sitio', ['respaldo'], 'Copias en otro sitio físico: sobreviven a la pérdida del principal.', ['Debian', 'restic']),
    vm('vm-interna', 'Red interna', 'NAT · DNS y TLS locales', ['intranet', 'asistencias', 'runner', 'staging'], 'Máquinas detrás de una NAT con DNS y certificados locales. Nada sale a internet salvo el runner, que consulta a la CI.', ['Proxmox', 'Docker', 'DNS', 'TLS'], true),
];

const aloja = maquinas.flatMap((m) => m.miembros.map((c): [string, string] => [m.id, c]));

export const UNIDIRECCIONAL = new Set(['avisa', 'envía correos']);

const varios = (a: string, bs: string[], tipo: string) => bs.map((b): [string, string, string] => [a, b, tipo]);
const hacia = (as: string[], b: string, tipo: string) => as.map((a): [string, string, string] => [a, b, tipo]);

export const relaciones: Array<[string, string, string]> = [
    ['cdn', 'gateway', 'cachea'],
    ...varios('gateway', ['web', 'visor', 'panel', 'api', 'mcp', 'mapas', 'sso'], 'expone'),
    ['bastion', 'sso', 'autentica'],
    ['bastion', 'db', 'administra'],
    ['bastion', 'staging', 'administra'],
    ['ci', 'registro', 'publica'],
    ['runner', 'ci', 'pide trabajo'],
    ['runner', 'registro', 'descarga imágenes'],
    ...varios('runner', ['staging', 'web', 'visor', 'panel', 'api', 'mcp'], 'despliega'),
    ...hacia(['web', 'visor', 'mcp', 'intranet', 'asistencias'], 'api', 'consulta'),
    ['panel', 'api', 'administra'],
    ...hacia(['visor', 'mcp', 'qgis'], 'mapas', 'consume capas'),
    ...hacia(['qgis', 'visor', 'panel', 'mcp', 'intranet', 'asistencias', 'mapas'], 'sso', 'autentica'),
    ['api', 'sso', 'valida tokens'],
    ...hacia(['api', 'mapas', 'sso', 'runner'], 'secretos', 'lee secretos'),
    ['api', 'cola', 'encola'],
    ['api', 'db', 'consulta'],
    ['api', 's3', 'guarda'],
    ['mapas', 'db', 'consulta'],
    ['mapas', 's3', 'lee rásters'],
    ['sso', 'db', 'guarda sesiones'],
    ['db', 'replica', 'replica'],
    ['respaldo', 'replica', 'respalda'],
    ['respaldo', 's3', 'respalda'],
    ['cola', 'smtp', 'envía correos'],
    ...varios('obs', ['gateway', 'api', 'mapas', 'sso', 'secretos', 'db'], 'vigila'),
    ['obs', 'alertas', 'avisa'],
    ...aloja.map(([a, b]): [string, string, string] => [a, b, 'aloja']),
];
