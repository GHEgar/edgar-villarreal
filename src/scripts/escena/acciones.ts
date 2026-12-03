import { cerrarConFondo } from './fondo-dialogo';

export function iniciarAcciones(escena: HTMLElement) {
    const pdf = escena.querySelector<HTMLAnchorElement>('.acciones-cabecera .pdf');
    pdf?.addEventListener('click', () => {
        pdf.classList.remove('bajando');
        void pdf.offsetWidth;
        pdf.classList.add('bajando');
    });
    pdf?.addEventListener('animationend', () => {
        pdf.classList.remove('bajando');
    });
    const dialogo = escena.querySelector<HTMLDialogElement>('dialog.novedades');
    if (!dialogo) return;
    cerrarConFondo(dialogo);
    if ('commandForElement' in HTMLButtonElement.prototype) return;
    escena.querySelector('.version')?.addEventListener('click', () => dialogo.showModal());
    dialogo.querySelector('.cerrar-novedades')?.addEventListener('click', () => dialogo.close());
}
