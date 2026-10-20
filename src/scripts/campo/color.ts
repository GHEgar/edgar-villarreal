import { campo } from '../../config/campo';
import { clamp, type Colores, type Rgb } from './tipos';

export const hexARgb = (hex: string): Rgb => {
    const n = Number.parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const tinta = (c: Rgb, a: number) =>
    `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(4)})`;

export const mezcla = (c: Rgb, q: Rgb, a: number, hot: number) => {
    if (hot <= 0) return tinta(c, a);
    const r = Math.round(c[0] + (q[0] - c[0]) * hot);
    const g = Math.round(c[1] + (q[1] - c[1]) * hot);
    const b = Math.round(c[2] + (q[2] - c[2]) * hot);
    return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(4)})`;
};

export function crearPaleta() {
    const estado = {
        acento: [59, 111, 212] as Rgb,
        quemaAuto: [255, 255, 255] as Rgb,
        oscuro: false,
    };
    const memoria = new Map<string, Rgb>();

    const sonda = document.createElement('canvas');
    sonda.width = 1;
    sonda.height = 1;
    const sctx = sonda.getContext('2d', { willReadFrequently: true });

    const probar = (css: string): Rgb | null => {
        if (!css || !sctx) return null;
        sctx.fillStyle = '#000000';
        sctx.fillStyle = css;
        sctx.clearRect(0, 0, 1, 1);
        sctx.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = sctx.getImageData(0, 0, 1, 1).data;
        return [r, g, b];
    };

    const leerToken = (nombreVar: string) =>
        probar(getComputedStyle(document.documentElement).getPropertyValue(nombreVar).trim());

    const leerPaleta = () => {
        memoria.clear();
        estado.acento = leerToken('--color-accent') ?? estado.acento;
        const s = leerToken('--color-surface') ?? [252, 252, 253];
        const lum = (0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]) / 255;
        estado.oscuro = lum < 0.5;
        estado.quemaAuto = estado.oscuro ? [255, 255, 255] : [16, 40, 104];
    };

    const resolver = (css: string, porDefecto: Rgb): Rgb => {
        if (!css) return porDefecto;
        const guardado = memoria.get(css);
        if (guardado) return guardado;
        const v = probar(css) ?? porDefecto;
        memoria.set(css, v);
        return v;
    };

    const resolverColores = (c: Colores) => {
        const tk = estado.oscuro ? 'oscuro' : 'claro';
        c.flecha = resolver(campo.colorFlecha[tk], estado.acento);
        c.polvo = resolver(campo.colorPolvo[tk], estado.acento);
        c.filo = resolver(campo.colorFilo[tk], estado.acento);
        c.sombra = resolver(campo.colorSombra[tk], c.filo);
        c.halo = resolver(campo.colorHalo[tk], estado.acento);
        c.quema = resolver(campo.colorQuema[tk], estado.quemaAuto);
    };

    return { estado, leerPaleta, resolverColores, leerToken };
}
