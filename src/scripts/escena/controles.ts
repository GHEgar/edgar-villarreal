import { fuentes as fondos } from '../../config/fondos';
import type { Contexto } from './contexto';
import { enIngles, tr } from './idioma';

const SOSTENER = 600;

const ICONOS_FONDO: Record<string, string> = {
    relieve: '<path d="M3 16c3-5 6-5 9-1.5s6 3.5 9-1.5"/><path d="M3 10c3-5 6-5 9-1.5s6 3.5 9-1.5"/>',
    viento: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
    calles: '<path d="M4 21 10 3M14 3l6 18M3 12h18"/>',
    ascii: '<path d="M4 18 8 6l4 12M5.5 14h5M14.5 18h5.5"/>',
};

const SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>';
const LUNA = '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>';
const POLVO = '<circle cx="12" cy="12" r="5.5" class="gota"/><circle cx="5" cy="6" r="1.2"/><circle cx="19" cy="7" r="1"/><circle cx="18" cy="18" r="1.2"/>';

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
    const movil = window.matchMedia('(max-width: 40rem)');
    let cuadro = 0;
    const plegar = () => {
        cuadro = 0;
        const alto = window.innerHeight * 0.6;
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
    redes?.addEventListener('click', (e) => {
        e.stopPropagation();
        redes.setAttribute('aria-expanded', String(redes.getAttribute('aria-expanded') !== 'true'));
    });
    document.addEventListener('click', (e) => {
        const dentro = (e.target as Element | null)?.closest('.acciones-cabecera, .perfiles');
        if (!dentro) {
            ajustes?.setAttribute('aria-expanded', 'false');
            redes?.setAttribute('aria-expanded', 'false');
        }
    });
    new MutationObserver(() => {
        if (escena.dataset.pos === 'center') redes?.setAttribute('aria-expanded', 'false');
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    plegar();

    programar();
    pintar();
    window.setTimeout(pintar, 300);
}
