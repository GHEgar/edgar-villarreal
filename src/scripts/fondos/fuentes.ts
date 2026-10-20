import type { Fuente } from './tipos';

export interface Caja {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

export interface Impacto {
    x: number;
    y: number;
    t0: number;
}

export interface Malla {
    celda: number;
    cols: number;
    filas: number;
}

export const cajaDe = (f: Fuente, m: Malla): Caja => {
    const alcance = f.r * 2.6;
    return {
        x0: Math.max(0, Math.floor((f.x - alcance) / m.celda)),
        y0: Math.max(0, Math.floor((f.y - alcance) / m.celda)),
        x1: Math.min(m.cols - 1, Math.ceil((f.x + alcance) / m.celda)),
        y1: Math.min(m.filas - 1, Math.ceil((f.y + alcance) / m.celda)),
    };
};

export const alzar = (
    alto: Float32Array,
    base: Float32Array,
    m: Malla,
    caja: Caja,
    fuentes: Fuente[],
    amplitud: (f: Fuente) => number
) => {
    const amps = fuentes.map(amplitud);
    for (let j = caja.y0; j <= caja.y1; j++) {
        for (let i = caja.x0; i <= caja.x1; i++) {
            const n = j * m.cols + i;
            let v = base[n] ?? 0;
            fuentes.forEach((f, k) => {
                const dx = i * m.celda - f.x;
                const dy = j * m.celda - f.y;
                v += (amps[k] ?? 0) * Math.exp(-(dx * dx + dy * dy) / (f.r * f.r));
            });
            alto[n] = v;
        }
    }
};

export const iguales = (a: Fuente[], b: Fuente[]) =>
    a.length === b.length &&
    a.every((f, i) => {
        const g = b[i];
        return !!g && f.x === g.x && f.y === g.y && f.r === g.r && f.k === g.k && f.tipo === g.tipo;
    });
