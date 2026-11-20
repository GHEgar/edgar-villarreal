import texto from '../../data/retrato.txt?raw';
import { retrato as cfg } from '../../config/fondos';

export interface Bloque {
    i: number;
    j: number;
    visible: boolean;
    cerca: boolean;
    cambio: number;
}

export interface Caja {
    x: number;
    y: number;
    s: number;
    cw: number;
    ch: number;
}

export interface Silueta {
    filas: string[];
    cols: number;
    bloques: Bloque[];
    caja: () => Caja;
    medir: (w: number, h: number) => boolean;
    activa: () => boolean;
    dentro: (x: number, y: number) => boolean;
    tocar: (x: number, y: number) => boolean;
    ocupado: () => boolean;
}

export const ahora = () => performance.now() / 1000;

export const claro = (color: string) => {
    const n = parseFloat(color.replace(/^[^\d.]+/, ''));
    return n > 1 ? n > 128 : n > 0.5;
};

const filasDe = (t: string) => {
    const lineas = t.split('\n').map((l) => l.trimEnd()).filter((l) => l.length > 0);
    const sangria = Math.min(...lineas.map((l) => l.length - l.trimStart().length));
    return lineas.map((l) => l.slice(sangria)).reverse();
};

export function crearSilueta(): Silueta {
    const filas = filasDe(texto);
    const cols = Math.max(...filas.map((f) => f.length));
    const n = filas.length;
    const { cols: bc, filas: bf } = cfg.bloque;
    const bruta = new Float32Array(cols * n).fill(-1);
    filas.forEach((f, j) => {
        for (let i = 0; i < f.length; i++) {
            const k = cfg.rampa.indexOf(f[i] ?? ' ');
            if (k > 0) bruta[j * cols + i] = k;
        }
    });
    const bloques: Bloque[] = [];
    for (let j = 0; j < n; j += bf) {
        for (let i = 0; i < cols; i += bc) {
            const lleno = filas.slice(j, j + bf).some((f) => f.slice(i, i + bc).trim().length > 0);
            if (!lleno) continue;
            bloques.push({ i, j, visible: true, cerca: false, cambio: -9 });
        }
    }
    let caja: Caja = { x: 0, y: 0, s: 0, cw: 0, ch: 0 };
    let hasta = 0;

    const indice = (x: number, y: number) => {
        if (caja.cw <= 0) return -1;
        const i = Math.floor((x - caja.x) / caja.cw);
        const j = Math.floor((y - caja.y) / caja.ch);
        return i < 0 || j < 0 || i >= cols || j >= n ? -1 : j * cols + i;
    };

    const movil = window.matchMedia('(max-width: 40rem)');
    const medir = (w: number, h: number) => {
        const logo = movil.matches ? document.querySelector('#nombre nav')?.getBoundingClientRect() : null;
        const r = document.querySelector('.acciones-cabecera')?.getBoundingClientRect();
        const hay = r && r.width > 0;
        let s = Math.round(hay ? Math.min(r.width, h * cfg.lado) : w * cfg.ladoAncho);
        let x = Math.round(hay ? r.left + r.width / 2 - s / 2 : w - s - 16);
        let y = Math.round(hay ? r.bottom + cfg.separacion : 56);
        if (logo && logo.width > 0) {
            s = Math.round(Math.min(w * cfg.ladoMovil, h * cfg.lado * 0.6));
            x = Math.round(logo.left);
            y = Math.round(logo.bottom + cfg.separacion * 2);
        }
        if (x === caja.x && y === caja.y && s === caja.s) return false;
        const cw = s / cols;
        caja = { x, y, s, cw, ch: cw * cfg.proporcion };
        return true;
    };

    const escena = document.getElementById('escena');
    const raiz = document.documentElement;
    const activa = () =>
        (escena?.dataset.pos ?? 'center') === 'center' && !raiz.hasAttribute('data-entrada') && !raiz.hasAttribute('data-presentando');

    const dentro = (x: number, y: number) => {
        if (!activa()) return false;
        const k = indice(x, y);
        return k >= 0 && (bruta[k] ?? -1) >= 0;
    };

    const tocar = (x: number, y: number) => {
        if (caja.cw <= 0 || !activa()) return false;
        const t = ahora();
        const r2 = cfg.radio * cfg.radio;
        let cambio = false;
        for (const b of bloques) {
            const dx = caja.x + (b.i + bc / 2) * caja.cw - x;
            const dy = caja.y + (b.j + bf / 2) * caja.ch - y;
            const adentro = dx * dx + dy * dy < r2;
            if (adentro && !b.cerca) {
                b.visible = !b.visible;
                b.cambio = t + Math.random() * 0.2;
                hasta = Math.max(hasta, t + 0.2 + cfg.cambio);
                cambio = true;
            }
            b.cerca = adentro;
        }
        return cambio;
    };

    return { filas, cols, bloques, caja: () => caja, medir, activa, dentro, tocar, ocupado: () => ahora() < hasta };
}
