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
    };
}
