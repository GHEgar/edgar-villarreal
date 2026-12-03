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
    const portada = escena.querySelector<HTMLElement>('.portada');
    const proyectos = escena.querySelector<HTMLElement>('.vitrina-proyectos .vitrina-banda');
    if (portada && proyectos) {
        const recortar = () => {
            if (portada.hasAttribute('data-color')) return;
            const pista = proyectos.firstElementChild;
            const tercera = pista?.children[2];
            if (!pista || !tercera) return;
            const caja = tercera.getBoundingClientRect();
            proyectos.style.setProperty('--recorte', `${(caja.left - pista.getBoundingClientRect().left + caja.width / 3).toFixed(1)}px`);
        };
        const expandir = () => portada.setAttribute('data-color', '');
        proyectos.addEventListener('pointerenter', expandir);
        proyectos.addEventListener('pointerdown', expandir);
        proyectos.firstElementChild?.addEventListener('transitionend', recortar);
        window.addEventListener('resize', recortar);
        window.addEventListener('load', () => window.setTimeout(recortar, 700));
        recortar();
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
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    const vista = new IntersectionObserver((entradas) =>
        entradas.forEach((e) => {
            e.target.classList.toggle('vivo', e.isIntersecting);
            const video = e.target.querySelector('video');
            if (!video) return;
            if (e.isIntersecting && !quieto.matches) {
                e.target.classList.add('reproduciendo');
                video.play().catch(() => e.target.classList.remove('reproduciendo'));
            } else {
                e.target.classList.remove('reproduciendo');
                video.pause();
            }
        })
    );
    const observar = (raiz: ParentNode) => raiz.querySelectorAll<HTMLElement>('.cubierta:not(.sin-img), .medio-marco:has(video)').forEach((c) => vista.observe(c));
    observar(escena);
    escena.addEventListener('diferido:montado', (e) => observar(e.target as Element));
}
