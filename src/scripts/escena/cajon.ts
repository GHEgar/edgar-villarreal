import type { Contexto } from './contexto';

export function iniciarCajon(ctx: Contexto) {
    const { escena } = ctx;
    const panel = escena.querySelector<HTMLElement>('.panel[data-panel="right"]');
    if (!panel) return;
    let previo: HTMLElement | null = null;
    panel.inert = true;

    ctx.abrirCajon = () => {
        if (escena.dataset.cajon) return;
        previo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        escena.dataset.cajon = 'abierto';
        escena.dispatchEvent(new CustomEvent('campo:mover', { detail: { pos: 'center', silencioso: true } }));
        panel.inert = false;
        panel.scrollTop = 0;
        contar();
        window.setTimeout(() => panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }), 80);
    };

    const contar = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        panel.querySelectorAll<HTMLElement>('[data-hasta]').forEach((b, i) => {
            const hasta = Number(b.dataset.hasta);
            const t0 = performance.now() + 250 + i * 350;
            const paso = (t: number) => {
                const k = Math.min(1, Math.max(0, (t - t0) / 1400));
                b.textContent = String(Math.round((1 - (1 - k) ** 3) * hasta));
                if (k < 1) window.requestAnimationFrame(paso);
            };
            window.requestAnimationFrame(paso);
        });
    };

    ctx.cerrarCajon = () => {
        if (!escena.dataset.cajon) return false;
        delete escena.dataset.cajon;
        panel.inert = true;
        previo?.focus({ preventScroll: true });
        return true;
    };

    panel.querySelector('.cerrar')?.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.cerrarCajon();
    });
    escena.querySelector('.velo')?.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.cerrarCajon();
    });
}
