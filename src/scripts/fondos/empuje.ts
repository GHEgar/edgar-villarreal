import type { Caja, Malla } from './fuentes';
import { densidad } from '../pantalla';

const ALCANCE = 80;
const AMPLITUD = 17;
const CAIDA = 1300;
const RELAJO = 0.12;
const BASE = 1;
const ENCIMA = 1.35;
const ELEGIDA = 1.75;
const LOGO = 0.9;
const RELLENO = 10;
const ALTO = 13;
const CRECE = 6;
const DIFUSO = 5;
const SIGMA_CERRO = 40;
const BAJADA_CERRO = 40;
const SUAVIZADO = 16;

interface Obstaculo {
    el: HTMLElement;
    cx: number;
    cy: number;
    cima: number;
    ancho: number;
    fuerza: number;
    meta: number;
    q: number;
}

export interface Empuje {
    cerca: (y: number, margen: number) => boolean;
    banda: () => readonly [number, number];
    desplazar: (x: number, y: number, destino: [number, number]) => void;
    despejar: (ctx: CanvasRenderingContext2D) => void;
    elevar: (alto: Float32Array, m: Malla, caja: Caja, alza: number) => void;
    cerro: (x: number, y: number) => number;
    avanzar: (dt: number) => boolean;
    animando: () => boolean;
}

export function crearEmpuje(despertar: () => void): Empuje {
    const raiz = document.documentElement;
    const escena = document.getElementById('escena');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const obstaculo = (el: HTMLElement): Obstaculo => ({ el, cx: 0, cy: 0, cima: 0, ancho: 0, fuerza: 0, meta: 0, q: 0 });
    const botones = Array.from(document.querySelectorAll<HTMLElement>('.isla-ir')).map(obstaculo);
    const letras = Array.from(document.querySelectorAll<HTMLElement>('#nombre .larga .rumbo')).map(obstaculo);
    const todos = [...botones, ...letras];
    let activos: Obstaculo[] = [];
    let banda: readonly [number, number] = [Infinity, -Infinity];
    let mascara: HTMLCanvasElement | null = null;
    let sucio = false;
    let moviendo = false;

    const listo = () => !['data-entrada', 'data-presentando', 'data-asentando'].some((a) => raiz.hasAttribute(a));
    const esLetra = (o: Obstaculo) => o.el.matches('.rumbo');

    const medir = () => {
        const media = window.innerHeight / 2;
        for (const o of todos) {
            const r = o.el.getBoundingClientRect();
            o.cx = r.left + r.width / 2;
            o.cy = r.top + r.height / 2;
            o.cima = o.cy + (o.cy > media ? -BAJADA_CERRO : BAJADA_CERRO);
            o.ancho = r.width / 2 - (esLetra(o) ? 2 : RELLENO);
        }
        mascara = null;
        sucio = true;
        despertar();
    };

    const fijarMetas = () => {
        for (const o of todos) {
            if (!listo() || escena?.dataset.seccion === 'center') o.meta = 0;
            else if (o.el.hasAttribute('aria-current')) o.meta = ELEGIDA;
            else if (o.el.matches(':hover, :focus-visible')) o.meta = ENCIMA;
            else o.meta = esLetra(o) ? LOGO : BASE;
        }
        moviendo = true;
        despertar();
    };

    const actualizar = () => {
        if (listo()) medir();
        fijarMetas();
    };

    for (const { el } of todos) {
        for (const evento of ['pointerenter', 'pointerleave', 'focus', 'blur']) el.addEventListener(evento, fijarMetas);
    }
    window.addEventListener('resize', actualizar);
    new MutationObserver(actualizar).observe(raiz, { attributes: true, attributeFilter: ['data-entrada', 'data-presentando', 'data-asentando'] });
    if (escena) new MutationObserver(fijarMetas).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    let seccion = escena?.dataset.seccion;
    if (escena)
        new MutationObserver(() => {
            if ((seccion === 'center') === (escena.dataset.seccion === 'center')) return;
            seccion = escena.dataset.seccion;
            sucio = true;
            fijarMetas();
        }).observe(escena, { attributes: true, attributeFilter: ['data-seccion'] });
    document.fonts?.ready.then(actualizar);
    queueMicrotask(actualizar);

    const desplazar = (x: number, y: number, destino: [number, number]) => {
        destino[0] = x;
        destino[1] = y;
        let mayor = 0;
        for (const o of todos) {
            const dy = y - o.cy;
            if (dy > ALCANCE || dy < -ALCANCE) continue;
            const lado = x - o.cx;
            const ex = Math.max(0, Math.abs(lado) - o.ancho);
            if (ex > ALCANCE) continue;
            const d2 = ex * ex + dy * dy;
            const a = AMPLITUD * o.fuerza * Math.exp(-d2 / CAIDA);
            if (a <= mayor) continue;
            mayor = a;
            const suave = Math.sqrt(d2 + SUAVIZADO * SUAVIZADO);
            destino[0] = x + (ex / suave) * Math.sign(lado) * a;
            destino[1] = y + (dy / suave) * a;
        }
    };

    const cerro = (x: number, y: number) => {
        let v = 0;
        for (const o of activos) {
            const dy = y - o.cima;
            if (dy > SIGMA_CERRO * 3 || dy < -SIGMA_CERRO * 3) continue;
            const ex = Math.max(0, Math.abs(x - o.cx) - o.ancho);
            v += o.q * Math.exp(-(ex * ex + dy * dy) / (2 * SIGMA_CERRO * SIGMA_CERRO));
        }
        return v;
    };

    const elevar = (alto: Float32Array, m: Malla, caja: Caja, alza: number) => {
        if (!activos.length) return;
        const alcance = SIGMA_CERRO * 3;
        const y0 = Math.min(...activos.map((o) => o.cima)) - alcance;
        const y1 = Math.max(...activos.map((o) => o.cima)) + alcance;
        const j0 = Math.max(caja.y0, Math.floor(y0 / m.celda));
        const j1 = Math.min(caja.y1, Math.ceil(y1 / m.celda));
        for (let j = j0; j <= j1; j++) {
            for (let i = caja.x0; i <= caja.x1; i++) {
                const n = j * m.cols + i;
                alto[n] = (alto[n] ?? 0) + alza * cerro(i * m.celda, j * m.celda);
            }
        }
    };

    const crearMascara = () => {
        const d = densidad();
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(window.innerWidth * d);
        lienzo.height = Math.round(window.innerHeight * d);
        const ctx = lienzo.getContext('2d');
        if (!ctx) return lienzo;
        ctx.scale(d, d);
        ctx.filter = `blur(${DIFUSO}px)`;
        ctx.fillStyle = '#000';
        for (const o of todos) {
            const alto = esLetra(o) ? ALTO + 10 : ALTO;
            ctx.beginPath();
            ctx.roundRect(o.cx - o.ancho - RELLENO - CRECE, o.cy - alto - CRECE, 2 * (o.ancho + RELLENO + CRECE), 2 * (alto + CRECE), 20);
            ctx.fill();
        }
        return lienzo;
    };

    const despejar = (ctx: CanvasRenderingContext2D) => {
        if (!listo() || escena?.dataset.seccion === 'center' || raiz.hasAttribute('data-sin-contenido')) return;
        mascara ??= crearMascara();
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.drawImage(mascara, 0, 0, window.innerWidth, window.innerHeight);
        ctx.restore();
    };

    const avanzar = (dt: number) => {
        const cambio = sucio;
        sucio = false;
        banda = cambio ? [-Infinity, Infinity] : [Infinity, -Infinity];
        if (!moviendo) return cambio;
        const k = reduce.matches ? 1 : 1 - Math.exp(-dt / RELAJO);
        moviendo = false;
        for (const o of todos) {
            if (o.fuerza !== o.meta) banda = [Math.min(banda[0], o.cy), Math.max(banda[1], o.cy)];
            o.fuerza += (o.meta - o.fuerza) * k;
            if (Math.abs(o.meta - o.fuerza) < 0.004) o.fuerza = o.meta;
            else moviendo = true;
            o.q = o.fuerza > BASE ? Math.sqrt((o.fuerza - BASE) / (ELEGIDA - BASE)) : 0;
        }
        activos = todos.filter((o) => o.q > 0 && o.ancho > 0);
        return true;
    };

    const cerca = (y: number, margen: number) => todos.some((o) => Math.abs(y - o.cy) < ALCANCE + margen);

    return { cerca, banda: () => banda, desplazar, despejar, elevar, cerro, avanzar, animando: () => moviendo || sucio };
}
