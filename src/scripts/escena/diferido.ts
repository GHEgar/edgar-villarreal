export function llenarSvg(svg: SVGSVGElement) {
    const id = svg.dataset.diferido;
    if (!id) return false;
    delete svg.dataset.diferido;
    const t = document.getElementById(id);
    if (!(t instanceof HTMLTemplateElement)) return false;
    svg.replaceChildren(...Array.from(t.content.firstElementChild?.childNodes ?? []));
    t.remove();
    return true;
}

export function desplegar(el: Element) {
    const t = el.querySelector(':scope > template[data-diferido]');
    if (t instanceof HTMLTemplateElement) t.replaceWith(t.content);
}
