export function alLlegar(escena: HTMLElement, pos: string, accion: () => void, demora = 500) {
    if (escena.dataset.pos === pos) {
        accion();
        return;
    }
    const espera = new MutationObserver(() => {
        if (escena.dataset.pos !== pos) return;
        espera.disconnect();
        window.setTimeout(accion, demora);
    });
    espera.observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    window.setTimeout(() => espera.disconnect(), 4000);
}
