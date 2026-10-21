import { proyectos } from '../proyectos';
import { esc, f1 } from './comun';

export const ANCHO = 780;
export const ALTO = 560;
const CX = ANCHO / 2;
const CY = ALTO / 2;

const frecuencia = new Map<string, number>();
for (const p of proyectos) for (const t of new Set(p.tecnologias)) frecuencia.set(t, (frecuencia.get(t) ?? 0) + 1);
const peso = (t: string) => Math.log(proyectos.length / (frecuencia.get(t) ?? 1)) ** 2;
const norma = (a: string[]) => Math.sqrt([...new Set(a)].reduce((s, t) => s + peso(t), 0));

const afinidad = (a: string[], b: string[]) => {
    const B = new Set(b);
    const comun = [...new Set(a)].filter((t) => B.has(t)).reduce((s, t) => s + peso(t), 0);
    const n = norma(a) * norma(b);
    return n ? comun / n : 0;
};

const productos = proyectos.map((_, i) => i).filter((i) => !proyectos[i]?.iconoId);
const libs = proyectos.map((_, i) => i).filter((i) => !!proyectos[i]?.iconoId);
const tec = (i: number) => proyectos[i]?.tecnologias ?? [];

const masCercano = (i: number) =>
    productos.reduce((m, j) => (afinidad(tec(i), tec(j)) > afinidad(tec(i), tec(m)) ? j : m), productos[0] ?? 0);

const pos: Array<[number, number]> = [];
productos.forEach((i, k) => {
    const a = -Math.PI / 2 + (k / productos.length) * Math.PI * 2;
    pos[i] = [CX + Math.cos(a) * 125, CY + Math.sin(a) * 100];
});
const orden = [...libs].sort(
    (a, b) => productos.indexOf(masCercano(a)) - productos.indexOf(masCercano(b)) || (proyectos[a]?.nombre ?? '').localeCompare(proyectos[b]?.nombre ?? '')
);
orden.forEach((i, k) => {
    const a = -Math.PI / 2 + ((k + 0.5) / orden.length) * Math.PI * 2;
    pos[i] = [CX + Math.cos(a) * 310, CY + Math.sin(a) * 222];
});

export const aristas: Array<[number, number, number]> = libs.map((i) => [i, masCercano(i), afinidad(tec(i), tec(masCercano(i)))]);
for (let a = 0; a < productos.length; a++) {
    for (let b = a + 1; b < productos.length; b++) {
        const pa = productos[a] ?? 0;
        const pb = productos[b] ?? 0;
        const s = afinidad(tec(pa), tec(pb));
        if (s > 0.3) aristas.push([pa, pb, s]);
    }
}

const punto = (i: number) => pos[i] ?? [CX, CY];
const curva = ([i, j]: [number, number, number]) => {
    const [ax, ay] = punto(i);
    const [bx, by] = punto(j);
    return `M${f1(ax)} ${f1(ay)}Q${f1(CX + (ax + bx - 2 * CX) * 0.3)} ${f1(CY + (ay + by - 2 * CY) * 0.3)} ${f1(bx)} ${f1(by)}`;
};

const orbitas = `<g class="orbitas"><ellipse cx="${CX}" cy="${CY}" rx="125" ry="100" stroke-dasharray="2 5"/>` +
    `<ellipse cx="${CX}" cy="${CY}" rx="310" ry="222" stroke-dasharray="2 6"><animate attributeName="stroke-dashoffset" values="0;-80" dur="20s" repeatCount="indefinite"/></ellipse>` +
    `<ellipse cx="${CX}" cy="${CY}" rx="215" ry="160" opacity="0.5"/></g>`;

const enlaces = aristas
    .map((ar, k) => `<path class="arista" data-a="${ar[0]}" data-b="${ar[1]}" d="${curva(ar)}" stroke-width="${f1(0.5 + ar[2] * 1.4)}"/>` +
        `<circle class="viajero" data-a="${ar[0]}" data-b="${ar[1]}" r="1.8"><animateMotion path="${curva(ar)}" dur="${f1(2.6 + (k % 4) * 0.5)}s" begin="${f1(k * 0.3)}s" repeatCount="indefinite"/></circle>`)
    .join('');

const nodos = proyectos
    .map((p, i) => {
        const producto = !p.iconoId;
        const r = producto ? 10 : 5.5;
        const [px, py] = punto(i);
        const derecha = px > CX;
        const lx = producto ? px : px + (derecha ? 10 : -10);
        const ly = producto ? py - r - 8 : py + 4;
        const ancla = producto ? 'middle' : derecha ? 'start' : 'end';
        return `<g class="nodo${producto ? ' producto' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.nombre)}">` +
            (producto ? `<circle cx="${f1(px)}" cy="${f1(py)}" r="${r + 8}" class="halo"/>` : '') +
            `<circle cx="${f1(px)}" cy="${f1(py)}" r="${r}" class="cuerpo"/>` +
            `<text x="${f1(lx)}" y="${f1(ly)}" text-anchor="${ancla}" class="${producto ? 'etq-f' : 'etq-t'}">${esc(p.nombre)}</text></g>`;
    })
    .join('');

export const svgConstelacion = `${orbitas}<text x="${CX}" y="${CY + 4}" text-anchor="middle" class="etq">EAVP</text>${enlaces}${nodos}`;

export const vecinosDe = (i: number) => aristas.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a));
export const cercanoDe = (i: number) => (proyectos[i]?.iconoId ? masCercano(i) : null);
export const inicial = productos[1] ?? 0;

export const MOVIL_ANCHO = 340;
export const MOVIL_ALTO = 560;
const MX = MOVIL_ANCHO / 2;
const MY = MOVIL_ALTO / 2;
const posMovil: Array<[number, number]> = [];
const angulo: number[] = [];
productos.forEach((i, k) => {
    const a = -Math.PI / 2 + (k / productos.length) * Math.PI * 2;
    posMovil[i] = [MX + Math.cos(a) * 42, MY + Math.sin(a) * 92];
});
orden.forEach((i, k) => {
    const a = -Math.PI / 2 + ((k + 0.5) / orden.length) * Math.PI * 2;
    angulo[i] = a;
    posMovil[i] = [MX + Math.cos(a) * 96, MY + Math.sin(a) * 250];
});
const puntoMovil = (i: number) => posMovil[i] ?? [MX, MY];

const rotuloMovil = (i: number, producto: boolean) => {
    const [px, py] = puntoMovil(i);
    const nombre = esc(proyectos[i]?.nombre ?? '');
    if (producto && py <= MY) return `<text x="${f1(px)}" y="${f1(py - 12)}" text-anchor="middle" class="etq-f">${nombre}</text>`;
    if (producto) return `<text x="${f1(px + (px < MX ? 6 : -6))}" y="${f1(py + 19)}" text-anchor="${px < MX ? 'end' : 'start'}" class="etq-f">${nombre}</text>`;
    const a = angulo[i] ?? 0;
    const c = Math.cos(a);
    const ancla = Math.abs(c) < 0.08 ? 'middle' : c > 0 ? 'start' : 'end';
    const dx = c * 8 + (ancla === 'start' ? 3 : ancla === 'end' ? -3 : 0);
    const dy = Math.abs(c) < 0.6 ? Math.sin(a) * 6 : 0;
    return `<text x="${f1(px + dx)}" y="${f1(py + dy + 3)}" text-anchor="${ancla}" class="etq-t">${nombre}</text>`;
};

export const svgConstelacionMovil = `<g class="orbitas"><ellipse cx="${MX}" cy="${MY}" rx="96" ry="250" stroke-dasharray="2 5"/><ellipse cx="${MX}" cy="${MY}" rx="42" ry="92" stroke-dasharray="2 5"/><ellipse cx="${MX}" cy="${MY}" rx="70" ry="172" opacity="0.5"/></g>` +
    aristas
        .map(([a, b, s]) => {
            const [ax, ay] = puntoMovil(a);
            const [bx, by] = puntoMovil(b);
            return `<path class="arista" data-a="${a}" data-b="${b}" d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}" stroke-width="${f1(0.4 + s)}"/>`;
        })
        .join('') +
    proyectos
        .map((p, i) => {
            const [px, py] = puntoMovil(i);
            const producto = !p.iconoId;
            return `<g class="nodo${producto ? ' producto' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.nombre)}">` +
                `<circle cx="${f1(px)}" cy="${f1(py)}" r="16" class="toque"/>` +
                `<circle cx="${f1(px)}" cy="${f1(py)}" r="${producto ? 7 : 4.5}" class="cuerpo"/>${rotuloMovil(i, producto)}</g>`;
        })
        .join('');
