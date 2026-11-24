import { tr } from './idioma';

const VISIBLE = ':scope > article:not([hidden]), .ficha:not([hidden]), .pila-detalle:not([hidden])';
const ICONO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>';

export function iniciarHojas(escena: HTMLElement) {
    const movil = window.matchMedia('(max-width: 40rem)');

    escena.querySelectorAll<HTMLElement>('.lamina .eco-panel, .modal').forEach((hoja) => {
        const cerrar = hoja.querySelector<HTMLElement>(':scope > :is(.cerrar-modal, .cerrar-eco-movil)');
        if (!cerrar) return;
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'minimizar-hoja';
        boton.innerHTML = ICONO;
        cerrar.before(boton);

        const poner = (min: boolean) => {
            hoja.toggleAttribute('data-min', min);
            boton.setAttribute('aria-expanded', String(!min));
            boton.setAttribute('aria-label', tr(min ? 'Expandir' : 'Minimizar'));
            if (min) hoja.scrollTop = 0;
            if (!min) hoja.querySelector('.eco-caso.sonando li.actual')?.scrollIntoView({ block: 'nearest' });
        };
        poner(false);

        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            poner(!hoja.hasAttribute('data-min'));
        });
        hoja.addEventListener('click', (e) => {
            if (!hoja.hasAttribute('data-min')) return;
            if ((e.target as Element).closest('button, a')) return;
            e.preventDefault();
            e.stopPropagation();
            poner(false);
        }, true);
        cerrar.addEventListener('click', () => poner(false));

        let previo = hoja.querySelector(VISIBLE);
        new MutationObserver(() => {
            const ahora = hoja.querySelector(VISIBLE);
            if (ahora === previo) return;
            previo = ahora;
            if (hoja.hasAttribute('data-min')) poner(false);
        }).observe(hoja, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

        movil.addEventListener('change', () => poner(false));
    });

    const DE: Array<[string, string]> = [['.detalle-puesto', 'left'], ['.fichas', 'top'], ['.detalle-tesela', 'top'], ['.lamina .eco-panel', 'ecosistema']];
    let seccion = escena.dataset.seccion;
    new MutationObserver(() => {
        if (escena.dataset.seccion === seccion) return;
        seccion = escena.dataset.seccion;
        if (!movil.matches) return;
        DE.forEach(([sel, suya]) => {
            const hoja = escena.querySelector<HTMLElement>(sel);
            if (!hoja || suya === seccion || !hoja.getClientRects().length) return;
            hoja.querySelector<HTMLElement>(':scope > :is(.cerrar-modal, .cerrar-eco-movil)')?.click();
        });
    }).observe(escena, { attributes: true, attributeFilter: ['data-seccion'] });

    const leyenda = escena.querySelector<HTMLElement>('.leyenda-pulsos');
    const casos = escena.querySelector<HTMLElement>('.eco-casos');
    const ubicarLeyenda = () => {
        if (!leyenda || !casos) return;
        if (movil.matches) casos.append(leyenda);
        else casos.closest('.lamina')?.querySelector('.eco-panel')?.before(leyenda);
    };
    movil.addEventListener('change', ubicarLeyenda);
    ubicarLeyenda();

    escena.addEventListener('caso:cambio', (e) => {
        if (!movil.matches || !(e as CustomEvent<string | null>).detail) return;
        window.requestAnimationFrame(() => {
            const panel = escena.querySelector<HTMLElement>('.lamina .eco-panel');
            if (panel && !panel.hasAttribute('data-min')) panel.querySelector<HTMLElement>(':scope > .minimizar-hoja')?.click();
        });
    });
}
