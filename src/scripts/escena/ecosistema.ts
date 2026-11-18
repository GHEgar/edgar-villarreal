import { arrastrable } from './eco-arrastre';

type Vista = 'proyectos' | 'ecosistema';

const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function voltear(botones: HTMLButtonElement[], cambiar: () => void) {
    const antes = botones.map((b) => b.getBoundingClientRect());
    cambiar();
    if (quieto()) return;
    botones.forEach((b, i) => {
        const a = antes[i];
        const d = b.getBoundingClientRect();
        if (!a || !d.width) return;
        const s = a.width / d.width;
        b.animate(
            [{ transform: `translate(${a.left - d.left}px, ${a.top - d.top}px) scale(${s})` }, { transform: 'none' }],
            { duration: 620, easing: 'cubic-bezier(0.34, 1.3, 0.5, 1)' },
        );
    });
}

export function iniciarEcosistema(escena: HTMLElement, alSalir: () => void) {
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');
    const botones = Array.from(escena.querySelectorAll<HTMLButtonElement>('.vistas button'));
    if (!lamina || !botones.length) return;
    const cielos = Array.from(lamina.querySelectorAll<SVGSVGElement>('svg.cielo'));
    const todas = Array.from(lamina.querySelectorAll<SVGSVGElement>('svg.eco'));
    const ecos = todas.filter((s) => !s.classList.contains('eco-bajo'));
    const fichas = Array.from(lamina.querySelectorAll<HTMLElement>('.eco-ficha'));
    let fijo: string | null = null;

    cielos.forEach((svg) => {
        const x = (g: SVGGElement) => g.transform.baseVal.consolidate()?.matrix.e ?? 0;
        Array.from(svg.querySelectorAll<SVGGElement>('.nodo'))
            .sort((a, b) => x(a) - x(b))
            .forEach((g, k) => g.style.setProperty('--k', String(k)));
    });

    const resaltar = (id: string | null) => {
        todas.forEach((svg) => {
            svg.classList.toggle('eligiendo', id !== null);
            const cerca = new Set<string>(id ? [id] : []);
            const vm = id === null ? null : svg.querySelector<SVGGElement>(`.vm[data-id="${id}"]`);
            const grupo = new Set(vm ? (vm.dataset.miembros ?? '').split(' ') : id ? [id] : []);
            let orden = 0;
            svg.querySelectorAll<SVGPathElement>('.eco-arista, .paquete').forEach((p) => {
                const toca = grupo.has(p.dataset.a ?? '') || grupo.has(p.dataset.b ?? '');
                if (toca && !p.classList.contains('activa') && p.classList.contains('eco-arista')) orden++;
                p.style.setProperty('--o', String(orden));
                p.classList.toggle('activa', toca);
                if (toca) [p.dataset.a, p.dataset.b].forEach((v) => v && cerca.add(v));
            });
            svg.querySelectorAll<SVGGElement>('.vm').forEach((g) => {
                const miembros = (g.dataset.miembros ?? '').split(' ');
                const propia = g.dataset.id === id;
                if (propia) miembros.forEach((m) => cerca.add(m));
                g.classList.toggle('activo', propia);
                g.classList.toggle('cerca', id !== null && miembros.includes(id));
            });
            svg.querySelectorAll<SVGGElement>('.eco-nodo').forEach((g) => {
                g.classList.toggle('cerca', cerca.has(g.dataset.id ?? ''));
                g.classList.toggle('activo', g.dataset.id === id);
            });
        });
        fichas.forEach((f) => (f.hidden = f.dataset.id !== (id ?? '')));
    };

    const rotular = (vista: Vista) => {
        const nombre = botones.find((b) => b.dataset.vista === vista)?.textContent?.trim() ?? '';
        escena.querySelectorAll<HTMLElement>('.isla-ir[data-rumbo="top"]').forEach((b) => {
            b.textContent = nombre;
            b.dataset.texto = nombre;
            b.setAttribute('aria-label', `Ir a ${nombre}`);
            b.classList.remove('rotando');
            void b.offsetWidth;
            b.classList.add('rotando');
        });
        escena.querySelectorAll<HTMLElement>('.rumbo[data-rumbo="top"]').forEach((b) => {
            b.dataset.seccion = nombre;
            b.setAttribute('aria-label', `${b.dataset.letra ?? ''}: ir a ${nombre}`);
        });
    };

    const poner = (vista: Vista, inmediato = false) => {
        if (lamina.dataset.vista === vista) return;
        if (vista === 'ecosistema') {
            alSalir();
            presentar();
        }
        rotular(vista);
        const cambiar = () => {
            lamina.dataset.vista = vista;
            botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === vista)));
        };
        if (inmediato) cambiar();
        else voltear(botones, cambiar);
        cielos.forEach((s) => s.toggleAttribute('inert', vista !== 'proyectos'));
        todas.forEach((s) => s.toggleAttribute('inert', vista !== 'ecosistema'));
        fijo = null;
        resaltar(null);
        if (inmediato) return;
        lamina.style.setProperty('--ancho-barrido', `${lamina.clientWidth}px`);
        lamina.classList.remove('barrido');
        void lamina.offsetWidth;
        lamina.classList.add('barrido');
    };

    lamina.addEventListener('animationend', (e) => {
        if (e.animationName === 'barrer') lamina.classList.remove('barrido');
    });
    botones.forEach((b) => b.addEventListener('click', () => {
        const vista = b.dataset.vista as Vista;
        if (escena.dispatchEvent(new CustomEvent('vista:ir', { detail: vista, cancelable: true }))) poner(vista);
    }));

    const elegir = (id: string | null) => {
        fijo = id === fijo ? null : id;
        if (fijo !== null) lamina.classList.remove('sin-panel');
        resaltar(fijo);
    };

    lamina.querySelector('.cerrar-eco')?.addEventListener('click', () => {
        fijo = null;
        resaltar(null);
        lamina.classList.add('sin-panel');
    });

    const todasBtn = lamina.querySelector<HTMLButtonElement>('.ver-todas');
    todasBtn?.addEventListener('click', () => {
        const activo = todasBtn.getAttribute('aria-pressed') !== 'true';
        todasBtn.setAttribute('aria-pressed', String(activo));
        ecos.forEach((svg) => svg.classList.toggle('todas', activo));
    });

    let presentado = false;
    const presentar = () => {
        if (presentado || quieto()) return;
        presentado = true;
        ecos.forEach((svg) => svg.classList.add('presentando'));
        window.setTimeout(() => ecos.forEach((svg) => {
            svg.classList.remove('presentando');
            svg.classList.add('dispersando');
        }), 4200);
        window.setTimeout(() => ecos.forEach((svg) => svg.classList.remove('dispersando')), 6400);
    };

    ecos.forEach((svg) => {
        const nodoDe = (e: Event) => (e.target as Element | null)?.closest<SVGGElement>('.eco-nodo, .vm') ?? null;
        const fueArrastre = arrastrable(svg, () => resaltar(fijo));
        svg.addEventListener('pointerover', (e) => {
            const g = nodoDe(e);
            if (g && fijo === null && e.pointerType === 'mouse' && !svg.classList.contains('arrastrando')) resaltar(g.dataset.id ?? null);
        });
        svg.addEventListener('pointerleave', () => {
            if (fijo === null) resaltar(null);
        });
        svg.addEventListener('click', (e) => {
            if (fueArrastre()) return;
            elegir(nodoDe(e)?.dataset.id ?? null);
        });
        svg.addEventListener('keydown', (e) => {
            const g = nodoDe(e);
            if (!g || (e.key !== 'Enter' && e.key !== ' ')) return;
            e.preventDefault();
            elegir(g.dataset.id ?? null);
        });
    });

    escena.addEventListener('vista:poner', (e) => {
        const { vista, inmediato } = (e as CustomEvent<{ vista: Vista; inmediato: boolean }>).detail;
        if (vista === 'ecosistema' || vista === 'proyectos') poner(vista, inmediato);
    });

    new MutationObserver(() => {
        if (escena.dataset.pos !== 'top' && fijo !== null) elegir(null);
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
