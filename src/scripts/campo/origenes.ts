import { LADOS, type Lado } from './tipos';

export type Origen = { x: number; y: number; w: number; h: number };

export function crearOrigenes(escena: HTMLElement, nombre: HTMLElement) {
    const origen: Record<Lado, Origen> = {
        top: { x: 0, y: 0, w: 0, h: 0 },
        right: { x: 0, y: 0, w: 0, h: 0 },
        bottom: { x: 0, y: 0, w: 0, h: 0 },
        left: { x: 0, y: 0, w: 0, h: 0 },
    };

    const medir = () => {
        const r = nombre.getBoundingClientRect();
        const ox = r.left + r.width / 2;
        const oy = r.top + r.height / 2;

        for (const lado of LADOS) {
            const o = origen[lado];
            o.x = ox;
            o.y = oy;
            o.w = r.width;
            o.h = r.height;
            const nodos = escena.querySelectorAll<HTMLElement>(`.rumbo[data-rumbo="${lado}"]`);
            nodos.forEach((n) => {
                const cr = n.getBoundingClientRect();
                if (cr.width < 1) return;
                o.x = cr.left + cr.width / 2;
                o.y = cr.top + cr.height / 2;
                o.w = cr.width;
                o.h = cr.height;
            });
        }

        origen.right.x = r.right - origen.right.w / 2;
        origen.left.x = r.left + origen.left.w / 2;
    };

    return { origen, medir };
}
