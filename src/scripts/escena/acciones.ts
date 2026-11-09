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
}
