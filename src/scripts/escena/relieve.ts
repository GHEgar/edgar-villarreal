export function iniciarRelieve(escena: HTMLElement) {
    const lamina = escena.querySelector<HTMLElement>('.territorio');
    const svg = lamina?.querySelector<SVGSVGElement>('.desplazable svg');
    const luz = svg?.querySelector<SVGGElement>('.luz');
    const foco = svg?.querySelector<SVGCircleElement>('.foco');
    const pulso = svg?.querySelector<SVGCircleElement>('.pulso');
    if (!lamina || !svg || !luz || !foco || !pulso) return;

    svg.querySelectorAll<SVGPathElement>(':scope > .menor, :scope > .maestra').forEach((p) => {
        const copia = p.cloneNode(false) as SVGPathElement;
        luz.append(copia);
    });

    const punto = (e: PointerEvent) => {
        const m = svg.getScreenCTM()?.inverse();
        return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m) : null;
    };
    svg.addEventListener('pointermove', (e) => {
        const p = punto(e);
        if (!p) return;
        foco.setAttribute('cx', p.x.toFixed(1));
        foco.setAttribute('cy', p.y.toFixed(1));
        svg.classList.add('iluminado');
    });
    svg.addEventListener('pointerleave', () => svg.classList.remove('iluminado'));

    let actual = '';
    lamina.addEventListener('cota', ((e: CustomEvent<string>) => {
        const tec = e.detail;
        const c = svg.querySelector<SVGCircleElement>(`.cota[data-tec="${CSS.escape(tec)}"] circle`);
        if (!c || tec === actual) return;
        actual = tec;
        pulso.setAttribute('cx', c.getAttribute('cx') ?? '0');
        pulso.setAttribute('cy', c.getAttribute('cy') ?? '0');
        svg.classList.add('pulsando');
    }) as EventListener);
}
