import { campo } from '../../config/campo';
import { tinta } from './color';
import { TAU, clamp, type Flecha, type Mota, type Rgb } from './tipos';

export function soltarMota(polvo: Mota[], f: Flecha, dd: number, t: number, c: Rgb | null) {
    const vel = f.v;
    if (polvo.length >= campo.topePolvo) polvo.shift();
    const px = -f.uy;
    const py = f.ux;
    const lat = (Math.random() * 2 - 1) * campo.letra * 0.34;
    const atras = campo.letra * (0.3 + Math.random() * 0.3);
    const retro = campo.arrastre * vel * (0.75 + Math.random() * 0.5);
    const fan = (Math.random() * 2 - 1) * campo.abanico;
    polvo.push({
        x: f.x0 + f.ux * (dd - atras) + px * lat,
        y: f.y0 + f.uy * (dd - atras) + py * lat,
        vx: -f.ux * retro + px * fan,
        vy: -f.uy * retro + py * fan,
        t0: t,
        r: campo.grano * (0.35 + Math.random() * 0.75),
        k: 0.3 + Math.random() * 0.7,
        c,
    });
}

export function pintarFlecha(
    ctx: CanvasRenderingContext2D,
    trazo: Path2D,
    tx: number,
    ty: number,
    angulo: number,
    color: Rgb
) {
    const s = campo.letra / 100;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angulo);
    ctx.scale(s, s);
    ctx.translate(-50, -50);
    ctx.lineWidth = campo.grosor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tinta(color, campo.opacidad);
    ctx.stroke(trazo);
    ctx.restore();
}

export function pintarPolvo(
    ctx: CanvasRenderingContext2D,
    polvo: Mota[],
    t: number,
    dt: number,
    activo: boolean,
    color: Rgb
) {
    const base = tinta(color, 1);
    let actual = '';
    const kv = Math.exp(-dt / 2.2);
    let vp = 0;
    for (const p of polvo) {
        const e = (t - p.t0) / campo.vida;
        if (e >= 1) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= kv;
        p.vy *= kv;
        polvo[vp++] = p;
        if (!activo) continue;
        const q = clamp((e - 0.25) / 0.75, 0, 1);
        const relleno = p.c ? tinta(p.c, 1) : base;
        if (relleno !== actual) {
            ctx.fillStyle = relleno;
            actual = relleno;
        }
        ctx.globalAlpha = clamp(campo.opacidadPolvo * p.k * (1 - q * q * (3 - 2 * q)), 0, 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 - e * 0.25), 0, TAU);
        ctx.fill();
    }
    polvo.length = vp;
    ctx.globalAlpha = 1;
}
