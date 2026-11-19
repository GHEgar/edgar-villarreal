const TITULOS: Record<string, string> = {
    top: '#titulo-proyectos',
    bottom: '#titulo-stack',
    left: '#titulo-trayectoria',
    right: '#titulo-quien',
};

export function iniciarTitulos(escena: HTMLElement) {
    const amplio = window.matchMedia('(min-width: 40.01rem)');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    let previo = escena.dataset.pos ?? 'center';
    new MutationObserver(() => {
        const pos = escena.dataset.pos ?? 'center';
        if (pos === previo) return;
        previo = pos;
        if (!amplio.matches || quieto.matches || pos === 'center') return;
        const titulo = escena.querySelector<HTMLElement>(TITULOS[pos] ?? '');
        const menu = Array.from(escena.querySelectorAll<HTMLElement>(`.isla-ir[data-rumbo="${pos}"]`)).find((b) => b.getClientRects().length);
        if (!titulo || !menu) return;
        const destino = titulo.getBoundingClientRect();
        const origen = menu.getBoundingClientRect();
        if (!destino.width) return;
        const escala = origen.height / Math.max(1, destino.height);
        titulo.animate(
            [
                { transformOrigin: 'left top', transform: `translate(${origen.left - destino.left}px, ${origen.top - destino.top}px) scale(${escala})`, opacity: 0.4 },
                { transformOrigin: 'left top', transform: 'none', opacity: 1 },
            ],
            { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
