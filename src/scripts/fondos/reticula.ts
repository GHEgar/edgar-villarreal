import { reticula as cfg } from '../../config/fondos';
import type { Calor } from './calor';
import { gauss, limpiar, type Fondo, type Fuente, type Lienzo, type Tinta } from './tipos';

const TRAMOS = 4;

const MARCO = 18;
const SUBDIVISION = 14;
const KX = 111320 * Math.cos((cfg.centro[0] * Math.PI) / 180);
const KY = 110540;

const formato = (v: number, eje: 'lat' | 'lon') =>
    `${Math.abs(v).toFixed(3)}° ${eje === 'lat' ? (v >= 0 ? 'N' : 'S') : v >= 0 ? 'E' : 'O'}`;

export function crearReticula(tinta: Tinta): Fondo {
    let puntos: number[] = [];
    let cortes: number[] = [];

    const lente = (x: number, y: number, fuentes: Fuente[]): [number, number] => {
        let px = x;
        let py = y;
        for (const f of fuentes) {
            const g = gauss(f, x, y) * f.k * cfg.lente;
            if (g < 0.002) continue;
            px += (x - f.x) * g;
            py += (y - f.y) * g;
        }
        return [px, py];
    };

    const dibujar = (l: Lienzo, t: number, fuentes: Fuente[]) => {
        const { ctx, w, h } = l;
        limpiar(l);
        const desplazamiento = t * cfg.deriva;
        const mpp = cfg.metrosPorPixel;
        const lon0 = cfg.centro[1] + ((desplazamiento - w / 2) * mpp) / KX;
        const lat0 = cfg.centro[0] + ((h / 2) * mpp) / KY;
        const aX = (lon: number) => ((lon - lon0) * KX) / mpp;
        const aY = (lat: number) => ((lat0 - lat) * KY) / mpp;
        const paso = cfg.intervalo;
        const lineas = new Path2D();
        const marcas = new Path2D();
        const rotulos: Array<[string, number, number, CanvasTextAlign]> = [];
        puntos = [];
        cortes = [];

        const primeraLon = Math.ceil(lon0 / paso) * paso;
        const ultimaLon = lon0 + (w * mpp) / KX;
        for (let lon = primeraLon, k = Math.round(primeraLon / paso); lon <= ultimaLon; lon += paso, k++) {
            const x = aX(lon);
            for (let y = 0; y <= h; y += SUBDIVISION) {
                const [px, py] = lente(x, y, fuentes);
                if (y) lineas.lineTo(px, py);
                else {
                    lineas.moveTo(px, py);
                    cortes.push(puntos.length);
                }
                puntos.push(px, py);
            }
            marcas.moveTo(x, MARCO);
            marcas.lineTo(x, MARCO - 5);
            marcas.moveTo(x, h - MARCO);
            marcas.lineTo(x, h - MARCO + 5);
            if (k % cfg.marcaCada === 0) rotulos.push([formato(lon, 'lon'), x, MARCO - 7, 'center']);
        }

        const ultimaLat = lat0 - (h * mpp) / KY;
        const primeraLat = Math.floor(lat0 / paso) * paso;
        for (let lat = primeraLat, k = Math.round(primeraLat / paso); lat >= ultimaLat; lat -= paso, k--) {
            const y = aY(lat);
            for (let x = 0; x <= w; x += SUBDIVISION) {
                const [px, py] = lente(x, y, fuentes);
                if (x) lineas.lineTo(px, py);
                else {
                    lineas.moveTo(px, py);
                    cortes.push(puntos.length);
                }
                puntos.push(px, py);
            }
            marcas.moveTo(MARCO, y);
            marcas.lineTo(MARCO - 5, y);
            marcas.moveTo(w - MARCO, y);
            marcas.lineTo(w - MARCO + 5, y);
            if (k % cfg.marcaCada === 0) rotulos.push([formato(lat, 'lat'), MARCO + 4, y - 4, 'left']);
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(MARCO, MARCO, w - MARCO * 2, h - MARCO * 2);
        ctx.clip();
        ctx.strokeStyle = tinta.linea;
        ctx.lineWidth = cfg.grosor;
        ctx.globalAlpha = cfg.opacidad;
        ctx.stroke(lineas);
        ctx.restore();

        ctx.strokeStyle = tinta.linea;
        ctx.globalAlpha = cfg.opacidadMarca;
        ctx.lineWidth = 0.8;
        ctx.strokeRect(MARCO, MARCO, w - MARCO * 2, h - MARCO * 2);
        ctx.stroke(marcas);
        ctx.fillStyle = tinta.linea;
        ctx.font = '9px "Inter Variable", system-ui, sans-serif';
        for (const [texto, x, y, alineado] of rotulos) {
            ctx.textAlign = alineado;
            ctx.fillText(texto, x, y);
        }
        ctx.globalAlpha = 1;
    };

    const resaltar = (ctx: CanvasRenderingContext2D, calor: Calor) => {
        if (!calor.caja()) return;
        const tramos = Array.from({ length: TRAMOS }, () => new Path2D());
        const inicio = new Set(cortes);
        for (let i = 2; i < puntos.length; i += 2) {
            if (inicio.has(i)) continue;
            const ax = puntos[i - 2] ?? 0;
            const ay = puntos[i - 1] ?? 0;
            const bx = puntos[i] ?? 0;
            const by = puntos[i + 1] ?? 0;
            const q = calor.en((ax + bx) / 2, (ay + by) / 2);
            if (q < 0.04) continue;
            const p = tramos[Math.min(TRAMOS - 1, Math.floor(q * TRAMOS))];
            p?.moveTo(ax, ay);
            p?.lineTo(bx, by);
        }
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
        nombre: 'Retícula',
        textura: { ancho: 14, alto: 14, d: 'M0 7H14M7 0V14' },
        respira: true,
        preparar: dibujar,
        repintar: dibujar,
        actualizar: (l, t, fuentes) => dibujar(l, t, fuentes),
        resaltar,
    };
}
