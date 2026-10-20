import { SALIDA, suave, type Contexto } from './contexto';

export function iniciarStack(ctx: Contexto, mosaico: HTMLElement, pintarGrupo: () => void) {
    const etiqueta = document.getElementById('etiqueta');
    const campoCat = document.getElementById('cat');
    const campoTec = document.getElementById('tec');
    const anuncio = document.getElementById('anuncio-stack');
    const titulo = document.querySelector<HTMLElement>('.titulo');
    const panel = mosaico.closest<HTMLElement>('.panel');

    const llevar = (boton: HTMLElement) => {
        if (!panel) return;
        const alto = parseFloat(getComputedStyle(mosaico).getPropertyValue('--alto-fila')) || 0;
        const vista = panel.clientHeight - alto;
        const tope = panel.scrollHeight - panel.clientHeight;
        const r = boton.getBoundingClientRect();
        const arriba = r.top - panel.getBoundingClientRect().top + panel.scrollTop;
        const tramos: [number, number][] = [];
        const agregar = (desde: number, hasta: number) => {
            const a = Math.max(0, arriba - hasta);
            const b = Math.min(tope, arriba - desde);
            if (a <= b) tramos.push([a, b]);
        };
        const t = titulo
            ? (() => {
                const top = parseFloat(titulo.style.top) || 0;
                const left = parseFloat(titulo.style.left) || 0;
                return {
                    top,
                    bottom: top + (parseFloat(titulo.style.height) || 0),
                    left,
                    right: left + (parseFloat(titulo.style.width) || 0),
                };
            })()
            : null;
        const cruza = t && r.left < t.right - 1 && r.right > t.left + 1;
        if (t && cruza) {
            agregar(0, t.top - r.height);
            agregar(t.bottom, vista - r.height);
        } else {
            agregar(0, vista - r.height);
        }
        const actual = panel.scrollTop;
        let destino = actual;
        let mejor = Infinity;
        for (const [a, b] of tramos) {
            const c = Math.min(Math.max(actual, a), b);
            if (Math.abs(c - actual) < mejor) [mejor, destino] = [Math.abs(c - actual), c];
        }
        if (Math.abs(destino - actual) > 1) panel.scrollTo({ top: destino, behavior: suave() });
    };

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
                boton.setAttribute('aria-label', `${dato.sigla}: ver proyecto ${dato.nombre}`);
                boton.dataset.proyecto = dato.nombre;
                li.hidden = false;
            } else {
                if (boton) {
                    boton.textContent = '';
                    boton.removeAttribute('title');
                    boton.removeAttribute('aria-label');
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
        if (!ctx.mover('top')) return;
        window.setTimeout(() => {
            ctx.abrirProyecto(nombre, false);
        }, SALIDA + 140);
    });

    const aplicarSeleccion = (tec: string, enfocar = false) => {
        const cuadros = Array.from(mosaico.querySelectorAll<HTMLElement>('.cuadro'));
        const boton = tec ? cuadros.find((c) => c.dataset.tec === tec) : undefined;
        cuadros.forEach((c) => c.setAttribute('aria-pressed', String(c === boton)));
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
        const cuantos = boton ? (mapaUsos[tec] ?? []).length : 0;
        if (anuncio) {
            anuncio.textContent = boton
                ? `${tec}, ${grupo}: ${cuantos} ${cuantos === 1 ? 'proyecto' : 'proyectos'}`
                : 'Sin tecnología seleccionada';
        }
        mostrarUsos(boton ? tec : '');
        ctx.encajar();
        if (boton) llevar(boton);
        if (enfocar) boton?.focus({ preventScroll: true });
    };

    ctx.aplicarSeleccion = aplicarSeleccion;

    mosaico.addEventListener('click', (e) => {
        const boton = (e.target as Element | null)?.closest<HTMLElement>('.cuadro');
        if (!boton) return;
        const tec = boton.dataset.tec ?? '';
        aplicarSeleccion(mosaico.dataset.tec === tec ? '' : tec);
    });
}
