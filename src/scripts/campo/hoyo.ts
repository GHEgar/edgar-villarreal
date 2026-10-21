import { tinta } from './color';
import { TAU, type Rgb } from './tipos';

export const INCLINACION = 0.3;
const CALIDO: Rgb = [255, 150, 70];
const GIROS = 34;

export const horizonte = (q: number) => 3 + 26 * q * q;

const claro = (c: Rgb, k: number): Rgb => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];

function disco(ctx: CanvasRenderingContext2D, R: number, t: number, q: number, c: Rgb, desde: number, hasta: number) {
    for (let i = 0; i < GIROS; i++) {
        const f = i / GIROS;
        const r = R * (1.5 + 2.6 * f);
        const largo = 0.5 + ((i * 7) % 5) * 0.28;
        const a0 = i * 2.39 + (t * 2.2) / (0.4 + f * 1.6);
        for (let s = 0; s < 3; s++) {
            const a = a0 + (s * TAU) / 3;
            const ini = Math.max(desde, a % TAU);
            const fin = Math.min(hasta, (a % TAU) + largo);
            if (fin <= ini) continue;
            const lado = Math.cos(ini + largo / 2);
            const brillo = (0.25 + 0.55 * (1 - f)) * (0.75 + 0.45 * lado) * q;
            ctx.strokeStyle = tinta(claro(c, 0.55 * (1 - f)), Math.min(1, brillo));
            ctx.lineWidth = 0.6 + 2.2 * (1 - f) * q;
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * INCLINACION, -0.08, ini, fin);
            ctx.stroke();
        }
    }
}

export function pintarHoyo(ctx: CanvasRenderingContext2D, x: number, y: number, q: number, t: number, oscuro: boolean, tono: Rgb | null) {
    if (q <= 0.03) return;
    const c = tono ?? CALIDO;
    const R = horizonte(q);
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    if (oscuro) ctx.globalCompositeOperation = 'lighter';

    const halo = ctx.createRadialGradient(0, 0, R, 0, 0, R * 5);
    halo.addColorStop(0, tinta(c, 0.35 * q));
    halo.addColorStop(1, tinta(c, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 5, R * 2.4, -0.08, 0, TAU);
    ctx.fill();

    disco(ctx, R, t, q, c, Math.PI, TAU);
    disco(ctx, R, t, q, c, 0, TAU);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#050506';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();

    if (oscuro) ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1 + 1.6 * q;
    ctx.strokeStyle = tinta(claro(c, 0.7), 0.85 * q);
    ctx.shadowColor = tinta(c, 0.9);
    ctx.shadowBlur = 6 + 14 * q;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.06, 0, TAU);
    ctx.stroke();

    ctx.lineWidth = 2 + 4 * q;
    ctx.strokeStyle = tinta(claro(c, 0.4), 0.55 * q);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.12, R * 1.55, R * 1.3, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.lineWidth = 1 + 2 * q;
    ctx.strokeStyle = tinta(claro(c, 0.3), 0.35 * q);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.12, R * 1.45, R * 1.2, 0, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
    ctx.shadowBlur = 0;

    disco(ctx, R, t, q, c, 0, Math.PI);
    ctx.restore();
}
