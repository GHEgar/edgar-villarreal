import { relieve as cfg } from '../../config/fondos';
import type { Empuje } from './empuje';
import type { Caja } from './fuentes';

type Arista = readonly [number, number];

const SEG: ReadonlyArray<ReadonlyArray<Arista>> = [
    [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];

export interface Superficie {
    alto: Float32Array;
    cols: number;
    niveles: number[];
}

export const recorrer = (
    s: Superficie,
    caja: Caja,
    emitir: (k: number, ax: number, ay: number, bx: number, by: number) => void,
    filtro?: (i: number, j: number) => boolean
) => {
    const c = cfg.celda;
    for (let j = caja.y0; j < caja.y1; j++) {
        for (let i = caja.x0; i < caja.x1; i++) {
            const A = s.alto[j * s.cols + i] ?? 0;
            const B = s.alto[j * s.cols + i + 1] ?? 0;
            const C = s.alto[(j + 1) * s.cols + i + 1] ?? 0;
            const D = s.alto[(j + 1) * s.cols + i] ?? 0;
            const lo = Math.min(A, B, C, D);
            const hi = Math.max(A, B, C, D);
            if (filtro && !filtro(i, j)) continue;
            const x = i * c;
            const y = j * c;
            const paso = (s.niveles[1] ?? 1) - (s.niveles[0] ?? 0);
            const k0 = Math.max(0, Math.floor((lo - (s.niveles[0] ?? 0)) / paso));
            const k1 = Math.min(s.niveles.length - 1, Math.ceil((hi - (s.niveles[0] ?? 0)) / paso));
            for (let k = k0; k <= k1; k++) {
                const lv = s.niveles[k] ?? 0;
                if (lv <= lo || lv > hi) continue;
                const codigo = (A > lv ? 8 : 0) | (B > lv ? 4 : 0) | (C > lv ? 2 : 0) | (D > lv ? 1 : 0);
                const segs = SEG[codigo];
                if (!segs?.length) continue;
                const punto = (e: number): [number, number] => {
                    if (e === 0) return [x + (c * (lv - A)) / (B - A), y];
                    if (e === 1) return [x + c, y + (c * (lv - B)) / (C - B)];
                    if (e === 2) return [x + (c * (lv - D)) / (C - D), y + c];
                    return [x, y + (c * (lv - A)) / (D - A)];
                };
                for (const [e1, e2] of segs) {
                    const [ax, ay] = punto(e1);
                    const [bx, by] = punto(e2);
                    emitir(k, ax, ay, bx, by);
                }
            }
        }
    }
};

export function trazar(cctx: CanvasRenderingContext2D, s: Superficie, caja: Caja, tinta: string, empuje: Empuje) {
    const caminos = s.niveles.map(() => new Path2D());
    recorrer(s, caja, (k, ax, ay, bx, by) => {
        const p = caminos[k];
        p?.moveTo(ax, ay);
        p?.lineTo(bx, by);
    });
    cctx.lineJoin = 'round';
    cctx.strokeStyle = tinta;
    caminos.forEach((p, k) => {
        const maestra = k % cfg.maestra === 0;
        cctx.globalAlpha = maestra ? cfg.opacidadMaestra : cfg.opacidad;
        cctx.lineWidth = maestra ? cfg.grosorMaestra : cfg.grosor;
        cctx.stroke(p);
    });
    cctx.globalAlpha = 1;
    empuje.despejar(cctx);
}
