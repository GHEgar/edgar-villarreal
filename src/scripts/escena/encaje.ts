import type { Contexto } from './contexto';

export function iniciarEncaje(ctx: Contexto) {
  const { escena } = ctx;
  const mosaico = escena.querySelector<HTMLElement>('.mosaico');
  const titulo = escena.querySelector<HTMLElement>('.titulo');

  const ANCHO_TITULO = 4;

  const nombreEl = document.getElementById('nombre');
  const rejillaProy = escena.querySelector<HTMLElement>('.rejilla-proyectos');
  const ALTO_BASE = 6.5;
  const ANCHO_NOMBRE_ESCRITORIO = 4;
  const ANCHO_NOMBRE_COMPACTO = 2;

  const pintarGrupo = () => {
    if (!mosaico) return;
    const activo = mosaico.dataset.grupo ?? '';
    const cuadros = Array.from(mosaico.querySelectorAll<HTMLElement>('.cuadro'));
    const columnas = getComputedStyle(mosaico).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    const dentro = (i: number) =>
      i >= 0 && i < cuadros.length && cuadros[i].dataset.grupo === activo;

    cuadros.forEach((c, i) => {
      const marcado = activo !== '' && c.dataset.grupo === activo;
      c.classList.toggle('activo', marcado);
      if (!marcado) {
        c.style.boxShadow = '';
        return;
      }
      const col = i % columnas;
      const lados: string[] = [];
      if (!dentro(i - columnas)) lados.push('inset 0 2px 0 0 var(--color-ink)');
      if (!dentro(i + columnas)) lados.push('inset 0 -2px 0 0 var(--color-ink)');
      if (col === 0 || !dentro(i - 1)) lados.push('inset 2px 0 0 0 var(--color-ink)');
      if (col === columnas - 1 || !dentro(i + 1)) lados.push('inset -2px 0 0 0 var(--color-ink)');
      c.style.boxShadow = lados.join(',');
    });
  };

  const encajar = () => {
    if (!mosaico || !titulo || !nombreEl) return;
    const raiz = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    const filas = Math.max(3, Math.round(vh / (ALTO_BASE * raiz)));
    const alto = vh / filas;
    mosaico.style.setProperty('--alto-fila', `${alto}px`);

    const celda = mosaico.querySelector<HTMLElement>('.cuadro');
    if (!celda) return;
    const ancho = celda.getBoundingClientRect().width;
    if (!ancho) return;
    const columnas = getComputedStyle(mosaico).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    const izquierda = mosaico.getBoundingClientRect().left;

    const tecnologias = mosaico.querySelectorAll('.cuadro').length;
    const filasNecesarias = Math.max(filas, Math.ceil(tecnologias / columnas));
    const faltan = Math.max(0, filasNecesarias * columnas - tecnologias);
    const relleno = mosaico.querySelectorAll('.relleno');
    if (relleno.length !== faltan) {
      relleno.forEach((n) => n.remove());
      const frag = document.createDocumentFragment();
      for (let i = 0; i < faltan; i++) {
        const li = document.createElement('li');
        li.className = 'relleno';
        li.setAttribute('aria-hidden', 'true');
        frag.appendChild(li);
      }
      mosaico.appendChild(frag);
    }

    const spanC = Math.min(ANCHO_TITULO, columnas);
    const spanBase = spanC >= ANCHO_TITULO ? 1 : 2;
    const spanF = spanBase + (mosaico.dataset.tec ? 1 : 0);
    const anchoTitulo = ancho * spanC;
    const objetivo = (vw - anchoTitulo) / 2;
    const col = Math.min(Math.max(0, Math.round((objetivo - izquierda) / ancho)), columnas - spanC);
    const filaBase = Math.max(0, Math.round((filas - spanBase) / 2));
    const fila = Math.min(filaBase, Math.max(0, filas - spanF));
    titulo.style.width = `${anchoTitulo}px`;
    titulo.style.height = `${alto * spanF}px`;
    titulo.style.left = `${izquierda + col * ancho}px`;
    titulo.style.top = `${fila * alto}px`;

    const deseado = vw >= 1536 ? ANCHO_NOMBRE_ESCRITORIO : ANCHO_NOMBRE_COMPACTO;
    const pos = escena.dataset.pos;

    if (pos === 'bottom') {
      const colsNombre = Math.min(deseado, columnas);
      nombreEl.style.width = `${ancho * colsNombre}px`;
      nombreEl.style.height = `${alto}px`;
      nombreEl.style.top = `${(filas - 1) * alto}px`;
    } else if (pos === 'top' && rejillaProy) {
      const estiloProy = getComputedStyle(rejillaProy);
      const plantilla = estiloProy.gridTemplateColumns;
      const colsProy =
        estiloProy.display === 'grid' && plantilla !== 'none' && !plantilla.includes('repeat(')
          ? plantilla.split(' ').filter(Boolean).length
          : 0;
      if (colsProy > 0) {
        const ocupadas = rejillaProy.querySelectorAll('li:not(.relleno)').length;
        const filasProy = Math.max(1, Math.ceil(ocupadas / colsProy));
        const faltanProy = Math.max(0, filasProy * colsProy - ocupadas);
        const rellenoProy = rejillaProy.querySelectorAll('.relleno');
        if (rellenoProy.length !== faltanProy) {
          rellenoProy.forEach((n) => n.remove());
          const frag = document.createDocumentFragment();
          for (let i = 0; i < faltanProy; i++) {
            const li = document.createElement('li');
            li.className = 'relleno';
            li.setAttribute('aria-hidden', 'true');
            frag.appendChild(li);
          }
          rejillaProy.appendChild(frag);
        }
        const altoProy = vh / filasProy;
        rejillaProy.style.setProperty('--alto-fila-proy', `${altoProy}px`);
        const anchoProy = rejillaProy.getBoundingClientRect().width / colsProy;
        nombreEl.style.width = `${anchoProy}px`;
        nombreEl.style.height = `${altoProy}px`;
        nombreEl.style.top = '0px';
      } else {
        nombreEl.style.width = '';
        nombreEl.style.height = '4.5rem';
        nombreEl.style.top = '0px';
      }
    } else {
      nombreEl.style.width = '';
      nombreEl.style.height = '';
      nombreEl.style.top = '';
    }
    pintarGrupo();
  };

  ctx.encajar = encajar;
  encajar();
  window.addEventListener('resize', encajar);
  if (mosaico) new ResizeObserver(encajar).observe(mosaico);

  return pintarGrupo;
}
