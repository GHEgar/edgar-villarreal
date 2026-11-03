import { campo } from '../../config/campo';
import { horizonte, INCLINACION } from './hoyo';
import { TAU, type Lado, type Mota, type Rgb } from './tipos';

export interface Carga {
    lado: Lado | null;
    x: number;
    y: number;
    t0: number;
    q: number;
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

export interface Calma {
    x: number;
    y: number;
    t0: number;
    fuerza: number;
}

export function aflojar(polvo: Mota[], c: Calma, t: number, dt: number) {
    const k = Math.min(1, (t - c.t0) / campo.calma);
    const frena = Math.exp(-dt / (0.35 + 1.2 * k));
    const abre = Math.min(1, dt * 1.6);
    const salida = (35 + 85 * (1 - k)) * c.fuerza;
    for (const p of polvo) {
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 420) continue;
        const ux = dx / d;
        const uy = dy / d;
        const vr = p.vx * ux + p.vy * uy;
        const vt = (p.vy * ux - p.vx * uy) * frena;
        const radial = vr + (salida - vr) * abre;
        p.vx = ux * radial - uy * vt;
        p.vy = uy * radial + ux * vt;
        p.t0 = Math.max(p.t0, t - campo.vida * 0.6);
    }
}
