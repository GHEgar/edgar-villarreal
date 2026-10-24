import { proyectos } from '../proyectos';
import { curva, radio, REGLA, rotulo, X0, X1, Y0, Y1, type Punto } from './cielo';
import { esc, f1 } from './comun';

export { ALTO, ANCHO } from './cielo';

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

const masCercano = (i: number) => {
    const usuario = productos.find((j) => proyectos[j]?.usa?.includes(proyectos[i]?.nombre ?? ''));
    return usuario ?? productos.reduce((m, j) => (afinidad(tec(i), tec(j)) > afinidad(tec(i), tec(m)) ? j : m), productos[0] ?? 0);
};

const orden = [...libs].sort(
    (a, b) => productos.indexOf(masCercano(a)) - productos.indexOf(masCercano(b)) || (proyectos[a]?.nombre ?? '').localeCompare(proyectos[b]?.nombre ?? '')
);
const indice = new Map(proyectos.map((p, i) => [p.nombre, i]));
const vistas = new Set<string>();
export const aristas: Array<[number, number, number]> = productos.flatMap((j) =>
    (proyectos[j]?.usa ?? []).flatMap((nombre) => {
        const i = indice.get(nombre);
        const clave = [i, j].sort().join('-');
        if (i === undefined || vistas.has(clave)) return [];
        vistas.add(clave);
        return [[i, j, afinidad(tec(i), tec(j))] as [number, number, number]];
    })
);

const porFecha = proyectos
    .map((_, i) => i)
    .sort((a, b) => (proyectos[a]?.inicio ?? '').localeCompare(proyectos[b]?.inicio ?? '') || (proyectos[a]?.nombre ?? '').localeCompare(proyectos[b]?.nombre ?? ''));
const paso = (X1 - X0) / proyectos.length;
const xDe = (k: number) => X0 + (k + 0.5) * paso;

const azar = (t: string) => {
    let h = 2166136261;
    for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};

export const libre: Punto[] = [];
porFecha.forEach((i, k) => {
    libre[i] = [xDe(k), Y0 + azar(proyectos[i]?.nombre ?? '') * (Y1 - Y0)];
});
for (let vuelta = 0; vuelta < 120; vuelta++) {
    for (let a = 0; a < libre.length; a++) {
        for (let b = a + 1; b < libre.length; b++) {
            const pa = libre[a];
            const pb = libre[b];
            if (!pa || !pb || Math.abs(pa[0] - pb[0]) > 74) continue;
            const dy = pb[1] - pa[1];
            if (Math.abs(dy) >= 24) continue;
            const empuje = (24 - Math.abs(dy)) / 2;
            const signo = dy >= 0 ? 1 : -1;
            pa[1] = Math.min(Y1, Math.max(Y0, pa[1] - signo * empuje));
            pb[1] = Math.min(Y1, Math.max(Y0, pb[1] + signo * empuje));
        }
    }
}

const punto = (i: number): Punto => libre[i] ?? [X0, Y0];

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const tramos = (clave: (inicio: string) => string) => {
    const lista: Array<{ clave: string; desde: number; hasta: number }> = [];
    porFecha.forEach((i, k) => {
        const c = clave(proyectos[i]?.inicio ?? '');
        const ultimo = lista[lista.length - 1];
        if (ultimo?.clave === c) ultimo.hasta = k;
        else lista.push({ clave: c, desde: k, hasta: k });
    });
    return lista.map((t) => ({ ...t, x0: X0 + t.desde * paso, x1: X0 + (t.hasta + 1) * paso }));
};

const anios = tramos((f) => f.slice(0, 4))
    .map((t, k) => {
        const ancho = t.x1 - t.x0;
        const etiqueta = ancho >= 34 ? t.clave : `’${t.clave.slice(2)}`;
        return (k ? `<path class="corte" d="M${f1(t.x0)} ${REGLA - 9}V${REGLA + 30}"/>` : '') +
            `<text x="${f1(t.x0 + ancho / 2)}" y="${REGLA + 30}" text-anchor="middle" class="anio">${etiqueta}</text>`;
    })
    .join('');
const meses = tramos((f) => f.slice(0, 7))
    .map((t, k) => {
        const ancho = t.x1 - t.x0;
        const mes = MESES[Number(t.clave.slice(5, 7)) - 1] ?? '';
        const etiqueta = ancho >= 70 ? `${mes} ${t.clave.slice(0, 4)}` : ancho >= 17 ? mes : '';
        return (k ? `<path class="corte menor" d="M${f1(t.x0)} ${REGLA - 5}V${REGLA + 5}"/>` : '') +
            (etiqueta ? `<text x="${f1(t.x0 + ancho / 2)}" y="${REGLA + 16}" text-anchor="middle" class="mes">${etiqueta}</text>` : '');
    })
    .join('');
const marcas = porFecha
    .map((i, k) => `<path class="marca" data-i="${i}" d="M${f1(xDe(k))} ${REGLA - 4}V${REGLA + 4}"/>`)
    .join('');
const regla = `<g class="regla" aria-hidden="true"><path class="eje" d="M${X0} ${REGLA}H${X1}"/>${meses}${anios}${marcas}` +
    `<text x="${X1}" y="${REGLA + 46}" text-anchor="end" class="nota">cada marca es un proyecto, por fecha de inicio</text></g>`;

const enlaces = aristas
    .map(([a, b, s], k) => {
        const d = curva(punto(a), punto(b));
        return `<path class="arista" data-a="${a}" data-b="${b}" d="${d}" stroke-width="${f1(0.5 + s * 1.4)}"/>` +
            `<circle class="viajero" data-a="${a}" data-b="${b}" r="1.8"><animateMotion path="${d}" dur="${f1(2.6 + (k % 4) * 0.5)}s" begin="${f1(k * 0.3)}s" repeatCount="indefinite"/></circle>`;
    })
    .join('');

const nodos = proyectos
    .map((p, i) => {
        const producto = !p.iconoId;
        const [px, py] = punto(i);
        const r = rotulo([px, py], producto, null);
        return `<g class="nodo${producto ? ' producto' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${p.inicio.slice(0, 4)}" transform="translate(${f1(px)} ${f1(py)})">` +
            (producto ? `<circle r="${radio(true) + 7}" class="halo"/>` : '') +
            `<path class="guia" d="M0 ${f1(radio(producto) + 3)}V${f1(REGLA - 6 - py)}"/>` +
            `<circle r="${radio(producto)}" class="cuerpo"/>` +
            `<text x="${r.x}" y="${r.y}" text-anchor="${r.ancla}" class="${producto ? 'etq-f' : 'etq-t'}">${esc(p.nombre)}</text></g>`;
    })
    .join('');

export const svgConstelacion = `${regla}<g class="enlaces">${enlaces}</g>${nodos}`;

export const vecinosDe = (i: number) => aristas.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a));

export const MOVIL_ANCHO = 400;
export const MOVIL_ALTO = 660;
const MX = MOVIL_ANCHO / 2;
const MY = MOVIL_ALTO / 2;
const posMovil: Array<[number, number]> = [];
const angulo: number[] = [];
productos.forEach((i, k) => {
    posMovil[i] = [MX + (k % 2 ? 16 : -16), MY - 230 + (k * 460) / Math.max(1, productos.length - 1)];
});
orden.forEach((i, k) => {
    const a = -Math.PI / 2 + ((k + 0.5) / orden.length) * Math.PI * 2;
    angulo[i] = a;
    posMovil[i] = [MX + Math.cos(a) * 140, MY + Math.sin(a) * 300];
});
const puntoMovil = (i: number) => posMovil[i] ?? [MX, MY];

const rotuloMovil = (i: number, producto: boolean) => {
    const [px, py] = puntoMovil(i);
    const nombre = esc(proyectos[i]?.nombre ?? '');
    if (producto) return `<text x="${f1(px < MX ? px - 11 : px + 11)}" y="${f1(py + 3.5)}" text-anchor="${px < MX ? 'end' : 'start'}" class="etq-f">${nombre}</text>`;
    const a = angulo[i] ?? 0;
    const c = Math.cos(a);
    const ancla = Math.abs(c) < 0.08 ? 'middle' : c > 0 ? 'start' : 'end';
    const dx = c * 8 + (ancla === 'start' ? 3 : ancla === 'end' ? -3 : 0);
    const dy = Math.abs(c) < 0.6 ? Math.sin(a) * 6 : 0;
    return `<text x="${f1(px + dx)}" y="${f1(py + dy + 3)}" text-anchor="${ancla}" class="etq-t">${nombre}</text>`;
};

export const svgConstelacionMovil = `<g class="orbitas"><ellipse cx="${MX}" cy="${MY}" rx="140" ry="300" stroke-dasharray="2 5"/><path d="M${MX} ${MY - 245}V${MY + 245}" stroke-dasharray="2 5"/></g>` +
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
