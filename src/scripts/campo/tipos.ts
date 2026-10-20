export type Lado = 'top' | 'right' | 'bottom' | 'left';

export type Rgb = [number, number, number];

export interface Flecha {
    t0: number;
    d: number;
    v: number;
    llave: boolean;
    ux: number;
    uy: number;
    x0: number;
    y0: number;
    lado: Lado;
    pd: number;
}

export interface Mota {
    x: number;
    y: number;
    vx: number;
    vy: number;
    t0: number;
    r: number;
    k: number;
    c: Rgb | null;
}

export interface Colores {
    flecha: Rgb;
    polvo: Rgb;
    filo: Rgb;
    sombra: Rgb;
    halo: Rgb;
    quema: Rgb;
}

export const TAU = Math.PI * 2;
export const LADOS: Lado[] = ['top', 'right', 'bottom', 'left'];
export const DIRV: Record<Lado, [number, number]> = {
    top: [0, -1],
    right: [1, 0],
    bottom: [0, 1],
    left: [-1, 0],
};

export const alcance = (x0: number, y0: number, ux: number, uy: number, w: number, h: number): [number, Lado] => {
    const tx = ux > 1e-6 ? (w - x0) / ux : ux < -1e-6 ? -x0 / ux : Infinity;
    const ty = uy > 1e-6 ? (h - y0) / uy : uy < -1e-6 ? -y0 / uy : Infinity;
    if (tx < ty) return [tx, ux > 0 ? 'right' : 'left'];
    return [ty, uy > 0 ? 'bottom' : 'top'];
};

export const clamp = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);

export const GLIFOS: Record<Lado, string> = {
    left: 'M25 22L62.5 22M25 50L50 50M25 78L75 78',
    top: 'M50 22L22 78M50 22L78 78',
    bottom: 'M22 22L50 78M78 22L50 78',
    right: 'M22 22L78 50M78 50L22 78M22 22L22 34',
};
