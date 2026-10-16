import { SALIDA, type Contexto } from './contexto';

export function iniciarStack(ctx: Contexto, mosaico: HTMLElement, pintarGrupo: () => void) {
  const etiqueta = document.getElementById('etiqueta');
  const campoCat = document.getElementById('cat');
  const campoTec = document.getElementById('tec');

  const usos = document.getElementById('usos');
  const ranuras = usos ? Array.from(usos.querySelectorAll<HTMLElement>('li:not(.vacio)')) : [];
  const botones = ranuras.map((li) => li.querySelector<HTMLElement>('.chip'));
  const vacio = usos?.querySelector<HTMLElement>('li.vacio') ?? null;
  const crudo = document.getElementById('datos-usos')?.textContent ?? '{}';
  let mapaUsos: Record<string, { nombre: string; sigla: string }[]> = {};
  try {
    mapaUsos = JSON.parse(crudo);
  } catch {
    mapaUsos = {};
  }

  const mostrarUsos = (tec: string) => {
    if (!usos) return;
    if (!tec) {
      usos.hidden = true;
      return;
    }
    const lista = mapaUsos[tec] ?? [];
    ranuras.forEach((li, i) => {
      const dato = lista[i];
      const boton = botones[i];
      if (dato && boton) {
        boton.textContent = dato.sigla;
        boton.title = dato.nombre;
        boton.setAttribute('aria-label', `Ver proyecto ${dato.nombre}`);
        boton.dataset.proyecto = dato.nombre;
        li.hidden = false;
      } else {
        if (boton) {
          boton.textContent = '';
          boton.removeAttribute('title');
          delete boton.dataset.proyecto;
        }
        li.hidden = true;
      }
    });
    if (vacio) vacio.hidden = lista.length > 0;
    usos.hidden = false;
  };

  usos?.addEventListener('click', (e) => {
    const chip = (e.target as Element | null)?.closest<HTMLElement>('.chip');
    const nombre = chip?.dataset.proyecto;
    if (!nombre) return;
    e.stopPropagation();
    ctx.mover('top');
    window.setTimeout(() => {
      ctx.abrirProyecto(nombre, false);
    }, SALIDA + 140);
  });

  const aplicarSeleccion = (tec: string) => {
    const cuadros = Array.from(mosaico.querySelectorAll<HTMLElement>('.cuadro'));
    const boton = tec
      ? cuadros.find((c) => c.querySelector('.cap')?.textContent?.trim() === tec)
      : undefined;
    const grupo = boton?.dataset.grupo ?? '';
    mosaico.dataset.grupo = grupo;
    mosaico.dataset.tec = boton ? tec : '';
    mosaico.classList.toggle('filtrando', grupo !== '');
    pintarGrupo();
    if (etiqueta && campoCat && campoTec) {
      etiqueta.hidden = !boton;
      campoCat.textContent = grupo;
      campoTec.textContent = boton ? tec : '';
    }
    mostrarUsos(boton ? tec : '');
    ctx.encajar();
    boton?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  ctx.aplicarSeleccion = aplicarSeleccion;

  mosaico.addEventListener('click', (e) => {
    if (ctx.consumido) return;
    const boton = (e.target as Element | null)?.closest<HTMLElement>('.cuadro');
    if (!boton) return;
    const tec = boton.querySelector('.cap')?.textContent?.trim() ?? '';
    aplicarSeleccion(mosaico.dataset.tec === tec ? '' : tec);
  });
}
