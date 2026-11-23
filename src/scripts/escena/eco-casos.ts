import { crearPersonajes } from './eco-personajes';
import { crearViajeros, enVm, sello } from './eco-viajero';

const PASO = 1700;
const REACCION = 800;

const CLASES = ['en-caso', 'eligiendo', 'bucle'];
const MARCAS = ['activa', 'actual', 'cerca', 'activo', 'bloqueo', 'recibe', 'rechaza', 'exito', 'error', 'azul', 'retirada', 'desplegando', 'en-paso'];
const SVGNS = 'http://www.w3.org/2000/svg';
const CAPA = 6;

export interface Casos {
    activo: () => boolean;
    detener: () => void;
}

export function iniciarCasos(raiz: HTMLElement, lamina: HTMLElement, ecos: SVGSVGElement[], mostrar: (id: string) => void, alTerminar: () => void): Casos {
    const boton = raiz.querySelector<HTMLButtonElement>('.ver-casos');
    const detalles = Array.from(lamina.querySelectorAll<HTMLDetailsElement>('details.eco-caso'));
    const viajeros = crearViajeros(ecos);
    const personajes = crearPersonajes(raiz, ecos);
    const leyenda = lamina.querySelector<HTMLElement>('.leyenda-pulsos');
    let reloj: number | undefined;
    let actual: string | null = null;

    const limpiar = () => {
        window.clearTimeout(reloj);
        etapas.forEach((t) => window.clearTimeout(t));
        etapas = [];
        viajeros.parar();
        personajes.quitar();
        ecos.forEach((svg) => {
            svg.classList.remove(...CLASES);
            svg.querySelectorAll(MARCAS.map((m) => `.${m}`).join(',')).forEach((el) => el.classList.remove(...MARCAS));
            svg.querySelectorAll('.sello, .enlace-replica, .capa-replica.temporal').forEach((el) => el.remove());
            svg.querySelectorAll<SVGGElement>('.vm').forEach((g) => g.style.removeProperty('--verde'));
        });
        lamina.querySelectorAll('.eco-caso li').forEach((li) => li.classList.remove('actual', 'hecho'));
        detalles.forEach((d) => {
            d.classList.remove('sonando');
            const b = d.parentElement?.querySelector<HTMLButtonElement>('.jugar-caso');
            b?.setAttribute('aria-label', b.dataset.jugar ?? '');
        });
        leyenda?.classList.remove('visible');
    };

    const enfocar = (el: Element) => {
        const panel = lamina.querySelector<HTMLElement>('.eco-panel');
        if (!panel) return;
        const r = el.getBoundingClientRect();
        const q = panel.getBoundingClientRect();
        if (r.top < q.top || r.bottom > q.bottom) panel.scrollBy({ top: r.top - q.top - 48, behavior: 'smooth' });
    };

    const avisar = () => {
        lamina.classList.toggle('reproduciendo', actual !== null);
        raiz.toggleAttribute('data-pausa', actual !== null);
        raiz.dispatchEvent(new CustomEvent('caso:cambio', { detail: actual }));
    };

    const detener = () => {
        if (actual === null) return;
        actual = null;
        limpiar();
        alTerminar();
        avisar();
    };

    const parDe = (svg: SVGSVGElement, li: HTMLLIElement) => {
        const de = li.dataset.de ?? '';
        const a = li.dataset.a ?? '';
        const reversa = !svg.querySelector(`.eco-arista[data-a="${de}"][data-b="${a}"]`);
        return { par: reversa ? `[data-a="${a}"][data-b="${de}"]` : `[data-a="${de}"][data-b="${a}"]`, reversa };
    };

    const reaccionar = (li: HTMLLIElement) => {
        const a = li.dataset.a ?? '';
        const clase = li.hasAttribute('data-bloquea') ? 'rechaza' : 'recibe';
        const icono = li.dataset.icono ?? 'punto';
        ecos.forEach((svg) => {
            const nodo = svg.querySelector<SVGGElement>(`.eco-nodo[data-id="${a}"]`);
            nodo?.querySelector('.sello')?.remove();
            const cuenta = Number(li.dataset.rafaga) || Array.from(li.parentElement?.children ?? []).filter((x) => (x as HTMLElement).dataset.a === a && (x as HTMLElement).dataset.icono === icono).length;
            nodo?.insertAdjacentHTML('beforeend', sello(icono, svg.classList.contains('eco-movil'), cuenta, enVm(svg, a)));
            const vms = Array.from(svg.querySelectorAll<SVGGElement>('.vm')).filter((g) => (g.dataset.miembros ?? '').split(' ').includes(a));
            vms.forEach((g) => {
                if (!g.classList.contains('error')) {
                    g.classList.toggle('error', clase === 'rechaza');
                    g.classList.toggle('exito', clase === 'recibe');
                }
            });
            [...(nodo ? [nodo] : []), ...vms].forEach((g) => {
                g.classList.remove('recibe', 'rechaza');
                void g.getBoundingClientRect();
                g.classList.add(clase);
                window.setTimeout(() => g.classList.remove(clase), REACCION);
            });
        });
    };

    const centro = (svg: SVGSVGElement, id: string) => {
        const m = svg.querySelector<SVGGElement>(`.eco-nodo[data-id="${id}"]`)?.transform.baseVal.consolidate()?.matrix;
        return m ? [m.e, m.f] : null;
    };

    let etapas: number[] = [];

    const enlazar = (svg: SVGSVGElement, li: HTMLLIElement, k: number) => {
        const p0 = centro(svg, li.dataset.de ?? '');
        const p1 = centro(svg, li.dataset.a ?? '');
        const { par } = parDe(svg, li);
        if (!p0 || !p1) return;
        const [pa, pb] = par.match(/"([^"]+)"/g)?.map((x) => x.slice(1, -1)) ?? [];
        const [x, y] = [p1[0] + CAPA * k, p1[1] - CAPA * k];
        const camino = document.createElementNS(SVGNS, 'path');
        camino.setAttribute('class', 'enlace-replica');
        camino.setAttribute('d', `M${p0[0]} ${p0[1]}Q${p0[0]} ${(p0[1] + y) / 2} ${x} ${y}`);
        camino.setAttribute('pathLength', '1');
        camino.dataset.a = pa ?? '';
        camino.dataset.b = pb ?? '';
        svg.querySelector('.enlaces')?.appendChild(camino);
    };

    const capa = (g: SVGGElement, k: number) => {
        if (g.querySelector(`.capa-replica[data-capa="${k}"]`)) return;
        const base = g.querySelector<SVGRectElement>('rect.caja');
        if (!base) return;
        const r = base.cloneNode() as SVGRectElement;
        r.removeAttribute('id');
        r.removeAttribute('pathLength');
        r.setAttribute('class', 'capa-replica nueva temporal');
        r.dataset.capa = String(k);
        r.setAttribute('x', String(Number(base.getAttribute('x')) + CAPA * k));
        r.setAttribute('y', String(Number(base.getAttribute('y')) - CAPA * k));
        (g.querySelector('.capa-replica') ?? base).before(r);
    };

    const escalar = (li: HTMLLIElement) => {
        const a = li.dataset.a ?? '';
        const vmsDe = (svg: SVGSVGElement) => Array.from(svg.querySelectorAll<SVGGElement>('.vm')).filter((g) => (g.dataset.miembros ?? '').split(' ').includes(a));
        [1, 2, 3].forEach((k) => {
            etapas.push(window.setTimeout(() => {
                ecos.forEach((svg) => {
                    if (k > 1) vmsDe(svg).forEach((g) => capa(g, k));
                    enlazar(svg, li, k);
                });
                viajar(li);
            }, k * 550));
        });
    };

    const desplegar = (li: HTMLLIElement) => {
        const a = li.dataset.a ?? '';
        const fase = li.dataset.despliegue;
        ecos.forEach((svg) => {
            const vms = Array.from(svg.querySelectorAll<SVGGElement>('.vm')).filter((g) => (g.dataset.miembros ?? '').split(' ').includes(a));
            vms.forEach((g) => {
                g.classList.add('desplegando');
                g.querySelector('rect.caja')?.classList.add('azul');
                if (fase === 'sube') {
                    capa(g, 1);
                    g.querySelector(`.capa-replica[data-capa="1"]`)?.classList.add('verde');
                    g.style.setProperty('--verde', '0');
                }
                if (fase === 'mueve') g.style.setProperty('--verde', String((Number(li.dataset.porcentaje) || 0) / 100));
                if (fase === 'retira') {
                    g.style.setProperty('--verde', '1');
                    g.querySelector('rect.caja')?.classList.add('retirada');
                }
            });
            if (fase === 'mueve' && !svg.querySelector(`.enlace-replica[data-a="${li.dataset.de}"][data-b="${a}"], .enlace-replica[data-a="${a}"][data-b="${li.dataset.de}"]`)) enlazar(svg, li, 1);
        });
    };

    const viajar = (li: HTMLLIElement) => {
        const svg = ecos[0];
        if (!svg) return;
        const { par, reversa } = parDe(svg, li);
        const rafaga = Number(li.dataset.rafaga) || (li.hasAttribute('data-escala') ? 4 : 1);
        viajeros.ir(par, reversa, li.dataset.icono ?? 'punto', () => reaccionar(li), rafaga);
    };

    const bucle = (pasos: HTMLLIElement[], i: number) => {
        const li = pasos[i % pasos.length];
        if (!li || actual === null) return;
        ecos.forEach((svg) => {
            svg.classList.add('bucle');
            svg.querySelectorAll('.eco-arista.actual').forEach((el) => el.classList.remove('actual'));
        });
        viajar(li);
        reloj = window.setTimeout(() => bucle(pasos, i + 1), PASO);
    };

    const paso = (pasos: HTMLLIElement[], i: number) => {
        const li = pasos[i];
        if (actual === null) return;
        if (!li) {
            pasos.forEach((x) => {
                x.classList.remove('actual');
                x.classList.add('hecho');
            });
            ecos.forEach((svg) => svg.querySelectorAll('.eco-nodo.activo').forEach((g) => g.classList.remove('activo')));
            bucle(pasos, 0);
            return;
        }
        const de = li.dataset.de ?? '';
        const a = li.dataset.a ?? '';
        pasos.forEach((x, k) => {
            x.classList.toggle('actual', k === i);
            x.classList.toggle('hecho', k < i);
        });
        enfocar(li);
        personajes.poner(li, i, pasos.length);
        if (li.hasAttribute('data-escala')) escalar(li);
        if (li.dataset.despliegue) desplegar(li);
        ecos.forEach((svg) => {
            svg.classList.add('en-caso', 'eligiendo');
            const { par } = parDe(svg, li);
            svg.querySelectorAll('.eco-arista.actual').forEach((el) => el.classList.remove('actual'));
            svg.querySelectorAll<SVGPathElement>(`.eco-arista${par}`).forEach((el) => {
                el.style.setProperty('--o', '0');
                el.classList.add('activa', 'actual');
            });
            svg.querySelectorAll<SVGGElement>('.eco-nodo').forEach((g) => {
                const id = g.dataset.id ?? '';
                g.classList.toggle('en-paso', id === de || id === a);
                if (id === de || id === a) g.classList.add('cerca');
                g.classList.toggle('activo', id === a);
                if (id === a && li.hasAttribute('data-bloquea')) g.classList.add('bloqueo');
            });
            svg.querySelectorAll<SVGGElement>('.vm').forEach((g) => {
                const miembros = (g.dataset.miembros ?? '').split(' ');
                g.classList.toggle('en-paso', miembros.includes(de) || miembros.includes(a));
                if (miembros.includes(de) || miembros.includes(a)) g.classList.add('cerca');
            });
        });
        viajar(li);
        reloj = window.setTimeout(() => paso(pasos, i + 1), li.hasAttribute('data-escala') ? PASO * 1.6 : PASO);
    };

    const reproducir = (id: string) => {
        const d = detalles.find((x) => x.dataset.caso === id);
        if (!d) return;
        limpiar();
        actual = id;
        mostrar('casos');
        detalles.forEach((x) => (x.open = x === d));
        d.classList.add('sonando');
        const b = d.parentElement?.querySelector<HTMLButtonElement>('.jugar-caso');
        b?.setAttribute('aria-label', b.dataset.parar ?? '');
        enfocar(d);
        const usados = new Set(Array.from(d.querySelectorAll<HTMLLIElement>('li')).map((li) => li.dataset.icono ?? 'punto'));
        leyenda?.querySelectorAll<HTMLElement>('[data-icono]').forEach((el) => (el.hidden = !usados.has(el.dataset.icono ?? '')));
        leyenda?.classList.add('visible');
        personajes.preparar(Array.from(d.querySelectorAll<HTMLLIElement>('li')));
        paso(Array.from(d.querySelectorAll<HTMLLIElement>('li')), 0);
        avisar();
    };

    detalles.forEach((d) => {
        d.parentElement?.querySelector<HTMLButtonElement>('.reiniciar-caso')?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            reproducir(d.dataset.caso ?? '');
        });
        const jugar = d.parentElement?.querySelector<HTMLButtonElement>('.jugar-caso');
        jugar?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (actual === d.dataset.caso) detener();
            else reproducir(d.dataset.caso ?? '');
        });
    });

    boton?.addEventListener('click', () => {
        const abierto = boton.getAttribute('aria-pressed') === 'true';
        detener();
        mostrar(abierto ? '' : 'casos');
    });

    raiz.addEventListener('caso:poner', (e) => reproducir((e as CustomEvent<string>).detail));

    return { activo: () => actual !== null, detener };
}
