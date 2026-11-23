const SALTO = 'cubic-bezier(0.34, 1.4, 0.5, 1)';
const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const flotante = (modal: HTMLElement) => getComputedStyle(modal).position === 'fixed';

const desde = (origen: Element, modal: HTMLElement) => {
    const a = origen.getBoundingClientRect();
    const b = modal.getBoundingClientRect();
    const sx = Math.max(a.width / b.width, 0.05);
    const sy = Math.max(a.height / b.height, 0.05);
    return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${sx}, ${sy})`;
};

export const reiniciar = (modal: HTMLElement) => {
    modal.classList.remove('entrando');
    void modal.offsetWidth;
    modal.classList.add('entrando');
};

export function nacer(modal: HTMLElement, origen: Element | null, cambio = false) {
    reiniciar(modal);
    if (quieto()) return;
    if (cambio || !origen) {
        modal.animate([{ transform: 'scale(0.96)' }, { transform: 'none' }], { duration: 420, easing: SALTO });
        return;
    }
    modal.animate([{ transform: desde(origen, modal), borderRadius: '8px', opacity: 0.6 }, { transform: 'none', borderRadius: '22px', opacity: 1 }], {
        duration: 620,
        easing: SALTO,
        fill: 'backwards',
    });
}

export function recoger(modal: HTMLElement, origen: Element | null, fin: () => void) {
    const terminar = () => {
        modal.classList.remove('entrando');
        fin();
    };
    if (quieto() || !origen) {
        terminar();
        return;
    }
    modal.animate([{ transform: 'none', opacity: 1 }, { transform: desde(origen, modal), opacity: 0 }], { duration: 380, easing: SUAVE }).finished.then(terminar, terminar);
}
