import { tonosPolvo } from '../../config/campo';
import { hexARgb } from './color';
import type { Rgb } from './tipos';

const CLAVE = 'polvo';

const PEDIDOS = ['gray', 'copper', 'jade', 'fuchsia', 'amber', 'violet', 'turquoise'];

const leerFijo = (): number | null => {
    const pedido = PEDIDOS.indexOf(new URLSearchParams(location.search).get('particles') ?? '');
    if (pedido >= 0 && pedido < tonosPolvo.length) return pedido;
    try {
        const guardado = window.localStorage.getItem(CLAVE);
        return guardado === null ? null : Math.min(tonosPolvo.length - 1, Number(guardado) || 0);
    } catch {
        return null;
    }
};

const guardarTono = (n: number | null) => {
    try {
        if (n === null) window.localStorage.removeItem(CLAVE);
        else window.localStorage.setItem(CLAVE, String(n));
    } catch {
        return;
    }
};

export function crearLetras(nombre: HTMLElement) {
    const marcas = Array.from(nombre.querySelectorAll<SVGElement>('.letras .marca'));
    const pedido = leerFijo();
    let fijo = pedido !== null;
    let indice = pedido ?? 0;
    let tono: Rgb | null = null;
    let enderezar: number | undefined;

    const tenir = () => {
        const hex = tonosPolvo[indice]?.color;
        tono = hex ? hexARgb(hex) : null;
        document.documentElement.dataset.tinta = tonosPolvo[indice]?.tinta ?? 'grafito';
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

    const siguienteTono = (fijar: boolean) => {
        indice = (indice + 1) % tonosPolvo.length;
        if (fijar) {
            fijo = true;
            guardarTono(indice);
        }
        tenir();
        encenderPerilla();
        return tonosPolvo[indice]?.nombre ?? '';
    };

    tenir();

    return {
        temblar,
        girarP,
        cajaP,
        siguienteTono,
        fijo: () => fijo,
        soltar: () => {
            fijo = false;
            guardarTono(null);
            tenir();
        },
        tono: () => tono,
        tonoActual: () => tonosPolvo[indice]?.nombre ?? '',
        tonoSiguiente: () => tonosPolvo[(indice + 1) % tonosPolvo.length]?.nombre ?? '',
    };
}
