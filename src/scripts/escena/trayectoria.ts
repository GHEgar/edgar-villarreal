import { nacer, recoger } from './modal';

export function iniciarTrayectoria(escena: HTMLElement) {
    const detalle = escena.querySelector<HTMLElement>('.detalle-puesto');
    const botones = Array.from(escena.querySelectorAll<HTMLButtonElement>('.carrete .puesto'));
    if (!detalle || !botones.length) return;
    const textos = Array.from(detalle.querySelectorAll<HTMLElement>('.pila-detalle'));
    let abierto: number | null = null;

    const marcar = (i: number | null) => {
        botones.forEach((b) => b.setAttribute('aria-expanded', String(Number(b.dataset.i) === i)));
    };

    const abrir = (i: number) => {
        const cambio = abierto !== null;
        abierto = i;
        marcar(i);
        textos.forEach((t) => {
            t.hidden = Number(t.dataset.i) !== i;
        });
        detalle.hidden = false;
        detalle.scrollTop = 0;
        nacer(detalle, botones[i] ?? null, cambio);
    };

    const cerrar = () => {
        if (abierto === null) return;
        const origen = botones[abierto] ?? null;
        abierto = null;
        marcar(null);
        recoger(detalle, origen, () => {
            if (abierto === null) detalle.hidden = true;
        });
    };

    botones.forEach((b) =>
        b.addEventListener('click', (e) => {
            e.stopPropagation();
            const i = Number(b.dataset.i);
            if (abierto === i) cerrar();
            else abrir(i);
        })
    );
    detalle.addEventListener('click', (e) => e.stopPropagation());
    detalle.querySelector('.cerrar-modal')?.addEventListener('click', cerrar);
    escena.addEventListener('click', cerrar);
    new MutationObserver(() => {
        if (escena.dataset.pos !== 'left') cerrar();
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
