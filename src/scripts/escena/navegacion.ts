import { suave, type Contexto } from './contexto';
import { enIngles, tr } from './idioma';
import { iniciarAcciones } from './acciones';
import { iniciarControles } from './controles';
import { iniciarDisparo } from './disparo';

const TITULO: Record<string, string> = {
    top: 'titulo-proyectos',
    bottom: 'titulo-stack',
    left: 'titulo-trayectoria',
    right: 'titulo-quien',
};

const escribiendo = (objetivo: EventTarget | null) =>
    objetivo instanceof HTMLElement &&
    Boolean(objetivo.closest('input, textarea, select, [contenteditable="true"]'));

export function iniciarNavegacion(ctx: Contexto) {
    const { escena } = ctx;
    const rumbos = Array.from(escena.querySelectorAll<HTMLElement>('.rumbo'));

    const rotularCentro = (b: HTMLElement) => {
        if (b.dataset.letra === 'P') {
            b.setAttribute('tabindex', '-1');
            b.setAttribute('aria-hidden', 'true');
            b.removeAttribute('aria-label');
            return;
        }
        b.removeAttribute('tabindex');
        b.removeAttribute('aria-hidden');
        b.setAttribute('aria-label', enIngles() ? 'Go to start' : 'Ir al inicio');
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
    iniciarControles(ctx);

    rumbos.forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            if (boton.dataset.letra !== 'P' && !ctx.jalarCuerda()) mover('center');
        });
    });

    escena.querySelectorAll<HTMLElement>('.isla-ir').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            const rumbo = boton.dataset.rumbo;
            const enEcosistema = rumbo === 'top' && escena.querySelector<HTMLElement>('.lamina.constelacion')?.dataset.vista === 'ecosistema';
            if (rumbo) mover(rumbo === escena.dataset.pos && !enEcosistema ? 'center' : rumbo);
        });
    });

    escena.querySelectorAll<HTMLButtonElement>('.isla-sub [data-ir]').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            boton.blur();
            const ir = boton.dataset.ir ?? '';
            if (ir !== 'contacto') {
                mover(ir);
                return;
            }
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: suave() });
            escena.querySelector<HTMLElement>('#contacto .cuenta')?.focus({ preventScroll: true });
        });
    });

    escena.querySelector('.presentacion')?.addEventListener('click', (e) => {
        e.stopPropagation();
        mover('right');
    });

    escena.querySelectorAll<HTMLElement>('.vitrina-logo').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            mover('bottom');
            escena.dispatchEvent(new CustomEvent('tecnologia:elegir', { detail: boton.dataset.tec }));
        });
    });

    escena.querySelectorAll<HTMLElement>('.vitrina-tarjeta').forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            mover('top');
            escena.dispatchEvent(new CustomEvent('proyecto:elegir', { detail: Number(boton.dataset.i) }));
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
