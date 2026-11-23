export const suave = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export interface Pagina {
    y: () => number;
    alto: () => number;
    total: () => number;
    ir: (top: number, comportamiento?: ScrollBehavior) => void;
}

export function crearPagina(lienzo: HTMLElement): Pagina {
    const portada = lienzo.querySelector<HTMLElement>('.portada');
    return {
        y: () => window.scrollY,
        alto: () => portada?.offsetHeight || window.innerHeight,
        total: () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        ir: (top, comportamiento = 'auto') => window.scrollTo({ top, behavior: comportamiento }),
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
        polvoFijo: () => false,
        soltarPolvo: () => {},
        jalarCuerda: () => false,
    };
}
