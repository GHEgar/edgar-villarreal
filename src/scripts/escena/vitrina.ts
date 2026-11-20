import { suave } from './contexto';

const RECORRIDO = 45000;
const ESPERA = 1500;

const tranquilo = () => !['data-entrada', 'data-presentando'].some((a) => document.documentElement.hasAttribute(a));

const cargada = () =>
    new Promise<void>((listo) => {
        if (document.readyState === 'complete') listo();
        else window.addEventListener('load', () => listo(), { once: true });
    });

function recorrerUnaVez(banda: HTMLElement) {
    const pista = banda.querySelector<HTMLElement>('.vitrina-pista');
    if (!pista || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let animacion: Animation | null = null;
    let parado = false;
    const fijar = () => {
        if (!animacion) return;
        const x = -new DOMMatrix(getComputedStyle(pista).transform).m41;
        animacion.cancel();
        animacion = null;
        pista.style.willChange = '';
        banda.scrollLeft = x;
    };
    const parar = () => {
        parado = true;
        fijar();
    };
    for (const evento of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(evento, parar, { once: true, passive: true });
    window.addEventListener('scroll', parar, { once: true, passive: true });
    banda.addEventListener('pointerenter', parar, { once: true });
    const empezar = () => {
        if (parado || window.scrollY > 0) return;
        if (!tranquilo()) {
            window.setTimeout(empezar, 500);
            return;
        }
        const fin = banda.scrollWidth - banda.clientWidth;
        if (fin <= 0) return;
        pista.style.willChange = 'transform';
        animacion = pista.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-fin}px)` }], {
            duration: RECORRIDO,
            easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
            fill: 'forwards',
        });
        animacion.onfinish = fijar;
    };
    cargada().then(() => window.setTimeout(() => window.requestAnimationFrame(empezar), ESPERA));
}

const abreviar = (nombre: HTMLElement) => {
    nombre.classList.remove('abreviado');
    const rango = document.createRange();
    rango.selectNodeContents(nombre);
    const lineas = new Set(Array.from(rango.getClientRects()).map((r) => Math.round(r.top))).size;
    nombre.classList.toggle('abreviado', lineas > 1);
};

export function iniciarVitrina(escena: HTMLElement) {
    const nombre = escena.querySelector<HTMLElement>('.presentacion-nombre');
    if (nombre) {
        const medir = () => abreviar(nombre);
        window.addEventListener('resize', medir);
        document.fonts?.ready.then(medir);
        medir();
    }
    escena.querySelectorAll<HTMLElement>('.vitrina-fila').forEach((fila) => {
        const banda = fila.querySelector<HTMLElement>('.vitrina-banda');
        if (!banda) return;
        const marcar = () => {
            const fin = banda.scrollWidth - banda.clientWidth;
            fila.classList.toggle('al-inicio', banda.scrollLeft <= 2);
            fila.classList.toggle('al-final', banda.scrollLeft >= fin - 2);
        };
        fila.querySelectorAll<HTMLButtonElement>('.vitrina-flecha').forEach((b) =>
            b.addEventListener('click', (e) => {
                e.stopPropagation();
                banda.scrollBy({ left: Number(b.dataset.paso) * banda.clientWidth * 0.75, behavior: suave() });
            })
        );
        banda.addEventListener('scroll', marcar, { passive: true });
        new ResizeObserver(marcar).observe(banda);
        marcar();
        if (fila.classList.contains('vitrina-tec')) recorrerUnaVez(banda);
    });
    escena.querySelectorAll<HTMLElement>('.vitrina-tarjeta').forEach((tarjeta) => {
        const video = tarjeta.querySelector('video');
        if (!video) return;
        const tocar = () => {
            tarjeta.classList.add('reproduciendo');
            video.play().catch(() => tarjeta.classList.remove('reproduciendo'));
        };
        const detener = () => {
            tarjeta.classList.remove('reproduciendo');
            video.pause();
        };
        tarjeta.addEventListener('pointerenter', tocar);
        tarjeta.addEventListener('focus', tocar);
        tarjeta.addEventListener('pointerleave', detener);
        tarjeta.addEventListener('blur', detener);
    });
}
