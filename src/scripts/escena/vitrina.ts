import { suave } from './contexto';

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
    });
    escena.querySelectorAll<HTMLElement>('.vitrina-tarjeta, .tarjeta').forEach((tarjeta) => {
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
