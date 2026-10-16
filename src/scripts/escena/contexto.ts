export const SALIDA = 260;
export const ENTRADA = 260;

export interface Contexto {
  escena: HTMLElement;
  consumido: boolean;
  mover: (pos: string, silencioso?: boolean) => void;
  enSeleccion: () => boolean;
  encajar: () => void;
  abrirProyecto: (nombre: string, alternar?: boolean) => void;
  aplicarSeleccion: (tec: string) => void;
}

export function crearContexto(escena: HTMLElement): Contexto {
  return {
    escena,
    consumido: false,
    mover: () => {},
    enSeleccion: () => escena.dataset.pos === 'center',
    encajar: () => {},
    abrirProyecto: () => {},
    aplicarSeleccion: () => {},
  };
}
