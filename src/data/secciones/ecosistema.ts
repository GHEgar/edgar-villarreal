import type { Idioma } from '../idioma';
import { esc, f1 } from './comun';
import { capasEn, piezasEn, textosEco, verbosEn } from './ecosistema-textos';
import { caja, trazo, type Punto } from './trazo';

type Capa = 'entrada' | 'aplicaciones' | 'plataforma' | 'datos' | 'externo';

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
    de('gateway', 'Gateway', 'proxy inverso · TLS', 'entrada', 'Única puerta pública: termina TLS, enruta por dominio y prefijo, limita peticiones y pone cada servicio en mantenimiento.', ['Nginx', 'TLS', 'Docker']),
    de('ci', 'CI/CD', 'pipeline', 'entrada', 'Cada push corre pruebas, construye imágenes y publica una versión etiquetada lista para desplegar.', ['GitHub Actions', 'Docker', 'Make']),
    de('runner', 'Runner', 'autoalojado', 'entrada', 'Runner propio dentro de la red interna: abre la conexión hacia la CI y pide trabajo, sin puertos abiertos.', ['GitHub Actions', 'Docker', 'Debian'], true),
    de('web', 'Sitio público', 'estático', 'aplicaciones', 'Sitio institucional generado en estático: el contenido llega del panel y se publica en cada cambio.', ['Astro', 'TypeScript', 'Nginx']),
    de('visor', 'Visor de mapas', 'OpenLayers · 3D', 'aplicaciones', 'Catálogo de capas, series de tiempo, tabla de atributos, impresión, vista 3D y widget embebible.', ['React', 'OpenLayers', 'MapLibre', 'TypeScript']),
    de('panel', 'Panel', 'administración', 'aplicaciones', 'Back-office único: usuarios, permisos, catálogos y contenido de todos los sistemas.', ['React', 'TypeScript']),
    de('qgis', 'QGIS', 'complemento', 'aplicaciones', 'Complemento de escritorio: lleva el catálogo de capas directo a QGIS, con la misma sesión que el visor.', ['Python', 'PyQt', 'QGIS']),
    de('api', 'API', 'REST', 'aplicaciones', 'Lógica de negocio y acceso a datos detrás de un solo contrato versionado.', ['Python', 'FastAPI', 'SQLAlchemy']),
    de('mcp', 'MCP', 'agentes de IA', 'aplicaciones', 'Servidor Model Context Protocol: los asistentes de IA consultan catálogo, capas y datos con las mismas reglas que una persona.', ['Python', 'FastAPI', 'Model Context Protocol']),
    de('intranet', 'Intranet', 'personal', 'aplicaciones', 'Directorio, calendario, documentos y estado de los servicios para el personal.', ['React', 'FastAPI'], true),
    de('asistencias', 'Asistencias', 'incidencias', 'aplicaciones', 'Asistencias e incidencias del personal, con reportes en Excel y PDF.', ['Python', 'FastAPI', 'React'], true),
    de('sso', 'Identidad', 'OIDC · SSO', 'plataforma', 'Inicio de sesión único: autenticación OIDC, sesiones y roles para todos los sistemas.', ['OpenID Connect', 'Keycloak', 'PostgreSQL']),
    de('mapas', 'Mapas', 'WMS · WFS · teselas', 'plataforma', 'Servidor OGC con caché de teselas: publica capas vectoriales y ráster.', ['GeoServer', 'GeoWebCache', 'Java']),
    de('cola', 'Caché y colas', 'Redis', 'plataforma', 'Caché de respuestas y cola de trabajos en segundo plano: reportes, importaciones y correos.', ['Redis', 'Python']),
    de('obs', 'Observabilidad', 'métricas · logs', 'plataforma', 'Métricas, logs centralizados, chequeos de salud y alertas cuando algo falla.', ['Prometheus', 'Grafana', 'Loki']),
    de('db', 'Base de datos', 'PostgreSQL + PostGIS', 'datos', 'Base central con réplica en caliente, pool de conexiones y migraciones versionadas.', ['PostgreSQL', 'PostGIS', 'pgbouncer']),
    de('s3', 'Objetos', 'compatible S3', 'datos', 'Archivos, rásters y adjuntos en almacenamiento de objetos con versiones.', ['S3', 'MinIO']),
    de('respaldo', 'Respaldos', 'fuera de sitio', 'datos', 'Copias cifradas e incrementales de base y objetos, con restauración probada.', ['restic', 'S3', 'cron'], true),
    de('alertas', 'Alertas', 'WhatsApp · Telegram · Discord', 'externo', 'Canales de guardia: reciben por webhook las alertas de observabilidad. El flujo va en un solo sentido.', ['WhatsApp', 'Telegram', 'Discord', 'Webhooks']),
];

export interface Maquina extends Omit<Componente, 'capa'> {
    miembros: string[];
    exterior: boolean;
}

const vm = (id: string, rol: string, detalle: string, miembros: string[], descripcion: string, tecnologias: string[], interna = false): Maquina =>
    ({ id, rol, detalle, miembros, descripcion, tecnologias, interna, exterior: EXTERIOR.has(id) });

const EXTERIOR = new Set(['vm-borde', 'runner', 'obs', 'respaldo']);

export const maquinas: Maquina[] = [
    vm('vm-borde', 'Borde', 'DMZ', ['gateway'], 'Lo único expuesto a internet: detrás del WAF y sin nada más instalado.', ['Debian', 'Docker', 'Nginx']),
    vm('vm-apps', 'Frontends', 'sin estado', ['web', 'visor', 'panel'], 'Frontends estáticos y servidos por contenedor, sin estado propio.', ['Debian', 'Docker']),
    vm('vm-servicios', 'Servicios', 'API y trabajos', ['api', 'mcp', 'cola'], 'API, servidor MCP y la cola de trabajos que los descarga.', ['Debian', 'Docker']),
    vm('vm-identidad', 'Identidad', 'aislada', ['sso'], 'El proveedor de identidad vive solo: es la pieza que más se protege.', ['Debian', 'Docker']),
    vm('vm-mapas', 'Mapas', 'JVM', ['mapas'], 'Máquina dedicada al servidor de mapas, con memoria reservada para la caché de teselas.', ['Debian', 'Docker', 'Java']),
    vm('vm-obs', 'Monitoreo', 'fuera de banda', ['obs'], 'Observa a las demás desde fuera: si una máquina cae, el monitoreo sigue en pie.', ['Debian', 'Docker']),
    vm('vm-datos', 'Datos', 'red sin salida', ['db'], 'Base de datos en una red sin salida: solo entra quien la necesita.', ['Debian', 'PostgreSQL']),
    vm('vm-objetos', 'Objetos', 'almacenamiento', ['s3'], 'Almacenamiento de objetos con discos propios.', ['Debian', 'MinIO']),
    vm('vm-respaldo', 'Respaldo', 'otro sitio', ['respaldo'], 'Copias en otro sitio físico: sobreviven a la pérdida del principal.', ['Debian', 'restic']),
    vm('vm-interna', 'Red interna', 'NAT · DNS y TLS locales', ['intranet', 'asistencias', 'runner'], 'Máquinas detrás de una NAT con DNS y certificados locales. Nada sale a internet salvo el runner, que consulta a la CI.', ['Proxmox', 'Docker', 'DNS', 'TLS'], true),
];

const aloja = maquinas.flatMap((m) => m.miembros.map((c): [string, string] => [m.id, c]));

export const relaciones: Array<[string, string, string]> = [
    ['gateway', 'web', 'expone'],
    ['gateway', 'visor', 'expone'],
    ['gateway', 'panel', 'expone'],
    ['gateway', 'api', 'expone'],
    ['gateway', 'mcp', 'expone'],
    ['gateway', 'mapas', 'expone'],
    ['gateway', 'sso', 'expone'],
    ['runner', 'ci', 'pide trabajo'],
    ['runner', 'web', 'despliega'],
    ['runner', 'visor', 'despliega'],
    ['runner', 'panel', 'despliega'],
    ['runner', 'api', 'despliega'],
    ['runner', 'mcp', 'despliega'],
    ['web', 'api', 'consulta'],
    ['visor', 'api', 'consulta'],
    ['visor', 'mapas', 'consume capas'],
    ['panel', 'api', 'administra'],
    ['mcp', 'api', 'consulta'],
    ['mcp', 'mapas', 'consume capas'],
    ['qgis', 'mapas', 'consume capas'],
    ['qgis', 'sso', 'autentica'],
    ['intranet', 'api', 'consulta'],
    ['asistencias', 'api', 'consulta'],
    ['visor', 'sso', 'autentica'],
    ['panel', 'sso', 'autentica'],
    ['mcp', 'sso', 'autentica'],
    ['api', 'sso', 'valida tokens'],
    ['intranet', 'sso', 'autentica'],
    ['asistencias', 'sso', 'autentica'],
    ['mapas', 'sso', 'autentica'],
    ['api', 'cola', 'encola'],
    ['api', 'db', 'consulta'],
    ['api', 's3', 'guarda'],
    ['mapas', 'db', 'consulta'],
    ['mapas', 's3', 'lee rásters'],
    ['sso', 'db', 'guarda sesiones'],
    ['respaldo', 'db', 'respalda'],
    ['respaldo', 's3', 'respalda'],
    ['obs', 'gateway', 'vigila'],
    ['obs', 'api', 'vigila'],
    ['obs', 'mapas', 'vigila'],
    ['obs', 'sso', 'vigila'],
    ['obs', 'db', 'vigila'],
    ['obs', 'alertas', 'avisa'],
    ...aloja.map(([a, b]): [string, string, string] => [a, b, 'aloja']),
];

interface Plano {
    capas: boolean;
    pad: [number, number, number, number];
    puntos: Record<string, Punto>;
}

const AMPLIO: Plano = {
    capas: true,
    pad: [55, 40, 55, 52],
    puntos: {
        gateway: [600, 60], ci: [790, 60], runner: [1085, 60],
        web: [190, 190], visor: [310, 190], panel: [430, 190], api: [560, 190], mcp: [690, 190], qgis: [825, 190], intranet: [960, 190], asistencias: [1100, 190],
        mapas: [220, 330], cola: [625, 330], sso: [850, 330], obs: [1060, 330],
        db: [220, 460], s3: [500, 460], respaldo: [780, 460], alertas: [1060, 478],
    },
};

const MOVIL: Plano = {
    capas: false,
    pad: [40, 30, 40, 40],
    puntos: {
        qgis: [60, 55], gateway: [200, 55], ci: [330, 55],
        web: [45, 160], visor: [115, 160], panel: [185, 160], api: [280, 160], mcp: [345, 160],
        intranet: [45, 265], asistencias: [120, 265], runner: [195, 265], cola: [310, 265],
        mapas: [60, 360], sso: [190, 360], obs: [330, 360],
        db: [60, 450], s3: [190, 450], respaldo: [330, 450], alertas: [330, 535],
    },
};

const BANDAS: Record<Exclude<Capa, 'externo'>, number> = { entrada: 60, aplicaciones: 190, plataforma: 330, datos: 460 };

export const ECO = { y0: -14, ancho: 1200, alto: 550, movilY0: -12, movilAncho: 400, movilAlto: 580 };

const poligono = (lados: number, r: number, giro: number) =>
    `M${Array.from({ length: lados }, (_, k) => {
        const a = giro + (k * Math.PI * 2) / lados;
        return `${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`;
    }).join('L')}Z`;

const figura = (c: Componente) => {
    if (c.capa === 'entrada') return `<path d="${poligono(4, 18, 0)}" class="halo"/><path d="${poligono(4, 10, 0)}" class="cuerpo"/>`;
    if (c.capa === 'aplicaciones' || c.capa === 'externo') return `<path d="${poligono(4, 8, Math.PI / 4)}" class="cuerpo"/>`;
    if (c.capa === 'plataforma') return `<path d="${poligono(6, 17, Math.PI / 6)}" class="halo"/><path d="${poligono(6, 9, Math.PI / 6)}" class="cuerpo"/>`;
    return '<circle r="14" class="halo"/><circle r="8.5" class="cuerpo"/>';
};

const SALIDA = '<circle r="7" class="aura"/><path d="M0 0V-13M-3 -10L0 -13L3 -10" class="flecha"/>' +
    '<circle r="1.6" class="envio"/><circle r="1.6" class="recibo"/><circle r="3" class="nucleo"/>';

const escudo = (x: number, y: number, [titulo, l1, l2, aria]: string[]) => `<g class="waf" tabindex="0" role="note" aria-label="${aria}">` +
    `<rect x="${x - 10}" y="${y - 10}" width="130" height="20" class="waf-zona"/>` +
    `<g transform="translate(${x} ${y}) scale(0.5)"><path d="M0 -12L10 -8V0C10 7 5 11 0 13C-5 11 -10 7 -10 0V-8Z"/><path d="M-4 0L-1 3L5 -4" class="palomita"/></g>` +
    `<g class="waf-tip" transform="translate(${x - 8} ${y + 14})"><rect width="236" height="46" rx="6"/>` +
    `<text x="10" y="17" class="waf-tip-titulo">${titulo}</text><text x="10" y="32">${l1}</text><text x="10" y="42">${l2}</text></g></g>`;

const nivel = (c: Capa) => capas.findIndex((k) => k.id === c);

interface Local {
    componentes: Componente[];
    maquinas: Maquina[];
    capas: typeof capas;
    rolDe: (id: string) => string;
    waf: string[];
}

function plano(p: Plano, movil: boolean, L: Local) {
    const punto = (id: string): Punto => p.puntos[id] ?? [0, 0];
    const bandas = p.capas ? L.capas.map((k) => {
        const y = BANDAS[k.id];
        const entrada = k.id === 'entrada';
        return `<g class="eco-capa" style="--n:${nivel(k.id)}"><path class="banda" d="M24 ${y}H1176"/>` +
            `<text class="capa-etq" x="${entrada ? 42 : 24}" y="${y - 12}">${k.nombre.toUpperCase()}${entrada ? '<tspan class="waf-etq" dx="6">WAF</tspan>' : ''}</text></g>`;
    }).join('') : `<g class="eco-capa" style="--n:0"><text class="capa-etq" x="34" y="17.5"><tspan class="waf-etq">WAF</tspan></text></g>`;
    const pre = movil ? 'm' : 'a';
    const cajas = L.maquinas.map((m, i) => {
        const [x, y, w, h] = caja(m.miembros.map(punto), p.pad);
        const t = movil ? 12 : 16;
        const puerta = m.exterior ? SALIDA : '<circle r="2.6"/>';
        return `<g class="vm${m.interna ? ' interna' : ''} ${m.exterior ? 'exterior' : 'cerrada'}" data-id="${m.id}" data-miembros="${m.miembros.join(' ')}" data-pad="${p.pad.join(' ')}" tabindex="0" role="button" ` +
            `aria-label="${esc(m.rol)}: ${m.miembros.map(L.rolDe).join(', ')}" style="--k:${i}">` +
            `<rect id="${pre}-vm-${m.id}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="10" pathLength="1"/>` +
            `<text class="vm-etq" x="${f1(x + 10)}" y="${f1(y + t)}">${esc(m.rol.toUpperCase())}<tspan class="vm-detalle" dx="6">${esc(m.detalle)}</tspan></text>` +
            `<g class="puerta" transform="translate(${f1(x + w - 16)} ${f1(y)})">${puerta}</g></g>`;
    }).join('');
    const tramos = relaciones.filter(([, , tipo]) => tipo !== 'aloja').map(([a, b, tipo], k) => {
        const una = tipo === 'avisa';
        const d = trazo(punto(a), punto(b));
        return `<path class="eco-arista${una ? ' unidireccional' : ''}"${una ? ` marker-end="url(#flecha-${pre})"` : ''} data-a="${a}" data-b="${b}" d="${d}" pathLength="1" style="--k:${k}"/>` +
            `<path class="paquete" data-a="${a}" data-b="${b}" d="${d}" pathLength="1"/>`;
    }).join('');
    const nodos = L.componentes.map((c, i) => {
        const [x, y] = punto(c.id);
        const k = Math.max(nivel(c.capa), 3) * 4 + (i % 7);
        const dy = movil ? 24 : 32;
        const sale = EXTERIOR.has(c.id);
        return `<g class="nodo eco-nodo ${c.capa}${c.interna ? ' interna' : ''}${sale ? ' exterior' : ''}" data-id="${c.id}" tabindex="0" role="button" ` +
            `aria-label="${esc(c.rol)}: ${esc(c.detalle)}" transform="translate(${x} ${y})" style="--k:${k}">` +
            `<circle r="${movil ? 20 : 24}" class="toque"/>${figura(c)}` +
            `<text y="${dy}" class="etq-f">${esc(c.rol)}</text><text y="${dy + (movil ? 11 : 13)}" class="etq-t">${esc(c.detalle)}</text>` +
            `${sale ? `<g class="puerta" transform="translate(${movil ? 15 : 20} ${movil ? -12 : -2})">${SALIDA}</g>` : ''}</g>`;
    }).join('');
    const marcador = `<defs><marker id="flecha-${pre}" viewBox="0 0 8 8" refX="${movil ? 17.5 : 15}" refY="4" markerWidth="${movil ? 5 : 7}" markerHeight="${movil ? 5 : 7}" markerUnits="userSpaceOnUse" orient="auto">` +
        `<path d="M0 0L8 4L0 8Z" class="punta"/></marker>`;
    const waf = p.capas ? escudo(30, BANDAS.entrada - 15.5, L.waf) : escudo(22, 14, L.waf);
    const principal = `${marcador}</defs><g class="cajas">${cajas}</g><g class="enlaces">${tramos}</g>${nodos}${waf}`;
    return { principal, bajo: bandas };
}

const traducir = <T extends { id: string; rol: string; detalle: string; descripcion: string }>(c: T, idioma: Idioma): T => {
    const t = idioma === 'en' ? piezasEn[c.id] : undefined;
    return t ? { ...c, rol: t[0], detalle: t[1], descripcion: t[2] } : c;
};

function armar(idioma: Idioma) {
    const T = textosEco[idioma];
    const en = idioma === 'en';
    const comps = componentes.map((c) => traducir(c, idioma));
    const maqs = maquinas.map((m) => traducir(m, idioma));
    const capasL = capas.map((k) => ({ ...k, nombre: en ? capasEn[k.id] ?? k.nombre : k.nombre }));
    const piezas = [...comps, ...maqs];
    const rolDe = (id: string) => piezas.find((c) => c.id === id)?.rol ?? id;
    const verbo = (tipo: string, sale: boolean) => {
        const v = tipo === 'aloja' ? (sale ? 'aloja' : 'corre en') : tipo;
        return en ? verbosEn[v] ?? v : v;
    };
    const nombreCapa = (c: Capa) => (c === 'externo' ? T.externo : capasL.find((k) => k.id === c)?.nombre.toLowerCase() ?? c);
    const L: Local = { componentes: comps, maquinas: maqs, capas: capasL, rolDe, waf: T.waf };
    return {
        textos: T,
        componentes: comps,
        maquinas: maqs,
        rolDe,
        vecinos: Object.fromEntries(piezas.map((c) => [
            c.id,
            relaciones
                .filter(([a, b]) => a === c.id || b === c.id)
                .map(([a, b, tipo]) => ({ id: a === c.id ? b : a, tipo: verbo(tipo, a === c.id), sale: a === c.id })),
        ])),
        fichas: piezas.map((c) => ({
            ...c,
            serie: 'capa' in c ? `${nombreCapa(c.capa)}${c.interna ? T.interna : ''}` : T.infra(c.exterior),
        })),
        svg: plano(AMPLIO, false, L),
        svgMovil: plano(MOVIL, true, L),
    };
}

const cache = new Map<Idioma, ReturnType<typeof armar>>();

export const ecosistemaDe = (idioma: Idioma) => {
    const hecho = cache.get(idioma) ?? armar(idioma);
    cache.set(idioma, hecho);
    return hecho;
};
