import { largo } from './curvas';

interface Zona {
    desde: number;
    hasta: number;
    fin: number;
    origen: string;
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
    let origen: HTMLElement | null = null;
    let cuadro = 0;

    const medir = () => {
        const alto = portada.offsetHeight;
        const reposoInicio = (parseFloat(getComputedStyle(inicio).getPropertyValue('--reposo-inicio')) || 0) * alto;
        const finInicio = inicio.offsetHeight - alto;
        const espera = window.matchMedia('(max-width: 40rem)').matches ? 0.6 : 1;
        const lista: Array<Omit<Zona, 'fin'>> = [{ desde: finInicio - reposoInicio * espera, hasta: finInicio, origen: 'center', rumbo: tramos[0]?.dataset.panel ?? 'left' }];
        tramos.forEach((t, i) => {
            const segunda = (t.dataset.etapas ?? '').split(' ')[1];
            const panel = t.dataset.panel ?? '';
            const siguiente = tramos[i + 1]?.dataset.panel ?? 'contacto';
            const corte = t.offsetTop + largo(t) - alto;
            const final = t.offsetTop + t.offsetHeight - alto;
            if (segunda) {
                lista.push({ desde: corte - alto, hasta: corte - alto / 2, origen: panel, rumbo: segunda });
                lista.push({ desde: corte, hasta: corte + (final - corte) * 0.7, origen: segunda, rumbo: siguiente });
            } else lista.push({ desde: corte, hasta: final, origen: panel, rumbo: siguiente });
        });
        const validas = lista.filter((z) => z.hasta - z.desde > 40);
        zonas = validas.map((z, i) => ({ ...z, fin: Math.min(z.hasta + alto * 1.2, validas[i + 1]?.desde ?? Infinity) }));
        pintar();
    };

    const pintar = () => {
        cuadro = 0;
        const y = window.scrollY;
        const zona = reducido.matches ? null : zonas.find((z) => y >= z.desde - 2 && y < z.fin) ?? null;
        if (zona !== actual) {
            actual = zona;
            destino?.removeAttribute('data-destino');
            origen?.removeAttribute('data-origen');
            destino = zona ? escena.querySelector<HTMLElement>(`.isla-ir[data-rumbo="${zona.rumbo}"]`) : null;
            destino?.setAttribute('data-destino', '');
            origen = zona ? escena.querySelector<HTMLElement>(`.isla-ir[data-rumbo="${zona.origen}"]`) : null;
            origen?.setAttribute('data-origen', '');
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
