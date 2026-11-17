import { caja, trazo, type Punto } from '../../data/secciones/trazo';
import { vidrio } from './eco-vidrio';

export function arrastrable(svg: SVGSVGElement, refrescar: () => void) {
    const pulir = vidrio(svg);
    const pos = new Map<string, Punto>();
    svg.querySelectorAll<SVGGElement>('.eco-nodo').forEach((g) => {
        const m = g.transform.baseVal.consolidate()?.matrix;
        pos.set(g.dataset.id ?? '', [m?.e ?? 0, m?.f ?? 0]);
    });
    const de = (id: string): Punto => pos.get(id) ?? [0, 0];
    const caminos = Array.from(svg.querySelectorAll<SVGPathElement>('.eco-arista, .paquete'));
    const marco = svg.viewBox.baseVal;
    const vms = Array.from(svg.querySelectorAll<SVGGElement>('.vm')).map((g) => {
        const rect = g.querySelector('rect');
        const texto = g.querySelector('text');
        const rx = Number(rect?.getAttribute('x'));
        const ry = Number(rect?.getAttribute('y'));
        return {
            rect, texto,
            puerta: g.querySelector('.puerta'),
            miembros: (g.dataset.miembros ?? '').split(' '),
            pad: (g.dataset.pad ?? '0 0 0 0').split(' ').map(Number) as [number, number, number, number],
            tx: Number(texto?.getAttribute('x')) - rx,
            ty: Number(texto?.getAttribute('y')) - ry,
        };
    });
    const mover = (g: SVGGElement, [x, y]: Punto) => {
        const id = g.dataset.id ?? '';
        const p: Punto = [Math.min(marco.width - 20, Math.max(20, x)), Math.min(marco.y + marco.height - 30, Math.max(20, y))];
        pos.set(id, p);
        g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
        vms.filter((v) => v.miembros.includes(id)).forEach((v) => {
            const [bx, by, w, h] = caja(v.miembros.map(de), v.pad);
            v.rect?.setAttribute('x', bx.toFixed(1));
            v.rect?.setAttribute('y', by.toFixed(1));
            v.rect?.setAttribute('width', w.toFixed(1));
            v.rect?.setAttribute('height', h.toFixed(1));
            v.texto?.setAttribute('x', (bx + v.tx).toFixed(1));
            v.texto?.setAttribute('y', (by + v.ty).toFixed(1));
            v.puerta?.setAttribute('transform', `translate(${(bx + w - 16).toFixed(1)} ${by.toFixed(1)})`);
        });
        caminos.forEach((c) => {
            const { a = '', b = '' } = c.dataset;
            if (a === id || b === id) c.setAttribute('d', trazo(de(a), de(b)));
        });
        pulir();
    };
    let toma: { g: SVGGElement; x: number; y: number; dx: number; dy: number; id: number } | null = null;
    let movido = false;
    const aSvg = (e: PointerEvent): Punto => {
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()?.inverse());
        return [p.x, p.y];
    };
    svg.addEventListener('pointerdown', (e) => {
        const g = (e.target as Element | null)?.closest<SVGGElement>('.eco-nodo');
        if (!g) return;
        const [px, py] = aSvg(e);
        const [nx, ny] = de(g.dataset.id ?? '');
        toma = { g, x: e.clientX, y: e.clientY, dx: nx - px, dy: ny - py, id: e.pointerId };
        movido = false;
    });
    svg.addEventListener('pointermove', (e) => {
        if (!toma || e.pointerId !== toma.id) return;
        if (!movido && Math.hypot(e.clientX - toma.x, e.clientY - toma.y) < 5) return;
        if (!movido) {
            svg.setPointerCapture(e.pointerId);
            svg.classList.add('arrastrando');
        }
        movido = true;
        const [px, py] = aSvg(e);
        mover(toma.g, [px + toma.dx, py + toma.dy]);
    });
    const soltar = () => {
        if (toma && movido) refrescar();
        toma = null;
        svg.classList.remove('arrastrando');
    };
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
    return () => {
        const fue = movido;
        movido = false;
        return fue;
    };
}
