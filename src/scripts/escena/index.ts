import { iniciarCampo } from '../campo';
import { crearContexto } from './contexto';
import { iniciarEncaje } from './encaje';
import { iniciarEntrada } from './entrada';
import { iniciarNavegacion } from './navegacion';
import { iniciarProyectos } from './proyectos';
import { iniciarStack } from './stack';
import { iniciarTema } from './tema';

const escena = document.getElementById('escena');
if (escena) {
    const lienzoCampo = document.getElementById('campo');
    const nombreCampo = document.getElementById('nombre');
    let campoApi: ReturnType<typeof iniciarCampo>;
    if (lienzoCampo instanceof HTMLCanvasElement && nombreCampo) {
        if (import.meta.env.DEV && new URLSearchParams(location.search).has('afinar')) {
            import('../../dev/afinador').then((m) => m.montar());
        }
        campoApi = iniciarCampo(escena, lienzoCampo, nombreCampo);
    }

    iniciarEntrada(escena);
    const ctx = crearContexto(escena);
    const tema = iniciarTema(campoApi);
    ctx.alternarTema = tema.alternar;
    ctx.etiquetaTema = tema.etiqueta;
    ctx.siguienteFondo = (x, y) => campoApi?.siguienteFondo(x, y) ?? '';
    ctx.fondoSiguiente = () => campoApi?.fondoSiguiente() ?? '';
    ctx.siguientePolvo = (x, y) => campoApi?.siguientePolvo(x, y) ?? '';
    ctx.polvoSiguiente = () => campoApi?.polvoSiguiente() ?? '';
    iniciarNavegacion(ctx);
    const pintarGrupo = iniciarEncaje(ctx);

    const mosaico = escena.querySelector<HTMLElement>('.mosaico');
    if (mosaico) {
        iniciarStack(ctx, mosaico, pintarGrupo);
        iniciarProyectos(ctx);
    }
}
