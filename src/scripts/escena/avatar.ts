const ENTRADA = 0.6;
const SALIDA = 0.5;

const suave = (q: number) => q * q * (3 - 2 * q);
const mezcla = (a: number, b: number, q: number) => a + (b - a) * q;

export function iniciarAvatar() {
    const flotante = document.querySelector<HTMLElement>('.avatar-flotante');
    const ancla = document.querySelector<HTMLElement>('.avatar-ancla');
    const pie = document.querySelector<HTMLElement>('.avatar-ancla-pie');
    const escenario = ancla?.closest<HTMLElement>('.escenario');
    if (!flotante || !ancla || !pie || !escenario) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pedido = 0;

    const pintar = () => {
        pedido = 0;
        const a = ancla.getBoundingClientRect();
        const b = pie.getBoundingClientRect();
        flotante.hidden = a.width === 0;
        if (flotante.hidden) return;
        const tope = parseFloat(getComputedStyle(escenario).top) || 0;
        const desfase = escenario.getBoundingClientRect().top - tope;
        const factor = reduce.matches ? 1 : desfase > 0 ? 1 + ENTRADA : SALIDA;
        const y = a.top - desfase + desfase * factor;
        const vista = window.innerHeight;
        const restante = Math.max(0, document.documentElement.scrollHeight - vista - window.scrollY);
        const recorrido = vista - (b.top - restante);
        const q = suave(Math.min(1, Math.max(0, recorrido > 0 ? (vista - b.top) / recorrido : 0)));
        const ancho = mezcla(a.width, b.width, q);
        flotante.style.width = `${ancho}px`;
        const orilla = document.documentElement.clientWidth - a.width;
        flotante.style.transform = `translate(${mezcla(orilla, b.left, q)}px, ${mezcla(y, b.top, q)}px)`;
    };

    const pedir = () => {
        if (!pedido) pedido = requestAnimationFrame(pintar);
    };

    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    new ResizeObserver(pedir).observe(ancla);
    pedir();
}
