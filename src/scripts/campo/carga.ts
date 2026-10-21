import { campo } from '../../config/campo';
import { tinta } from './color';
import { horizonte, INCLINACION, pintarHoyo } from './hoyo';
import { TAU, type Lado, type Mota, type Rgb } from './tipos';

export interface Carga {
    lado: Lado | null;
    x: number;
    y: number;
    t0: number;
    q: number;
    tactil: boolean;
}

export function atraer(polvo: Mota[], c: Carga, t: number, dt: number, tono: Rgb | null) {
    const q = c.q;
    const v = 40 + 420 * q * q;
    const mezcla = Math.min(1, dt * (1.5 + 4 * q));
    let cerca = 0;
    const R = horizonte(q);
    const plano = 1 - (1 - INCLINACION) * q;
    for (const p of polvo) {
        const dx = c.x - p.x;
        const dy = (c.y - p.y) / plano;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 200) cerca++;
        if (d < R * 1.1) {
            p.t0 = Math.min(p.t0, t - campo.vida * 0.97);
            continue;
        }
        const ux = dx / d;
        const uy = dy / d;
        const giro = (0.35 + 0.9 * q) * v * Math.min(1, d / 60);
        const meta = v * (0.55 + 0.45 * (1 - q));
        p.vx += (ux * meta - uy * giro - p.vx) * mezcla;
        p.vy += ((uy * meta + ux * giro) * plano - p.vy) * mezcla;
        p.t0 = Math.max(p.t0, t - campo.vida * 0.3);
    }
    if (q < 0.08 || cerca > 90 * q || polvo.length >= campo.topePolvo) return;
    for (let k = 0; k < 2; k++) {
        const a = Math.random() * TAU;
        const r = 160 + Math.random() * 180;
        polvo.push({
            x: c.x + Math.cos(a) * r,
            y: c.y + Math.sin(a) * r,
            vx: 0,
            vy: 0,
            t0: t,
            r: campo.grano * (0.35 + Math.random() * 0.75),
            k: 0.3 + Math.random() * 0.7,
            c: tono,
        });
    }
}

export function soplar(polvo: Mota[], x: number, y: number, t: number, tono: Rgb | null) {
    for (let k = 0; k < 36 && polvo.length < campo.topePolvo; k++) {
        const a = Math.random() * TAU;
        const v = 90 + Math.random() * 300;
        polvo.push({
            x: x + Math.cos(a) * 6,
            y: y + Math.sin(a) * 6,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            t0: t,
            r: campo.grano * (0.6 + Math.random() * 0.8),
            k: 0.8 + Math.random() * 0.2,
            c: tono,
        });
    }
}

export function dispersar(polvo: Mota[], c: Carga, t: number) {
    for (const p of polvo) {
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        const d = Math.hypot(dx, dy);
        if (d > 360) continue;
        const a = d > 0.5 ? Math.atan2(dy, dx) : Math.random() * TAU;
        const v = 260 + Math.random() * 520;
        p.vx = Math.cos(a) * v;
        p.vy = Math.sin(a) * v;
        p.t0 = t - campo.vida * 0.15;
    }
}

const FLECHA = new Path2D('M0 0L0 16L4.2 12.2L7 18.5L9.6 17.4L6.9 11.2L12 11.2Z');

export function pintarNucleo(
    ctx: CanvasRenderingContext2D,
    c: Carga,
    cursor: [number, number],
    oscuro: boolean,
    color: Rgb,
    t: number,
    tono: Rgb | null
) {
    const q = c.q;
    pintarHoyo(ctx, c.x, c.y, q, t, oscuro, tono);
    const temblor = 0.3 + 3.2 * q * q;
    const [cx, cy] = c.tactil ? [c.x, c.y] : cursor;
    const x = cx + (Math.random() * 2 - 1) * temblor;
    const y = cy + (Math.random() * 2 - 1) * temblor;
    ctx.save();
    ctx.translate(x, y);
    if (c.tactil) {
        ctx.fillStyle = tinta(color, 0.35 + 0.6 * q);
        ctx.beginPath();
        ctx.arc(0, 0, 2.2 + 2.6 * q, 0, TAU);
        ctx.fill();
    } else {
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.2;
        ctx.fillStyle = oscuro ? '#ffffff' : '#111111';
        ctx.strokeStyle = oscuro ? '#111111' : '#ffffff';
        ctx.stroke(FLECHA);
        ctx.fill(FLECHA);
    }
    ctx.restore();
    if (q <= 0.02) return;
    ctx.save();
    ctx.strokeStyle = tinta(color, 0.35 * q);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 6 + 30 * (1 - q), 0, TAU);
    ctx.stroke();
    ctx.restore();
}
