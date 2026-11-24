import type { Idioma } from '../idioma';
import { esc, f1 } from './comun';
import { capasEn, piezasEn, textosEco, verbosEn } from './ecosistema-textos';
import { avenida } from './avenida';
import { caja, trazo, type Punto } from './trazo';
import { capas, componentes, EXTERIOR, maquinas, relaciones, UNIDIRECCIONAL, type Capa, type Componente, type Maquina } from './ecosistema-piezas';

interface Plano {
    capas: boolean;
    corredores: number[];
    pad: [number, number, number, number];
    puntos: Record<string, Punto>;
}

const AMPLIO: Plano = {
    capas: true,
    corredores: [125, 262, 400],
    pad: [55, 40, 55, 52],
    puntos: {
        bastion: [230, 60], cdn: [430, 60], gateway: [600, 60], ci: [720, 60], registro: [840, 60], staging: [960, 60], runner: [1085, 60],
        web: [190, 190], visor: [310, 190], panel: [430, 190], api: [560, 190], mcp: [690, 190], qgis: [825, 190], intranet: [960, 190], asistencias: [1100, 190],
        mapas: [220, 330], secretos: [400, 330], cola: [625, 330], sso: [850, 330], obs: [1060, 330], smtp: [955, 400],
        db: [220, 460], replica: [360, 460], s3: [500, 460], respaldo: [780, 460], alertas: [1130, 400],
    },
};

const MOVIL: Plano = {
    capas: false,
    corredores: [118, 213, 300, 385, 473],
    pad: [40, 30, 40, 40],
    puntos: {
        bastion: [43, 70], cdn: [125, 70], gateway: [210, 70], ci: [295, 70], registro: [365, 70],
        web: [45, 165], visor: [115, 165], panel: [185, 165], api: [280, 165], mcp: [345, 165],
        intranet: [45, 260], asistencias: [120, 260], smtp: [215, 260], cola: [310, 260],
        runner: [45, 340], staging: [120, 340], qgis: [215, 340], alertas: [315, 340],
        mapas: [50, 430], secretos: [145, 430], sso: [240, 430], obs: [340, 430],
        db: [50, 515], replica: [145, 515], s3: [240, 515], respaldo: [340, 515],
    },
};

const BANDAS: Record<Exclude<Capa, 'externo'>, number> = { entrada: 60, aplicaciones: 190, plataforma: 330, datos: 460 };

export const ESTIRAMIENTOS = [1, 1.12, 1.24, 1.36];

const estirar = (y: number, f: number) => 60 + (y - 60) * f;

const estirado = (p: Plano, f: number): Plano => ({
    ...p,
    corredores: p.corredores.map((c) => estirar(c, f)),
    puntos: Object.fromEntries(Object.entries(p.puntos).map(([id, [x, y]]) => [id, [x, estirar(y, f)] as Punto])),
});

export const altoDe = (f: number) => ECO.alto + Math.round((BANDAS.datos - BANDAS.entrada) * (f - 1));

export const COMPRESIONES = [1.24, 1.12, 1, 0.92, 0.84];

const altoMovilDe = (f: number) => ECO.movilAlto - Math.round(455 * (1 - f));

export const ECO = { y0: -14, ancho: 1200, alto: 550, movilY0: 12, movilAncho: 400, movilAlto: 600 };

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
    '<path d="M0 0V-20" pathLength="1" class="envio"/><circle r="3" class="nucleo"/>';

const ABIERTA = '<circle r="7" class="aura"/><path d="M0 -5V-14M-3 -11L0 -14L3 -11" class="flecha sube"/>' +
    '<path d="M0 3V12M-3 9L0 12L3 9" class="flecha baja"/><circle r="3" class="nucleo"/>';

const escudo = (x: number, y: number, [titulo, l1, l2, aria]: string[], zona = 130, tip = -8) => `<g class="waf" tabindex="0" role="note" aria-label="${aria}">` +
    `<rect x="${x - 10}" y="${y - 10}" width="${zona}" height="20" class="waf-zona"/>` +
    `<g transform="translate(${x} ${y}) scale(0.5)"><path d="M0 -12L10 -8V0C10 7 5 11 0 13C-5 11 -10 7 -10 0V-8Z"/><path d="M-4 0L-1 3L5 -4" class="palomita"/></g>` +
    `<g class="waf-tip" transform="translate(${x + tip} ${y + 14})"><rect width="236" height="46" rx="6"/>` +
    `<text x="10" y="17" class="waf-tip-titulo">${titulo}</text><text x="10" y="32">${l1}</text><text x="10" y="42">${l2}</text></g></g>`;

const nivel = (c: Capa) => capas.findIndex((k) => k.id === c);

interface Local {
    componentes: Componente[];
    maquinas: Maquina[];
    capas: typeof capas;
    rolDe: (id: string) => string;
    waf: string[];
}

function plano(base: Plano, movil: boolean, L: Local, f = 1) {
    const p = estirado(base, f);
    const punto = (id: string): Punto => p.puntos[id] ?? [0, 0];
    const bandas = p.capas ? L.capas.map((k) => {
        const y = estirar(BANDAS[k.id], f);
        const entrada = k.id === 'entrada';
        return `<g class="eco-capa" style="--n:${nivel(k.id)}"><path class="banda" d="M24 ${y}H1176"/>` +
            `<text class="capa-etq" x="${entrada ? 42 : 24}" y="${y - 12}">${k.nombre.toUpperCase()}${entrada ? '<tspan class="waf-etq" dx="6">WAF</tspan>' : ''}</text></g>`;
    }).join('') : '';
    const pre = `${movil ? 'm' : 'a'}${Math.round(f * 100)}`;
    const cajas = L.maquinas.map((m, i) => {
        const [x, y, w, h] = caja(m.miembros.map(punto), p.pad);
        const t = movil ? 12 : 16;
        const puerta = m.entrante ? ABIERTA : m.exterior ? SALIDA : '<circle r="2.6"/>';
        return `<g class="vm${m.interna ? ' interna' : ''}${m.escalable ? ' escalable' : ''} ${m.exterior ? 'exterior' : 'cerrada'}" data-id="${m.id}" data-miembros="${m.miembros.join(' ')}" tabindex="0" role="button" ` +
            `aria-label="${esc(m.rol)}: ${m.miembros.map(L.rolDe).join(', ')}" style="--k:${i}">` +
            `${m.escalable ? `<rect class="capa-replica" data-capa="1" x="${f1(x + 6)}" y="${f1(y - 6)}" width="${f1(w)}" height="${f1(h)}" rx="10"/>` : ''}` +
            `<rect id="${pre}-vm-${m.id}" class="caja" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="10" pathLength="1"/>` +
            `<text class="vm-etq" x="${f1(x + 10)}" y="${f1(y + t)}">${esc(m.rol.toUpperCase())}<tspan class="vm-detalle" dx="6">${esc(m.detalle)}</tspan></text>` +
            `<g class="puerta${m.entrante ? ' abierta' : ''}" transform="translate(${f1(x + w - 16)} ${f1(y)})">${puerta}</g></g>`;
    }).join('');
    const tramos = relaciones.filter(([, , tipo]) => tipo !== 'aloja').map(([a, b, tipo], k) => {
        const una = UNIDIRECCIONAL.has(tipo);
        const d = trazo(punto(a), punto(b));
        return `<path class="eco-arista${una ? ' unidireccional' : ''}"${una ? ` marker-end="url(#flecha-${pre})"` : ''} data-a="${a}" data-b="${b}" d="${d}" pathLength="1" style="--k:${k}"/>` +
            `<path class="paquete" data-a="${a}" data-b="${b}" d="${d}" pathLength="1"/>`;
    }).join('');
    const [x0, y0, ancho, alto] = movil ? [0, ECO.movilY0, ECO.movilAncho, altoMovilDe(f)] : [0, ECO.y0, ECO.ancho, altoDe(f)];
    const malla = {
        x0, y0: Math.floor(y0 / 5) * 5, ancho, alto: alto + 5, corredores: p.corredores,
        obstaculos: L.maquinas.map((m) => caja(m.miembros.map(punto), p.pad)),
    };
    const avenidas = relaciones.filter(([, , tipo]) => tipo !== 'aloja')
        .map(([a, b], k) => `<path class="avenida" data-a="${a}" data-b="${b}" d="${avenida(punto(a), punto(b), malla)}" pathLength="1" style="--k:${k}"/>`).join('');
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
    const borde = L.maquinas.find((m) => m.id === 'vm-borde');
    const [bx, by] = borde ? caja(borde.miembros.map(punto), p.pad) : [22, 14];
    const waf = p.capas
        ? escudo(30, BANDAS.entrada - 15.5, L.waf)
        : `${escudo(bx + 44, by + 9, L.waf, 44, -150)}<text class="capa-etq waf-movil" x="${f1(bx + 50)}" y="${f1(by + 12)}"><tspan class="waf-etq">WAF</tspan></text>`;
    const ICONOS_CAPA: Record<string, string> = {
        aplicaciones: 'M-6 -5H6V5H-6ZM-6 -2H6',
        plataforma: 'M0 -6L5.2 -3V3L0 6L-5.2 3V-3Z',
        datos: 'M-5 -3.5V3.5Q-5 5.5 0 5.5Q5 5.5 5 3.5V-3.5M-5 -3.5Q-5 -5.5 0 -5.5Q5 -5.5 5 -3.5Q5 -1.5 0 -1.5Q-5 -1.5 -5 -3.5',
    };
    const iconosCapa = p.capas ? L.capas.filter((k) => ICONOS_CAPA[k.id]).map((k) =>
        `<g class="capa-ico" transform="translate(30 ${f1(estirar(BANDAS[k.id], f) - 15)})"><title>${esc(k.nombre)}</title>` +
        `<circle r="11" class="toque-ico"/><path d="${ICONOS_CAPA[k.id]}"/></g>`).join('') : '';
    const principal = `${marcador}</defs>${iconosCapa}<g class="cajas">${cajas}</g><g class="avenidas">${avenidas}</g><g class="enlaces">${tramos}</g>${nodos}${waf}`;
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
            serie: 'capa' in c ? `${nombreCapa(c.capa)}${c.interna ? T.interna : ''}` : T.infra(c.entrante ? 2 : c.exterior ? 1 : 0),
            internet: 'capa' in c
                ? !c.interna && (c.capa === 'entrada' || c.capa === 'externo' || EXTERIOR.has(c.id) || relaciones.some(([a, b, t]) => a === 'gateway' && b === c.id && t === 'expone'))
                : c.exterior,
        })),
        svgs: ESTIRAMIENTOS.map((f) => ({ f, alto: altoDe(f), ...plano(AMPLIO, false, L, f) })),
        svgsMovil: COMPRESIONES.map((f) => ({ f, alto: altoMovilDe(f), ...plano(MOVIL, true, L, f) })),
    };
}

const cache = new Map<Idioma, ReturnType<typeof armar>>();

export const ecosistemaDe = (idioma: Idioma) => {
    const hecho = cache.get(idioma) ?? armar(idioma);
    cache.set(idioma, hecho);
    return hecho;
};
