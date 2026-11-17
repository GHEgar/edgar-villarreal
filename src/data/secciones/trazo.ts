export type Punto = [number, number];

const f1 = (n: number) => n.toFixed(1);

export const trazo = ([ax, ay]: Punto, [bx, by]: Punto) => {
    if (Math.abs(ay - by) < 24) {
        const baja = Math.max(ay, by) + 36 + Math.abs(bx - ax) * 0.12;
        return `M${f1(ax)} ${f1(ay)}C${f1(ax)} ${f1(baja)} ${f1(bx)} ${f1(baja)} ${f1(bx)} ${f1(by)}`;
    }
    const m = (ay + by) / 2;
    return `M${f1(ax)} ${f1(ay)}C${f1(ax)} ${f1(m)} ${f1(bx)} ${f1(m)} ${f1(bx)} ${f1(by)}`;
};

export const caja = (puntos: Punto[], [l, t, r, b]: [number, number, number, number]) => {
    const xs = puntos.map(([x]) => x);
    const ys = puntos.map(([, y]) => y);
    const x = Math.min(...xs) - l;
    const y = Math.min(...ys) - t;
    return [x, y, Math.max(...xs) + r - x, Math.max(...ys) + b - y] as const;
};
