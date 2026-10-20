export const SALIDA = 260;
export const ENTRADA = 260;

export const suave = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export interface Contexto {
    escena: HTMLElement;
    mover: (pos: string, silencioso?: boolean) => boolean;
    enSeleccion: () => boolean;
    encajar: () => void;
    abrirProyecto: (nombre: string, alternar?: boolean) => void;
    cerrarDetalle: () => boolean;
    aplicarSeleccion: (tec: string, enfocar?: boolean) => void;
    alternarTema: () => void;
    etiquetaTema: () => string;
    siguienteFondo: (x: number, y: number) => string;
    fondoSiguiente: () => string;
    siguientePolvo: (x: number, y: number) => string;
    polvoSiguiente: () => string;
}

export function crearContexto(escena: HTMLElement): Contexto {
    return {
        escena,
        mover: () => false,
        enSeleccion: () => escena.dataset.pos === 'center',
        encajar: () => {},
        abrirProyecto: () => {},
        cerrarDetalle: () => false,
        aplicarSeleccion: () => {},
        alternarTema: () => {},
        etiquetaTema: () => 'Cambiar tema',
        siguienteFondo: () => '',
        fondoSiguiente: () => '',
        siguientePolvo: () => '',
        polvoSiguiente: () => '',
    };
}
