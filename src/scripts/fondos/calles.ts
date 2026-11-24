import { calles as cfg } from '../../config/fondos';
import type { Calor } from './calor';
import { limpiar, type Fondo, type Lienzo, type Tinta } from './tipos';

const TRAMOS = 4;
const ONDA = 2.4;
const BANDA = 14;
const ESTELA = 2.4;

interface Datos {
    ancho: number;
    alto: number;
    interes?: [number, number, number, number];
    mayores: number[][];
    menores: number[][];
}

interface Via {
    puntos: Float32Array;
    mayor: boolean;
    caja: [number, number, number, number];
}

const cajaDe = (p: Float32Array): [number, number, number, number] => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) {
        const x = p[i] ?? 0;
        const y = p[i + 1] ?? 0;
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
};

const decodificar = (delta: number[], s: number, ox: number, oy: number, ancho: number) => {
    const puntos = new Float32Array(delta.length);
    let x = 0;
    let y = 0;
    for (let i = 0; i < delta.length; i += 2) {
        x += delta[i] ?? 0;
        y += delta[i + 1] ?? 0;
        puntos[i] = y * s + ox;
        puntos[i + 1] = (ancho - x) * s + oy;
    }
    return puntos;
};

export function crearCalles(tinta: Tinta, avisar: () => void): Fondo {
    let datos: Datos | null = null;
    let cargando = false;
    let vias: Via[] = [];
    let mayores = new Path2D();
    let menores = new Path2D();
    let ondas: Array<{ x: number; y: number; t0: number; alcance: number }> = [];
    let anchoVista = 0;
    let altoVista = 0;

    const trazo = (p: Path2D, v: Via) => {
        p.moveTo(v.puntos[0] ?? 0, v.puntos[1] ?? 0);
        for (let i = 2; i < v.puntos.length; i += 2) p.lineTo(v.puntos[i] ?? 0, v.puntos[i + 1] ?? 0);
    };

    const ajustar = (l: Lienzo) => {
        anchoVista = l.w;
        altoVista = l.h;
        if (!datos) return;
        const [jx0, jy0, jx1, jy1] = datos.interes ?? [0, 0, datos.ancho, datos.alto];
        const [ix0, iy0, ix1, iy1] = [jy0, datos.ancho - jx1, jy1, datos.ancho - jx0];
        const ancho = datos.alto;
        const alto = datos.ancho;
        const cubre = Math.max(l.w / ancho, l.h / alto);
        const util = l.w < 640 ? l.h * 0.8 : l.h;
        const s = Math.max(cubre, Math.min(l.w / (ix1 - ix0), util / (iy1 - iy0)) * 0.94);
        const centrar = (lado: number, total: number, a: number, b: number) =>
            Math.min(0, Math.max(lado - total * s, lado / 2 - ((a + b) / 2) * s));
        const ox = centrar(l.w, ancho, ix0, ix1);
        const oy = Math.min(0, Math.max(l.h - alto * s, util / 2 - ((iy0 + iy1) / 2) * s));
        const via = (d: number[], mayor: boolean): Via => {
            const puntos = decodificar(d, s, ox, oy, alto);
            return { puntos, mayor, caja: cajaDe(puntos) };
        };
        vias = [...datos.mayores.map((d) => via(d, true)), ...datos.menores.map((d) => via(d, false))];
        mayores = new Path2D();
        menores = new Path2D();
        for (const v of vias) trazo(v.mayor ? mayores : menores, v);
    };

    const dibujar = (l: Lienzo) => {
        const { ctx } = l;
        limpiar(l);
        if (!vias.length) return;
        ctx.strokeStyle = tinta.linea;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = cfg.opacidadMenor;
        ctx.lineWidth = cfg.grosorMenor;
        ctx.stroke(menores);
        ctx.globalAlpha = cfg.opacidadMayor;
        ctx.lineWidth = cfg.grosorMayor;
        ctx.stroke(mayores);
    };

    const resaltar = (ctx: CanvasRenderingContext2D, calor: Calor) => {
        const caja = calor.caja();
        if (!caja) return;
        const tramos = Array.from({ length: TRAMOS }, () => new Path2D());
        for (const v of vias) {
            if (v.caja[2] < caja[0] || v.caja[0] > caja[2] || v.caja[3] < caja[1] || v.caja[1] > caja[3]) continue;
            let q = 0;
            for (let i = 0; i < v.puntos.length; i += 2) q = Math.max(q, calor.en(v.puntos[i] ?? 0, v.puntos[i + 1] ?? 0));
            if (q < 0.04) continue;
            const p = tramos[Math.min(TRAMOS - 1, Math.floor(q * TRAMOS))];
            if (p) trazo(p, v);
        }
        ctx.save();
        ctx.strokeStyle = tinta.acento;
        ctx.lineWidth = cfg.grosorMayor * 1.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        tramos.forEach((p, k) => {
            ctx.globalAlpha = cfg.opacidadCalor * ((k + 1) / TRAMOS);
            ctx.stroke(p);
        });
        ctx.restore();
    };

    const sobre = (ctx: CanvasRenderingContext2D, t: number) => {
        ondas = ondas.filter((o) => t - o.t0 < ONDA);
        if (!ondas.length || !vias.length) return;
        const tramos = Array.from({ length: TRAMOS }, () => new Path2D());
        for (const o of ondas) {
            const q = (t - o.t0) / ONDA;
            const r = o.alcance * (1 - (1 - q) ** 1.5);
            const vida = (1 - q) ** 1.4;
            const fuera = r + BANDA * 2;
            const dentro = r - BANDA * ESTELA * 2;
            for (const v of vias) {
                const [x0, y0, x1, y1] = v.caja;
                const cx = Math.max(x0, Math.min(o.x, x1));
                const cy = Math.max(y0, Math.min(o.y, y1));
                const lejos = Math.max(Math.hypot(x0 - o.x, y0 - o.y), Math.hypot(x1 - o.x, y0 - o.y), Math.hypot(x0 - o.x, y1 - o.y), Math.hypot(x1 - o.x, y1 - o.y));
                if (Math.hypot(cx - o.x, cy - o.y) > fuera || lejos < dentro) continue;
                const p = v.puntos;
                for (let i = 2; i < p.length; i += 2) {
                    const ax = p[i - 2] ?? 0;
                    const ay = p[i - 1] ?? 0;
                    const bx = p[i] ?? 0;
                    const by = p[i + 1] ?? 0;
                    const u = (Math.hypot((ax + bx) / 2 - o.x, (ay + by) / 2 - o.y) - r) / BANDA;
                    const k = vida * Math.exp(-((u < 0 ? u / ESTELA : u) ** 2));
                    if (k < 0.06) continue;
                    const tramo = tramos[Math.min(TRAMOS - 1, Math.floor(k * TRAMOS))];
                    tramo?.moveTo(ax, ay);
                    tramo?.lineTo(bx, by);
                }
            }
        }
        ctx.save();
        ctx.strokeStyle = tinta.acento;
        ctx.lineCap = 'round';
        tramos.forEach((p, k) => {
            ctx.globalAlpha = Math.min(1, cfg.opacidadCalor * 1.6 * ((k + 1) / TRAMOS));
            ctx.lineWidth = cfg.grosorMayor * (1 + (k + 1) / TRAMOS);
            ctx.stroke(p);
        });
        ctx.restore();
    };

    const onda = (x: number, y: number, t: number) => {
        const alcance = Math.max(Math.hypot(x, y), Math.hypot(anchoVista - x, y), Math.hypot(x, altoVista - y), Math.hypot(anchoVista - x, altoVista - y));
        ondas.push({ x, y, t0: t, alcance });
        if (ondas.length > 3) ondas.shift();
    };

    const preparar = (l: Lienzo) => {
        if (datos) {
            ajustar(l);
            dibujar(l);
            return;
        }
        limpiar(l);
        if (cargando) return;
        cargando = true;
        import('../../data/calles.json').then((m) => {
            datos = m.default as Datos;
            avisar();
        });
    };

    return {
        nombre: 'Calles de Guadalajara',
        id: 'calles',
        respira: false,
        calienta: true,
        preparar: (l) => preparar(l),
        repintar: (l) => (vias.length || !datos ? dibujar(l) : preparar(l)),
        actualizar: (l) => {
            if (vias.length || !datos) return;
            ajustar(l);
            dibujar(l);
        },
        resaltar,
        onda,
        sobre,
        ocupado: () => ondas.length > 0,
    };
}
