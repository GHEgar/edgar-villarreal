import { fuentes as fondos } from '../../config/fondos';
import { suave, type Contexto } from './contexto';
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
    let fijo = new URLSearchParams(location.search).has('bg');
    let sostenido = false;
    let ocultar: number | undefined;
    let rotacion: number | undefined;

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
        icono(polvo, POLVO);
        fondo?.toggleAttribute('data-fijo', fijo);
        rotular(tema, ctx.etiquetaTema());
        const actual = tr(ctx.fondoActual());
        rotular(fondo, enIngles()
            ? `Background: ${actual} · ${fijo ? 'pinned. Click: next · Hold: automatic' : 'automatic. Click: next and pin · Hold: restart'}`
            : `Fondo: ${actual} · ${fijo ? 'fijo. Clic: siguiente · Mantener: automático' : 'automático. Clic: siguiente y fijar · Mantener: reiniciar'}`);
        rotular(polvo, enIngles() ? `Change the particle color to ${tr(ctx.polvoSiguiente())}` : `Cambiar el color de las partículas a ${ctx.polvoSiguiente()}`);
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

    const programar = () => {
        window.clearInterval(rotacion);
        fondo?.classList.remove('contando');
        if (fijo) return;
        fondo?.style.setProperty('--rotacion', `${fondos.rotacion}s`);
        void fondo?.getBoundingClientRect();
        fondo?.classList.add('contando');
        rotacion = window.setInterval(() => {
            if (!document.hidden && !escena.classList.contains('cargando')) rotar();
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
        let reloj: number | undefined;
        const soltar = () => window.clearTimeout(reloj);
        fondo.addEventListener('pointerdown', () => {
            sostenido = false;
            reloj = window.setTimeout(() => {
                sostenido = true;
                fijo = false;
                anunciar('Fondo en rotación');
                pintar();
                programar();
            }, SOSTENER);
        });
        for (const evento of ['pointerup', 'pointerleave', 'pointercancel']) fondo.addEventListener(evento, soltar);
        fondo.addEventListener('contextmenu', (e) => e.preventDefault());
        fondo.addEventListener('click', () => {
            if (sostenido) {
                sostenido = false;
                return;
            }
            fijo = true;
            rotar();
        });
    }

    polvo?.addEventListener('click', () => {
        anunciar(`Partículas · ${ctx.siguientePolvo(...centro(polvo))}`);
        pintar();
    });

    const cabecera = escena.querySelector<HTMLElement>('.acciones-cabecera');
    const ajustes = escena.querySelector<HTMLButtonElement>('.accion.ajustes');
    const items = Array.from(escena.querySelectorAll<HTMLElement>('.acciones-cabecera [data-orden]')).sort((a, b) => Number(b.dataset.orden) - Number(a.dataset.orden));
    const partes = Array.from(escena.querySelectorAll<SVGElement>('.accion.ajustes .parte'));
    const enlaces = Array.from(escena.querySelectorAll<HTMLElement>('.perfiles a'));
    const movil = window.matchMedia('(max-width: 40rem)');
    let cuadro = 0;
    const plegar = () => {
        cuadro = 0;
        const alto = window.innerHeight * 0.6;
        const ocultas = Math.min(enlaces.length, Math.floor((window.scrollY / alto) * (enlaces.length + 1)));
        enlaces.forEach((a, i) => a.classList.toggle('oculta', i >= enlaces.length - ocultas));
        const k = movil.matches ? Math.min(items.length, Math.floor((window.scrollY / alto) * (items.length + 1))) : 0;
        if (cabecera?.dataset.plegados === String(k)) return;
        if (cabecera) cabecera.dataset.plegados = String(k);
        items.forEach((el, i) => el.classList.toggle('plegada', i < k));
        const dibujadas = Math.ceil((k / items.length) * partes.length);
        partes.forEach((p, i) => p.classList.toggle('dibujada', i < dibujadas));
        if (k === 0) ajustes?.setAttribute('aria-expanded', 'false');
    };
    window.addEventListener('scroll', () => {
        cuadro ||= window.requestAnimationFrame(plegar);
    }, { passive: true });
    movil.addEventListener('change', plegar);
    ajustes?.addEventListener('click', (e) => {
        e.stopPropagation();
        ajustes.setAttribute('aria-expanded', String(ajustes.getAttribute('aria-expanded') !== 'true'));
    });
    const redes = escena.querySelector<HTMLButtonElement>('.accion.redes');
    const perfiles = escena.querySelector<HTMLElement>('.perfiles');
    const abrirRedes = (abrir: boolean) => {
        if (!redes || !perfiles) return;
        if (movil.matches) {
            redes.removeAttribute('aria-expanded');
            perfiles.classList.remove('abierta');
            return;
        }
        if (abrir) {
            const r = redes.getBoundingClientRect();
            const centro = (el: Element | null | undefined) => {
                const c = el?.getBoundingClientRect();
                return c ? c.left + c.width / 2 : 0;
            };
            const icono = centro(redes.querySelector('svg'));
            const interno = centro(perfiles.querySelector('a svg')) - perfiles.getBoundingClientRect().left;
            perfiles.style.setProperty('--redes-arriba', `${r.bottom + 6}px`);
            perfiles.style.setProperty('--redes-izquierda', `${icono - interno}px`);
        }
        redes.setAttribute('aria-expanded', String(abrir));
        perfiles.classList.toggle('abierta', abrir);
    };
    redes?.addEventListener('click', (e) => {
        if (!movil.matches) {
            e.stopPropagation();
            abrirRedes(redes.getAttribute('aria-expanded') !== 'true');
            return;
        }
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: suave() });
        escena.querySelector<HTMLElement>('#contacto .cuenta')?.focus({ preventScroll: true });
    });
    movil.addEventListener('change', () => abrirRedes(false));
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && perfiles?.classList.contains('abierta')) abrirRedes(false);
    });
    abrirRedes(false);
    document.addEventListener('click', (e) => {
        const objetivo = e.target as Element | null;
        if (!objetivo?.closest('.acciones-cabecera')) ajustes?.setAttribute('aria-expanded', 'false');
        if (!objetivo?.closest('.perfiles, .accion.redes')) abrirRedes(false);
    });
    plegar();

    programar();
    pintar();
    window.setTimeout(pintar, 300);
}
