export type Punto = [number, number];

export const ANCHO = 780;
export const ALTO = 560;
export const X0 = 40;
export const X1 = ANCHO - 40;
export const Y0 = 46;
export const Y1 = 470;
export const REGLA = 506;
export const CENTRO: Punto = [ANCHO / 2, (Y0 + Y1) / 2];

const f1 = (n: number) => n.toFixed(1);

export const radio = (producto: boolean) => (producto ? 7.5 : 4.5);

export const curva = ([ax, ay]: Punto, [bx, by]: Punto, [cx, cy]: Punto = CENTRO) =>
    `M${f1(ax)} ${f1(ay)}Q${f1(cx + (ax + bx - 2 * cx) * 0.3)} ${f1(cy + (ay + by - 2 * cy) * 0.3)} ${f1(bx)} ${f1(by)}`;

export const rotulo = ([x, y]: Punto, producto: boolean, centro: Punto | null) => {
    const d = radio(producto) + 5;
    if (centro && Math.hypot(x - centro[0], y - centro[1]) < 1) return { x: 0, y: -d - 6, ancla: 'middle' };
    const izquierda = centro ? x < centro[0] - 1 : x > X1 - 70;
    return izquierda ? { x: -d, y: 3.5, ancla: 'end' } : { x: d, y: 3.5, ancla: 'start' };
};

export function juntar(elegido: number, vecinos: number[], libre: Punto[]): Punto[] {
    const [cx, cy] = CENTRO;
    const n = vecinos.length;
    const rx = Math.min(250, 95 + n * 9);
    const ry = Math.min(180, 70 + n * 7);
    const destino = libre.map(([x, y]): Punto => {
        const dx = x - cx;
        const dy = y - cy || -1;
        const e = Math.hypot(dx / (rx + 60), dy / (ry + 46));
        if (e >= 1) return [x, y];
        const k = 1 / Math.max(e, 0.01);
        return [Math.min(X1, Math.max(X0, cx + dx * k)), Math.min(Y1 + 14, Math.max(Y0 - 24, cy + dy * k))];
    });
    destino[elegido] = CENTRO;
    const angulo = (i: number) => Math.atan2((libre[i]?.[1] ?? cy) - cy, (libre[i]?.[0] ?? cx) - cx);
    const orden = [...vecinos].sort((a, b) => angulo(a) - angulo(b));
    const inicio = orden[0] === undefined ? 0 : angulo(orden[0]);
    orden.forEach((i, k) => {
        const a = inicio + (k / Math.max(1, n)) * Math.PI * 2;
        destino[i] = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    });
    return destino;
}
