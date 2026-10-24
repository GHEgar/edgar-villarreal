import { AMPLIO, MOVIL, type Punto } from '../../data/secciones/cielo';
import { crearCielo } from './cielo';
import { iniciarMosaico } from './mosaico';
import { iniciarRecorrido } from './recorrido';
import { iniciarRelieve } from './relieve';

interface Hito {
    periodo: string;
    rol: string;
    lugar: string;
    duracion: string;
}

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

function iniciarTrayectoria(escena: HTMLElement) {
    const perfiles = Array.from(escena.querySelectorAll<SVGSVGElement>('.perfil'));
    const tarjeta = escena.querySelector<HTMLElement>('.tarjeta-hito');
    const hitos = leer<Hito[]>(escena, 'datos-hitos', []);
    if (!perfiles.length || !tarjeta) return;
    const campos = ['per', 'rol', 'dur', 'lug'] as const;
    const elegir = (i: number) => {
        const h = hitos[i];
        if (!h) return;
        const valores = { per: h.periodo, rol: h.rol, dur: h.duracion, lug: h.lugar };
        for (const c of campos) {
            const el = tarjeta.querySelector(`.${c}`);
            if (el) el.textContent = valores[c];
        }
        perfiles.forEach((p) => p.querySelectorAll('.hito').forEach((g) => g.classList.toggle('activo', Number((g as HTMLElement).dataset.i) === i)));
    };
    perfiles.forEach((p) => activar(p, '.hito', (g) => elegir(Number(g.dataset.i))));
    elegir(hitos.length - 1);
}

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
            c.querySelectorAll<SVGElement>('.arista, .viajero').forEach((el) => {
                const toca = i !== null && (Number(el.dataset.a) === i || Number(el.dataset.b) === i);
                el.classList.toggle(el.classList.contains('arista') ? 'activa' : 'activo', toca);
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
    cielos.forEach((cielo) => activar(cielo, '.nodo', (g) => elegir(Number(g.dataset.i))));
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

function iniciarTerritorio(escena: HTMLElement) {
    const lamina = escena.querySelector<HTMLElement>('.territorio');
    const lectura = escena.querySelector<HTMLElement>('#lectura-stack');
    const total = escena.querySelector<HTMLElement>('.territorio .lectura')?.dataset.total ?? '';
    if (!lamina || !lectura) return;
    const leerCota = (e: Event) => {
        const el = (e.target as Element | null)?.closest<HTMLElement | SVGGElement>('.cota, [data-tec]');
        const tec = el?.dataset.tec;
        if (!tec) return;
        lamina.querySelectorAll('.activa').forEach((c) => c.classList.remove('activa'));
        lamina.querySelectorAll<HTMLElement | SVGGElement>(`[data-tec="${CSS.escape(tec)}"]`).forEach((c) => c.classList.add('activa'));
        const g = lamina.querySelector<SVGGElement>(`.cota[data-tec="${CSS.escape(tec)}"]`);
        lectura.textContent = `${tec} · ${g?.dataset.u ?? 0} de ${total} proyectos`;
    };
    activar(lamina.querySelector('.grupos') ?? lamina, '[data-tec]', (li) => {
        lamina.dispatchEvent(new CustomEvent('cota', { detail: li.dataset.tec ?? '' }));
    });
    lamina.addEventListener('pointerover', leerCota);
    lamina.addEventListener('focusin', leerCota);
}

export function iniciarSecciones(escena: HTMLElement) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        escena.querySelectorAll('.mapa animate, .mapa animateMotion').forEach((a) => a.remove());
    }
    iniciarTrayectoria(escena);
    iniciarConstelacion(escena);
    iniciarTerritorio(escena);
    const mosaico = iniciarMosaico(escena);
    if (mosaico) iniciarRecorrido(escena, mosaico);
    iniciarRelieve(escena);
}
