import { iniciarCampo } from '../campo';
import { iniciarEventos } from '../eventos';
import { iniciarColorNavegador } from './color-navegador';
import { crearContexto } from './contexto';
import { iniciarEnlace } from './enlace';
import { iniciarEntrada } from './entrada';
import { iniciarAviso } from './aviso';
import { iniciarCarrusel } from './carrusel';
import { iniciarFuera } from './fuera';
import { iniciarHojas } from './hojas';
import { iniciarInicio } from './inicio';
import { iniciarCicloRedes } from './redes';
import { iniciarNavegacion } from './navegacion';
import { iniciarSalida } from './salida';
import { iniciarSecciones } from './secciones';
import { iniciarTema } from './tema';
import { iniciarTitulos } from './titulos';
import { iniciarTramos } from './tramos';
import { iniciarVitrina } from './vitrina';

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

    iniciarEventos();
    iniciarEntrada(escena);
    const ctx = crearContexto(escena);
    const tema = iniciarTema(campoApi);
    iniciarColorNavegador();
    ctx.alternarTema = tema.alternar;
    ctx.etiquetaTema = tema.etiqueta;
    ctx.siguienteFondo = (x, y) => campoApi?.siguienteFondo(x, y) ?? '';
    ctx.fondoSiguiente = () => campoApi?.fondoSiguiente() ?? '';
    ctx.fondoActual = () => campoApi?.fondoActual() ?? '';
    ctx.siguientePolvo = (x, y, fijar) => campoApi?.siguientePolvo(x, y, fijar) ?? '';
    ctx.polvoSiguiente = () => campoApi?.polvoSiguiente() ?? '';
    ctx.polvoActual = () => campoApi?.polvoActual() ?? '';
    ctx.polvoFijo = () => campoApi?.polvoFijo() ?? false;
    ctx.soltarPolvo = () => campoApi?.soltarPolvo();
    iniciarTramos(ctx);
    iniciarNavegacion(ctx);
    iniciarSecciones(escena);
    iniciarEnlace(ctx);
    iniciarTitulos(escena);
    iniciarVitrina(escena);
    iniciarInicio(escena);
    iniciarCicloRedes(escena);
    iniciarHojas(escena);
    iniciarFuera(escena);
    iniciarAviso(escena);
    iniciarCarrusel(escena);
    iniciarSalida(escena);
}
