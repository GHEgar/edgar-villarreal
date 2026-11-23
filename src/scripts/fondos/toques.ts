const INTERACTIVO = 'button, a, input, textarea, select, summary, label, [tabindex]:not([tabindex="-1"]), .isla, .acciones-cabecera, dialog';

export function escucharToques(alzar: (x: number, y: number) => void) {
    let pulsado: { x: number; y: number } | null = null;
    window.addEventListener('pointerdown', (e) => {
        const libre = e.isPrimary && e.button === 0 && e.target instanceof Element && !e.target.closest(INTERACTIVO);
        pulsado = libre ? { x: e.clientX, y: e.clientY } : null;
    });
    window.addEventListener('pointerup', (e) => {
        if (pulsado && Math.hypot(e.clientX - pulsado.x, e.clientY - pulsado.y) < 12) alzar(e.clientX, e.clientY);
        pulsado = null;
    });
    let tabulando = false;
    window.addEventListener('keydown', (e) => {
        tabulando = e.key === 'Tab';
    });
    window.addEventListener('focusin', (e) => {
        if (!tabulando || !(e.target instanceof Element)) return;
        tabulando = false;
        const r = e.target.getBoundingClientRect();
        if (r.width || r.height) alzar(r.left + r.width / 2, r.top + r.height / 2);
    });
}
