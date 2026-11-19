import { suave } from './contexto';

export function iniciarAcciones(escena: HTMLElement) {
    escena.querySelector<HTMLAnchorElement>('.acciones-cabecera .ir-contacto')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: suave() });
        escena.querySelector<HTMLElement>('#contacto .cuenta')?.focus({ preventScroll: true });
    });
    const pdf = escena.querySelector<HTMLAnchorElement>('.acciones-cabecera .pdf');
    pdf?.addEventListener('click', () => {
        pdf.classList.remove('bajando');
        void pdf.offsetWidth;
        pdf.classList.add('bajando');
    });
    pdf?.addEventListener('animationend', (e) => {
        if (e.target === pdf) pdf.classList.remove('bajando');
    });
    const dialogo = escena.querySelector<HTMLDialogElement>('dialog.novedades');
    escena.querySelector('.version')?.addEventListener('click', () => dialogo?.showModal());
    dialogo?.querySelector('.cerrar-novedades')?.addEventListener('click', () => dialogo.close());
    dialogo?.addEventListener('click', (e) => {
        if (e.target === dialogo) dialogo.close();
    });
}
