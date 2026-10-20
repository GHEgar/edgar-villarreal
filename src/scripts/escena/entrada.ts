const VIAJE = 1300;
const INICIALES = 1100;
const PASO_INICIAL = 130;
const PASO_RESTO = 90;
const ESPERA_FUENTES = 1200;

const visible = (el: Element) => el.getClientRects().length > 0;

const fuentes = () =>
    Promise.race([
        document.fonts ? document.fonts.ready : Promise.resolve(),
        new Promise((r) => window.setTimeout(r, ESPERA_FUENTES)),
    ]);

export function iniciarEntrada(escena: HTMLElement) {
    const raiz = document.documentElement;
    if (!raiz.hasAttribute('data-entrada')) return;

    const animaciones: Animation[] = [];
    let terminada = false;

    const presentar = () => {
        if (terminada) return;
        terminada = true;
        escena.dispatchEvent(new CustomEvent('campo:presentar'));
    };

    const adelantar = () => {
        animaciones.forEach((a) => a.finish());
        presentar();
    };

    fuentes().then(() => {
        const letras = Array.from(escena.querySelectorAll<HTMLElement>('#nombre .letras')).find(visible);
        const marcas = letras ? Array.from(letras.querySelectorAll<SVGElement>('.rumbo .marca')) : [];
        const restos = letras ? Array.from(letras.querySelectorAll<HTMLElement>(':scope > span')) : [];
        const extras = Array.from(escena.querySelectorAll<HTMLElement>('.tema'));
        const [e, ...avp] = marcas;

        if (e) {
            const r = e.getBoundingClientRect();
            const dx = window.innerWidth / 2 - (r.left + r.width / 2);
            const dy = window.innerHeight / 2 - (r.top + r.height / 2);
            const grande = `translate(${dx}px, ${dy}px) scale(3)`;
            animaciones.push(
                e.animate(
                    [
                        { opacity: 0, transform: grande, filter: 'blur(10px)', easing: 'ease-out' },
                        { opacity: 1, transform: grande, filter: 'blur(0px)', offset: 0.4, easing: 'cubic-bezier(.65,0,.15,1)' },
                        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
                    ],
                    { duration: VIAJE, fill: 'backwards' }
                )
            );
        }

        avp.forEach((m, i) => {
            animaciones.push(
                m.animate(
                    [
                        { opacity: 0, transform: 'translateY(.35em) scale(.6)' },
                        { opacity: 1, transform: 'none' },
                    ],
                    { duration: 480, delay: INICIALES + i * PASO_INICIAL, easing: 'cubic-bezier(.2,.8,.2,1.2)', fill: 'backwards' }
                )
            );
        });

        const t0 = INICIALES + avp.length * PASO_INICIAL;
        restos.forEach((s, i) => {
            animaciones.push(
                s.animate(
                    [
                        { opacity: 0, filter: 'blur(4px)' },
                        { opacity: 1, filter: 'blur(0px)' },
                    ],
                    { duration: 440, delay: t0 + i * PASO_RESTO, easing: 'ease-out', fill: 'backwards' }
                )
            );
        });

        const t1 = t0 + restos.length * PASO_RESTO + 120;
        extras.forEach((x) => {
            animaciones.push(
                x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: t1, easing: 'ease-out', fill: 'backwards' })
            );
        });

        raiz.removeAttribute('data-entrada');
        escena.dispatchEvent(new CustomEvent('campo:entrada'));
        window.setTimeout(presentar, t0);
        window.addEventListener('keydown', adelantar, { once: true });
        escena.addEventListener('pointerdown', adelantar, { once: true });
    });
}
