import { cerrarConFondo } from './fondo-dialogo';
import { tr } from './idioma';

export function iniciarSalida(escena: HTMLElement) {
    const dialogo = document.createElement('dialog');
    dialogo.className = 'salida';
    dialogo.setAttribute('closedby', 'any');
    dialogo.innerHTML = '<p class="salida-texto"></p><p class="salida-url"></p><div class="salida-botones"><button type="button" class="salida-nueva"></button><button type="button" class="salida-aqui"></button><button type="button" class="salida-cancelar"></button></div>';
    escena.append(dialogo);
    const [texto, url] = Array.from(dialogo.querySelectorAll<HTMLElement>('.salida-texto, .salida-url'));
    const nueva = dialogo.querySelector<HTMLButtonElement>('.salida-nueva');
    const aqui = dialogo.querySelector<HTMLButtonElement>('.salida-aqui');
    const cancelar = dialogo.querySelector<HTMLButtonElement>('.salida-cancelar');
    let destino = '';

    escena.addEventListener('click', (e) => {
        const enlace = (e.target as Element).closest<HTMLAnchorElement>('a.produccion');
        if (!enlace || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        destino = enlace.href;
        if (texto) texto.textContent = tr('Vas a salir a');
        if (url) url.textContent = new URL(destino).host;
        if (nueva) nueva.textContent = tr('Abrir en otra pestaña');
        if (aqui) aqui.textContent = tr('Abrir aquí');
        if (cancelar) cancelar.textContent = tr('Cancelar');
        dialogo.showModal();
        nueva?.focus();
    });
    nueva?.addEventListener('click', () => {
        window.open(destino, '_blank', 'noopener');
        dialogo.close();
    });
    aqui?.addEventListener('click', () => {
        location.href = destino;
    });
    cancelar?.addEventListener('click', () => dialogo.close());
    cerrarConFondo(dialogo);
}
