import { calor as cfg } from '../../config/fondos';
import type { Rejilla } from './tipos';

export interface Calor {
    en: (x: number, y: number) => number;
    maximo: () => number;
    caja: () => [number, number, number, number] | null;
    rejilla: () => Rejilla;
}

export function crearCalor() {
    let cols = 0;
    let filas = 0;
    let celdas = new Float32Array(0);
    let tope = 0;
    let caja: [number, number, number, number] | null = null;

    const dimensionar = (w: number, h: number) => {
        cols = Math.ceil(w / cfg.celda) + 1;
        filas = Math.ceil(h / cfg.celda) + 1;
        celdas = new Float32Array(cols * filas);
        tope = 0;
        caja = null;
    };

    const en = (x: number, y: number) => {
        const i = Math.round(x / cfg.celda);
        const j = Math.round(y / cfg.celda);
        if (i < 0 || j < 0 || i >= cols || j >= filas) return 0;
        return celdas[j * cols + i] ?? 0;
    };

    const enfriar = (dt: number) => {
        if (tope < 0.005) return;
        const k = Math.exp(-dt / cfg.enfriado);
        tope = 0;
        let x0 = cols;
        let y0 = filas;
        let x1 = -1;
        let y1 = -1;
        for (let j = 0; j < filas; j++) {
            for (let i = 0; i < cols; i++) {
                const n = j * cols + i;
                const v = (celdas[n] ?? 0) * k;
                celdas[n] = v < 0.005 ? 0 : v;
                if (v < 0.005) continue;
                if (v > tope) tope = v;
                if (i < x0) x0 = i;
                if (j < y0) y0 = j;
                if (i > x1) x1 = i;
                if (j > y1) y1 = j;
            }
        }
        caja = x1 < 0 ? null : [x0 * cfg.celda, y0 * cfg.celda, (x1 + 1) * cfg.celda, (y1 + 1) * cfg.celda];
    };

    const sumar = (x: number, y: number, r: number, k: number) => {
        const c = cfg.celda;
        const alcance = r * 2.2;
        const i0 = Math.max(0, Math.floor((x - alcance) / c));
        const i1 = Math.min(cols - 1, Math.ceil((x + alcance) / c));
        const j0 = Math.max(0, Math.floor((y - alcance) / c));
        const j1 = Math.min(filas - 1, Math.ceil((y + alcance) / c));
        for (let j = j0; j <= j1; j++) {
            for (let i = i0; i <= i1; i++) {
                const dx = i * c - x;
                const dy = j * c - y;
                const v = k * Math.exp(-(dx * dx + dy * dy) / (r * r));
                const n = j * cols + i;
                if (v > (celdas[n] ?? 0)) celdas[n] = v;
                if (v > tope) tope = v;
            }
        }
        const b: [number, number, number, number] = [i0 * c, j0 * c, (i1 + 1) * c, (j1 + 1) * c];
        caja = caja ? [Math.min(caja[0], b[0]), Math.min(caja[1], b[1]), Math.max(caja[2], b[2]), Math.max(caja[3], b[3])] : b;
    };

    const lectura: Calor = { en, maximo: () => tope, caja: () => caja, rejilla: () => ({ cols, filas, celda: cfg.celda, celdas }) };
    return { dimensionar, enfriar, sumar, lectura };
}
