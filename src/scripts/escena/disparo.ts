import type { Contexto } from './contexto';

const TOQUE = 12;
const QUIETO = 14;

const letraP = (objetivo: EventTarget | null) =>
    objetivo instanceof Element ? objetivo.closest<HTMLElement>('.rumbo[data-letra="P"]') : null;

const interactivo = (objetivo: EventTarget | null) =>
    objetivo instanceof Element &&
    !letraP(objetivo) &&
    Boolean(objetivo.closest('button, a, input, textarea, select, .tramo, .isla'));

const ladoFuera = (x: number, y: number) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const r = new DOMRect(w * 0.25, h * 0.47, w * 0.5, h * 0.06);
    const lados: Array<[string, number]> = [
        ['left', (r.left - x) / Math.max(1, r.left)],
        ['right', (x - r.right) / Math.max(1, w - r.right)],
        ['top', (r.top - y) / Math.max(1, r.top)],
        ['bottom', (y - r.bottom) / Math.max(1, h - r.bottom)],
    ];
    const [lado, d] = lados.reduce((a, b) => (b[1] > a[1] ? b : a));
    return d > 0 ? lado : null;
};

export function iniciarDisparo(ctx: Contexto) {
    const { escena } = ctx;
    const enCentro = () => (escena.dataset.pos ?? 'center') === 'center';
    let pulsado: { id: number; x: number; y: number } | null = null;
    let espera: { lado: string; x: number; y: number } | null = null;

    const soltar = () => {
        if (!espera) return;
        espera = null;
        escena.dispatchEvent(new CustomEvent('campo:carga', { detail: { lado: null, x: 0, y: 0 } }));
    };

    escena.addEventListener('pointerdown', (e) => {
        soltar();
        if (!e.isPrimary || e.button !== 0 || (!enCentro() && !letraP(e.target)) || interactivo(e.target)) return;
        pulsado = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });

    escena.addEventListener('pointerup', (e) => {
        if (!pulsado || e.pointerId !== pulsado.id) return;
        const movido = Math.hypot(e.clientX - pulsado.x, e.clientY - pulsado.y);
        pulsado = null;
        const p = letraP(e.target);
        if (movido > TOQUE || (!enCentro() && !p)) return;
        const caja = p?.getBoundingClientRect();
        const x = caja ? window.innerWidth + 200 : e.clientX;
        const y = caja ? caja.top + caja.height / 2 : e.clientY;
        const fondo = document.documentElement.dataset.fondo;
        if (fondo === 'ascii' && !p) escena.dispatchEvent(new CustomEvent('campo:caida', { detail: { x, y } }));
        if (fondo === 'calles') escena.dispatchEvent(new CustomEvent('campo:tiro', { detail: { x, y } }));
    });

    escena.addEventListener('pointercancel', () => {
        pulsado = null;
    });

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const negro = document.documentElement.dataset.fondo === 'ascii';
        const lado = negro && enCentro() && escena.hasAttribute('data-lista') && !interactivo(e.target) ? ladoFuera(e.clientX, e.clientY) : null;
        if (!lado) {
            soltar();
            return;
        }
        const movido = espera ? Math.hypot(e.clientX - espera.x, e.clientY - espera.y) : Infinity;
        if (espera && espera.lado === lado && movido < QUIETO) return;
        espera = { lado, x: e.clientX, y: e.clientY };
        escena.dispatchEvent(new CustomEvent('campo:carga', { detail: espera }));
    });
    document.documentElement.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') soltar();
    });
    escena.addEventListener('campo:mover', soltar);
}
