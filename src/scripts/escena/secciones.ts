import { AMPLIO, MOVIL, type Punto } from '../../data/secciones/cielo';
import { crearCielo } from './cielo';
import { desplegar } from './diferido';
import { iniciarEcosistema } from './ecosistema';
import { flotante, nacer, recoger } from './modal';
import { iniciarMosaico } from './mosaico';
import { iniciarPulsos } from './pulsos';
import { iniciarTrayectoria } from './trayectoria';
import { alLlegar } from './llegada';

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
    if (!cielos.length) return () => {};
    const libre = leer<{ amplio: Punto[]; movil: Punto[] }>(escena, 'datos-cielo', { amplio: [], movil: [] });
    const animados = cielos.map((c) => {
        const movil = c.classList.contains('cielo-movil');
        const puntos = movil ? libre.movil : libre.amplio;
        if (!puntos.length) return null;
        const cielo = crearCielo(c, puntos, vecinos, movil ? MOVIL : AMPLIO);
        if (movil) {
            let previa = -1;
            new ResizeObserver(([e]) => {
                const { width, height } = e?.contentRect ?? { width: 0, height: 0 };
                if (!width || !height) return;
                const k = Math.min(1, Math.max(0.72, (height / width) * (MOVIL.ancho / MOVIL.alto)));
                if (Math.abs(k - previa) < 0.01) return;
                previa = k;
                cielo.ajustar(k);
            }).observe(c.parentElement ?? c);
        }
        return cielo;
    });
    let elegido: number | null = null;
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');
    const nodoDe = (i: number) =>
        lamina?.dataset.modo === 'tarjetas' ? escena.querySelector(`.tarjeta[data-i="${i}"]`) : escena.querySelector(`.cielo-movil .nodo[data-i="${i}"]`);
    const ver = (i: number | null) => {
        fichas.forEach((f) => {
            f.hidden = Number(f.dataset.i) !== (i ?? -1);
            if (!f.hidden) desplegar(f);
        });
        if (hoja) hoja.scrollTop = 0;
    };
    const mostrar = (i: number | null, previo: number | null = null) => {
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
        if (!hoja || !flotante(hoja)) {
            ver(i);
            return;
        }
        if (i === null) {
            if (previo !== null) recoger(hoja, nodoDe(previo), () => {
                if (elegido === null) ver(null);
            });
            return;
        }
        ver(i);
        nacer(hoja, nodoDe(i), previo !== null);
    };
    const elegir = (i: number | null) => {
        const previo = elegido;
        elegido = i === elegido ? null : i;
        mostrar(elegido, previo);
        animados.forEach((c) => {
            if (elegido === null) c?.soltar();
            else c?.juntar(elegido);
        });
    };
    escena.addEventListener('proyecto:elegir', (e) => {
        const i = (e as CustomEvent<number>).detail;
        alLlegar(escena, 'top', () => {
            if (elegido !== i) elegir(i);
        });
    });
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
    const tarjetas = escena.querySelector<HTMLElement>('.tarjetas');
    if (tarjetas) activar(tarjetas, '.tarjeta', (el) => elegir(Number(el.dataset.i)));
    hoja?.querySelector('.cerrar-modal')?.addEventListener('click', () => elegir(null));
    new MutationObserver(() => {
        if (escena.dataset.pos !== 'top' && elegido !== null) elegir(null);
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    mostrar(null);
    return () => {
        if (elegido !== null) elegir(null);
    };
}

function iniciarModos(escena: HTMLElement, alCambiar: () => void) {
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');
    const botones = Array.from(escena.querySelectorAll<HTMLButtonElement>('.modos .modo'));
    if (!lamina) return;
    const poner = (modo: string) => {
        if (lamina.dataset.modo === modo) return;
        alCambiar();
        lamina.dataset.modo = modo;
        escena.dataset.modo = modo;
        botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
        escena.dispatchEvent(new CustomEvent('modo:cambio', { detail: modo }));
    };
    botones.forEach((b) =>
        b.addEventListener('click', (e) => {
            e.stopPropagation();
            poner(b.getAttribute('aria-pressed') === 'true' ? 'tarjetas' : (b.dataset.modo ?? 'tarjetas'));
        })
    );
    escena.addEventListener('modo:poner', (e) => poner((e as CustomEvent<string>).detail));
}

export function iniciarSecciones(escena: HTMLElement) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        escena.querySelectorAll('.mapa animate, .mapa animateMotion').forEach((a) => a.remove());
    }
    const salir = iniciarConstelacion(escena);
    iniciarEcosistema(escena, salir);
    iniciarModos(escena, salir);
    iniciarPulsos(escena);
    iniciarMosaico(escena);
    iniciarTrayectoria(escena);
}
