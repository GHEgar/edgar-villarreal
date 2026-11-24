import { campo } from '../../config/campo';
import { crearFondos } from '../fondos';
import { pintarFilo, pintarHalo } from './bordes';
import { aflojar, atraer, soplar, type Calma, type Carga } from './carga';
import { crearPaleta } from './color';
import { crearLetras } from './letras';
import { crearOrigenes } from './origenes';
import { pintarFlecha, pintarPolvo, soltarMota } from './particulas';
import { DIRV, LADOS, alcance, clamp } from './tipos';
import type { Colores, Flecha, Lado, Mota } from './tipos';
import { altoEstable, densidad } from '../pantalla';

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

    const flechas: Flecha[] = [];
    const cabezas: Array<[number, number]> = [];
    const polvo: Mota[] = [];
    const chispa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
    const brasa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
    const alcanceL: Record<Lado, number> = { top: 1, right: 1, bottom: 1, left: 1 };
    const golpe: Record<Lado, number> = { top: 0.5, right: 0.5, bottom: 0.5, left: 0.5 };

    let ahora = 0;
    const { origen, medir } = crearOrigenes(escena, nombre);
    let apuntado: Lado | null = null;
    let intensidad = 0;

    const enCentro = () => escena.dataset.pos === 'center';
    const letras = crearLetras(nombre);
    const { girarP } = letras;
    const relieve = crearFondos(() => despertar(), () => true);
    const carga: Carga = { lado: null, x: 0, y: 0, t0: 0, q: 0 };
    let calma: Calma | null = null;

    const disparar = (t: number, tx: number, ty: number) => {
        const o = letras.cajaP() ?? origen.right;
        const dx = tx - o.x;
        const dy = ty - o.y;
        const n = Math.hypot(dx, dy);
        if (n < 1) return;
        if (flechas.length >= 64) flechas.shift();
        const ux = dx / n;
        const uy = dy / n;
        girarP(Math.atan2(uy, ux));
        const borde = Math.min(Math.abs(ux) > 1e-6 ? o.w / 2 / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? o.h / 2 / Math.abs(uy) : Infinity);
        const medio = borde + campo.letra * 0.3;
        flechas.push({
            t0: t,
            d: 0,
            v: campo.velocidad,
            ux,
            uy,
            x0: o.x + ux * medio,
            y0: o.y + uy * medio,
            lado: 'right',
            pd: 0,
        });
    };

    const impactar = (f: Flecha, x: number, y: number, w: number, h: number) => {
        const lado = f.lado;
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

    const pausado = () => escena.hasAttribute('data-pausa') && escena.dataset.seccion === 'ecosistema';

    const pintar = (now: number) => {
        if (pausado()) {
            corriendo = false;
            return;
        }
        const t = now / 1000;
        if (!anterior) anterior = now;
        let dt = (now - anterior) / 1000;
        anterior = now;
        if (dt > 0.05) dt = 0.05;
        ahora = t;

        const w = window.innerWidth;
        const h = altoEstable();
        const dpr = densidad();
        if (lienzo.width !== Math.round(w * dpr) || lienzo.height !== Math.round(h * dpr)) {
            lienzo.width = Math.round(w * dpr);
            lienzo.height = Math.round(h * dpr);
            medir();
        }

        resolverColores(c);

        const activo = enCentro();

        const kc = Math.exp(-dt / campo.caida);
        const kb = Math.exp(-dt / campo.rescoldo);
        const ke = 1 - Math.exp(-dt / campo.expansion);
        for (const L of LADOS) {
            chispa[L] *= activo ? kc : Math.exp(-dt / 0.25);
            brasa[L] *= activo ? kb : Math.exp(-dt / 0.25);
            alcanceL[L] += (1 - alcanceL[L]) * ke;
        }
        if (carga.lado && activo) {
            carga.q = Math.min(1, (t - carga.t0) / campo.permanencia);
            atraer(polvo, carga, t, dt, letras.tono());
            if (carga.q >= 1) {
                calma = { x: carga.x, y: carga.y, t0: t, fuerza: 1 };
                carga.lado = null;
                carga.q = 0;
                escena.classList.remove('cargando');
            }
        }
        if (calma) {
            if (t - calma.t0 > campo.calma) calma = null;
            else aflojar(polvo, calma, t, dt);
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
            f.d += f.v * dt;
            const d = f.d;
            const [lim, lado] = alcance(f.x0, f.y0, f.ux, f.uy, w, h);
            f.lado = lado;

            const tope = Math.min(d, lim);
            let n = 0;
            while (f.pd + paso <= tope && n < 60 && relieve.id() !== 'calles') {
                f.pd += paso;
                soltarMota(polvo, f, f.pd, t, letras.tono());
                n++;
            }
            if (n >= 60) f.pd = tope;

            if (d >= lim) {
                impactar(f, f.x0 + f.ux * lim, f.y0 + f.uy * lim, w, h);
                continue;
            }

            flechas[vivas++] = f;
            const x = f.x0 + f.ux * d;
            const y = f.y0 + f.uy * d;
            cabezas.push([x, y]);

            pintarFlecha(ctx, x, y, Math.atan2(f.uy, f.ux), c.flecha);
        }
        flechas.length = vivas;

        const flujo = relieve.flujo();
        if (flujo) {
            const k = Math.min(1, dt * 0.8);
            for (const p of polvo) {
                const [ux, uy] = flujo(p.x, p.y, t);
                p.vx += (ux * campo.viento - p.vx) * k;
                p.vy += (uy * campo.viento - p.vy) * k;
            }
        }
        pintarPolvo(ctx, polvo, t, dt, true, c.polvo);

        const apagado = !carga.lado && !calma && LADOS.every((L) => chispa[L] + brasa[L] < 0.004);
        if (flechas.length === 0 && polvo.length === 0 && apagado && !relieve.ocupado(t)) {
            corriendo = false;
            return;
        }
        window.requestAnimationFrame(pintar);
    };

    escena.addEventListener('campo:entrada', () => {
        sincronizar();
        relieve.empezar(ahora);
    });

    escena.addEventListener('campo:tiro', ((e: CustomEvent<{ x: number; y: number }>) => {
        if (reduce.matches) return;
        sincronizar();
        medir();
        disparar(ahora, e.detail.x, e.detail.y);
        despertar();
    }) as EventListener);

    escena.addEventListener('campo:caida', ((e: CustomEvent<{ x: number; y: number }>) => {
        if (reduce.matches) return;
        sincronizar();
        soplar(polvo, e.detail.x, e.detail.y, ahora, letras.tono());
        relieve.impactar(e.detail.x, e.detail.y, ahora);
        despertar();
    }) as EventListener);

    escena.addEventListener('campo:carga', ((e: CustomEvent<{ lado: Lado | null; x: number; y: number }>) => {
        sincronizar();
        const { lado, x, y } = e.detail;
        if (!lado && carga.lado && carga.q > 0.05) calma = { x: carga.x, y: carga.y, t0: ahora, fuerza: carga.q };
        carga.lado = reduce.matches ? null : lado;
        escena.classList.toggle('cargando', !!carga.lado);
        carga.x = x;
        carga.y = y;
        carga.t0 = ahora;
        carga.q = 0;
        despertar();
    }) as EventListener);

    escena.addEventListener('campo:mover', ((e: CustomEvent<{ pos: string; silencioso?: boolean }>) => {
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
        if (e.detail.silencioso || reduce.matches) return;
        const o = letras.cajaP() ?? origen.right;
        const [ux, uy] = DIRV[lado];
        disparar(ahora, o.x + ux * 4000, o.y + uy * 4000);
    }) as EventListener);

    const puntero: [number, number] = [0, 0];
    window.addEventListener('pointermove', (e) => {
        puntero[0] = e.clientX;
        puntero[1] = e.clientY;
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
        relieve.entintar(leerToken('--color-muted') ?? estado.acento, estado.acento, leerToken('--color-ink') ?? estado.acento);
        despertar();
    };

    const siguienteFondo = (x: number, y: number) => {
        sincronizar();
        return relieve.siguiente(x, y, ahora);
    };

    const siguientePolvo = (x: number, y: number, fijar: boolean) => {
        const nombreTono = letras.siguienteTono(fijar);
        entintarTodo();
        sincronizar();
        if (!reduce.matches) soplar(polvo, x, y, ahora, letras.tono());
        despertar();
        return nombreTono;
    };

    new MutationObserver(despertar).observe(escena, { attributes: true, attributeFilter: ['data-pausa', 'data-seccion'] });

    entintarTodo();
    medir();
    if (document.fonts?.ready) document.fonts.ready.then(medir);
    despertar();

    return {
        leerPaleta: entintarTodo,
        siguienteFondo,
        fondoSiguiente: relieve.siguienteNombre,
        fondoActual: relieve.nombre,
        siguientePolvo,
        polvoSiguiente: letras.tonoSiguiente,
        polvoActual: letras.tonoActual,
        polvoFijo: letras.fijo,
        soltarPolvo: () => {
            letras.soltar();
            entintarTodo();
        },
    };
}
