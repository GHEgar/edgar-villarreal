export const suave = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export interface Pagina {
    y: () => number;
    alto: () => number;
    total: () => number;
    ir: (top: number, comportamiento?: ScrollBehavior) => void;
}

const INERCIA = 1500;

const viajar = (top: number) => {
    const inicio = performance.now();
    const frenar = (e: Event) => {
        if (performance.now() - inicio < INERCIA) e.preventDefault();
    };
    const llegar = () => {
        window.removeEventListener('wheel', frenar);
        if (Math.abs(window.scrollY - top) > 2 && performance.now() - inicio < INERCIA * 2) window.scrollTo({ top, behavior: 'smooth' });
    };
    window.addEventListener('wheel', frenar, { passive: false });
    window.addEventListener('scrollend', llegar, { once: true });
    window.setTimeout(() => window.removeEventListener('wheel', frenar), INERCIA);
    window.scrollTo({ top, behavior: 'smooth' });
};

export function crearPagina(lienzo: HTMLElement): Pagina {
    const portada = lienzo.querySelector<HTMLElement>('.portada');
    return {
        y: () => window.scrollY,
        alto: () => portada?.offsetHeight || window.innerHeight,
        total: () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        ir: (top, comportamiento = 'auto') => (comportamiento === 'smooth' ? viajar(top) : window.scrollTo({ top, behavior: comportamiento })),
    };
}

export interface Contexto {
    escena: HTMLElement;
    mover: (pos: string, silencioso?: boolean) => boolean;
    enSeleccion: () => boolean;
    alternarTema: () => void;
    etiquetaTema: () => string;
    siguienteFondo: (x: number, y: number) => string;
    fondoSiguiente: () => string;
    fondoActual: () => string;
    siguientePolvo: (x: number, y: number, fijar: boolean) => string;
    polvoSiguiente: () => string;
    polvoActual: () => string;
    polvoFijo: () => boolean;
    soltarPolvo: () => void;
    jalarCuerda: () => boolean;
}

export function crearContexto(escena: HTMLElement): Contexto {
    return {
        escena,
        mover: () => false,
        enSeleccion: () => escena.dataset.pos === 'center',
        alternarTema: () => {},
        etiquetaTema: () => 'Cambiar tema',
        siguienteFondo: () => '',
        fondoSiguiente: () => '',
        fondoActual: () => '',
        siguientePolvo: () => '',
        polvoSiguiente: () => '',
        polvoActual: () => '',
        polvoFijo: () => false,
        soltarPolvo: () => {},
        jalarCuerda: () => false,
    };
}
