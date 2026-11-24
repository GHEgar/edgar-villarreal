import { fuentes as fondos } from '../../config/fondos';
import type { Contexto } from './contexto';
import { enIngles, tr } from './idioma';

const SOSTENER = 600;

const ICONOS_FONDO: Record<string, string> = {
    relieve: '<path d="M3 18.5c3-6 6-6 9-1.8s6 4.2 9-1.8"/><path d="M3 10.5c3-6 6-6 9-1.8s6 4.2 9-1.8"/>',
    viento: '<path d="M3 10h11a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/><path d="M3 18h7"/>',
    calles: '<path d="M4 21 10 3M14 3l6 18M3 12h18"/>',
    ascii: '<path d="M3.5 20.5 8.5 3.5l5 17M5.3 14.5h6.4M15 20.5h5.5"/>',
};

const SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>';
const LUNA = '<path d="M21 14.8A9 9 0 0 1 9.2 3a9 9 0 1 0 11.8 11.8Z"/>';
const POLVO = '<circle cx="12" cy="12" r="6.5" class="gota"/><circle cx="4.3" cy="4.6" r="1.3"/><circle cx="20" cy="5.6" r="1.1"/><circle cx="19" cy="19.6" r="1.3"/>';

export function iniciarControles(ctx: Contexto) {
    const { escena } = ctx;
    const raiz = document.documentElement;
    const tema = escena.querySelector<HTMLButtonElement>('.accion.tema');
    const fondo = escena.querySelector<HTMLButtonElement>('.accion.fondo');
    const polvo = escena.querySelector<HTMLButtonElement>('.accion.polvo');
    const rotulo = escena.querySelector<HTMLElement>('.capa');
    const nombreFondo = escena.querySelector<HTMLElement>('.fondo-nombre');
    let fijo = new URLSearchParams(location.search).has('bg');
    let ocultar: number | undefined;
    let rotacion: number | undefined;
    let rotacionPolvo: number | undefined;

    const icono = (b: HTMLButtonElement | null, svg: string) => {
        const g = b?.querySelector('svg');
        if (g && g.innerHTML !== svg) g.innerHTML = svg;
    };

    const rotular = (b: HTMLButtonElement | null, texto: string) => {
        b?.setAttribute('aria-label', texto);
        b?.setAttribute('data-tip', texto);
    };

    const pintar = () => {
        icono(tema, raiz.dataset.theme === 'dark' ? LUNA : SOL);
        const dibujo = ICONOS_FONDO[raiz.dataset.fondo ?? ''] ?? ICONOS_FONDO.relieve ?? '';
        icono(fondo, `<g>${dibujo}</g><g class="carga">${dibujo}</g>`);
        icono(polvo, `<g>${POLVO}</g><g class="carga">${POLVO}</g>`);
        fondo?.toggleAttribute('data-fijo', fijo);
        const polvoFijo = ctx.polvoFijo();
        polvo?.toggleAttribute('data-fijo', polvoFijo);
        rotular(tema, ctx.etiquetaTema());
        const actual = tr(ctx.fondoActual());
        tema?.setAttribute('data-etiqueta', ctx.etiquetaTema());
        fondo?.setAttribute('data-etiqueta', `${enIngles() ? 'Background' : 'Fondo'}: ${actual}`);
        polvo?.setAttribute('data-etiqueta', `${enIngles() ? 'Particles' : 'Partículas'}: ${tr(ctx.polvoActual())}`);
        rotular(fondo, enIngles()
            ? `Background: ${actual} · ${fijo ? 'pinned. Click: next · Hold: automatic' : 'automatic. Click: next and pin · Hold: restart'}`
            : `Fondo: ${actual} · ${fijo ? 'fijo. Clic: siguiente · Mantener: automático' : 'automático. Clic: siguiente y fijar · Mantener: reiniciar'}`);
        if (nombreFondo) nombreFondo.textContent = actual;
        const siguiente = ctx.polvoSiguiente();
        rotular(polvo, enIngles()
            ? `Particles · ${polvoFijo ? 'pinned' : 'automatic'}. Click: ${tr(siguiente)} and pin · Hold: automatic`
            : `Partículas · ${polvoFijo ? 'fijas' : 'automáticas'}. Clic: ${siguiente} y fijar · Mantener: automático`);
    };

    const anunciar = (nombre: string) => {
        if (!rotulo || !nombre) return;
        rotulo.textContent = nombre.split(' · ').map(tr).join(' · ');
        rotulo.classList.add('visible');
        window.clearTimeout(ocultar);
        ocultar = window.setTimeout(() => rotulo.classList.remove('visible'), 1800);
    };

    const centro = (b: HTMLElement | null): [number, number] => {
        const r = b?.getBoundingClientRect();
        return r?.width ? [r.left + r.width / 2, r.top + r.height / 2] : [window.innerWidth / 2, window.innerHeight / 2];
    };

    const contar = (b: HTMLButtonElement | null, activo: boolean) => {
        b?.classList.remove('contando');
        if (!activo) return;
        b?.style.setProperty('--rotacion', `${fondos.rotacion}s`);
        void b?.getBoundingClientRect();
        b?.classList.add('contando');
    };

    const alMantener = (b: HTMLButtonElement, accion: () => void) => {
        let reloj: number | undefined;
        let sostenido = false;
        b.addEventListener('pointerdown', () => {
            sostenido = false;
            reloj = window.setTimeout(() => {
                sostenido = true;
                accion();
            }, SOSTENER);
        });
        for (const evento of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(evento, () => window.clearTimeout(reloj));
        b.addEventListener('contextmenu', (e) => e.preventDefault());
        return () => {
            const hubo = sostenido;
            sostenido = false;
            return hubo;
        };
    };

    const libre = () => !document.hidden && !escena.classList.contains('cargando');

    const programarPolvo = () => {
        window.clearInterval(rotacionPolvo);
        const auto = !ctx.polvoFijo();
        contar(polvo, auto);
        if (!auto) return;
        rotacionPolvo = window.setInterval(() => {
            if (!libre()) return;
            ctx.siguientePolvo(...centro(polvo), false);
            pintar();
            programarPolvo();
        }, fondos.rotacion * 1000);
    };

    const programar = () => {
        window.clearInterval(rotacion);
        contar(fondo, !fijo);
        if (fijo) return;
        rotacion = window.setInterval(() => {
            if (libre()) rotar();
        }, fondos.rotacion * 1000);
    };

    const rotar = () => {
        anunciar(ctx.siguienteFondo(...centro(fondo)));
        pintar();
        programar();
    };

    tema?.addEventListener('click', () => ctx.alternarTema());
    document.addEventListener('escena:tema', pintar);

    if (fondo) {
        const sostenido = alMantener(fondo, () => {
            fijo = false;
            anunciar('Fondo en rotación');
            pintar();
            programar();
        });
        fondo.addEventListener('click', () => {
            if (sostenido()) return;
            fijo = true;
            rotar();
        });
    }

    if (polvo) {
        const sostenido = alMantener(polvo, () => {
            ctx.soltarPolvo();
            anunciar('Partículas en rotación');
            pintar();
            programarPolvo();
        });
        polvo.addEventListener('click', () => {
            if (sostenido()) return;
            anunciar(`Partículas · ${ctx.siguientePolvo(...centro(polvo), true)}`);
            pintar();
            programarPolvo();
        });
    }

    const raizHtml = document.documentElement;
    const isla = escena.querySelector<HTMLButtonElement>('.isla-ajustes');
    const ajustes = (abierto: boolean) => {
        isla?.setAttribute('aria-expanded', String(abierto));
        escena.toggleAttribute('data-ajustes', abierto);
    };
    isla?.addEventListener('click', (e) => {
        e.stopPropagation();
        ajustes(isla.getAttribute('aria-expanded') !== 'true');
    });
    new MutationObserver(() => {
        if (escena.dataset.seccion === 'center') ajustes(false);
    }).observe(escena, { attributes: true, attributeFilter: ['data-seccion'] });

    const contenido = escena.querySelector<HTMLButtonElement>('.accion.contenido');
    const verContenido = (visible: boolean) => {
        raizHtml.toggleAttribute('data-sin-contenido', !visible);
        contenido?.setAttribute('aria-pressed', String(!visible));
        rotular(contenido, (visible ? contenido?.dataset.ocultar : contenido?.dataset.mostrar) ?? '');
        contenido?.setAttribute('data-etiqueta', (visible ? contenido.dataset.solo : contenido.dataset.con) ?? '');
    };
    verContenido(true);
    contenido?.addEventListener('click', (e) => {
        e.stopPropagation();
        verContenido(raizHtml.hasAttribute('data-sin-contenido'));
    });
    window.addEventListener('scroll', () => {
        if (raizHtml.hasAttribute('data-sin-contenido') && window.scrollY > 4) verContenido(true);
    }, { passive: true });

    const redes = escena.querySelector<HTMLButtonElement>('.accion.redes');
    const perfiles = escena.querySelector<HTMLElement>('.perfiles');
    const abrirRedes = (abrir: boolean) => {
        if (!redes || !perfiles) return;
        if (abrir) {
            const r = redes.getBoundingClientRect();
            const abajo = r.top > window.innerHeight / 2;
            perfiles.classList.toggle('arriba', abajo);
            perfiles.style.setProperty('--redes-arriba', abajo ? 'auto' : `${r.bottom + 6}px`);
            perfiles.style.setProperty('--redes-abajo', abajo ? `${window.innerHeight - r.top + 6}px` : 'auto');
            const tope = window.innerWidth - perfiles.offsetWidth - 8;
            perfiles.style.setProperty('--redes-izquierda', `${Math.max(8, Math.min(r.left, tope))}px`);
        }
        redes.setAttribute('aria-expanded', String(abrir));
        perfiles.classList.toggle('abierta', abrir);
    };
    redes?.addEventListener('click', (e) => {
        e.stopPropagation();
        abrirRedes(redes.getAttribute('aria-expanded') !== 'true');
    });
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && perfiles?.classList.contains('abierta')) abrirRedes(false);
    });
    new MutationObserver(() => abrirRedes(false)).observe(escena, { attributes: true, attributeFilter: ['data-seccion'] });

    document.addEventListener('click', (e) => {
        const objetivo = e.target as Element | null;
        if (!objetivo?.closest('.acciones-cabecera, .isla-ajustes, .perfiles')) ajustes(false);
        if (!objetivo?.closest('.perfiles, .accion.redes')) abrirRedes(false);
    });
    programar();
    programarPolvo();
    pintar();
    window.setTimeout(pintar, 300);
}
