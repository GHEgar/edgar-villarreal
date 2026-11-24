import { largo } from './curvas';

interface Zona {
    desde: number;
    hasta: number;
    rumbo: string;
}

export function iniciarAviso(escena: HTMLElement) {
    const lienzo = document.getElementById('lienzo');
    const portada = lienzo?.querySelector<HTMLElement>('.portada');
    const inicio = lienzo?.querySelector<HTMLElement>('.inicio-tramo');
    if (!lienzo || !portada || !inicio) return;
    const tramos = Array.from(lienzo.querySelectorAll<HTMLElement>('.tramo'));
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');

    let zonas: Zona[] = [];
    let actual: Zona | null = null;
    let destino: HTMLElement | null = null;
    let cuadro = 0;

    const medir = () => {
        const alto = portada.offsetHeight;
        const reposoInicio = (parseFloat(getComputedStyle(inicio).getPropertyValue('--reposo-inicio')) || 0) * alto;
        const finInicio = inicio.offsetHeight - alto;
        zonas = [{ desde: finInicio - reposoInicio, hasta: finInicio, rumbo: tramos[0]?.dataset.panel ?? 'left' }];
        tramos.forEach((t, i) => {
            zonas.push({ desde: t.offsetTop + largo(t) - alto, hasta: t.offsetTop + t.offsetHeight - alto, rumbo: tramos[i + 1]?.dataset.panel ?? 'contacto' });
        });
        zonas = zonas.filter((z) => z.hasta - z.desde > 40);
        pintar();
    };

    const pintar = () => {
        cuadro = 0;
        const y = window.scrollY;
        const llego = (z: Zona) => Boolean(escena.querySelector(`.isla-ir[data-rumbo="${z.rumbo}"][aria-current]`));
        const zona = reducido.matches ? null : zonas.find((z) => y >= z.desde - 2 && (y < z.hasta - 2 || (y < z.hasta + portada.offsetHeight && !llego(z)))) ?? null;
        if (zona !== actual) {
            actual = zona;
            destino?.removeAttribute('data-destino');
            destino = zona ? escena.querySelector<HTMLElement>(`.isla-ir[data-rumbo="${zona.rumbo}"]`) : null;
            destino?.setAttribute('data-destino', '');
            escena.toggleAttribute('data-transito', Boolean(zona));
            escena.toggleAttribute('data-construye', zona === zonas[0] && zona.rumbo === tramos[0]?.dataset.panel);
        }
        if (zona) escena.style.setProperty('--transito', Math.max(0, Math.min(1, (y - zona.desde) / (zona.hasta - zona.desde))).toFixed(3));
    };

    window.addEventListener('scroll', () => {
        cuadro ||= window.requestAnimationFrame(pintar);
    }, { passive: true });
    new ResizeObserver(() => window.requestAnimationFrame(medir)).observe(lienzo);
    document.fonts?.ready.then(medir);
    medir();
}
