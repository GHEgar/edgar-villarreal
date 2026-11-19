import type { Punto } from './trazo';

const f1 = (n: number) => n.toFixed(1);

export type Rect = readonly [number, number, number, number];

export interface Malla {
    x0: number;
    y0: number;
    ancho: number;
    alto: number;
    corredores: number[];
    obstaculos: Rect[];
}

const R = 5;
const GIRO = 8;
const VIA = 0.35;
const MARGEN = 9;
const ENCIERRO = 4;
const DIRS: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const dentro = ([x, y, w, h]: Rect, [px, py]: Punto, m = 0) => px >= x - m && px <= x + w + m && py >= y - m && py <= y + h + m;

class Monticulo {
    private datos: Array<[number, number]> = [];

    get vacio() {
        return this.datos.length === 0;
    }

    meter(f: number, v: number) {
        const d = this.datos;
        d.push([f, v]);
        let i = d.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if ((d[p] as [number, number])[0] <= f) break;
            [d[i], d[p]] = [d[p] as [number, number], d[i] as [number, number]];
            i = p;
        }
    }

    sacar() {
        const d = this.datos;
        const tope = d[0] as [number, number];
        const ultimo = d.pop() as [number, number];
        if (d.length) {
            d[0] = ultimo;
            let i = 0;
            for (;;) {
                const l = i * 2 + 1;
                const r = l + 1;
                let m = i;
                if (l < d.length && (d[l] as [number, number])[0] < (d[m] as [number, number])[0]) m = l;
                if (r < d.length && (d[r] as [number, number])[0] < (d[m] as [number, number])[0]) m = r;
                if (m === i) break;
                [d[i], d[m]] = [d[m] as [number, number], d[i] as [number, number]];
                i = m;
            }
        }
        return tope[1];
    }
}

const ruta = (a: Punto, b: Punto, malla: Malla): Punto[] | null => {
    const W = Math.floor(malla.ancho / R) + 1;
    const H = Math.floor(malla.alto / R) + 1;
    const celda = ([x, y]: Punto): [number, number] => [Math.round((x - malla.x0) / R), Math.round((y - malla.y0) / R)];
    const punto = (cx: number, cy: number): Punto => [malla.x0 + cx * R, malla.y0 + cy * R];
    const rects = malla.obstaculos.filter((r) => !dentro(r, a) && !dentro(r, b));
    const propias = malla.obstaculos.filter((r) => dentro(r, a) || dentro(r, b));
    const pintar = (lista: Rect[]) => {
        const m = new Uint8Array(W * H);
        lista.forEach(([x, y, w, h]) => {
            const cx0 = Math.max(0, Math.ceil((x - MARGEN - malla.x0) / R));
            const cx1 = Math.min(W - 1, Math.floor((x + w + MARGEN - malla.x0) / R));
            const cy0 = Math.max(0, Math.ceil((y - MARGEN - malla.y0) / R));
            const cy1 = Math.min(H - 1, Math.floor((y + h + MARGEN - malla.y0) / R));
            for (let cy = cy0; cy <= cy1; cy++) m.fill(1, cy * W + cx0, cy * W + cx1 + 1);
        });
        return m;
    };
    const muro = pintar(rects);
    const encierro = pintar(propias);
    const bloqueada = (cx: number, cy: number) => muro[cy * W + cx] === 1;
    const adentro = (cx: number, cy: number) => encierro[cy * W + cx] === 1;
    const enVia = (cy: number) => malla.corredores.some((c) => Math.abs(malla.y0 + cy * R - c) < R / 2);
    const [sx, sy] = celda(a);
    const [gx, gy] = celda(b);
    const estado = (cx: number, cy: number, d: number) => (cy * W + cx) * 4 + d;
    const costo = new Float64Array(W * H * 4).fill(Infinity);
    const previo = new Int32Array(W * H * 4).fill(-1);
    const abiertos = new Monticulo();
    const h = (cx: number, cy: number) => (Math.abs(gx - cx) + Math.abs(gy - cy)) * VIA;
    for (let d = 0; d < 4; d++) {
        costo[estado(sx, sy, d)] = 0;
        abiertos.meter(h(sx, sy), estado(sx, sy, d));
    }
    let fin = -1;
    while (!abiertos.vacio) {
        const s = abiertos.sacar();
        const d = s % 4;
        const c = (s - d) / 4;
        const cx = c % W;
        const cy = (c - cx) / W;
        if (cx === gx && cy === gy) {
            fin = s;
            break;
        }
        const base = costo[s] as number;
        DIRS.forEach(([dx, dy], nd) => {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
            if (bloqueada(nx, ny) && !(nx === gx && ny === gy)) return;
            const paso = (dy === 0 && enVia(ny) ? VIA : 1) * (adentro(nx, ny) ? ENCIERRO : 1);
            const g = base + paso + (nd !== d && !(cx === sx && cy === sy) ? GIRO : 0);
            const ns = estado(nx, ny, nd);
            if (g >= (costo[ns] as number)) return;
            costo[ns] = g;
            previo[ns] = s;
            abiertos.meter(g + h(nx, ny), ns);
        });
    }
    if (fin < 0) return null;
    const celdas: Punto[] = [];
    for (let s = fin; s >= 0; s = previo[s] as number) {
        const c = Math.floor(s / 4);
        celdas.push(punto(c % W, Math.floor(c / W)));
    }
    celdas.reverse();
    const esquinas = celdas.filter((p, i) => {
        const q = celdas[i - 1];
        const r = celdas[i + 1];
        return !q || !r || (q[0] - p[0]) * (r[1] - p[1]) !== (q[1] - p[1]) * (r[0] - p[0]);
    });
    esquinas[0] = a;
    esquinas[esquinas.length - 1] = b;
    return esquinas;
};

const redondear = (pts: Punto[], r = 10) => {
    let d = `M${f1(pts[0]?.[0] ?? 0)} ${f1(pts[0]?.[1] ?? 0)}`;
    for (let i = 1; i < pts.length; i++) {
        const p = pts[i] as Punto;
        const ant = pts[i - 1] as Punto;
        const sig = pts[i + 1];
        if (!sig) {
            d += `L${f1(p[0])} ${f1(p[1])}`;
            break;
        }
        const l1 = Math.hypot(p[0] - ant[0], p[1] - ant[1]) || 1;
        const l2 = Math.hypot(sig[0] - p[0], sig[1] - p[1]) || 1;
        const k = Math.min(r, l1 / 2, l2 / 2);
        d += `L${f1(p[0] - ((p[0] - ant[0]) / l1) * k)} ${f1(p[1] - ((p[1] - ant[1]) / l1) * k)}`;
        d += `Q${f1(p[0])} ${f1(p[1])} ${f1(p[0] + ((sig[0] - p[0]) / l2) * k)} ${f1(p[1] + ((sig[1] - p[1]) / l2) * k)}`;
    }
    return d;
};

export const avenida = (a: Punto, b: Punto, malla: Malla) => redondear(ruta(a, b, malla) ?? [a, b]);
