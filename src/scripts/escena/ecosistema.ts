import { vidrio } from './eco-vidrio';
import { iniciarCasos, type Casos } from './eco-casos';

type Vista = 'proyectos' | 'ecosistema';

const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function iniciarEcosistema(escena: HTMLElement, alSalir: () => void) {
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');
    const titulos = Array.from(escena.querySelectorAll<HTMLElement>('.vistas [data-vista]'));
    if (!lamina || !titulos.length) return;
    const cielos = Array.from(lamina.querySelectorAll<SVGSVGElement>('svg.cielo'));
    const todas = Array.from(lamina.querySelectorAll<SVGSVGElement>('svg.eco'));
    const ecos = todas.filter((s) => !s.classList.contains('eco-bajo'));
    const fichas = Array.from(lamina.querySelectorAll<HTMLElement>('.eco-ficha'));
    let fijo: string | null = null;
    let casos: Casos | null = null;

    cielos.forEach((svg) => {
        const x = (g: SVGGElement) => g.transform.baseVal.consolidate()?.matrix.e ?? 0;
        Array.from(svg.querySelectorAll<SVGGElement>('.nodo'))
            .sort((a, b) => x(a) - x(b))
            .forEach((g, k) => g.style.setProperty('--k', String(k)));
    });

    const casosBtn = escena.querySelector<HTMLButtonElement>('.ver-casos');
    const panelBtn = escena.querySelector<HTMLButtonElement>('.alternar-panel');
    const movil = () => window.matchMedia('(max-width: 40rem)').matches;

    let base = '';

    const moviles = ecos.filter((svg) => svg.dataset.movil).map((svg) => svg.viewBox.baseVal.width / svg.viewBox.baseVal.height);
    new ResizeObserver(([e]) => {
        const { width, height } = e?.contentRect ?? { width: 0, height: 0 };
        if (!height || !width) return;
        const ratio = width / height;
        const i = moviles.findIndex((p) => p >= ratio);
        const elegido = String(i < 0 ? moviles.length - 1 : i);
        if (lamina.dataset.movil !== elegido) lamina.dataset.movil = elegido;
    }).observe(lamina);

    const desplazable = lamina.querySelector<HTMLElement>('.desplazable');
    const proporciones = ecos.filter((svg) => svg.dataset.variante).map((svg) => svg.viewBox.baseVal.width / svg.viewBox.baseVal.height);
    if (desplazable) {
        new ResizeObserver(([e]) => {
            const { width, height } = e?.contentRect ?? { width: 0, height: 0 };
            if (!height) return;
            desplazable.classList.toggle('compacto', width < 1300);
            const ratio = width / height;
            const i = proporciones.reduce((m, p, k) => (p >= ratio ? k : m), 0);
            if (desplazable.dataset.variante === String(i)) return;
            if (desplazable.dataset.variante) ecos.forEach((svg) => svg.classList.add('asentado'));
            desplazable.dataset.variante = String(i);
        }).observe(desplazable);
    }

    const verFicha = (id: string) => {
        fichas.forEach((f) => (f.hidden = f.dataset.id !== id));
        casosBtn?.setAttribute('aria-pressed', String(id === 'casos'));
    };

    const panel = (abierto: boolean) => {
        lamina.classList.toggle('sin-panel', !abierto);
        const texto = (abierto ? panelBtn?.dataset.cerrar : panelBtn?.dataset.abrir) ?? '';
        panelBtn?.setAttribute('aria-label', texto);
        panelBtn?.setAttribute('data-tip', texto);
    };

    const resaltar = (id: string | null, ficha = true) => {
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
        if (ficha) verFicha(id ?? base);
    };

    let rotulada: Vista = 'proyectos';
    const rotular = (vista: Vista) => {
        if (rotulada === vista) return;
        rotulada = vista;
        const nombre = titulos.find((b) => b.dataset.vista === vista)?.textContent?.trim() ?? '';
        escena.querySelectorAll<HTMLElement>('.isla-ir[data-rumbo="top"]').forEach((b) => {
            const texto = b.querySelector('.texto');
            if (texto) texto.textContent = nombre;
            b.dataset.texto = nombre;
            b.setAttribute('aria-label', `Ir a ${nombre}`);
            b.classList.remove('rotando');
            void b.offsetWidth;
            b.classList.add('rotando');
        });
        const otra: Vista = vista === 'ecosistema' ? 'proyectos' : 'ecosistema';
        escena.querySelectorAll<HTMLElement>('.isla-grupo:has(.isla-ir[data-rumbo="top"]) .isla-sub [data-ir]').forEach((b) => {
            b.dataset.ir = otra === 'ecosistema' ? 'ecosistema' : 'top';
            b.textContent = titulos.find((x) => x.dataset.vista === otra)?.textContent?.trim() ?? '';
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
        if (escena.dataset.pos === 'top') rotular(vista);
        lamina.dataset.vista = vista;
        titulos.forEach((b) => {
            b.hidden = b.dataset.vista !== vista;
            b.toggleAttribute('aria-current', b.dataset.vista === vista);
        });
        cielos.forEach((s) => s.toggleAttribute('inert', vista !== 'proyectos'));
        todas.forEach((s) => s.toggleAttribute('inert', vista !== 'ecosistema'));
        casos?.detener();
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

    const elegir = (id: string | null) => {
        casos?.detener();
        fijo = id === fijo ? null : id;
        if (fijo !== null) panel(true);
        else if (movil()) panel(false);
        resaltar(fijo);
    };

    panelBtn?.addEventListener('click', () => {
        const abierto = !lamina.classList.contains('sin-panel');
        casos?.detener();
        fijo = null;
        base = '';
        resaltar(null);
        panel(!abierto);
    });
    panel(!movil());
    lamina.querySelector('.cerrar-eco-movil')?.addEventListener('click', () => {
        if (!lamina.classList.contains('sin-panel')) panelBtn?.click();
    });

    const leyendaBtn = escena.querySelector<HTMLButtonElement>('.ver-leyenda');
    leyendaBtn?.addEventListener('click', () => {
        const activo = leyendaBtn.getAttribute('aria-pressed') !== 'true';
        leyendaBtn.setAttribute('aria-pressed', String(activo));
        lamina.classList.toggle('con-leyenda', activo);
    });

    const todasBtn = escena.querySelector<HTMLButtonElement>('.ver-todas');
    todasBtn?.addEventListener('click', () => {
        const activo = todasBtn.getAttribute('aria-pressed') !== 'true';
        todasBtn.setAttribute('aria-pressed', String(activo));
        ecos.forEach((svg) => svg.classList.toggle('todas', activo));
    });

    casos = iniciarCasos(escena, lamina, ecos, (id) => {
        fijo = null;
        base = id;
        if (id || !movil()) panel(true);
        else panel(false);
        resaltar(null, false);
        verFicha(id);
    }, () => resaltar(fijo, false));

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
        vidrio(svg);
        svg.addEventListener('pointerover', (e) => {
            const g = nodoDe(e);
            if (g && fijo === null && !casos?.activo() && e.pointerType === 'mouse') resaltar(g.dataset.id ?? null);
        });
        svg.addEventListener('pointerleave', () => {
            if (fijo === null && !casos?.activo()) resaltar(null);
        });
        svg.addEventListener('click', (e) => {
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
        rotular(escena.dataset.pos === 'top' ? (lamina.dataset.vista as Vista) : 'proyectos');
        if (escena.dataset.pos !== 'top') casos?.detener();
        if (escena.dataset.pos !== 'top' && fijo !== null) elegir(null);
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
