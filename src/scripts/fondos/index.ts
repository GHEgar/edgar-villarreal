import { calor as cfgCalor, fuentes as cfg } from '../../config/fondos';
import type { Rgb } from '../campo/tipos';
import { crearAscii } from './ascii';
import { crearCalles } from './calles';
import { crearCalor } from './calor';
import { crearEmpuje } from './empuje';
import { iguales, type Impacto } from './fuentes';
import { crearRelieve } from './relieve';
import { crearSilueta } from './silueta';
import type { Fondo, Fuente, Lienzo, Tinta } from './tipos';
import { crearViento } from './viento';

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
    const silueta = crearSilueta();

    let forzar = false;
    const avisar = () => {
        forzar = true;
        despertar();
    };
    const fabricas = [
        () => crearRelieve(tinta, empuje),
        () => crearViento(tinta, empuje),
        () => crearCalles(tinta, avisar),
        () => crearAscii(tinta, empuje, despertar, habilitado, silueta),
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
    let retratar = false;
    let ultimas: Fuente[] = [];
    let quieto = true;
    let tPrevio = 0;
    const impactos: Impacto[] = [];
    const ptr = { x: 0, y: 0, movido: false };

    const dimensionar = (l: Lienzo, ancho: number, altura: number, t: number) => {
        const d = Math.min(window.devicePixelRatio || 1, 2);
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
            const r = cfg.radioImpacto * (0.6 + 0.8 * q);
            lista.push({ x: im.x, y: im.y, r, k: (1 - q) ** 2, tipo: 'impacto' });
        }
        return lista;
    };

    const calentar = (dt: number, lista: Fuente[]) => {
        calor.enfriar(dt);
        if (reduce.matches) return;
        if (ptr.movido) calor.sumar(ptr.x, ptr.y, cfgCalor.radioCursor, 1);
        ptr.movido = false;
        for (const f of lista) {
            if (f.tipo === 'flecha') calor.sumar(f.x, f.y, cfgCalor.radioFlecha, cfgCalor.flecha);
            else calor.sumar(f.x, f.y, f.r * 0.5, f.k);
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
        if (silueta.medir(ancho, altura)) retratar = true;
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
        } else if (retratar) {
            fondo.repintar(lienzo, t, lista);
        } else if (empujado) {
            if (fondo.retocarBanda) fondo.retocarBanda(lienzo, lista);
            else fondo.repintar(lienzo, t, lista);
        } else if (respirar || !quieto || fondo.ocupado?.()) {
            fondo.actualizar(lienzo, t, lista, respirar, dt);
        }
        respirar = false;
        retratar = false;
        ultimas = lista;
        ctx.drawImage(capa, 0, 0, ancho, altura);
        if (revelando(t)) enmascarar(ctx, lienzo, (t - inicio) / duracion);
        else fundiendo = false;
        if (calor.lectura.maximo() > 0.005) fondo.resaltar?.(ctx, calor.lectura);
    };

    const ocupado = (t: number) => {
        if (inicio < 0) return false;
        return revelando(t) || ptr.movido || calor.lectura.maximo() > 0.005 || impactos.length > 0 || !quieto || !!fondo.ocupado?.() || empuje.animando() || retratar;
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

    const vigilar = new MutationObserver(() => {
        retratar = true;
        despertar();
    });
    const escena = document.getElementById('escena');
    if (escena) vigilar.observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    vigilar.observe(document.documentElement, { attributes: true, attributeFilter: ['data-presentando'] });

    const interactivo = (e: Event) => e.target instanceof Element && !!e.target.closest('a, button, input, select, textarea, label');

    const sobre = (e: MouseEvent) => fondo.id === 'ascii' && !interactivo(e) && silueta.dentro(e.clientX, e.clientY);

    window.addEventListener('pointermove', (e) => {
        document.documentElement.toggleAttribute('data-sobre-retrato', sobre(e));
    });

    window.addEventListener('click', (e) => {
        if (inicio < 0 || !sobre(e)) return;
        document.querySelector<HTMLElement>('.isla-ir[data-rumbo="right"]')?.click();
    });

    window.addEventListener('pointermove', (e) => {
        if (fondo.id !== 'ascii' || reduce.matches || inicio < 0 || !habilitado()) return;
        if (e.pointerType !== 'mouse' && !e.buttons) return;
        if (!silueta.tocar(e.clientX, e.clientY)) return;
        retratar = true;
        despertar();
    });

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || reduce.matches || inicio < 0 || !habilitado()) return;
        ptr.x = e.clientX;
        ptr.y = e.clientY;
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
