import type { Idioma } from '../idioma';

export const textosEco = {
    es: {
        serie: 'Arquitectura de referencia',
        titulo: 'Así montaría una plataforma completa',
        intro: (piezas: number, maquinas: number) =>
            `Un WAF delante de una sola puerta pública, identidad única, una API que concentra el acceso a datos, CI/CD con runner propio, un servidor MCP para agentes de IA, ` +
            `observabilidad fuera de banda y respaldos en otro sitio. ${piezas} piezas en cuatro capas sobre ${maquinas} máquinas, cada una con una sola responsabilidad.`,
        pista: 'Toca un componente o una máquina para ver con quién habla. Arrástralos para reacomodar.',
        aria: (piezas: number) => `Arquitectura de referencia: ${piezas} componentes`,
        leyenda: ['máquina virtual', 'salida al exterior', 'solo red interna'],
        waf: ['WAF de administración', 'Todo el tráfico público pasa por aquí antes', 'de llegar al gateway.', 'WAF de administración: todo el tráfico público pasa por aquí'],
        interna: ' · red interna',
        infra: (exterior: boolean) => `infraestructura · ${exterior ? 'expuesta al exterior' : 'solo conexiones internas'}`,
        externo: 'externo',
    },
    en: {
        serie: 'Reference architecture',
        titulo: 'How I would build a complete platform',
        intro: (piezas: number, maquinas: number) =>
            `A WAF in front of a single public door, one identity, an API that owns data access, CI/CD with its own runner, an MCP server for AI agents, ` +
            `out-of-band observability and off-site backups. ${piezas} pieces in four layers across ${maquinas} machines, each with a single responsibility.`,
        pista: 'Tap a component or a machine to see who it talks to. Drag them to rearrange.',
        aria: (piezas: number) => `Reference architecture: ${piezas} components`,
        leyenda: ['virtual machine', 'outbound access', 'internal network only'],
        waf: ['Managed WAF', 'All public traffic passes through here', 'before reaching the gateway.', 'Managed WAF: all public traffic passes through here'],
        interna: ' · internal network',
        infra: (exterior: boolean) => `infrastructure · ${exterior ? 'exposed to the outside' : 'internal connections only'}`,
        externo: 'external',
    },
} satisfies Record<Idioma, unknown>;

export const capasEn: Record<string, string> = { entrada: 'Entry', aplicaciones: 'Applications', plataforma: 'Platform', datos: 'Data' };

export const verbosEn: Record<string, string> = {
    expone: 'exposes',
    'pide trabajo': 'asks for work',
    despliega: 'deploys',
    consulta: 'queries',
    'consume capas': 'consumes layers',
    administra: 'manages',
    autentica: 'authenticates',
    'valida tokens': 'validates tokens',
    encola: 'enqueues',
    guarda: 'stores',
    'lee rásters': 'reads rasters',
    'guarda sesiones': 'stores sessions',
    respalda: 'backs up',
    vigila: 'watches',
    avisa: 'alerts',
    aloja: 'hosts',
    'corre en': 'runs on',
};

export const piezasEn: Record<string, [string, string, string]> = {
    gateway: ['Gateway', 'reverse proxy · TLS', 'Single public door: terminates TLS, routes by domain and prefix, rate-limits and puts each service into maintenance.'],
    ci: ['CI/CD', 'pipeline', 'Every push runs tests, builds images and publishes a tagged release ready to deploy.'],
    runner: ['Runner', 'self-hosted', 'Own runner inside the internal network: it opens the connection to CI and asks for work, with no open ports.'],
    web: ['Public site', 'static', 'Statically built public website: content comes from the admin panel and is published on every change.'],
    visor: ['Map viewer', 'OpenLayers · 3D', 'Layer catalog, time series, attribute table, printing, 3D view and embeddable widget.'],
    panel: ['Admin panel', 'back office', 'Single back office: users, permissions, catalogs and content for every system.'],
    qgis: ['QGIS', 'plugin', 'Desktop plugin: brings the layer catalog straight into QGIS, with the same session as the viewer.'],
    api: ['API', 'REST', 'Business logic and data access behind a single versioned contract.'],
    mcp: ['MCP', 'AI agents', 'Model Context Protocol server: AI assistants query catalog, layers and data under the same rules as a person.'],
    intranet: ['Intranet', 'staff', 'Directory, calendar, documents and service status for staff.'],
    asistencias: ['Attendance', 'incidents', 'Staff attendance and incidents, with Excel and PDF reports.'],
    sso: ['Identity', 'OIDC · SSO', 'Single sign-on: OIDC authentication, sessions and roles for every system.'],
    mapas: ['Maps', 'WMS · WFS · tiles', 'OGC server with a tile cache: publishes vector and raster layers.'],
    cola: ['Cache and queues', 'Redis', 'Response cache and background job queue: reports, imports and emails.'],
    obs: ['Observability', 'metrics · logs', 'Metrics, centralized logs, health checks and alerts when something fails.'],
    db: ['Database', 'PostgreSQL + PostGIS', 'Central database with a hot replica, connection pooling and versioned migrations.'],
    s3: ['Objects', 'S3-compatible', 'Files, rasters and attachments in versioned object storage.'],
    respaldo: ['Backups', 'off-site', 'Encrypted, incremental copies of database and objects, with tested restores.'],
    alertas: ['Alerts', 'WhatsApp · Telegram · Discord', 'On-call channels: they receive observability alerts by webhook. The flow goes one way.'],
    'vm-borde': ['Edge', 'DMZ', 'The only thing exposed to the internet: behind the WAF, with nothing else installed.'],
    'vm-apps': ['Frontends', 'stateless', 'Static and containerized frontends, with no state of their own.'],
    'vm-servicios': ['Services', 'API and jobs', 'API, MCP server and the job queue that offloads them.'],
    'vm-identidad': ['Identity', 'isolated', 'The identity provider lives alone: it is the most protected piece.'],
    'vm-mapas': ['Maps', 'JVM', 'Machine dedicated to the map server, with memory reserved for the tile cache.'],
    'vm-obs': ['Monitoring', 'out-of-band', 'Watches the others from outside: if a machine goes down, monitoring stays up.'],
    'vm-datos': ['Data', 'no egress', 'Database on a network with no way out: only what needs it gets in.'],
    'vm-objetos': ['Objects', 'storage', 'Object storage with its own disks.'],
    'vm-respaldo': ['Backup', 'another site', 'Copies at another physical site: they survive losing the main one.'],
    'vm-interna': ['Internal network', 'NAT · local DNS and TLS', 'Machines behind a NAT with local DNS and certificates. Nothing reaches the internet except the runner, which polls CI.'],
};
