import type { Contexto } from './contexto';

const ANCHO_TITULO = 4;
const ALTO_BASE = 6.5;
const ALTO_PROYECTO = 22;
const ALTO_MINIMO_PROYECTO = 7;
const ANCHO_NOMBRE_ESCRITORIO = 4;
const ANCHO_NOMBRE_COMPACTO = 2;
const ESCRITORIO = 1536;

const columnasDe = (el: HTMLElement) => {
    const estilo = getComputedStyle(el);
    if (estilo.display !== 'grid' || estilo.gridTemplateColumns === 'none') return 0;
    return estilo.gridTemplateColumns.split(' ').filter(Boolean).length;
};

const rellenar = (lista: HTMLElement, faltan: number) => {
    const relleno = lista.querySelectorAll('.relleno');
    if (relleno.length === faltan) return;
    relleno.forEach((n) => n.remove());
    const frag = document.createDocumentFragment();
    for (let i = 0; i < faltan; i++) {
        const li = document.createElement('li');
        li.className = 'relleno';
        li.setAttribute('aria-hidden', 'true');
        frag.appendChild(li);
    }
    lista.appendChild(frag);
};

const reserva = (lista: HTMLElement) => {
    const li = document.createElement('li');
    li.className = 'reserva';
    li.setAttribute('aria-hidden', 'true');
    lista.prepend(li);
    return li;
};

export function iniciarEncaje(ctx: Contexto) {
    const { escena } = ctx;
    const mosaico = escena.querySelector<HTMLElement>('.mosaico');
    const titulo = escena.querySelector<HTMLElement>('.titulo');
    const nombreEl = document.getElementById('nombre');
    const rejillaProy = escena.querySelector<HTMLElement>('.rejilla-proyectos');
    const reservaTitulo = mosaico ? reserva(mosaico) : null;
    const reservaNombre = mosaico ? reserva(mosaico) : null;

    const pintarGrupo = () => {
        if (!mosaico) return;
        const activo = mosaico.dataset.grupo ?? '';
        const cuadros = Array.from(mosaico.querySelectorAll<HTMLElement>('.cuadro'));
        const base = mosaico.getBoundingClientRect();
        const celda = cuadros[0]?.getBoundingClientRect();
        if (!celda?.width || !celda.height) return;
        const posicion = (c: HTMLElement) => {
            const r = c.getBoundingClientRect();
            return [Math.round((r.top - base.top) / celda.height), Math.round((r.left - base.left) / celda.width)] as const;
        };
        const grupos = new Map<string, string>();
        const posiciones = cuadros.map((c) => {
            const [f, k] = posicion(c);
            grupos.set(`${f},${k}`, c.dataset.grupo ?? '');
            return { c, f, k };
        });
        const dentro = (f: number, k: number) => grupos.get(`${f},${k}`) === activo;

        posiciones.forEach(({ c, f, k }) => {
            const marcado = activo !== '' && c.dataset.grupo === activo;
            c.classList.toggle('activo', marcado);
            if (!marcado) {
                c.style.boxShadow = '';
                return;
            }
            const lados: string[] = [];
            if (!dentro(f - 1, k)) lados.push('inset 0 2px 0 0 var(--color-ink)');
            if (!dentro(f + 1, k)) lados.push('inset 0 -2px 0 0 var(--color-ink)');
            if (!dentro(f, k - 1)) lados.push('inset 2px 0 0 0 var(--color-ink)');
            if (!dentro(f, k + 1)) lados.push('inset -2px 0 0 0 var(--color-ink)');
            c.style.boxShadow = lados.join(',');
        });
    };

    const encajarStack = (raiz: number, vh: number, vw: number) => {
        if (!mosaico || !titulo || !nombreEl || !reservaTitulo || !reservaNombre) return null;
        const filas = Math.max(3, Math.round(vh / (ALTO_BASE * raiz)));
        const alto = vh / filas;
        mosaico.style.setProperty('--alto-fila', `${alto}px`);

        const columnas = columnasDe(mosaico);
        if (!columnas) return null;
        const ancho = mosaico.clientWidth / columnas;
        if (!ancho) return null;

        const spanC = Math.min(ANCHO_TITULO, columnas);
        const spanBase = spanC >= ANCHO_TITULO ? 1 : 2;
        const spanF = spanBase + (mosaico.dataset.tec ? 1 : 0);
        const colsNombre = Math.min(vw >= ESCRITORIO ? ANCHO_NOMBRE_ESCRITORIO : ANCHO_NOMBRE_COMPACTO, columnas);
        const col = Math.min(Math.max(0, Math.round((mosaico.clientWidth - ancho * spanC) / 2 / ancho)), columnas - spanC);
        const filaBase = Math.max(0, Math.round((filas - spanBase) / 2));
        const fila = Math.max(0, Math.min(filaBase, filas - 1 - spanF));

        reservaTitulo.style.gridArea = `${fila + 1} / ${col + 1} / span ${spanF} / span ${spanC}`;
        reservaNombre.style.gridArea = `${filas} / 1 / span 1 / span ${colsNombre}`;

        const tecnologias = mosaico.querySelectorAll('.cuadro').length;
        const ocupadas = tecnologias + spanC * spanF + colsNombre;
        const filasNecesarias = Math.max(filas, Math.ceil(ocupadas / columnas));
        rellenar(mosaico, Math.max(0, filasNecesarias * columnas - ocupadas));

        mosaico.style.paddingBottom = `${spanC >= columnas ? vh - fila * alto : alto}px`;
        titulo.style.width = `${ancho * spanC}px`;
        titulo.style.height = `${alto * spanF}px`;
        titulo.style.left = `${mosaico.getBoundingClientRect().left + col * ancho}px`;
        titulo.style.top = `${fila * alto}px`;
        return { filas, alto, ancho, colsNombre };
    };

    const encajarProyectos = (raiz: number, vh: number) => {
        if (!rejillaProy || !nombreEl) return;
        const colsProy = columnasDe(rejillaProy);
        if (!colsProy) {
            nombreEl.style.width = '';
            nombreEl.style.height = '4.5rem';
            nombreEl.style.top = '0px';
            return;
        }
        const ocupadas = rejillaProy.querySelectorAll('li:not(.relleno)').length;
        const filasProy = Math.max(
            Math.ceil(ocupadas / colsProy),
            Math.round(vh / (ALTO_PROYECTO * raiz)),
            1
        );
        rellenar(rejillaProy, Math.max(0, filasProy * colsProy - ocupadas));
        const altoProy = Math.max(vh / filasProy, ALTO_MINIMO_PROYECTO * raiz);
        rejillaProy.style.setProperty('--alto-fila-proy', `${altoProy}px`);
        nombreEl.style.width = `${rejillaProy.clientWidth / colsProy}px`;
        nombreEl.style.height = `${altoProy}px`;
        nombreEl.style.top = '0px';
    };

    const encajar = () => {
        if (!nombreEl) return;
        const raiz = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const vh = window.innerHeight;
        const vw = window.innerWidth;
        const stack = encajarStack(raiz, vh, vw);
        const pos = escena.dataset.pos;

        if (pos === 'bottom' && stack) {
            nombreEl.style.width = `${stack.ancho * stack.colsNombre}px`;
            nombreEl.style.height = `${stack.alto}px`;
            nombreEl.style.top = `${(stack.filas - 1) * stack.alto}px`;
        } else if (pos === 'top') {
            encajarProyectos(raiz, vh);
        } else {
            nombreEl.style.width = '';
            nombreEl.style.height = '';
            nombreEl.style.top = '';
        }
        pintarGrupo();
    };

    let pendiente = 0;
    const pedir = () => {
        if (pendiente) return;
        pendiente = window.requestAnimationFrame(() => {
            pendiente = 0;
            encajar();
        });
    };

    ctx.encajar = encajar;
    encajar();
    window.addEventListener('resize', pedir);
    if (mosaico) new ResizeObserver(pedir).observe(mosaico);

    return pintarGrupo;
}
