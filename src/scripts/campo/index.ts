import { campo } from '../../config/campo';
import { pintarFilo, pintarHalo } from './bordes';
import { crearPaleta } from './color';
import { crearRelieve } from '../relieve';
import { crearOrigenes } from './origenes';
import { pintarFlecha, pintarPolvo, soltarMota } from './particulas';
import { DIRV, GLIFOS, LADOS, ORDEN, clamp } from './tipos';
import type { Colores, Flecha, Lado, Mota } from './tipos';

export function iniciarCampo(escena: HTMLElement, lienzo: HTMLCanvasElement, nombre: HTMLElement) {
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const { estado, leerPaleta, resolverColores, leerToken } = crearPaleta();

    const c: Colores = {
        flecha: estado.acento,
        polvo: estado.acento,
        filo: estado.acento,
        sombra: estado.acento,
        halo: estado.acento,
        quema: estado.quemaAuto,
    };

    const trazos: Record<Lado, Path2D> = {
        top: new Path2D(GLIFOS.top),
        right: new Path2D(GLIFOS.right),
        bottom: new Path2D(GLIFOS.bottom),
        left: new Path2D(GLIFOS.left),
    };

    const flechas: Flecha[] = [];
    const cabezas: Array<[number, number]> = [];
    const polvo: Mota[] = [];
    const chispa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
    const brasa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
    const alcanceL: Record<Lado, number> = { top: 1, right: 1, bottom: 1, left: 1 };
    const golpe: Record<Lado, number> = { top: 0.5, right: 0.5, bottom: 0.5, left: 0.5 };

    let ahora = 0;
    let presentado = false;
    let apurando = false;
    let proximoTour = 0;
    const { origen, medir } = crearOrigenes(escena, nombre);
    const ultimoRoce: Record<Lado, number> = { top: -1e9, right: -1e9, bottom: -1e9, left: -1e9 };
    let apuntado: Lado | null = null;
    let intensidad = 0;

    const enCentro = () => escena.dataset.pos === 'center';
    const relieve = crearRelieve(() => despertar(), enCentro);
    let enEspera = document.documentElement.hasAttribute('data-entrada');

    const lanzar = (t: number, lado: Lado) => {
        if (flechas.length >= 64) flechas.shift();
        const u = DIRV[lado];
        const o = origen[lado];
        const medio = (o.w * Math.abs(u[0]) + o.h * Math.abs(u[1])) / 2 + campo.letra * 0.55;
        flechas.push({
            t0: t,
            d: 0,
            v: campo.velocidad,
            mudo: false,
            ux: u[0],
            uy: u[1],
            x0: o.x + u[0] * medio,
            y0: o.y + u[1] * medio,
            lado,
            pd: 0,
        });
    };

    const impactar = (lado: Lado, x: number, y: number, w: number, h: number) => {
        chispa[lado] = Math.min(1.8, chispa[lado] + campo.destello);
        brasa[lado] = Math.min(1, brasa[lado] + campo.destello * 0.32);
        alcanceL[lado] = 0.14;
        const s = lado === 'top' || lado === 'bottom' ? x / w : y / h;
        golpe[lado] += (clamp(s, 0.04, 0.96) - golpe[lado]) * 0.45;
        relieve.impactar(x, y, ahora);
    };

    let anterior = 0;
    let corriendo = false;

    const sincronizar = () => {
        if (!corriendo) ahora = performance.now() / 1000;
    };

    const despertar = () => {
        if (corriendo) return;
        corriendo = true;
        anterior = 0;
        window.requestAnimationFrame(pintar);
    };

    const pintar = (now: number) => {
        const t = now / 1000;
        if (!anterior) anterior = now;
        let dt = (now - anterior) / 1000;
        anterior = now;
        if (dt > 0.05) dt = 0.05;
        ahora = t;

        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (lienzo.width !== Math.round(w * dpr) || lienzo.height !== Math.round(h * dpr)) {
            lienzo.width = Math.round(w * dpr);
            lienzo.height = Math.round(h * dpr);
            medir();
        }

        resolverColores(c);

        const activo = enCentro();

        if (activo && !reduce.matches && !presentado && !enEspera) {
            if (proximoTour === 0) proximoTour = t + 0.35;
            if (t >= proximoTour) {
                for (const lado of ORDEN) lanzar(t, lado);
                presentado = true;
            }
        }

        const kc = Math.exp(-dt / campo.caida);
        const kb = Math.exp(-dt / campo.rescoldo);
        const ke = 1 - Math.exp(-dt / campo.expansion);
        for (const L of LADOS) {
            const apagon = Math.exp(-dt / 0.25);
            chispa[L] *= activo && !apurando ? kc : apagon;
            brasa[L] *= activo && !apurando ? kb : apagon;
            alcanceL[L] += (1 - alcanceL[L]) * ke;
        }
        if (activo && reduce.matches && apuntado && intensidad > 0.15) {
            brasa[apuntado] = intensidad * 0.7;
            alcanceL[apuntado] = 1;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        relieve.pintar(ctx, w, h, t, cabezas);
        cabezas.length = 0;

        for (const L of LADOS) {
            const tot = chispa[L] + brasa[L];
            if (tot < 0.004) continue;
            const s0 = campo.centrado ? 0.5 : golpe[L];
            const hot = clamp((tot - 0.55) / 0.75, 0, 1);
            pintarHalo(ctx, c, L, tot, s0, hot, w, h);
            pintarFilo(ctx, c, L, tot, s0, alcanceL[L], hot, w, h);
        }

        const paso = campo.polvo > 0 ? 100 / campo.polvo : 1e9;
        let vivas = 0;

        for (const f of flechas) {
            f.d += f.v * (apurando ? 9 : 1) * dt;
            const d = f.d;
            if (d < 0) {
                flechas[vivas++] = f;
                continue;
            }

            let lim: number;
            if (f.ux > 0.5) lim = w - f.x0;
            else if (f.ux < -0.5) lim = f.x0;
            else if (f.uy > 0.5) lim = h - f.y0;
            else lim = f.y0;

            const tope = Math.min(d, lim);
            if (activo) {
                let n = 0;
                while (f.pd + paso <= tope && n < 60) {
                    f.pd += paso;
                    soltarMota(polvo, f, f.pd, t);
                    n++;
                }
                if (n >= 60) f.pd = tope;
            } else if (f.pd < tope) {
                f.pd = tope;
            }

            if (d >= lim) {
                impactar(f.lado, f.x0 + f.ux * lim, f.y0 + f.uy * lim, w, h);
                continue;
            }

            flechas[vivas++] = f;
            cabezas.push([f.x0 + f.ux * d, f.y0 + f.uy * d]);

            if (!activo || f.mudo) continue;

            pintarFlecha(ctx, trazos[f.lado], f.x0 + f.ux * d, f.y0 + f.uy * d, c.flecha);
        }
        flechas.length = vivas;

        pintarPolvo(ctx, polvo, t, dt, activo, c.polvo);

        const apagado = LADOS.every((L) => chispa[L] + brasa[L] < 0.004);
        const esperandoTour = activo && !reduce.matches && !presentado && !enEspera;
        if (flechas.length === 0 && polvo.length === 0 && apagado && !esperandoTour && !relieve.ocupado(t)) {
            corriendo = false;
            return;
        }
        window.requestAnimationFrame(pintar);
    };

    escena.addEventListener('campo:entrada', () => {
        sincronizar();
        relieve.empezar(ahora);
    });

    escena.addEventListener('campo:presentar', () => {
        enEspera = false;
        despertar();
    });

    escena.addEventListener('campo:arrastre', ((e: CustomEvent<{ activo: boolean }>) => {
        apurando = e.detail.activo;
        despertar();
    }) as EventListener);

    escena.addEventListener('campo:disparo', ((
        e: CustomEvent<{ lado: string; x: number; y: number; v: number }>
    ) => {
        const lado = e.detail.lado as Lado;
        if (!DIRV[lado]) return;
        sincronizar();
        if (flechas.length >= 64) flechas.shift();
        const u = DIRV[lado];
        flechas.push({
            t0: ahora,
            d: 0,
            v: e.detail.v,
            mudo: true,
            ux: u[0],
            uy: u[1],
            x0: e.detail.x,
            y0: e.detail.y,
            lado,
            pd: 0,
        });
        despertar();
    }) as EventListener);

    escena.addEventListener('campo:mover', ((
        e: CustomEvent<{ pos: string; silencioso?: boolean }>
    ) => {
        const pos = e.detail.pos;
        sincronizar();
        despertar();
        if (pos === 'center') {
            flechas.length = 0;
            return;
        }
        if (!LADOS.includes(pos as Lado)) return;
        const lado = pos as Lado;
        apuntado = lado;
        intensidad = 1;
        presentado = true;
        if (!e.detail.silencioso) lanzar(ahora, lado);
    }) as EventListener);

    escena.querySelectorAll<HTMLElement>('.rumbo').forEach((boton) => {
        boton.addEventListener('pointerenter', () => {
            const lado = boton.dataset.rumbo as Lado | undefined;
            if (!lado || !DIRV[lado] || !enCentro() || reduce.matches || apurando) return;
            sincronizar();
            if (ahora - ultimoRoce[lado] < campo.cadencia) return;
            ultimoRoce[lado] = ahora;
            presentado = true;
            apuntado = lado;
            intensidad = 1;
            medir();
            lanzar(ahora, lado);
            despertar();
        });
    });

    const olvidar = () => {
        apuntado = null;
        intensidad = 0;
    };
    escena.addEventListener('pointerleave', olvidar);
    window.addEventListener('blur', olvidar);

    window.addEventListener('resize', () => {
        medir();
        despertar();
    });

    const entintarTodo = () => {
        leerPaleta();
        relieve.entintar(leerToken('--color-muted') ?? estado.acento);
        despertar();
    };

    entintarTodo();
    medir();
    if (document.fonts?.ready) document.fonts.ready.then(medir);
    despertar();

    return { leerPaleta: entintarTodo };
}
