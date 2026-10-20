import { SALIDA, suave, type Contexto } from './contexto';

export function iniciarProyectos(ctx: Contexto) {
    const { escena } = ctx;
    const panelProy = escena.querySelector<HTMLElement>('[data-panel="top"]');
    const rejillaProy = escena.querySelector<HTMLElement>('.rejilla-proyectos');

    const detalles = Array.from(escena.querySelectorAll<HTMLElement>('.detalle'));
    const tarjetas = Array.from(escena.querySelectorAll<HTMLElement>('.tarjeta'));

    const abrirProyecto = (nombre: string, alternar = true) => {
        if (!panelProy) return;
        const previo = panelProy.dataset.proyecto ?? '';
        const activo = alternar && previo === nombre ? '' : nombre;
        panelProy.dataset.proyecto = activo;
        panelProy.classList.toggle('con-detalle', activo !== '');
        detalles.forEach((d) => {
            d.hidden = d.dataset.proyecto !== activo;
        });
        tarjetas.forEach((t) => {
            const abierta = t.dataset.proyecto === activo;
            t.classList.toggle('enfocado', abierta);
            t.setAttribute('aria-expanded', String(abierta));
        });
        ctx.encajar();
        if (!activo) {
            tarjetas.find((x) => x.dataset.proyecto === previo)?.focus({ preventScroll: true });
            return;
        }
        const t = tarjetas.find((x) => x.dataset.proyecto === activo);
        t?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: suave() });
        detalles
            .find((d) => d.dataset.proyecto === activo)
            ?.querySelector<HTMLElement>('h2')
            ?.focus({ preventScroll: true });
    };

    ctx.abrirProyecto = abrirProyecto;

    ctx.cerrarDetalle = () => {
        if (!panelProy?.dataset.proyecto || escena.dataset.pos !== 'top') return false;
        abrirProyecto(panelProy.dataset.proyecto);
        return true;
    };

    rejillaProy?.addEventListener('click', (e) => {
        const t = (e.target as Element | null)?.closest<HTMLElement>('.tarjeta');
        const nombre = t?.dataset.proyecto;
        if (!nombre) return;
        abrirProyecto(nombre);
    });

    panelProy?.addEventListener('click', (e) => {
        const objetivo = e.target as Element | null;
        if (objetivo?.closest('.cerrar')) {
            ctx.cerrarDetalle();
            return;
        }
        const tec = objetivo?.closest<HTMLElement>('.tec-chip')?.dataset.tec;
        if (!tec) return;
        e.stopPropagation();
        if (!ctx.mover('bottom')) return;
        window.setTimeout(() => ctx.aplicarSeleccion(tec, true), SALIDA + 140);
    });
}
