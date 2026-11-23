import { calles as cfg } from '../../config/fondos';
import type { Calor } from './calor';
import { limpiar, type Fondo, type Lienzo, type Tinta } from './tipos';

const TRAMOS = 4;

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

    const trazo = (p: Path2D, v: Via) => {
        p.moveTo(v.puntos[0] ?? 0, v.puntos[1] ?? 0);
        for (let i = 2; i < v.puntos.length; i += 2) p.lineTo(v.puntos[i] ?? 0, v.puntos[i + 1] ?? 0);
    };

    const ajustar = (l: Lienzo) => {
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
    };
}
