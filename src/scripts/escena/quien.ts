import type { Contexto } from './contexto';

export function iniciarQuien(ctx: Contexto) {
    const { escena } = ctx;
    const panel = escena.querySelector<HTMLElement>('.panel[data-panel="right"]');
    if (!panel) return;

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

    new MutationObserver(() => {
        if (escena.dataset.pos === 'right') contar();
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
