import { relieve as cfg } from '../../config/fondos';
import type { Empuje } from './empuje';
import { alzar, cajaDe, type Caja } from './fuentes';
import { crearRuido } from './ruido';
import type { Calor } from './calor';
import { recorrer, trazar, type Superficie } from './trazo';
import { limpiar, type Fondo, type Fuente, type Lienzo, type Tinta } from './tipos';

const TRAMOS = 4;
const CERRO = 0.75;
const HOLGURA = 170;

const ALZA: Record<Fuente['tipo'], number> = {
    flecha: cfg.alzaFlecha,
    impacto: cfg.alzaImpacto,
    huella: cfg.alzaHuella,
    alza: cfg.alzaClic,
    brisa: 0,
    rafaga: 0,
};

export function crearRelieve(tinta: Tinta, empuje: Empuje): Fondo {
    const ruido = crearRuido();
    let filas = 0;
    let base = new Float32Array(0);
    let rango = 0;
    let previas: Caja[] = [];
    const sup: Superficie = { alto: new Float32Array(0), cols: 0, niveles: [] };

    const malla = () => ({ celda: cfg.celda, cols: sup.cols, filas });
    const todo = (): Caja => ({ x0: 0, y0: 0, x1: sup.cols - 1, y1: filas - 1 });
    const amplitud = (f: Fuente) => rango * f.k * ALZA[f.tipo];

    const muestrear = (t: number) => {
        const a = t * cfg.deriva;
        const b = t * cfg.derivaDetalle;
        let min = Infinity;
        let max = -Infinity;
        for (let j = 0; j < filas; j++) {
            for (let i = 0; i < sup.cols; i++) {
                const x = i * cfg.celda * cfg.escala;
                const y = j * cfg.celda * cfg.escala;
                const v = ruido(x + a, y + a * 0.6) + cfg.detalle * ruido(x * 2.1 + 17 - b, y * 2.1 + 31 + b * 0.4);
                base[j * sup.cols + i] = v;
                if (v < min) min = v;
                if (v > max) max = v;
            }
        }
        return [min, max] as const;
    };

    const repintar = (l: Lienzo, _t: number, fuentes: Fuente[]) => {
        alzar(sup.alto, base, malla(), todo(), fuentes, amplitud);
        empuje.elevar(sup.alto, malla(), todo(), rango * CERRO);
        limpiar(l);
        trazar(l.ctx, sup, todo(), tinta.linea, empuje);
        previas = fuentes.map((f) => cajaDe(f, malla()));
    };

    const preparar = (l: Lienzo, t: number, fuentes: Fuente[]) => {
        sup.cols = Math.ceil(l.w / cfg.celda) + 1;
        filas = Math.ceil(l.h / cfg.celda) + 1;
        base = new Float32Array(sup.cols * filas);
        sup.alto = new Float32Array(sup.cols * filas);
        const [min, max] = muestrear(t);
        const paso = (max - min) / (cfg.niveles + 1);
        rango = max - min;
        sup.niveles = Array.from({ length: Math.ceil(cfg.niveles * (1 + CERRO)) }, (_, k) => min + paso * (k + 1));
        repintar(l, t, fuentes);
    };

    const retocar = (l: Lienzo, fuentes: Fuente[]) => {
        const actuales = fuentes.map((f) => cajaDe(f, malla()));
        const c = cfg.celda;
        for (const caja of [...previas, ...actuales]) {
            alzar(sup.alto, base, malla(), caja, fuentes, amplitud);
            empuje.elevar(sup.alto, malla(), caja, rango * CERRO);
            const x = caja.x0 * c;
            const y = caja.y0 * c;
            const an = (caja.x1 - caja.x0) * c;
            const al = (caja.y1 - caja.y0) * c;
            l.ctx.save();
            l.ctx.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
            l.ctx.beginPath();
            l.ctx.rect(x, y, an, al);
            l.ctx.clip();
            l.ctx.clearRect(x, y, an, al);
            trazar(l.ctx, sup, caja, tinta.linea, empuje);
            l.ctx.restore();
        }
        previas = actuales;
    };

    const retocarBanda = (l: Lienzo, fuentes: Fuente[]) => {
        const c = cfg.celda;
        const [a, b] = empuje.banda();
        const caja = {
            ...todo(),
            y0: Math.max(0, Math.floor((a - HOLGURA) / c)),
            y1: Math.min(filas - 1, Math.ceil((b + HOLGURA) / c)),
        };
        if (caja.y1 <= caja.y0) return;
        const y0 = caja.y0 * c;
        const alto = (caja.y1 - caja.y0) * c;
        alzar(sup.alto, base, malla(), caja, fuentes, amplitud);
        empuje.elevar(sup.alto, malla(), caja, rango * CERRO);
        l.ctx.save();
        l.ctx.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
        l.ctx.beginPath();
        l.ctx.rect(0, y0, l.w, alto);
        l.ctx.clip();
        l.ctx.clearRect(0, y0, l.w, alto);
        trazar(l.ctx, sup, caja, tinta.linea, empuje);
        l.ctx.restore();
    };

    const actualizar = (l: Lienzo, t: number, fuentes: Fuente[], respiro: boolean) => {
        if (respiro) {
            muestrear(t);
            repintar(l, t, fuentes);
            return;
        }
        retocar(l, fuentes);
    };

    const resaltar = (ctx: CanvasRenderingContext2D, calor: Calor) => {
        const caja = calor.caja();
        if (!caja) return;
        const c = cfg.celda;
        const i0 = Math.max(0, Math.floor(caja[0] / c));
        const j0 = Math.max(0, Math.floor(caja[1] / c));
        const i1 = Math.min(sup.cols - 1, Math.ceil(caja[2] / c));
        const j1 = Math.min(filas - 1, Math.ceil(caja[3] / c));
        const tramos = Array.from({ length: TRAMOS }, () => new Path2D());
        let destino: Path2D | undefined;
        recorrer(
            sup,
            { x0: i0, y0: j0, x1: i1, y1: j1 },
            (_k, ax, ay, bx, by) => {
                destino?.moveTo(ax, ay);
                destino?.lineTo(bx, by);
            },
            (i, j) => {
                const q = calor.en(i * c + c / 2, j * c + c / 2);
                destino = q < 0.04 ? undefined : tramos[Math.min(TRAMOS - 1, Math.floor(q * TRAMOS))];
                return !!destino;
            }
        );
        ctx.save();
        ctx.strokeStyle = tinta.acento;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        tramos.forEach((p, k) => {
            ctx.globalAlpha = cfg.opacidadCalor * ((k + 1) / TRAMOS);
            ctx.stroke(p);
        });
        ctx.restore();
    };

    return {
        nombre: 'Curvas de nivel',
        id: 'relieve',
        empuja: true,
        retocarBanda,
        respira: false,
        preparar,
        repintar,
        actualizar,
        resaltar,
    };
}
