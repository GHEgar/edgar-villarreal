import { fuentes as fondos } from '../../config/fondos';
import type { Contexto } from './contexto';
import { enIngles, tr } from './idioma';
import { iniciarAcciones } from './acciones';
import { iniciarDisparo } from './disparo';

const SOSTENER = 600;

const TITULO: Record<string, string> = {
    top: 'titulo-proyectos',
    bottom: 'titulo-stack',
    left: 'titulo-trayectoria',
    right: 'titulo-quien',
};

const visible = (el: HTMLElement) => el.getClientRects().length > 0;

const escribiendo = (objetivo: EventTarget | null) =>
    objetivo instanceof HTMLElement &&
    Boolean(objetivo.closest('input, textarea, select, [contenteditable="true"]'));

export function iniciarNavegacion(ctx: Contexto) {
    const { escena } = ctx;
    const rumbos = Array.from(escena.querySelectorAll<HTMLElement>('.rumbo'));

    let fijo = new URLSearchParams(location.search).has('bg');
    rumbos.forEach((b) => b.dataset.letra === 'V' && b.toggleAttribute('data-fijo', fijo));

    const rotularCentro = (b: HTMLElement) => {
        const letra = b.dataset.letra ?? '';
        const etiquetas: Record<string, () => string> = {
            E: () => (enIngles() ? `Change the particle color to ${tr(ctx.polvoSiguiente())}` : `Cambiar el color de las partículas a ${ctx.polvoSiguiente()}`),
            A: ctx.etiquetaTema,
            V: () =>
                enIngles()
                    ? `Change the background to ${tr(ctx.fondoSiguiente())}. Press and hold to ${fijo ? 'release' : 'pin'} the background`
                    : `Cambiar el fondo a ${ctx.fondoSiguiente()}. Mantener presionado para ${fijo ? 'soltar' : 'fijar'} el fondo`,
        };
        const etiqueta = etiquetas[letra];
        if (etiqueta) {
            b.removeAttribute('tabindex');
            b.removeAttribute('aria-hidden');
            b.setAttribute('aria-label', etiqueta());
            return;
        }
        b.setAttribute('tabindex', '-1');
        b.setAttribute('aria-hidden', 'true');
        b.removeAttribute('aria-label');
    };

    const rotularRumbos = () => {
        rumbos.forEach((b) => {
            const r = b.dataset.rumbo;
            if (!r) return;
            rotularCentro(b);
        });
        escena.querySelectorAll<HTMLElement>('.isla-ir').forEach((b) => {
            if (b.dataset.rumbo === escena.dataset.pos) b.setAttribute('aria-current', 'location');
            else b.removeAttribute('aria-current');
        });
    };

    rotularRumbos();
    document.addEventListener('escena:tema', rotularRumbos);

    new MutationObserver(rotularRumbos).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });

    const mover = (pos: string) => {
        ctx.mover(pos);
        if (pos !== 'center') document.getElementById(TITULO[pos] ?? '')?.focus({ preventScroll: true });
    };

    iniciarDisparo(ctx);

    let rotacion: number | undefined;
    const programar = () => {
        window.clearInterval(rotacion);
        rotacion = window.setInterval(() => {
            if (!fijo && !document.hidden && !escena.classList.contains('cargando')) rotarFondo();
        }, fondos.rotacion * 1000);
    };
    const rotarFondo = (v?: HTMLElement) => {
        const letra = v ?? rumbos.find((b) => b.dataset.letra === 'V' && visible(b));
        const r = letra?.getBoundingClientRect();
        const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
        const y = r ? r.top + r.height / 2 : window.innerHeight / 2;
        anunciar(ctx.siguienteFondo(x, y));
        rotularRumbos();
        programar();
    };
    programar();

    const rotulo = escena.querySelector<HTMLElement>('.capa');
    let ocultar: number | undefined;
    const anunciar = (nombre: string) => {
        if (!rotulo || !nombre) return;
        rotulo.textContent = nombre.split(' · ').map(tr).join(' · ');
        rotulo.classList.add('visible');
        window.clearTimeout(ocultar);
        ocultar = window.setTimeout(() => rotulo.classList.remove('visible'), 1800);
    };

    let sostenido = false;

    rumbos
        .filter((b) => b.dataset.letra === 'V')
        .forEach((boton) => {
            let reloj: number | undefined;
            const soltar = () => window.clearTimeout(reloj);
            boton.addEventListener('pointerdown', () => {
                sostenido = false;
                reloj = window.setTimeout(() => {
                    sostenido = true;
                    fijo = !fijo;
                    rumbos.forEach((b) => b.dataset.letra === 'V' && b.toggleAttribute('data-fijo', fijo));
                    anunciar(fijo ? 'Fondo fijo' : 'Fondo en rotación');
                    rotularRumbos();
                }, SOSTENER);
            });
            for (const evento of ['pointerup', 'pointerleave', 'pointercancel']) boton.addEventListener(evento, soltar);
            boton.addEventListener('contextmenu', (e) => e.preventDefault());
        });

    rumbos.forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            if (sostenido) {
                sostenido = false;
                return;
            }
            if (boton.dataset.letra === 'A') ctx.alternarTema();
            const r = boton.getBoundingClientRect();
            const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
            if (boton.dataset.letra === 'V') rotarFondo(boton);
            if (boton.dataset.letra === 'E') anunciar(`Partículas · ${ctx.siguientePolvo(x, y)}`);
            rotularRumbos();
        });
    });

    escena.querySelectorAll<HTMLElement>('.isla-ir').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            const rumbo = boton.dataset.rumbo;
            if (rumbo) mover(rumbo === escena.dataset.pos ? 'center' : rumbo);
        });
    });

    escena.querySelectorAll<HTMLButtonElement>('.isla-sub [data-ir]').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            boton.blur();
            const ir = boton.dataset.ir ?? '';
            if (ir === 'contacto') escena.querySelector<HTMLElement>('.acciones-cabecera .ir-contacto')?.click();
            else mover(ir);
        });
    });

    iniciarAcciones(escena);
    escena.querySelector('.pie-sitio .arriba')?.addEventListener('click', () => {
        if (!ctx.jalarCuerda()) mover('center');
    });
    escena.querySelectorAll<HTMLButtonElement>('.pie-sitio .copiar').forEach((b) => {
        const etiqueta = b.querySelector('span');
        b.addEventListener('click', () => {
            const texto = b.dataset.copia ?? '';
            const listo = () => {
                b.classList.add('copiado');
                if (etiqueta) etiqueta.textContent = tr('Copiado');
                window.setTimeout(() => {
                    b.classList.remove('copiado');
                    if (etiqueta) etiqueta.textContent = tr('Copiar');
                }, 1800);
            };
            navigator.clipboard?.writeText(texto).then(listo, () => {
                const crudo = b.parentElement?.querySelector('.crudo');
                if (crudo) window.getSelection()?.selectAllChildren(crudo);
            });
        });
    });

    window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || e.altKey || e.ctrlKey || e.metaKey || e.repeat || escribiendo(e.target)) return;
        e.preventDefault();
        mover('center');
    });
}
