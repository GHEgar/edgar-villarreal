import { viento as cfg } from '../../config/fondos';
import { crearRuido } from './ruido';
import { crearVientoGl } from './viento-gl';
import type { Calor } from './calor';
import type { Empuje } from './empuje';
import { gauss, limpiar, type Fondo, type Fuente, type Lienzo, type Tinta } from './tipos';

const TRAMOS = 4;
const CPU_PASO = 1 / 12;

export function crearViento(tinta: Tinta, empuje: Empuje, calor: Calor): Fondo {
    const ruido = crearRuido();
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    const gpu = crearVientoGl({ tabla: ruido.tabla, pasos: cfg.pasos, paso: cfg.paso, escala: cfg.escala, deriva: cfg.deriva, grosor: cfg.grosor * 1.4 });
    const rgb = (c = tinta.linea): [number, number, number] => {
        const [r = 120, g = 128, b = 140] = (c.match(/\d+/g) ?? []).map(Number);
        return [r, g, b];
    };
    let semillas: Array<[number, number]> = [];
    let trazos: Float32Array[] = [];

    const direccion = (x: number, y: number, t: number, fuentes: Fuente[]): [number, number] => {
        const a = t * cfg.deriva;
        const ang = ruido(x * cfg.escala + a, y * cfg.escala - a * 0.4) * Math.PI * 1.4 + 0.3;
        const vaiven = ang + Math.sin(t * 1.4 + x * 0.011 + y * 0.006) * 0.22 + Math.sin(t * 0.55 + y * 0.004) * 0.12;
        let ux = Math.cos(vaiven);
        let uy = Math.sin(vaiven);
        for (const f of fuentes) {
            const g = gauss(f, x, y) * f.k * cfg.giro;
            if (g < 0.01) continue;
            const dx = x - f.x;
            const dy = y - f.y;
            const d = Math.hypot(dx, dy) || 1;
            ux += (f.tipo === 'rafaga' ? dx : -dy) / d * g;
            uy += (f.tipo === 'rafaga' ? dy : dx) / d * g;
        }
        const n = Math.hypot(ux, uy) || 1;
        return [ux / n, uy / n];
    };

    let bases: Float32Array[] = [];

    const trazar = (l: Lienzo) => {
        const { ctx } = l;
        limpiar(l);
        const camino = new Path2D();
        const puntas = new Path2D();
        const q: [number, number] = [0, 0];
        trazos = bases.map((base) => {
            const linea = new Float32Array(base.length);
            for (let k = 0; k < base.length; k += 2) {
                empuje.desplazar(base[k] ?? 0, base[k + 1] ?? 0, q);
                linea[k] = q[0];
                linea[k + 1] = q[1];
                if (k) camino.lineTo(q[0], q[1]);
                else camino.moveTo(q[0], q[1]);
            }
            puntas.moveTo(q[0] + 0.9, q[1]);
            puntas.arc(q[0], q[1], 0.9, 0, Math.PI * 2);
            return linea;
        });
        ctx.strokeStyle = tinta.linea;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = cfg.grosor;
        ctx.globalAlpha = cfg.opacidad;
        ctx.stroke(camino);
        ctx.fillStyle = tinta.linea;
        ctx.globalAlpha = cfg.opacidad * 1.6;
        ctx.fill(puntas);
        ctx.globalAlpha = 1;
        empuje.despejar(ctx);
    };

    let ultimo = -1;
    const dibujar = (l: Lienzo, t: number, fuentes: Fuente[]) => {
        if (gpu) {
            limpiar(l);
            gpu.dibujar(t, l.w, l.h, l.dpr, rgb(), cfg.opacidad, fuentes.filter((f) => f.tipo === 'brisa' || f.tipo === 'rafaga').flatMap((f) => [f.x, f.y, f.r, f.tipo === 'rafaga' ? -f.k : f.k]), rgb(tinta.acento), calor.maximo() > 0.005 ? calor.rejilla() : null);
            l.ctx.drawImage(gpu.canvas, 0, 0, l.w, l.h);
            empuje.despejar(l.ctx);
            return;
        }
        if (t - ultimo < CPU_PASO && ultimo >= 0) return;
        ultimo = t;
        bases = semillas.map(([sx, sy]) => {
            const base = new Float32Array((cfg.pasos + 1) * 2);
            let x = sx;
            let y = sy;
            base[0] = x;
            base[1] = y;
            for (let k = 1; k <= cfg.pasos; k++) {
                const [ux, uy] = direccion(x, y, t, fuentes);
                x += ux * cfg.paso;
                y += uy * cfg.paso;
                base[k * 2] = x;
                base[k * 2 + 1] = y;
            }
            return base;
        });
        trazar(l);
    };

    const preparar = (l: Lienzo, t: number, fuentes: Fuente[]) => {
        semillas = [];
        const s = cfg.separacion;
        let azar = 7;
        const siguiente = () => {
            azar = (azar * 16807) % 2147483647;
            return azar / 2147483647;
        };
        for (let y = -s; y < l.h + s; y += s) {
            for (let x = -s; x < l.w + s; x += s) {
                semillas.push([x + siguiente() * s, y + siguiente() * s]);
            }
        }
        gpu?.semillas(semillas);
        dibujar(l, t, fuentes);
    };

    const resaltar = (ctx: CanvasRenderingContext2D, calor: Calor) => {
        const caja = calor.caja();
        if (!caja) return;
        const tramos = Array.from({ length: TRAMOS }, () => new Path2D());
        const m = cfg.pasos * cfg.paso;
        for (const linea of trazos) {
            const x = linea[0] ?? 0;
            const y = linea[1] ?? 0;
            if (x < caja[0] - m || x > caja[2] + m || y < caja[1] - m || y > caja[3] + m) continue;
            const q = calor.en(linea[cfg.pasos] ?? x, linea[cfg.pasos + 1] ?? y);
            if (q < 0.04) continue;
            const p = tramos[Math.min(TRAMOS - 1, Math.floor(q * TRAMOS))];
            if (!p) continue;
            p.moveTo(x, y);
            for (let k = 2; k < linea.length; k += 2) p.lineTo(linea[k] ?? 0, linea[k + 1] ?? 0);
        }
        ctx.save();
        ctx.strokeStyle = tinta.acento;
        ctx.lineWidth = cfg.grosor * 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        tramos.forEach((p, k) => {
            ctx.globalAlpha = cfg.opacidadCalor * ((k + 1) / TRAMOS);
            ctx.stroke(p);
        });
        ctx.restore();
    };

    return {
        nombre: 'Viento',
        id: 'viento',
        empuja: true,
        retocarBanda: (l, fuentes) => (gpu ? dibujar(l, performance.now() / 1000, fuentes) : trazar(l)),
        sopla: true,
        calienta: true,
        respira: false,
        ocupado: () => !quieto.matches && !document.hidden,
        preparar,
        repintar: dibujar,
        actualizar: (l, t, fuentes) => dibujar(l, t, fuentes),
        resaltar: gpu ? undefined : resaltar,
        flujo: (x, y, t) => direccion(x, y, t, []),
    };
}
