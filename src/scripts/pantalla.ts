let sonda: HTMLElement | null = null;
let alto = 0;

window.addEventListener('resize', () => (alto = 0));

export const altoEstable = () => {
    if (alto) return alto;
    if (!sonda) {
        sonda = document.createElement('div');
        sonda.setAttribute('aria-hidden', 'true');
        sonda.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
        document.body.append(sonda);
    }
    alto = Math.max(window.innerHeight, sonda.offsetHeight);
    return alto;
};

const tactil = window.matchMedia('(pointer: coarse)');

export const densidad = () => Math.min(window.devicePixelRatio || 1, tactil.matches ? 1.5 : 2);
