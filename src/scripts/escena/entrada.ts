const VIAJE = 2400;
const INICIALES = 2000;
const PASO_INICIAL = 260;
const ENTRA_MENU = 480;
const PASO_MENU = 90;
const DURA_MENU = 700;
const BARRIDO = 800;
const MASCARA = 'linear-gradient(90deg, #000 33%, transparent 66%)';
const SUAVE = 'cubic-bezier(.22,1,.36,1)';
const ESPERA_FUENTES = 1200;
const PAUSA = 350;
const FUNDIDO = 350;
const ASENTAR = 800;

const visible = (el: Element) => el.getClientRects().length > 0;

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

    const letraDe = (m: Element) => m.closest<HTMLElement>('.rumbo')?.dataset.letra ?? '';

    const asentar = (marcas: SVGElement[]) => {
        const desde = new Map(marcas.map((m) => [letraDe(m), m.getBoundingClientRect()]));
        raiz.setAttribute('data-asentando', '');
        raiz.removeAttribute('data-presentando');
        const finales = Array.from(escena.querySelectorAll<SVGElement>('#nombre .larga .marca'));
        const salidas = finales.map((m) => {
            const previo = desde.get(letraDe(m));
            const r = m.getBoundingClientRect();
            const inicio = previo
                ? {
                    transformOrigin: '0 0',
                    transform: `translate(${previo.left - r.left}px, ${previo.top - r.top}px) scale(${previo.height / r.height})`,
                }
                : { transformOrigin: '0 0', opacity: 0, transform: 'none' };
            return m.animate([inicio, { transformOrigin: '0 0', opacity: 1, transform: 'none' }], {
                duration: ASENTAR,
                easing: SUAVE,
            }).finished;
        });
        window.dispatchEvent(new Event('resize'));
        const menu = Array.from(escena.querySelectorAll<HTMLElement>('.isla-ir')).map((b, i) => b.animate(
            [
                { opacity: 0, transform: 'translateY(-.35rem)', filter: 'blur(4px)' },
                { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: DURA_MENU, delay: ENTRA_MENU + i * PASO_MENU, easing: SUAVE, fill: 'backwards' }
        ).finished);
        window.setTimeout(() => raiz.removeAttribute('data-asentando'), ENTRA_MENU);
        return Promise.allSettled([...salidas, ...menu]);
    };

    fuentes().then(() => {
        const letras = Array.from(escena.querySelectorAll<HTMLElement>('#nombre .letras')).find(visible);
        const marcas = letras ? Array.from(letras.querySelectorAll<SVGElement>('.rumbo .marca')) : [];
        const restos = letras ? Array.from(letras.querySelectorAll<HTMLElement>(':scope > span')) : [];
        const [e, ...avp] = marcas;

        if (e) {
            const r = e.getBoundingClientRect();
            const dx = window.innerWidth / 2 - (r.left + r.width / 2);
            const dy = window.innerHeight / 2 - (r.top + r.height / 2);
            const grande = `translate(${dx}px, ${dy}px) scale(3)`;
            animaciones.push(
                e.animate(
                    [
                        { opacity: 0, transform: grande, filter: 'blur(14px)', easing: 'cubic-bezier(.33,0,.2,1)' },
                        { opacity: 1, transform: grande, filter: 'blur(0px)', offset: 0.42, easing: 'cubic-bezier(.45,0,.15,1)' },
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
                        { opacity: 0, transform: 'translateY(.2em) scale(.85)', filter: 'blur(6px)' },
                        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
                    ],
                    { duration: 900, delay: INICIALES + i * PASO_INICIAL, easing: SUAVE, fill: 'backwards' }
                )
            );
        });

        const t0 = INICIALES + avp.length * PASO_INICIAL;
        const anchos = restos.map((s) => s.getBoundingClientRect().width);
        const ancho = anchos.reduce((a, b) => a + b, 0) || 1;
        let recorrido = 0;
        restos.forEach((s, i) => {
            const desde = recorrido / ancho;
            const tramo = Math.max(0.12, (anchos[i] ?? 0) / ancho);
            recorrido += anchos[i] ?? 0;
            s.style.setProperty('mask-image', MASCARA);
            s.style.setProperty('mask-size', '300% 100%');
            s.style.setProperty('mask-repeat', 'no-repeat');
            s.style.setProperty('-webkit-mask-image', MASCARA);
            s.style.setProperty('-webkit-mask-size', '300% 100%');
            s.style.setProperty('-webkit-mask-repeat', 'no-repeat');
            const barrido = s.animate(
                [
                    { maskPosition: '100% 0', webkitMaskPosition: '100% 0' },
                    { maskPosition: '0% 0', webkitMaskPosition: '0% 0' },
                ],
                { duration: BARRIDO * tramo * 1.8, delay: t0 + BARRIDO * desde, easing: 'linear', fill: 'backwards' }
            );
            barrido.finished.then(() => {
                for (const p of ['mask-image', 'mask-size', 'mask-repeat', '-webkit-mask-image', '-webkit-mask-size', '-webkit-mask-repeat']) {
                    s.style.removeProperty(p);
                }
            });
            animaciones.push(barrido);
            animaciones.push(
                s.animate([{ opacity: 0.68 }, { opacity: 0 }], {
                    duration: FUNDIDO,
                    delay: t0 + BARRIDO * 1.8 + PAUSA,
                    fill: 'forwards',
                })
            );
        });

        Promise.allSettled(animaciones.map((a) => a.finished))
            .then(() => asentar(marcas))
            .then(lista);
        raiz.setAttribute('data-presentando', '');
        raiz.removeAttribute('data-entrada');
        escena.dispatchEvent(new CustomEvent('campo:entrada'));
        window.addEventListener('keydown', adelantar, { once: true });
        escena.addEventListener('pointerdown', adelantar, { once: true });
    });
}
