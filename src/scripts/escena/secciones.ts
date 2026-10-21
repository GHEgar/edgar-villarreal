import { iniciarLupa } from './lupa';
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
    const elegir = (i: number) => {
        const cerca = new Set([i, ...(vecinos[i] ?? [])]);
        cielos.forEach((cielo) => {
            cielo.classList.add('eligiendo');
            cielo.querySelectorAll<SVGElement>('.arista, .viajero').forEach((el) => {
                const toca = Number(el.dataset.a) === i || Number(el.dataset.b) === i;
                el.classList.toggle(el.classList.contains('arista') ? 'activa' : 'activo', toca);
            });
            cielo.querySelectorAll<SVGGElement>('.nodo').forEach((g) => {
                const j = Number(g.dataset.i);
                g.classList.toggle('cerca', cerca.has(j));
                g.classList.toggle('activo', j === i);
            });
        });
        fichas.forEach((f) => {
            f.hidden = Number(f.dataset.i) !== i;
        });
        if (hoja) hoja.scrollTop = 0;
    };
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
    const visible = fichas.find((f) => !f.hidden);
    elegir(Number(visible?.dataset.i ?? 0));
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
    iniciarLupa(escena);
    iniciarRelieve(escena);
}
