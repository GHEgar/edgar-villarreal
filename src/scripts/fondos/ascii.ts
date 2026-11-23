import { ascii as cfg } from '../../config/fondos';
import type { Empuje } from './empuje';
import { limpiar, type Fondo, type Fuente, type Lienzo, type Tinta } from './tipos';

const CAMBIOS = '.,:;-=+*#%@$&';
const FUENTE = `${cfg.tamano}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const NIVELES = 12;
const HILOS = ['/', '\\'];

export function crearAscii(tinta: Tinta, empuje: Empuje, despertar: () => void, habilitado: () => boolean): Fondo {
    let cols = 0;
    let filas = 0;
    let marca = new Float32Array(0);
    let lienzo: Lienzo | null = null;
    let despierto = false;
    let tiempo = 0;
    let fase = 0;
    let cambiando = false;
    let sucio = false;
    let atlas: HTMLCanvasElement | null = null;
    let clave = '';
    const trazos: Array<[number, number, number]> = [];

    const pedir = (x: number, y: number, r: number) => {
        if (!despierto || !habilitado()) return;
        trazos.push([x, y, r]);
        sucio = true;
        despertar();
    };

    window.addEventListener('pointermove', (e) => {
        if (!despierto) return;
        const nueva = Math.round(((e.clientX + e.clientY) * cfg.giro) / cfg.pasoFase) * cfg.pasoFase;
        const giro = nueva !== fase;
        fase = nueva;
        if (e.buttons) pedir(e.clientX, e.clientY, cfg.radio);
        else if (giro) {
            sucio = true;
            despertar();
        }
    });
    window.addEventListener('pointerdown', (e) => {
        if (e.target instanceof Element && e.target.closest('button, a')) return;
        pedir(e.clientX, e.clientY, cfg.radio * 3);
    });

    const marcar = (x: number, y: number, r: number) => {
        const lobulos = [2, 3, 5].map((k) => [k, Math.random() * Math.PI * 2, 0.1 + Math.random() * 0.12] as const);
        const borde = (a: number) => lobulos.reduce((v, [k, f, m]) => v + m * Math.sin(k * a + f), 0.78);
        const caja = r * 1.45;
        const i0 = Math.max(0, Math.floor((x - caja) / cfg.ancho));
        const i1 = Math.min(cols - 1, Math.ceil((x + caja) / cfg.ancho));
        const j0 = Math.max(0, Math.floor((y - caja) / cfg.alto));
        const j1 = Math.min(filas - 1, Math.ceil((y + caja) / cfg.alto));
        for (let j = j0; j <= j1; j++) {
            for (let i = i0; i <= i1; i++) {
                const n = j * cols + i;
                if ((marca[n] ?? 0) >= 0) continue;
                const dx = i * cfg.ancho + cfg.ancho / 2 - x;
                const dy = j * cfg.alto + cfg.alto / 2 - y;
                const re = r * borde(Math.atan2(dy, dx));
                if (dx * dx + dy * dy < re * re * (0.55 + 0.45 * Math.random())) marca[n] = tiempo + Math.random() * 0.25;
            }
        }
    };

    const prepararAtlas = (dpr: number) => {
        const k = `${tinta.tinta}|${tinta.acento}|${dpr}`;
        if (atlas && k === clave) return atlas;
        atlas = document.createElement('canvas');
        atlas.width = Math.ceil(cfg.ancho * dpr * NIVELES);
        atlas.height = Math.ceil(cfg.alto * dpr * 2);
        const a = atlas.getContext('2d');
        if (a) {
            a.scale(dpr, dpr);
            a.font = FUENTE;
            a.textBaseline = 'top';
            [tinta.tinta, tinta.acento].forEach((color, h) => {
                a.fillStyle = color;
                for (let n = 0; n < NIVELES; n++) {
                    a.globalAlpha = ((n + 1) / NIVELES) * cfg.opacidad;
                    a.fillText(HILOS[h] ?? '/', n * cfg.ancho, h * cfg.alto);
                }
            });
        }
        clave = k;
        return atlas;
    };

    const dibujar = (l: Lienzo) => {
        const { ctx } = l;
        limpiar(l);
        const hoja = prepararAtlas(l.dpr);
        const sw = cfg.ancho * l.dpr;
        const sh = cfg.alto * l.dpr;
        ctx.font = FUENTE;
        ctx.textBaseline = 'top';
        ctx.fillStyle = tinta.tinta;
        ctx.globalAlpha = cfg.opacidad * 0.7;
        cambiando = false;
        for (let j = 0; j < filas; j++) {
            for (let i = 0; i < cols; i++) {
                const n = j * cols + i;
                const m = marca[n] ?? -1;
                const x = i * cfg.ancho;
                const y = j * cfg.alto;
                const alza = Math.min(1, empuje.cerro(x, y) * cfg.cerro);
                if (m < 0 && alza < 0.05) continue;
                const edad = m < 0 ? Infinity : tiempo - m;
                if (edad < 0) {
                    cambiando = true;
                    continue;
                }
                if (edad < cfg.cambio) {
                    cambiando = true;
                    ctx.fillText(CAMBIOS[Math.floor(Math.random() * CAMBIOS.length)] ?? '.', x, y);
                    continue;
                }
                const hilo = (i + j) % 4 < 2 ? 0 : 1;
                const brillo = 0.5 + 0.5 * Math.sin(i * 0.18 - j * 0.11 + fase);
                const tono = (hilo ? 1 - brillo : brillo) * (m < 0 ? alza : 1);
                const nivel = Math.round((0.25 + 0.75 * tono) * NIVELES) - 1;
                if (nivel < 0) continue;
                ctx.drawImage(hoja, nivel * sw, hilo * sh, sw, sh, x, y, cfg.ancho, cfg.alto);
            }
        }
        ctx.globalAlpha = 1;
        empuje.despejar(ctx);
    };

    const actualizar = (l: Lienzo, t: number, fuentes: Fuente[]) => {
        tiempo = t;
        for (const [x, y, r] of trazos.splice(0)) marcar(x, y, r);
        for (const f of fuentes) marcar(f.x, f.y, f.r * 0.6 * Math.sqrt(f.k));
        sucio = false;
        dibujar(l);
    };

    const preparar = (l: Lienzo, t: number) => {
        lienzo = l;
        despierto = true;
        cols = Math.ceil(l.w / cfg.ancho) + 1;
        filas = Math.ceil(l.h / cfg.alto) + 1;
        marca = new Float32Array(cols * filas).fill(-1);
        trazos.length = 0;
        tiempo = t;
        dibujar(l);
    };

    return {
        nombre: 'ASCII',
        id: 'ascii',
        respira: false,
        estallido: 3.2,
        empuja: true,
        preparar,
        repintar: (l) => dibujar(l),
        actualizar,
        ocupado: () => sucio || cambiando || trazos.length > 0,
        retocarBanda: (l) => dibujar(l),
        dormir: () => {
            despierto = false;
            trazos.length = 0;
            if (lienzo) marca.fill(-1);
        },
    };
}
