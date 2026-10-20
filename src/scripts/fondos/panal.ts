import { panal as cfg } from '../../config/fondos';
import { crearRuido } from './ruido';
import type { Calor } from './calor';
import { limpiar, type Fondo, type Lienzo, type Tinta } from './tipos';

const RAIZ3 = Math.sqrt(3);

export function crearPanal(tinta: Tinta): Fondo {
    const ruido = crearRuido();
    let cx = new Float32Array(0);
    let cy = new Float32Array(0);
    let clase = new Uint8Array(0);
    const forma = new Path2D();

    const vertices = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        return [Math.cos(a) * cfg.lado * 0.94, Math.sin(a) * cfg.lado * 0.94] as const;
    });
    vertices.forEach(([x, y], k) => (k ? forma.lineTo(x, y) : forma.moveTo(x, y)));
    forma.closePath();

    const clasificar = (t: number) => {
        const a = t * cfg.deriva;
        for (let n = 0; n < cx.length; n++) {
            const x = (cx[n] ?? 0) * cfg.escala;
            const y = (cy[n] ?? 0) * cfg.escala;
            const v = (ruido(x + a, y - a * 0.5) + 0.5 * ruido(x * 2.3 + 9, y * 2.3 + 4 + a)) * 0.5 + 0.5;
            clase[n] = Math.max(0, Math.min(cfg.clases - 1, Math.floor(v * cfg.clases)));
        }
    };

    const dibujar = (l: Lienzo) => {
        const { ctx } = l;
        limpiar(l);
        const capas = Array.from({ length: cfg.clases }, () => new Path2D());
        const bordes = new Path2D();
        const m = new DOMMatrix();
        for (let n = 0; n < cx.length; n++) {
            m.e = cx[n] ?? 0;
            m.f = cy[n] ?? 0;
            bordes.addPath(forma, m);
            capas[clase[n] ?? 0]?.addPath(forma, m);
        }
        ctx.fillStyle = tinta.linea;
        capas.forEach((p, k) => {
            if (!k) return;
            ctx.globalAlpha = cfg.opacidadClase * k;
            ctx.fill(p);
        });
        ctx.globalAlpha = cfg.opacidadBorde;
        ctx.strokeStyle = tinta.linea;
        ctx.lineWidth = 0.6;
        ctx.stroke(bordes);
        ctx.globalAlpha = 1;
    };

    const resaltar = (ctx: CanvasRenderingContext2D, calor: Calor) => {
        const caja = calor.caja();
        if (!caja) return;
        ctx.save();
        const base = ctx.getTransform();
        ctx.fillStyle = tinta.tinta;
        for (let n = 0; n < cx.length; n++) {
            const x = cx[n] ?? 0;
            const y = cy[n] ?? 0;
            if (x < caja[0] - cfg.lado || x > caja[2] + cfg.lado || y < caja[1] - cfg.lado || y > caja[3] + cfg.lado) continue;
            const q = calor.en(x, y);
            if (q < 0.03) continue;
            ctx.globalAlpha = cfg.opacidadCalor * Math.min(1, q);
            ctx.setTransform(base);
            ctx.translate(x, y);
            ctx.fill(forma);
        }
        ctx.restore();
    };

    const preparar = (l: Lienzo, t: number) => {
        const dx = RAIZ3 * cfg.lado;
        const dy = 1.5 * cfg.lado;
        const filas = Math.ceil(l.h / dy) + 2;
        const cols = Math.ceil(l.w / dx) + 2;
        const n = filas * cols;
        cx = new Float32Array(n);
        cy = new Float32Array(n);
        clase = new Uint8Array(n);
        let k = 0;
        for (let j = 0; j < filas; j++) {
            for (let i = 0; i < cols; i++) {
                cx[k] = i * dx + (j % 2 ? dx / 2 : 0) - dx / 2;
                cy[k] = j * dy - dy / 2;
                k++;
            }
        }
        clasificar(t);
        dibujar(l);
    };

    const actualizar = (l: Lienzo, t: number, _fuentes: unknown, respiro: boolean) => {
        if (!respiro) return;
        clasificar(t);
        dibujar(l);
    };

    return {
        nombre: 'Hexágonos',
        textura: { ancho: 13.86, alto: 24, d: 'M6.93 0L13.86 4L13.86 12L6.93 16L0 12L0 4ZM6.93 16L6.93 24' },
        respira: true,
        preparar: (l, t) => preparar(l, t),
        repintar: (l) => dibujar(l),
        actualizar,
        resaltar,
    };
}
