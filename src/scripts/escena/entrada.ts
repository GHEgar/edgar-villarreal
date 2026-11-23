const VIAJE = 1600;
const INICIALES = 900;
const PASO_INICIAL = 120;
const ENTRA_MENU = 150;
const PASO_MENU = 70;
const DURA_MENU = 600;
const SUAVE = 'cubic-bezier(.22,1,.36,1)';
const ESPERA_FUENTES = 1200;

const fuentes = () =>
    Promise.race([
        document.fonts ? document.fonts.ready : Promise.resolve(),
        new Promise((r) => window.setTimeout(r, ESPERA_FUENTES)),
    ]);

export function iniciarEntrada(escena: HTMLElement) {
    const raiz = document.documentElement;
    const lista = () => escena.setAttribute('data-lista', '');
    if (!raiz.hasAttribute('data-entrada')) {
        lista();
        return;
    }

    const animaciones: Animation[] = [];

    const adelantar = () => {
        animaciones.forEach((a) => a.finish());
    };

    const presentar = () => {
        const nombre = escena.querySelector<HTMLElement>('#nombre');
        if (nombre) nombre.style.transition = 'none';
        raiz.setAttribute('data-asentando', '');
        raiz.removeAttribute('data-presentando');
        void nombre?.offsetWidth;
        animaciones.forEach((a) => a.cancel());
        window.requestAnimationFrame(() => nombre?.style.removeProperty('transition'));
        const menu = Array.from(escena.querySelectorAll<HTMLElement>('.isla-ir')).map((b, i) => b.animate(
            [
                { opacity: 0, transform: 'translateY(-.35rem)', filter: 'blur(4px)' },
                { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: DURA_MENU, delay: ENTRA_MENU + i * PASO_MENU, easing: SUAVE, fill: 'backwards' }
        ).finished);
        window.setTimeout(() => raiz.removeAttribute('data-asentando'), ENTRA_MENU);
        return Promise.allSettled(menu);
    };

    fuentes().then(() => {
        raiz.setAttribute('data-presentando', '');
        raiz.removeAttribute('data-entrada');
        window.dispatchEvent(new Event('resize'));
        const [e, ...avp] = Array.from(escena.querySelectorAll<SVGElement>('#nombre .larga .rumbo .marca'));

        const enInicio = (escena.dataset.pos ?? 'center') === 'center';

        if (e) {
            const r = e.getBoundingClientRect();
            const dx = window.innerWidth / 2 - (r.left + r.width / 2);
            const dy = window.innerHeight / 2 - (r.top + r.height / 2);
            const grande = `translate(${dx}px, ${dy}px) scale(3)`;
            const final = enInicio
                ? { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(3.4)`, filter: 'blur(10px)' }
                : { opacity: 1, transform: 'none', filter: 'blur(0px)' };
            animaciones.push(
                e.animate(
                    [
                        { opacity: 0, transform: grande, filter: 'blur(14px)', easing: 'cubic-bezier(.33,0,.2,1)' },
                        { opacity: 1, transform: grande, filter: 'blur(0px)', offset: 0.42, easing: 'cubic-bezier(.45,0,.15,1)' },
                        { opacity: 1, transform: grande, filter: 'blur(0px)', offset: enInicio ? 0.6 : 0.42, easing: 'cubic-bezier(.45,0,.15,1)' },
                        final,
                    ],
                    { duration: VIAJE, fill: enInicio ? 'both' : 'backwards' }
                )
            );
        }

        avp.forEach((m, i) => {
            animaciones.push(
                m.animate(
                    enInicio
                        ? [{ opacity: 0 }, { opacity: 0 }]
                        : [
                            { opacity: 0, transform: 'translateY(.2em) scale(.85)', filter: 'blur(6px)' },
                            { opacity: 1, transform: 'none', filter: 'blur(0px)' },
                        ],
                    { duration: enInicio ? VIAJE : 700, delay: enInicio ? 0 : INICIALES + i * PASO_INICIAL, easing: SUAVE, fill: enInicio ? 'both' : 'backwards' }
                )
            );
        });

        Promise.allSettled(animaciones.map((a) => a.finished))
            .then(presentar)
            .then(lista);
        escena.dispatchEvent(new CustomEvent('campo:entrada'));
        window.addEventListener('keydown', adelantar, { once: true });
        escena.addEventListener('pointerdown', adelantar, { once: true });
    });
}
