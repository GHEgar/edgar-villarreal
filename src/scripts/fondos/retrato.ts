import { retrato as cfg } from '../../config/fondos';
import { ahora, claro, type Silueta } from './silueta';
import type { Lienzo, Tinta } from './tipos';

const CAMBIOS = '.,:;-=+*#%@$&';
const fuente = (cw: number) => `${(cw / 0.6).toFixed(2)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

export function crearRetrato(tinta: Tinta, silueta: Silueta) {
    const { filas, bloques } = silueta;
    const { cols: bc, filas: bf } = cfg.bloque;
    let hoja: HTMLCanvasElement | null = null;
    let clave = '';

    const invertir = (c: string) => {
        const k = cfg.rampa.indexOf(c);
        return k > 0 ? (cfg.rampa[cfg.rampa.length - k] ?? c) : c;
    };

    const preparar = (dpr: number) => {
        const { s, cw, ch } = silueta.caja();
        const k = `${s}|${dpr}|${tinta.tinta}`;
        if (k === clave || s <= 0) return;
        clave = k;
        hoja = document.createElement('canvas');
        hoja.width = Math.ceil(s * dpr);
        hoja.height = Math.ceil(ch * filas.length * dpr);
        const h = hoja.getContext('2d');
        if (!h) return;
        h.scale(dpr, dpr);
        h.font = fuente(cw);
        h.textBaseline = 'top';
        h.fillStyle = tinta.tinta;
        const negativo = claro(tinta.tinta);
        filas.forEach((f, j) => {
            for (let i = 0; i < f.length; i++) {
                const c = f[i] ?? ' ';
                if (c !== ' ') h.fillText(negativo ? invertir(c) : c, i * cw, j * ch);
            }
        });
    };

    const dibujar = (l: Lienzo, fase: number) => {
        preparar(l.dpr);
        if (!hoja || !silueta.activa()) return;
        const { ctx } = l;
        const { x: x0, y: y0, cw, ch } = silueta.caja();
        const t = ahora();
        const w = bc * cw;
        const h = bf * ch;
        ctx.fillStyle = tinta.tinta;
        ctx.font = fuente(cw);
        ctx.textBaseline = 'top';
        for (const b of bloques) {
            const edad = t - b.cambio;
            const revuelto = edad >= 0 && edad < cfg.cambio;
            if (!revuelto && !b.visible) continue;
            const x = x0 + b.i * cw;
            const y = y0 + b.j * ch;
            const brillo = 0.5 + 0.5 * Math.sin(x * 0.02 - y * 0.0073 + fase);
            ctx.globalAlpha = cfg.opacidad * (1 - cfg.brillo + cfg.brillo * brillo);
            if (!revuelto) {
                ctx.drawImage(hoja, b.i * cw * l.dpr, b.j * ch * l.dpr, w * l.dpr, h * l.dpr, x, y, w, h);
                continue;
            }
            for (let n = 0; n < bc * bf; n++) {
                ctx.fillText(CAMBIOS[(Math.random() * CAMBIOS.length) | 0] ?? '.', x + (n % bc) * cw, y + Math.floor(n / bc) * ch);
            }
        }
        ctx.globalAlpha = 1;
    };

    return { dibujar };
}
