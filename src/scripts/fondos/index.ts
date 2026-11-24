import { calor as cfgCalor, fuentes as cfg, relieve as cfgRelieve } from '../../config/fondos';
import type { Rgb } from '../campo/tipos';
import { crearAscii } from './ascii';
import { crearCalles } from './calles';
import { crearCalor } from './calor';
import { crearEmpuje } from './empuje';
import { iguales, type Impacto } from './fuentes';
import { crearRelieve } from './relieve';
import type { Fondo, Fuente, Lienzo, Tinta } from './tipos';
import { crearViento } from './viento';
import { escucharToques } from './toques';
import { densidad } from '../pantalla';

const suavizar = (q: number) => 1 - (1 - q) ** 3;

export function crearFondos(despertar: () => void, habilitado: () => boolean) {
    const capa = document.createElement('canvas');
    const previa = document.createElement('canvas');
    const cctx = capa.getContext('2d');
    const pctx = previa.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tinta: Tinta = { linea: 'rgb(120,128,140)', acento: 'rgb(59,111,212)', tinta: 'rgb(240,240,245)' };
    const calor = crearCalor();
    const empuje = crearEmpuje(despertar);

    let forzar = false;
    const avisar = () => {
        forzar = true;
        despertar();
    };
    const fabricas = [
        () => crearRelieve(tinta, empuje),
        () => crearViento(tinta, empuje, calor.lectura),
        () => crearCalles(tinta, avisar),
        () => crearAscii(tinta, empuje, despertar, habilitado),
    ];
    const hechos: Array<Fondo | undefined> = [];
    const obtener = (n: number) => (hechos[n] ??= fabricas[n]?.() ?? crearRelieve(tinta, empuje));

    const pedido = ['relief', 'wind', 'streets', 'ascii'].indexOf(new URLSearchParams(location.search).get('bg') ?? '');
    let indice = pedido >= 0 ? pedido : Math.floor(Math.random() * fabricas.length);
    let fondo = obtener(indice);
    const marcar = () => (document.documentElement.dataset.fondo = fondo.id);
    marcar();
    const lienzo: Lienzo | null = cctx ? { ctx: cctx, w: 0, h: 0, dpr: 1 } : null;
    let inicio = document.documentElement.hasAttribute('data-entrada') ? -1 : 0;
    let duracion = cfg.revelado;
    let centro: [number, number] | null = null;
    let fundiendo = false;
    let respirar = false;
    let ultimas: Fuente[] = [];
    let quieto = true;
    let tPrevio = 0;
    const impactos: Impacto[] = [];
    const huellas: Array<{ x: number; y: number; t0: number; t1: number | null }> = [];
    const alzas: Array<{ x: number; y: number; t0: number }> = [];
    const rafagas: Array<{ x: number; y: number; t0: number }> = [];
    let reloj: number | undefined;
    const ptr = { x: 0, y: 0, t: -9, movido: false };

    const dimensionar = (l: Lienzo, ancho: number, altura: number, t: number) => {
        const d = densidad();
        if (ancho === l.w && altura === l.h && d === l.dpr) return;
        l.w = ancho;
        l.h = altura;
        l.dpr = d;
        for (const c of [capa, previa]) {
            c.width = Math.round(ancho * d);
            c.height = Math.round(altura * d);
        }
        calor.dimensionar(ancho, altura);
        fondo.preparar(l, t, ultimas);
    };

    const reunir = (t: number, cabezas: ReadonlyArray<readonly [number, number]>) => {
        const lista: Fuente[] = [];
        if (reduce.matches) return lista;
        for (const [x, y] of cabezas) lista.push({ x, y, r: cfg.radioFlecha, k: 1, tipo: 'flecha' });
        for (let k = impactos.length - 1; k >= 0; k--) {
            const im = impactos[k];
            if (!im) continue;
            const q = (t - im.t0) / cfg.vidaImpacto;
            if (q >= 1) {
                impactos.splice(k, 1);
                continue;
            }
            const r = cfg.radioImpacto * (fondo.estallido ?? 1) * (0.6 + 0.8 * q);
            lista.push({ x: im.x, y: im.y, r, k: (1 - q) ** 2, tipo: 'impacto' });
        }
        for (let k = huellas.length - 1; k >= 0; k--) {
            const h = huellas[k];
            if (!h) continue;
            const entra = Math.min(1, (t - h.t0) / cfgRelieve.hundir);
            const sale = h.t1 === null ? 0 : (t - h.t1) / cfgRelieve.recuperar;
            if (sale >= 1) {
                huellas.splice(k, 1);
                continue;
            }
            const q = (1 - (1 - entra) ** 3) * (1 - sale * sale);
            lista.push({ x: h.x, y: h.y, r: cfgRelieve.radioHuella, k: q, tipo: 'huella' });
        }
        for (let k = alzas.length - 1; k >= 0; k--) {
            const a = alzas[k];
            if (!a) continue;
            const edad = t - a.t0;
            if (edad >= cfgRelieve.subir + cfgRelieve.bajar) {
                alzas.splice(k, 1);
                continue;
            }
            const q = edad < cfgRelieve.subir ? 1 - (1 - edad / cfgRelieve.subir) ** 3 : 1 - ((edad - cfgRelieve.subir) / cfgRelieve.bajar) ** 2;
            lista.push({ x: a.x, y: a.y, r: cfgRelieve.radioAlza, k: q, tipo: 'alza' });
        }
        if (fondo.sopla) {
            const quieta = t - ptr.t;
            if (quieta < 1.2) lista.push({ x: ptr.x, y: ptr.y, r: 110, k: 0.45 * (1 - quieta / 1.2), tipo: 'brisa' });
            for (let k = rafagas.length - 1; k >= 0; k--) {
                const q = (t - (rafagas[k]?.t0 ?? 0)) / 1.6;
                if (q >= 1) {
                    rafagas.splice(k, 1);
                    continue;
                }
                const f = rafagas[k];
                if (f) lista.push({ x: f.x, y: f.y, r: 90 + 260 * q, k: 2.2 * (1 - q) ** 2, tipo: 'rafaga' });
            }
        }
        return lista;
    };

    const calentar = (dt: number, lista: Fuente[]) => {
        calor.enfriar(dt);
        if (reduce.matches) return;
        if (ptr.movido && fondo.calienta) calor.sumar(ptr.x, ptr.y, cfgCalor.radioCursor, 1);
        ptr.movido = false;
        for (const f of lista) {
            if (f.tipo === 'flecha') calor.sumar(f.x, f.y, cfgCalor.radioFlecha, cfgCalor.flecha);
            else if (f.tipo === 'impacto') calor.sumar(f.x, f.y, f.r * 0.5, f.k);
            else if (f.tipo === 'alza') calor.sumar(f.x, f.y, f.r * 0.7, f.k * 0.75);
            else if (f.tipo === 'rafaga') calor.sumar(f.x, f.y, f.r * 0.45, Math.min(1, f.k * 0.5));
        }
    };

    const revelando = (t: number) => !reduce.matches && t - inicio < duracion;

    const enmascarar = (ctx: CanvasRenderingContext2D, l: Lienzo, q: number) => {
        const { w, h } = l;
        const [cx, cy] = centro ?? [w / 2, h / 2];
        const lejano = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
        const r = lejano * suavizar(Math.max(0, q));
        const mascara = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r + 1);
        mascara.addColorStop(0, '#000');
        mascara.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = mascara;
        ctx.fillRect(0, 0, w, h);
        if (fundiendo) {
            ctx.globalCompositeOperation = 'destination-over';
            ctx.globalAlpha = 1 - suavizar(q);
            ctx.drawImage(previa, 0, 0, w, h);
        }
        ctx.restore();
    };

    const pintar = (
        ctx: CanvasRenderingContext2D,
        ancho: number,
        altura: number,
        t: number,
        cabezas: ReadonlyArray<readonly [number, number]>
    ) => {
        if (inicio < 0 || !lienzo) return;
        dimensionar(lienzo, ancho, altura, t);
        const dt = Math.min(0.05, Math.max(0, t - tPrevio));
        tPrevio = t;
        const lista = reunir(t, cabezas);
        calentar(dt, lista);
        quieto = iguales(lista, ultimas);
        const empujado = empuje.avanzar(dt) && fondo.empuja;
        if (forzar) {
            forzar = false;
            fondo.preparar(lienzo, t, lista);
        } else if (empujado) {
            if (fondo.retocarBanda) fondo.retocarBanda(lienzo, lista);
            else fondo.repintar(lienzo, t, lista);
        } else if (respirar || !quieto || fondo.ocupado?.()) {
            fondo.actualizar(lienzo, t, lista, respirar, dt);
        }
        respirar = false;
        ultimas = lista;
        ctx.drawImage(capa, 0, 0, ancho, altura);
        if (revelando(t)) enmascarar(ctx, lienzo, (t - inicio) / duracion);
        else fundiendo = false;
        if (calor.lectura.maximo() > 0.005) fondo.resaltar?.(ctx, calor.lectura);
        fondo.sobre?.(ctx, t);
    };

    const ocupado = (t: number) => {
        if (inicio < 0) return false;
        return revelando(t) || ptr.movido || calor.lectura.maximo() > 0.005 || impactos.length > 0 || huellas.length > 0 || alzas.length > 0 || rafagas.length > 0 || !quieto || !!fondo.ocupado?.() || empuje.animando();
    };

    const rgb = (c: Rgb) => `rgb(${c[0]},${c[1]},${c[2]})`;

    const entintar = (linea: Rgb, acento: Rgb, tono: Rgb) => {
        tinta.linea = rgb(linea);
        tinta.acento = rgb(acento);
        tinta.tinta = rgb(tono);
        if (lienzo?.w) fondo.repintar(lienzo, tPrevio, ultimas);
    };

    const empezar = (t: number) => {
        inicio = t;
        despertar();
    };

    const siguiente = (x: number, y: number, t: number) => {
        indice = (indice + 1) % fabricas.length;
        fondo.dormir?.();
        fondo = obtener(indice);
        marcar();
        if (lienzo?.w && pctx) {
            pctx.setTransform(1, 0, 0, 1, 0, 0);
            pctx.clearRect(0, 0, previa.width, previa.height);
            pctx.drawImage(capa, 0, 0);
            fondo.preparar(lienzo, t, ultimas);
            fundiendo = true;
        }
        centro = [x, y];
        duracion = cfg.cambio;
        inicio = t;
        despertar();
        return fondo.nombre;
    };

    const impactar = (x: number, y: number, t: number) => {
        if (reduce.matches || inicio < 0) return;
        if (impactos.length >= 8) impactos.shift();
        impactos.push({ x, y, t0: t });
    };

    window.setInterval(() => {
        if (document.hidden || reduce.matches || inicio < 0 || !lienzo?.w || !habilitado() || !fondo.respira) return;
        if (calor.lectura.maximo() > 0.005) return;
        respirar = true;
        despertar();
    }, cfg.respiro * 1000);

    const pisar = () => {
        if (fondo.id !== 'relieve' || document.hidden) return;
        huellas.push({ x: ptr.x, y: ptr.y, t0: performance.now() / 1000, t1: null });
        if (huellas.length > 6) huellas.shift();
        despertar();
    };

    const alzar = (x: number, y: number) => {
        if (fondo.onda && !reduce.matches && inicio >= 0) {
            fondo.onda(x, y, performance.now() / 1000);
            calor.sumar(x, y, 40, 1);
            despertar();
            return;
        }
        if (fondo.sopla && !reduce.matches && inicio >= 0) {
            rafagas.push({ x, y, t0: performance.now() / 1000 });
            if (rafagas.length > 3) rafagas.shift();
            despertar();
            return;
        }
        if (fondo.id !== 'relieve' || reduce.matches || inicio < 0 || !habilitado()) return;
        alzas.push({ x, y, t0: performance.now() / 1000 });
        if (alzas.length > 8) alzas.shift();
        despertar();
    };

    escucharToques(alzar);

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || reduce.matches || inicio < 0 || !habilitado()) return;
        if (Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) > 3) {
            const ahora = performance.now() / 1000;
            huellas.forEach((h) => (h.t1 ??= ahora));
            window.clearTimeout(reloj);
            reloj = window.setTimeout(pisar, cfgRelieve.quietud * 1000);
        }
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ptr.t = performance.now() / 1000;
        ptr.movido = true;
        despertar();
    });

    return {
        pintar,
        ocupado,
        entintar,
        empezar,
        siguiente,
        impactar,
        nombre: () => fondo.nombre,
        flujo: () => fondo.flujo,
        id: () => fondo.id,
        siguienteNombre: () => obtener((indice + 1) % fabricas.length).nombre,
    };
}
