import { flotante, nacer, recoger, reiniciar } from './modal';

export function iniciarTrayectoria(escena: HTMLElement) {
    const detalle = escena.querySelector<HTMLElement>('.detalle-puesto');
    const botones = Array.from(escena.querySelectorAll<HTMLButtonElement>('.carrete .puesto'));
    if (!detalle || !botones.length) return;
    const textos = Array.from(detalle.querySelectorAll<HTMLElement>('.pila-detalle'));
    let abierto: number | null = null;
    let silencio = false;

    const marcar = (i: number | null) => {
        botones.forEach((b) => b.setAttribute('aria-expanded', String(Number(b.dataset.i) === i)));
    };

    const lateral = () => {
        if (!detalle.hidden) return !flotante(detalle);
        detalle.hidden = false;
        const si = !flotante(detalle);
        detalle.hidden = true;
        return si;
    };

    const abrir = (i: number) => {
        if (abierto === i) return;
        const cambio = abierto !== null;
        abierto = i;
        marcar(i);
        textos.forEach((t) => {
            t.hidden = Number(t.dataset.i) !== i;
        });
        detalle.hidden = false;
        detalle.scrollTop = 0;
        if (lateral()) reiniciar(detalle);
        else nacer(detalle, botones[i] ?? null, cambio);
    };

    const cerrar = () => {
        if (abierto === null) return;
        const origen = botones[abierto] ?? null;
        abierto = null;
        marcar(null);
        if (lateral()) {
            detalle.hidden = true;
            return;
        }
        recoger(detalle, origen, () => {
            if (abierto === null) detalle.hidden = true;
        });
    };

    botones.forEach((b) =>
        b.addEventListener('click', (e) => {
            e.stopPropagation();
            const i = Number(b.dataset.i);
            silencio = false;
            if (abierto === i && !lateral()) cerrar();
            else abrir(i);
            escena.dispatchEvent(new CustomEvent('trayectoria:ir', { detail: i }));
        })
    );
    let vigente = -1;
    const seguir = () => {
        if (!lateral() || silencio || escena.dataset.pos !== 'left') return;
        if (vigente >= 0) abrir(vigente);
        else cerrar();
    };
    escena.addEventListener('puesto:vigente', (e) => {
        vigente = (e as CustomEvent<number>).detail;
        seguir();
    });
    detalle.addEventListener('click', (e) => e.stopPropagation());
    detalle.querySelector('.cerrar-modal')?.addEventListener('click', () => {
        silencio = lateral();
        cerrar();
    });
    escena.addEventListener('click', () => {
        if (!lateral()) cerrar();
    });
    new MutationObserver(() => {
        if (escena.dataset.pos !== 'left') cerrar();
        else seguir();
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
