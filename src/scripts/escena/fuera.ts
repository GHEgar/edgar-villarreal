export function iniciarFuera(escena: HTMLElement) {
    const vista = new IntersectionObserver((entradas) =>
        entradas.forEach((e) => e.target.toggleAttribute('data-fuera', !e.isIntersecting))
    );
    escena.querySelectorAll('.tramo').forEach((t) => vista.observe(t));

    let reloj = 0;
    const quieto = () => {
        reloj = 0;
        escena.removeAttribute('data-desplazando');
    };
    window.addEventListener('scroll', () => {
        if (!reloj) escena.setAttribute('data-desplazando', '');
        window.clearTimeout(reloj);
        reloj = window.setTimeout(quieto, 160);
    }, { passive: true });
}
