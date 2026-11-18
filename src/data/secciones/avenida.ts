import type { Punto } from './trazo';

const f1 = (n: number) => n.toFixed(1);

const corredor = (ay: number, by: number, corredores: number[]) => {
    const lo = Math.min(ay, by);
    const hi = Math.max(ay, by);
    const entre = corredores.filter((c) => c > lo + 1 && c < hi - 1);
    const pool = entre.length ? entre : corredores;
    return pool.reduce((m, c) => (Math.abs(c - ay) < Math.abs(m - ay) ? c : m), pool[0] ?? (ay + by) / 2);
};

const limpiar = (pts: Punto[]) => pts.filter((p, i) => {
    const q = pts[i - 1];
    return !q || Math.abs(q[0] - p[0]) > 0.5 || Math.abs(q[1] - p[1]) > 0.5;
});

export const avenida = (a: Punto, b: Punto, corredores: number[], r = 10) => {
    const c = corredor(a[1], b[1], corredores);
    const pts = limpiar([a, [a[0], c], [b[0], c], b]);
    let d = `M${f1(pts[0]?.[0] ?? 0)} ${f1(pts[0]?.[1] ?? 0)}`;
    for (let i = 1; i < pts.length; i++) {
        const p = pts[i] as Punto;
        const ant = pts[i - 1] as Punto;
        const sig = pts[i + 1];
        if (!sig) {
            d += `L${f1(p[0])} ${f1(p[1])}`;
            break;
        }
        const l1 = Math.hypot(p[0] - ant[0], p[1] - ant[1]);
        const l2 = Math.hypot(sig[0] - p[0], sig[1] - p[1]);
        const k = Math.min(r, l1 / 2, l2 / 2);
        const e: Punto = [p[0] - ((p[0] - ant[0]) / l1) * k, p[1] - ((p[1] - ant[1]) / l1) * k];
        const s: Punto = [p[0] + ((sig[0] - p[0]) / l2) * k, p[1] + ((sig[1] - p[1]) / l2) * k];
        d += `L${f1(e[0])} ${f1(e[1])}Q${f1(p[0])} ${f1(p[1])} ${f1(s[0])} ${f1(s[1])}`;
    }
    return d;
};
