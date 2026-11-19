export function vidrio(svg: SVGSVGElement) {
    const capa = document.createElement('div');
    capa.className = 'vidrio';
    capa.setAttribute('aria-hidden', 'true');
    svg.before(capa);
    const pares = Array.from(svg.querySelectorAll<SVGGElement>('.vm')).map((g) => {
        const panel = document.createElement('div');
        panel.className = `panel-vm${g.classList.contains('interna') ? ' interna' : ''}`;
        panel.style.setProperty('--k', g.style.getPropertyValue('--k'));
        capa.append(panel);
        return [g.querySelector('rect.caja'), panel] as const;
    });
    const pulir = () => {
        const base = capa.getBoundingClientRect();
        const escala = svg.getScreenCTM()?.a ?? 1;
        pares.forEach(([rect, panel]) => {
            const r = rect?.getBoundingClientRect();
            if (!r) return;
            panel.style.left = `${r.left - base.left}px`;
            panel.style.top = `${r.top - base.top}px`;
            panel.style.width = `${r.width}px`;
            panel.style.height = `${r.height}px`;
            panel.style.borderRadius = `${10 * escala}px`;
        });
    };
    new ResizeObserver(pulir).observe(svg);
    return pulir;
}
