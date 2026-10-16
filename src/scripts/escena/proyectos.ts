import { SALIDA, type Contexto } from './contexto';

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
    tarjetas.forEach((t) => t.classList.toggle('enfocado', t.dataset.proyecto === activo));
    ctx.encajar();
    if (!activo) return;
    const t = tarjetas.find((x) => x.dataset.proyecto === activo);
    t?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  };

  ctx.abrirProyecto = abrirProyecto;

  rejillaProy?.addEventListener('click', (e) => {
    if (ctx.consumido) return;
    const t = (e.target as Element | null)?.closest<HTMLElement>('.tarjeta');
    const nombre = t?.dataset.proyecto;
    if (!nombre) return;
    abrirProyecto(nombre);
  });

  panelProy?.addEventListener('click', (e) => {
    const chip = (e.target as Element | null)?.closest<HTMLElement>('.tec-chip');
    const tec = chip?.dataset.tec;
    if (!tec) return;
    e.stopPropagation();
    ctx.mover('bottom');
    window.setTimeout(() => ctx.aplicarSeleccion(tec), SALIDA + 140);
  });
}
