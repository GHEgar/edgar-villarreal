export type Punto = [number, number];

export interface Lienzo {
    ancho: number;
    alto: number;
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    centro: Punto;
    rx: number;
    ry: number;
    holgura: number;
}

export const AMPLIO: Lienzo = {
    ancho: 780,
    alto: 560,
    x0: 40,
    x1: 740,
    y0: 46,
    y1: 470,
    centro: [390, 258],
    rx: 250,
    ry: 180,
    holgura: 60,
};

export const MOVIL: Lienzo = {
    ancho: 400,
    alto: 660,
    x0: 74,
    x1: 384,
    y0: 28,
    y1: 632,
    centro: [228, 330],
    rx: 118,
    ry: 250,
    holgura: 34,
};

export const REGLA = 506;
export const REGLA_MOVIL = 38;

const f1 = (n: number) => n.toFixed(1);

export const radio = (producto: boolean) => (producto ? 7.5 : 4.5);

export const curva = ([ax, ay]: Punto, [bx, by]: Punto, [cx, cy]: Punto) =>
    `M${f1(ax)} ${f1(ay)}Q${f1(cx + (ax + bx - 2 * cx) * 0.3)} ${f1(cy + (ay + by - 2 * cy) * 0.3)} ${f1(bx)} ${f1(by)}`;

export const rotulo = ([x, y]: Punto, producto: boolean, centro: Punto | null, lienzo: Lienzo) => {
    const d = radio(producto) + 5;
    if (centro && Math.hypot(x - centro[0], y - centro[1]) < 1) return { x: 0, y: -d - 6, ancla: 'middle' };
    const izquierda = centro ? x < centro[0] - 1 : x > lienzo.x1 - 70;
    return izquierda ? { x: -d, y: 3.5, ancla: 'end' } : { x: d, y: 3.5, ancla: 'start' };
};

export function juntar(elegido: number, vecinos: number[], libre: Punto[], lienzo: Lienzo): Punto[] {
    const { centro, holgura, x0, x1, y0, y1 } = lienzo;
    const [cx, cy] = centro;
    const n = vecinos.length;
    const rx = Math.min(lienzo.rx, lienzo.rx * 0.38 + n * lienzo.rx * 0.036);
    const ry = Math.min(lienzo.ry, lienzo.ry * 0.38 + n * lienzo.ry * 0.039);
    const destino = libre.map(([x, y]): Punto => {
        const dx = x - cx;
        const dy = y - cy || -1;
        const e = Math.hypot(dx / (rx + holgura), dy / (ry + holgura * 0.77));
        if (e >= 1) return [x, y];
        const k = 1 / Math.max(e, 0.01);
        return [Math.min(x1, Math.max(x0, cx + dx * k)), Math.min(y1 + 14, Math.max(y0 - 24, cy + dy * k))];
    });
    destino[elegido] = centro;
    const angulo = (i: number) => Math.atan2((libre[i]?.[1] ?? cy) - cy, (libre[i]?.[0] ?? cx) - cx);
    const orden = [...vecinos].sort((a, b) => angulo(a) - angulo(b));
    const inicio = orden[0] === undefined ? 0 : angulo(orden[0]);
    orden.forEach((i, k) => {
        const a = inicio + (k / Math.max(1, n)) * Math.PI * 2;
        destino[i] = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    });
    return destino;
}
