const HOLGURA = 24;

export function iniciarAvatar() {
    const flotante = document.querySelector<HTMLElement>('.avatar-flotante');
    const ancla = document.querySelector<HTMLElement>('.avatar-ancla');
    const cabeza = ancla?.closest<HTMLElement>('.encabezado-quien');
    const nombre = cabeza?.querySelector<HTMLElement>('.nombre-titulo');
    const nota = cabeza?.querySelector<HTMLElement>('.nota');
    const tramo = ancla?.closest<HTMLElement>('.tramo');
    const previo = tramo?.previousElementSibling;
    if (!flotante || !ancla || !cabeza || !nombre || !nota || !tramo || !previo) return;
    const movil = window.matchMedia('(max-width: 40rem)');
    let pedido = 0;

    const ajustar = () => {
        for (let k = 0; k < 3; k++) {
            const alto = movil.matches ? nombre.offsetHeight : nota.offsetTop + nota.offsetHeight - nombre.offsetTop;
            tramo.style.setProperty('--avatar', `${alto}px`);
            tramo.style.setProperty('--avatar-arriba', `${nombre.offsetTop}px`);
        }
    };

    const pintar = () => {
        pedido = 0;
        const a = ancla.getBoundingClientRect();
        flotante.hidden = a.width === 0;
        if (flotante.hidden) return;
        const fin = previo.getBoundingClientRect().bottom;
        const y = Math.max(fin + HOLGURA, Math.min(window.innerHeight - a.height, a.top));
        flotante.style.width = `${a.width}px`;
        flotante.style.transform = `translate(${a.left}px, ${y}px)`;
    };

    const pedir = () => {
        if (!pedido) pedido = requestAnimationFrame(pintar);
    };

    const medir = () => {
        ajustar();
        pedir();
    };

    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', medir);
    movil.addEventListener('change', medir);
    document.fonts?.ready.then(medir);
    medir();
}
