import { tonosPolvo } from '../../config/campo';
import { hexARgb } from './color';
import type { IdFondo } from '../fondos/tipos';
import { dibujarV } from './v';
import type { Rgb } from './tipos';

const SVG = 'http://www.w3.org/2000/svg';

const CLAVE = 'polvo';

const PEDIDOS = ['gray', 'copper', 'jade', 'fuchsia', 'amber', 'violet', 'turquoise'];

const leerTono = () => {
    const pedido = PEDIDOS.indexOf(new URLSearchParams(location.search).get('particles') ?? '');
    if (pedido >= 0 && pedido < tonosPolvo.length) return pedido;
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
            const degradado = crear('linearGradient', { id: `degradado-neon-${i}`, gradientUnits: 'userSpaceOnUse', x1: '0', y1: '40', x2: '0', y2: '72' });
            degradado.append(crear('stop', { offset: '0', 'stop-color': '#fff' }), crear('stop', { offset: '1', 'stop-color': '#000' }));
            const mascara = crear('mask', { id: `mascara-neon-${i}`, maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: '100', height: '100' });
            mascara.append(
                crear('path', { d, fill: 'none', stroke: `url(#degradado-neon-${i})` }),
                crear('path', { d: 'M50 22L22 78H78Z', fill: `url(#degradado-neon-${i})`, stroke: 'none' })
            );
            const filtros = [1.4, 4, 9].map((desvio, k) => {
                const filtro = crear('filter', { id: `neon-${i}-${k}`, x: '-60%', y: '-60%', width: '220%', height: '220%' });
                filtro.append(crear('feGaussianBlur', { stdDeviation: String(desvio) }));
                return filtro;
            });
            defs.append(degradado, mascara, ...filtros);
            if (!defs.parentNode) svg.prepend(defs);
            const grupo = crear('g', { class: 'neon', mask: `url(#mascara-neon-${i})` });
            grupo.append(
                crear('path', { d: 'M50 24L27 70H73Z', class: 'relleno', filter: `url(#neon-${i}-2)`, opacity: '0.75', transform: 'translate(0 5)' }),
                crear('path', { d, 'stroke-width': '18', filter: `url(#neon-${i}-1)`, opacity: '0.7', transform: 'translate(0 2)' }),
                crear('path', { d, 'stroke-width': '12', filter: `url(#neon-${i}-0)`, opacity: '0.85' })
            );
            svg.insertBefore(grupo, svg.querySelector(':scope > path'));
        });
    };

    const encenderPerilla = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        nombre.querySelectorAll<SVGPathElement>('.letras .marca-e .perilla path').forEach((p) =>
            p.animate(
                [
                    { strokeDasharray: '0 1', scale: '1.25', transformOrigin: '25px 50px' },
                    { strokeDasharray: '1 0', scale: '1', transformOrigin: '25px 50px' },
                ],
                { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' }
            )
        );
    };

    const siguienteTono = () => {
        indice = (indice + 1) % tonosPolvo.length;
        guardarTono(indice);
        tenir();
        encenderPerilla();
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
