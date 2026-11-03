import { AMPLIO, MOVIL, type Punto } from '../../data/secciones/cielo';
import { crearCielo } from './cielo';
import { iniciarMosaico } from './mosaico';
import { iniciarPulsos } from './pulsos';

const leer = <T>(escena: HTMLElement, id: string, vacio: T): T => {
    try {
        return JSON.parse(escena.querySelector(`#${id}`)?.textContent ?? '') as T;
    } catch {
        return vacio;
    }
};

const activar = (raiz: Element, selector: string, alElegir: (el: HTMLElement) => void) => {
    raiz.addEventListener('click', (e) => {
        const el = (e.target as Element | null)?.closest<HTMLElement>(selector);
        if (el) alElegir(el);
    });
    raiz.addEventListener('keydown', (e) => {
        const ev = e as KeyboardEvent;
        const el = (ev.target as Element | null)?.closest<HTMLElement>(selector);
        if (!el || (ev.key !== 'Enter' && ev.key !== ' ')) return;
        ev.preventDefault();
        alElegir(el);
    });
};

function iniciarConstelacion(escena: HTMLElement) {
    const cielos = Array.from(escena.querySelectorAll<SVGSVGElement>('.cielo'));
    const vecinos = leer<number[][]>(escena, 'datos-constelacion', []);
    const fichas = Array.from(escena.querySelectorAll<HTMLElement>('.ficha'));
    const hoja = escena.querySelector<HTMLElement>('.fichas');
    const asa = hoja?.querySelector<HTMLButtonElement>('.asa');
    if (!cielos.length) return;
    const libre = leer<{ amplio: Punto[]; movil: Punto[] }>(escena, 'datos-cielo', { amplio: [], movil: [] });
    const animados = cielos.map((c) => {
        const movil = c.classList.contains('cielo-movil');
        const puntos = movil ? libre.movil : libre.amplio;
        return puntos.length ? crearCielo(c, puntos, vecinos, movil ? MOVIL : AMPLIO) : null;
    });
    let elegido: number | null = null;
    const mostrar = (i: number | null) => {
        const cerca = new Set(i === null ? [] : [i, ...(vecinos[i] ?? [])]);
        cielos.forEach((c) => {
            c.classList.toggle('eligiendo', i !== null);
            c.querySelectorAll<SVGElement>('.arista').forEach((el) => {
                const toca = i !== null && (Number(el.dataset.a) === i || Number(el.dataset.b) === i);
                el.classList.toggle('activa', toca);
            });
            c.querySelectorAll<SVGGElement>('.nodo').forEach((g) => {
                const j = Number(g.dataset.i);
                g.classList.toggle('cerca', cerca.has(j));
                g.classList.toggle('activo', j === i);
                if (g.classList.contains('activo')) g.setAttribute('aria-pressed', 'true');
                else g.removeAttribute('aria-pressed');
            });
        });
        fichas.forEach((f) => {
            f.hidden = Number(f.dataset.i) !== (i ?? -1);
        });
        if (hoja) hoja.scrollTop = 0;
    };
    const elegir = (i: number | null) => {
        elegido = i === elegido ? null : i;
        mostrar(elegido);
        animados.forEach((c) => {
            if (elegido === null) c?.soltar();
            else c?.juntar(elegido);
        });
    };
    cielos.forEach((c) =>
        c.addEventListener('click', (e) => {
            if (!(e.target as Element | null)?.closest('.nodo') && elegido !== null) elegir(null);
        })
    );
    let arrastrado = false;
    cielos.forEach((cielo, k) => {
        let toma: { i: number; x: number; y: number; id: number } | null = null;
        const aSvg = (e: PointerEvent): Punto => {
            const m = cielo.getScreenCTM()?.inverse();
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
            return [p.x, p.y];
        };
        cielo.addEventListener('pointerdown', (e) => {
            const g = (e.target as Element | null)?.closest<SVGGElement>('.nodo');
            if (!g || cielo.classList.contains('armando')) return;
            toma = { i: Number(g.dataset.i), x: e.clientX, y: e.clientY, id: e.pointerId };
            arrastrado = false;
        });
        cielo.addEventListener('pointermove', (e) => {
            if (!toma || e.pointerId !== toma.id) return;
            if (!arrastrado && Math.hypot(e.clientX - toma.x, e.clientY - toma.y) < 5) return;
            if (!arrastrado) cielo.setPointerCapture(e.pointerId);
            arrastrado = true;
            cielo.classList.add('arrastrando');
            animados[k]?.arrastrar(toma.i, aSvg(e));
        });
        const soltar = () => {
            toma = null;
            cielo.classList.remove('arrastrando');
        };
        cielo.addEventListener('pointerup', soltar);
        cielo.addEventListener('pointercancel', soltar);
        activar(cielo, '.nodo', (g) => {
            if (arrastrado) {
                arrastrado = false;
                return;
            }
            elegir(Number(g.dataset.i));
        });
    });
    const levantar = (alta: boolean) => {
        hoja?.classList.toggle('alta', alta);
        asa?.setAttribute('aria-expanded', String(alta));
        asa?.setAttribute('aria-label', alta ? 'Bajar la ficha' : 'Subir la ficha');
    };
    asa?.addEventListener('click', () => levantar(!hoja?.classList.contains('alta')));
    hoja?.addEventListener('click', (e) => {
        const t = e.target as Element | null;
        if (asa && !hoja.classList.contains('alta') && t?.closest('.ficha') && !t.closest('a') && getComputedStyle(asa).display !== 'none') levantar(true);
    });
    mostrar(null);
}

export function iniciarSecciones(escena: HTMLElement) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        escena.querySelectorAll('.mapa animate, .mapa animateMotion').forEach((a) => a.remove());
    }
    iniciarConstelacion(escena);
    iniciarPulsos(escena);
    iniciarMosaico(escena);
}
