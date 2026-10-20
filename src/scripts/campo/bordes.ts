import { campo } from '../../config/campo';
import { mezcla, tinta } from './color';
import { DIRV, clamp, type Colores, type Lado } from './tipos';

const puntoBorde = (lado: Lado, s: number, w: number, h: number): [number, number] => {
    if (lado === 'top') return [s * w, 0];
    if (lado === 'bottom') return [s * w, h];
    if (lado === 'left') return [0, s * h];
    return [w, s * h];
};

export function pintarHalo(
    ctx: CanvasRenderingContext2D,
    c: Colores,
    lado: Lado,
    b: number,
    s0: number,
    hot: number,
    w: number,
    h: number
) {
    if (campo.halo <= 0) return;
    const rad = Math.min(w, h) * (campo.halo / 100) * 2.4;
    if (rad < 6) return;
    const p = puntoBorde(lado, s0, w, h);
    const n = DIRV[lado];
    const horiz = lado === 'top' || lado === 'bottom';
    const a = clamp(b, 0, 1) * campo.resplandor;
    ctx.save();
    ctx.translate(p[0] + n[0] * rad * campo.lejania, p[1] + n[1] * rad * campo.lejania);
    ctx.scale(horiz ? campo.horizonte : 1, horiz ? 1 : campo.horizonte);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
    g.addColorStop(0, mezcla(c.halo, c.quema, a * 0.95, hot));
    g.addColorStop(0.3, mezcla(c.halo, c.quema, a * 0.62, hot * 0.5));
    g.addColorStop(0.62, tinta(c.halo, a * 0.2));
    g.addColorStop(1, tinta(c.halo, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
    ctx.restore();
}

export function pintarFilo(
    ctx: CanvasRenderingContext2D,
    c: Colores,
    lado: Lado,
    b: number,
    s0: number,
    ext: number,
    hot: number,
    w: number,
    h: number
) {
    const N = 56;
    const gmax = campo.grueso * clamp(b, 0, 1);
    if (gmax < 0.2) return;
    const span = lado === 'top' || lado === 'bottom' ? w : h;

    ctx.beginPath();
    if (lado === 'top') {
        ctx.moveTo(0, 0);
        ctx.lineTo(w, 0);
    } else if (lado === 'bottom') {
        ctx.moveTo(0, h);
        ctx.lineTo(w, h);
    } else if (lado === 'left') {
        ctx.moveTo(0, 0);
        ctx.lineTo(0, h);
    } else {
        ctx.moveTo(w, 0);
        ctx.lineTo(w, h);
    }

    for (let i = N; i >= 0; i--) {
        const s = i / N;
        const costado = (s <= s0 ? s0 : 1 - s0) * ext;
        let f = costado > 1e-4 ? 1 - Math.abs(s - s0) / costado : 0;
        f = clamp(f, 0, 1);
        const g = gmax * (f * f * f * (f * (f * 6 - 15) + 10));
        const pos = s * span;
        if (lado === 'top') ctx.lineTo(pos, g);
        else if (lado === 'bottom') ctx.lineTo(pos, h - g);
        else if (lado === 'left') ctx.lineTo(g, pos);
        else ctx.lineTo(w - g, pos);
    }
    ctx.closePath();

    const a = clamp(b, 0, 1) * campo.resplandor;
    ctx.shadowColor = tinta(c.sombra, a * 0.8);
    ctx.shadowBlur = campo.grueso * 3.2;
    ctx.fillStyle = mezcla(c.filo, c.quema, a, hot);
    ctx.fill();
    ctx.shadowBlur = 0;
}
