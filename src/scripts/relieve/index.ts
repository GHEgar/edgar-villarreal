import { relieve as cfg } from '../../config/relieve';
import type { Rgb } from '../campo/tipos';
import { alzar, cajaDe, iguales, type Caja, type Fuente, type Impacto } from './fuentes';
import { crearRuido } from './ruido';

type Arista = readonly [number, number];

const SEG: ReadonlyArray<ReadonlyArray<Arista>> = [
    [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];

const suavizar = (q: number) => 1 - (1 - q) ** 3;

export function crearRelieve(despertar: () => void, habilitado: () => boolean) {
    const capa = document.createElement('canvas');
    const cctx = capa.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ruido = crearRuido();

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cols = 0;
    let filas = 0;
    let base = new Float32Array(0);
    let alto = new Float32Array(0);
    let niveles: number[] = [];
    let rango = 0;
    let tinta = 'rgb(120,128,140)';
    let inicio = document.documentElement.hasAttribute('data-entrada') ? -1 : 0;
    let previas: Caja[] = [];
    let ultimas: Fuente[] = [];
    let quieto = true;
    const impactos: Impacto[] = [];
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, s: 0, ts: 0 };

    const valor = (i: number, j: number) => alto[j * cols + i] ?? 0;

    const trazar = (i0: number, j0: number, i1: number, j1: number) => {
        if (!cctx) return;
        const c = cfg.celda;
        cctx.lineJoin = 'round';
        cctx.strokeStyle = tinta;
        niveles.forEach((lv, k) => {
            const maestra = k % cfg.maestra === 0;
            cctx.globalAlpha = maestra ? cfg.opacidadMaestra : cfg.opacidad;
            cctx.lineWidth = maestra ? cfg.grosorMaestra : cfg.grosor;
            cctx.beginPath();
            for (let j = j0; j < j1; j++) {
                for (let i = i0; i < i1; i++) {
                    const A = valor(i, j);
                    const B = valor(i + 1, j);
                    const C = valor(i + 1, j + 1);
                    const D = valor(i, j + 1);
                    const codigo = (A > lv ? 8 : 0) | (B > lv ? 4 : 0) | (C > lv ? 2 : 0) | (D > lv ? 1 : 0);
                    const segs = SEG[codigo];
                    if (!segs?.length) continue;
                    const x = i * c;
                    const y = j * c;
                    const punto = (e: number): [number, number] => {
                        if (e === 0) return [x + (c * (lv - A)) / (B - A), y];
                        if (e === 1) return [x + c, y + (c * (lv - B)) / (C - B)];
                        if (e === 2) return [x + (c * (lv - D)) / (C - D), y + c];
                        return [x, y + (c * (lv - A)) / (D - A)];
                    };
                    for (const [e1, e2] of segs) {
                        const [ax, ay] = punto(e1);
                        const [bx, by] = punto(e2);
                        cctx.moveTo(ax, ay);
                        cctx.lineTo(bx, by);
                    }
                }
            }
            cctx.stroke();
        });
        cctx.globalAlpha = 1;
    };

    const redibujar = () => {
        if (!cctx) return;
        cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cctx.clearRect(0, 0, w, h);
        trazar(0, 0, cols - 1, filas - 1);
    };

    const construir = (ancho: number, altura: number) => {
        const d = Math.min(window.devicePixelRatio || 1, 2);
        if (ancho === w && altura === h && d === dpr) return;
        w = ancho;
        h = altura;
        dpr = d;
        capa.width = Math.round(w * dpr);
        capa.height = Math.round(h * dpr);
        cols = Math.ceil(w / cfg.celda) + 1;
        filas = Math.ceil(h / cfg.celda) + 1;
        base = new Float32Array(cols * filas);
        let min = Infinity;
        let max = -Infinity;
        for (let j = 0; j < filas; j++) {
            for (let i = 0; i < cols; i++) {
                const x = i * cfg.celda * cfg.escala;
                const y = j * cfg.celda * cfg.escala;
                const v = ruido(x, y) + cfg.detalle * ruido(x * 2.1 + 17, y * 2.1 + 31);
                base[j * cols + i] = v;
                if (v < min) min = v;
                if (v > max) max = v;
            }
        }
        const paso = (max - min) / (cfg.niveles + 1);
        niveles = Array.from({ length: cfg.niveles }, (_, k) => min + paso * (k + 1));
        rango = max - min;
        alto = base.slice();
        previas = [];
        ultimas = [];
        redibujar();
    };

    const retocar = (fuentes: Fuente[]) => {
        if (!cctx) return;
        const malla = { celda: cfg.celda, cols, filas };
        const actuales = fuentes.map((f) => cajaDe(f, malla));
        const c = cfg.celda;
        for (const caja of [...previas, ...actuales]) {
            alzar(alto, base, malla, caja, fuentes);
            const x = caja.x0 * c;
            const y = caja.y0 * c;
            const an = (caja.x1 - caja.x0) * c;
            const al = (caja.y1 - caja.y0) * c;
            cctx.save();
            cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cctx.beginPath();
            cctx.rect(x, y, an, al);
            cctx.clip();
            cctx.clearRect(x, y, an, al);
            trazar(caja.x0, caja.y0, caja.x1, caja.y1);
            cctx.restore();
        }
        previas = actuales;
    };

    const reunir = (t: number, cabezas: ReadonlyArray<readonly [number, number]>) => {
        const fuentes: Fuente[] = [];
        if (reduce.matches) return fuentes;
        if (ptr.s > 0) fuentes.push({ x: ptr.x, y: ptr.y, r: cfg.radio, a: rango * cfg.alza * ptr.s });
        for (const [x, y] of cabezas) fuentes.push({ x, y, r: cfg.radioFlecha, a: rango * cfg.alzaFlecha });
        for (let k = impactos.length - 1; k >= 0; k--) {
            const im = impactos[k];
            if (!im) continue;
            const q = (t - im.t0) / cfg.vidaImpacto;
            if (q >= 1) {
                impactos.splice(k, 1);
                continue;
            }
            const r = cfg.radioImpacto * (0.6 + 0.8 * q);
            fuentes.push({ x: im.x, y: im.y, r, a: rango * cfg.alzaImpacto * (1 - q) ** 2 });
        }
        return fuentes;
    };

    const lejos = () => Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.5;
    const pendiente = () => ptr.s !== ptr.ts || (ptr.s > 0 && lejos());

    const seguir = () => {
        if (!pendiente()) return;
        if (Math.abs(ptr.ts - ptr.s) <= 0.002) ptr.s = ptr.ts;
        else ptr.s += (ptr.ts - ptr.s) * cfg.respuesta;
        ptr.x += (ptr.tx - ptr.x) * cfg.seguimiento;
        ptr.y += (ptr.ty - ptr.y) * cfg.seguimiento;
    };

    const pintar = (
        ctx: CanvasRenderingContext2D,
        ancho: number,
        altura: number,
        t: number,
        cabezas: ReadonlyArray<readonly [number, number]>
    ) => {
        if (inicio < 0) return;
        construir(ancho, altura);
        seguir();
        const fuentes = reunir(t, cabezas);
        quieto = iguales(fuentes, ultimas);
        if (!quieto) retocar(fuentes);
        ultimas = fuentes;
        ctx.drawImage(capa, 0, 0, w, h);
        const q = reduce.matches ? 1 : (t - inicio) / cfg.revelado;
        if (q >= 1) return;
        const r = (Math.hypot(w, h) / 2) * suavizar(Math.max(0, q));
        const mascara = ctx.createRadialGradient(w / 2, h / 2, r * 0.55, w / 2, h / 2, r + 1);
        mascara.addColorStop(0, '#000');
        mascara.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = mascara;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
    };

    const ocupado = (t: number) => {
        if (inicio < 0) return false;
        if (!reduce.matches && t - inicio < cfg.revelado) return true;
        return pendiente() || impactos.length > 0 || !quieto;
    };

    const impactar = (x: number, y: number, t: number) => {
        if (reduce.matches || inicio < 0) return;
        if (impactos.length >= 8) impactos.shift();
        impactos.push({ x, y, t0: t });
    };

    const entintar = (color: Rgb) => {
        tinta = `rgb(${color[0]},${color[1]},${color[2]})`;
        if (w) redibujar();
    };

    const empezar = (t: number) => {
        inicio = t;
        despertar();
    };

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || reduce.matches || inicio < 0) return;
        if (!habilitado()) {
            ptr.ts = 0;
            despertar();
            return;
        }
        if (ptr.s === 0) {
            ptr.x = e.clientX;
            ptr.y = e.clientY;
        }
        ptr.tx = e.clientX;
        ptr.ty = e.clientY;
        ptr.ts = 1;
        despertar();
    });
    document.documentElement.addEventListener('pointerleave', () => {
        ptr.ts = 0;
        despertar();
    });

    return { pintar, ocupado, entintar, empezar, impactar };
}
