import { tonosPolvo } from '../../config/campo';
import { hexARgb } from './color';
import type { IdFondo } from '../fondos/tipos';
import { dibujarV } from './v';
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
        if (hex) document.documentElement.style.setProperty('--tono-polvo', hex);
        else document.documentElement.style.removeProperty('--tono-polvo');
    };

    const temblar = (q: number) => {
        const azar = (a: number) => ((Math.random() * 2 - 1) * a).toFixed(2);
        const a = q > 0 ? 0.15 + 1.9 * q * q : 0;
        nombre.style.translate = a ? `${azar(a * 0.5)}px ${azar(a * 0.5)}px` : '';
        for (const m of marcas) m.style.translate = a ? `${azar(a)}px ${azar(a)}px` : '';
    };

    const cajaP = () => {
        const p = marcas.find((m) => m.classList.contains('marca-p') && m.getClientRects().length > 0);
        const r = p?.getBoundingClientRect();
        return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null;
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

    const crear = <K extends keyof SVGElementTagNameMap>(etiqueta: K, atributos: Record<string, string>) => {
        const el = document.createElementNS(SVG, etiqueta);
        for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
        return el;
    };

    let pedidoV = 0;
    const vestirV = (id: IdFondo) => {
        const pedido = ++pedidoV;
        const animada = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        nombre.querySelectorAll<SVGSVGElement>('.letras .marca-v').forEach((svg, i) => {
            dibujarV(id, `v${i}`, animada).then((contenido) => {
                if (pedido !== pedidoV) return;
                svg.innerHTML = contenido;
            });
        });
    };

    const neonA = () => {
        nombre.querySelectorAll<SVGSVGElement>('.letras .marca-a').forEach((svg, i) => {
            const d = svg.querySelector(':scope > path')?.getAttribute('d');
            if (!d || svg.querySelector('.neon')) return;
            const defs = svg.querySelector('defs') ?? crear('defs', {});
            const recorte = crear('clipPath', { id: `recorte-neon-${i}` });
            recorte.append(crear('polygon', { points: '50,22 4,114 4,130 96,130 96,114' }));
            const filtros = [1.2, 3.5].map((desvio, k) => {
                const filtro = crear('filter', { id: `neon-${i}-${k}`, x: '-50%', y: '-50%', width: '200%', height: '200%' });
                filtro.append(crear('feGaussianBlur', { stdDeviation: String(desvio) }));
                return filtro;
            });
            defs.append(recorte, ...filtros);
            if (!defs.parentNode) svg.prepend(defs);
            const grupo = crear('g', { class: 'neon', 'clip-path': `url(#recorte-neon-${i})`, transform: 'translate(0 2.5)' });
            grupo.append(
                crear('path', { d, 'stroke-width': '15', filter: `url(#neon-${i}-1)`, opacity: '0.9' }),
                crear('path', { d, 'stroke-width': '11.5', filter: `url(#neon-${i}-0)` })
            );
            svg.insertBefore(grupo, svg.querySelector(':scope > path'));
        });
    };

    const siguienteTono = () => {
        indice = (indice + 1) % tonosPolvo.length;
        guardarTono(indice);
        tenir();
        return tonosPolvo[indice]?.nombre ?? '';
    };

    tenir();
    neonA();

    return {
        temblar,
        girarP,
        cajaP,
        vestirV,
        siguienteTono,
        tono: () => tono,
        tonoSiguiente: () => tonosPolvo[(indice + 1) % tonosPolvo.length]?.nombre ?? '',
    };
}
