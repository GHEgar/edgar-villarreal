import { tonosPolvo } from '../../config/campo';
import { hexARgb } from './color';
import type { Textura } from '../fondos/tipos';
import type { Rgb } from './tipos';

const SVG = 'http://www.w3.org/2000/svg';

const CLAVE = 'polvo';

const leerTono = () => {
    try {
        return Math.min(tonosPolvo.length - 1, Number(window.localStorage.getItem(CLAVE) ?? 0) || 0);
    } catch {
        return 0;
    }
};

const guardarTono = (n: number) => {
    try {
        window.localStorage.setItem(CLAVE, String(n));
    } catch {
        return;
    }
};

export function crearLetras(nombre: HTMLElement) {
    const marcas = Array.from(nombre.querySelectorAll<SVGElement>('.letras .marca'));
    let indice = leerTono();
    let tono: Rgb | null = null;
    let enderezar: number | undefined;

    const tenir = () => {
        const hex = tonosPolvo[indice]?.color;
        tono = hex ? hexARgb(hex) : null;
        if (hex) nombre.style.setProperty('--tono-polvo', hex);
        else nombre.style.removeProperty('--tono-polvo');
    };

    const temblar = (q: number) => {
        const azar = (a: number) => ((Math.random() * 2 - 1) * a).toFixed(2);
        const a = q > 0 ? 0.15 + 1.9 * q * q : 0;
        nombre.style.translate = a ? `${azar(a * 0.5)}px ${azar(a * 0.5)}px` : '';
        for (const m of marcas) m.style.translate = a ? `${azar(a)}px ${azar(a)}px` : '';
    };

    const girarP = (angulo: number) => {
        const p = marcas.find((m) => m.classList.contains('marca-p') && m.getClientRects().length > 0);
        if (!p) return;
        p.style.rotate = `${((angulo * 180) / Math.PI).toFixed(1)}deg`;
        window.clearTimeout(enderezar);
        enderezar = window.setTimeout(() => {
            p.style.rotate = '';
        }, 1200);
    };

    const texturizarA = (t: Textura) => {
        nombre.querySelectorAll<SVGSVGElement>('.letras .marca-a').forEach((svg, i) => {
            const id = `textura-a-${i}`;
            let patron = svg.querySelector('pattern');
            if (!patron) {
                const defs = document.createElementNS(SVG, 'defs');
                patron = document.createElementNS(SVG, 'pattern');
                patron.id = id;
                patron.setAttribute('patternUnits', 'userSpaceOnUse');
                const fondo = document.createElementNS(SVG, 'rect');
                fondo.setAttribute('width', '100%');
                fondo.setAttribute('height', '100%');
                fondo.setAttribute('fill', 'currentColor');
                fondo.setAttribute('opacity', '0.5');
                const trazo = document.createElementNS(SVG, 'path');
                trazo.setAttribute('fill', 'none');
                trazo.setAttribute('stroke', 'currentColor');
                trazo.setAttribute('stroke-width', '3');
                trazo.setAttribute('stroke-linecap', 'round');
                patron.append(fondo, trazo);
                defs.append(patron);
                svg.prepend(defs);
                svg.querySelector(':scope > path')?.setAttribute('stroke', `url(#${id})`);
            }
            patron.setAttribute('width', String(t.ancho));
            patron.setAttribute('height', String(t.alto));
            patron.querySelector('path')?.setAttribute('d', t.d);
        });
    };

    const siguienteTono = () => {
        indice = (indice + 1) % tonosPolvo.length;
        guardarTono(indice);
        tenir();
        return tonosPolvo[indice]?.nombre ?? '';
    };

    tenir();

    return {
        temblar,
        girarP,
        texturizarA,
        siguienteTono,
        tono: () => tono,
        tonoSiguiente: () => tonosPolvo[(indice + 1) % tonosPolvo.length]?.nombre ?? '',
    };
}
