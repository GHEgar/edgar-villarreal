const AUMENTO = 2.6;
const SOBRE = 74;

export function iniciarLupa(escena: HTMLElement) {
    const svg = escena.querySelector<SVGSVGElement>('.lupa-territorio');
    const lupa = svg?.querySelector<SVGGElement>('.lupa');
    const zoom = svg?.querySelector<SVGGElement>('.zoom');
    const mapa = svg?.querySelector<SVGGElement>('#territorio-movil');
    if (!svg || !lupa || !zoom || !mapa) return;
    const copia = mapa.cloneNode(true) as SVGGElement;
    copia.removeAttribute('id');
    zoom.prepend(copia);
    const circulos = Array.from(svg.querySelectorAll<SVGCircleElement>('.lente, .aro'));
    const dedo = svg.querySelector<SVGCircleElement>('.dedo');
    const f1 = (n: number) => n.toFixed(1);

    const punto = (e: PointerEvent): [number, number] => {
        const m = svg.getScreenCTM()?.inverse();
        if (!m) return [0, 0];
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
        return [p.x, p.y];
    };

    const mover = ([x, y]: [number, number]) => {
        const ly = Math.max(56, y - SOBRE);
        circulos.forEach((c) => {
            c.setAttribute('cx', f1(x));
            c.setAttribute('cy', f1(ly));
        });
        dedo?.setAttribute('cx', f1(x));
        dedo?.setAttribute('cy', f1(y));
        zoom.setAttribute('transform', `translate(${f1(x)} ${f1(ly)}) scale(${AUMENTO}) translate(${f1(-x)} ${f1(-y)})`);
    };

    let activo: number | null = null;
    const soltar = (e: PointerEvent) => {
        if (e.pointerId !== activo) return;
        activo = null;
        lupa.classList.remove('activa');
    };

    svg.addEventListener('pointerdown', (e) => {
        if (activo !== null) return;
        activo = e.pointerId;
        svg.setPointerCapture(e.pointerId);
        mover(punto(e));
        lupa.classList.add('activa');
    });
    svg.addEventListener('pointermove', (e) => {
        if (e.pointerId === activo) mover(punto(e));
    });
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
    svg.addEventListener('contextmenu', (e) => e.preventDefault());
}
