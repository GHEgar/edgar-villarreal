const PASO = 1360;
const CADA = 10000;
const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function iniciarCicloRedes(escena: HTMLElement) {
    const boton = escena.querySelector<HTMLElement>('.accion.redes');
    const compartir = boton?.querySelector<SVGElement>('.compartir');
    const iconos = Array.from(boton?.querySelectorAll<SVGElement>('.ciclo-redes svg') ?? []);
    if (!boton || !compartir || !iconos.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const entra = [
        { opacity: 0, transform: 'translateY(35%) scale(0.7)', filter: 'blur(3px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
    ];
    const sale = [
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
        { opacity: 0, transform: 'translateY(-35%) scale(0.7)', filter: 'blur(3px)' },
    ];
    const nombres = Array.from(escena.querySelectorAll<HTMLElement>('.perfiles a')).map((a) => a.querySelector('.nombre-red')?.textContent ?? '');
    const general = boton.dataset.etiqueta ?? '';
    const girar = async () => {
        if (boton.matches(':hover, :focus-visible') || boton.getAttribute('aria-expanded') === 'true') return;
        let actual: SVGElement = compartir;
        for (const [k, siguiente] of [...iconos, compartir].entries()) {
            boton.dataset.etiqueta = nombres[k] || general;
            actual.animate(sale, { duration: PASO, easing: SUAVE, fill: 'forwards' });
            await siguiente.animate(entra, { duration: PASO, delay: PASO * 0.3, easing: SUAVE, fill: 'both' }).finished.catch(() => undefined);
            actual = siguiente;
        }
        boton.dataset.etiqueta = general;
        [compartir, ...iconos].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    };
    const esperar = () => {
        if (!escena.hasAttribute('data-lista')) {
            window.setTimeout(esperar, 300);
            return;
        }
        const vuelta = async () => {
            if (!document.hidden) await girar();
            window.setTimeout(() => void vuelta(), CADA);
        };
        window.setTimeout(() => void vuelta(), 600);
    };
    esperar();
}
