import { campo } from '../../config/campo';
import type { Contexto } from './contexto';

const TOQUE = 12;
const DOBLE = 320;
const CERCA = 40;
const QUIETO = 14;

const letraP = (objetivo: EventTarget | null) =>
    objetivo instanceof Element ? objetivo.closest<HTMLElement>('.rumbo[data-letra="P"]') : null;

const interactivo = (objetivo: EventTarget | null) =>
    objetivo instanceof Element &&
    !letraP(objetivo) &&
    Boolean(objetivo.closest('button, a, input, textarea, select, .panel'));

const ladoFuera = (x: number, y: number, r: DOMRect) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const lados: Array<[string, number]> = [
        ['left', (r.left - x) / Math.max(1, r.left)],
        ['right', (x - r.right) / Math.max(1, w - r.right)],
        ['top', (r.top - y) / Math.max(1, r.top)],
        ['bottom', (y - r.bottom) / Math.max(1, h - r.bottom)],
    ];
    const [lado, d] = lados.reduce((a, b) => (b[1] > a[1] ? b : a));
    return d > 0 ? lado : null;
};

const ladoDesdeCentro = (x: number, y: number) => {
    const dx = x - window.innerWidth / 2;
    const dy = y - window.innerHeight / 2;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'bottom' : 'top';
};

export function iniciarDisparo(ctx: Contexto) {
    const { escena } = ctx;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const enCentro = () => (escena.dataset.pos ?? 'center') === 'center' && !escena.dataset.cajon;
    let pulsado: { id: number; x: number; y: number } | null = null;
    let ultimo: { t: number; x: number; y: number } | null = null;
    let espera: { lado: string; x: number; y: number } | null = null;
    let reloj: number | undefined;

    const soltar = () => {
        if (!espera) return;
        espera = null;
        window.clearTimeout(reloj);
        escena.dispatchEvent(new CustomEvent('campo:carga', { detail: { lado: null, x: 0, y: 0 } }));
    };

    const nombre = escena.querySelector<HTMLElement>('#nombre');

    escena.addEventListener('pointerdown', (e) => {
        const cancelo = !!espera;
        soltar();
        if (cancelo && e.pointerType !== 'mouse') {
            pulsado = null;
            ultimo = null;
            return;
        }
        if (!e.isPrimary || e.button !== 0 || !enCentro() || interactivo(e.target)) return;
        pulsado = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });

    escena.addEventListener('pointerup', (e) => {
        if (!pulsado || e.pointerId !== pulsado.id) return;
        const movido = Math.hypot(e.clientX - pulsado.x, e.clientY - pulsado.y);
        pulsado = null;
        if (movido > TOQUE || !enCentro()) return;
        const p = letraP(e.target);
        const caja = p?.getBoundingClientRect();
        const x = caja ? window.innerWidth + 200 : e.clientX;
        const y = caja ? caja.top + caja.height / 2 : e.clientY;
        const t = e.timeStamp;
        const doble = !!ultimo && t - ultimo.t < DOBLE && Math.hypot(x - ultimo.x, y - ultimo.y) < CERCA;
        ultimo = doble ? null : { t, x, y };
        if (reduce.matches) {
            if (doble) ctx.mover(ladoDesdeCentro(x, y));
            return;
        }
        if (doble && e.pointerType !== 'mouse' && escena.hasAttribute('data-lista') && nombre) {
            const lado = ladoFuera(x, y, nombre.getBoundingClientRect()) ?? ladoDesdeCentro(x, y);
            espera = { lado, x, y };
            escena.dispatchEvent(new CustomEvent('campo:carga', { detail: { ...espera, tactil: true } }));
            return;
        }
        escena.dispatchEvent(new CustomEvent('campo:tiro', { detail: { x, y, llave: doble } }));
    });

    escena.addEventListener('pointercancel', () => {
        pulsado = null;
    });

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const lado = enCentro() && nombre && escena.hasAttribute('data-lista') ? ladoFuera(e.clientX, e.clientY, nombre.getBoundingClientRect()) : null;
        if (!lado) {
            soltar();
            return;
        }
        const movido = espera ? Math.hypot(e.clientX - espera.x, e.clientY - espera.y) : Infinity;
        if (espera && espera.lado === lado && movido < QUIETO) return;
        espera = { lado, x: e.clientX, y: e.clientY };
        escena.dispatchEvent(new CustomEvent('campo:carga', { detail: espera }));
        window.clearTimeout(reloj);
        if (reduce.matches) reloj = window.setTimeout(() => ctx.mover(lado), campo.permanencia * 1000);
    });
    document.documentElement.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') soltar();
    });
    escena.addEventListener('campo:mover', soltar);

    escena.addEventListener('escena:llegada', ((e: CustomEvent<{ lado: string; x?: number; y?: number }>) => {
        if (!enCentro()) return;
        const { lado, x, y } = e.detail;
        if (x !== undefined && y !== undefined) {
            escena.style.setProperty('--origen-x', `${x}px`);
            escena.style.setProperty('--origen-y', `${y}px`);
            escena.classList.add('explosion');
            window.setTimeout(() => escena.classList.remove('explosion'), 1400);
        }
        ctx.mover(lado, true);
    }) as EventListener);
}
