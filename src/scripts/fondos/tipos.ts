import type { Calor } from './calor';

export type TipoFuente = 'flecha' | 'impacto' | 'huella' | 'alza' | 'brisa' | 'rafaga';

export interface Fuente {
    x: number;
    y: number;
    r: number;
    k: number;
    tipo: TipoFuente;
}

export interface Rejilla {
    cols: number;
    filas: number;
    celda: number;
    celdas: Float32Array;
}

export interface Lienzo {
    ctx: CanvasRenderingContext2D;
    w: number;
    h: number;
    dpr: number;
}

export interface Tinta {
    linea: string;
    acento: string;
    tinta: string;
}

export type IdFondo = 'relieve' | 'viento' | 'calles' | 'ascii';

export interface Fondo {
    nombre: string;
    id: IdFondo;
    respira: boolean;
    empuja?: boolean;
    calienta?: boolean;
    sopla?: boolean;
    estallido?: number;
    onda?: (x: number, y: number, t: number) => void;
    sobre?: (ctx: CanvasRenderingContext2D, t: number) => void;
    retocarBanda?: (l: Lienzo, fuentes: Fuente[]) => void;
    dormir?: () => void;
    preparar: (l: Lienzo, t: number, fuentes: Fuente[]) => void;
    repintar: (l: Lienzo, t: number, fuentes: Fuente[]) => void;
    actualizar: (l: Lienzo, t: number, fuentes: Fuente[], respiro: boolean, dt: number) => void;
    ocupado?: () => boolean;
    resaltar?: (ctx: CanvasRenderingContext2D, calor: Calor) => void;
    flujo?: (x: number, y: number, t: number) => [number, number];
}

export const gauss = (f: Fuente, x: number, y: number) => {
    const dx = x - f.x;
    const dy = y - f.y;
    return Math.exp(-(dx * dx + dy * dy) / (f.r * f.r));
};

export const limpiar = (l: Lienzo) => {
    l.ctx.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
    l.ctx.clearRect(0, 0, l.w, l.h);
};
