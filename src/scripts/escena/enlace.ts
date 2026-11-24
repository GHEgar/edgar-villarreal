import { CASOS, SECCIONES, type Clave } from '../../data/rutas';
import { seccionVista } from '../eventos';
import type { Contexto } from './contexto';
import { enIngles } from './idioma';

const BASES = { en: '/', es: '/es' };
const sub = (lengua: 'en' | 'es') => (lengua === 'es' ? '/es/' : '/');

const casoDe = (slug: string) => {
    for (const mapa of Object.values(CASOS)) {
        const id = Object.keys(mapa).find((c) => mapa[c] === slug);
        if (id) return id;
    }
    return null;
};

const claveDe = (slug: string): Clave | null => {
    for (const mapa of Object.values(SECCIONES)) {
        const k = (Object.keys(mapa) as Clave[]).find((c) => mapa[c] === slug);
        if (k) return k;
    }
    return null;
};

export function iniciarEnlace(ctx: Contexto) {
    const { escena } = ctx;
    const [este, aquel] = enIngles() ? (['en', 'es'] as const) : (['es', 'en'] as const);
    let caso: string | null = null;
    const idioma = document.querySelector<HTMLAnchorElement>('.accion.idioma');
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');
    const pie = escena.querySelector<HTMLElement>('#contacto');
    const titulo = escena.querySelector<HTMLElement>('.cabecera-titulo');
    let enPieAhora = false;
    const enPie = () => enPieAhora;

    const actual = (): Clave | null => {
        const pos = escena.dataset.pos ?? 'center';
        if (enPie()) return 'contacto';
        if (pos === 'center') return null;
        if (pos === 'top' && lamina?.dataset.vista === 'ecosistema') return 'ecosistema';
        return pos as Clave;
    };

    const ruta = (lengua: 'en' | 'es', k: Clave | null) => {
        if (!k) return BASES[lengua];
        const extra = k === 'ecosistema' && caso && CASOS[lengua][caso] ? `/${CASOS[lengua][caso]}` : '';
        return `${sub(lengua)}${SECCIONES[lengua][k]}${extra}`;
    };

    const escribir = () => {
        const k = actual();
        if (k) seccionVista(k);
        const propia = ruta(este, k);
        if (location.pathname !== propia || location.hash) history.replaceState(history.state, '', `${propia}${location.search}`);
        if (idioma) idioma.href = `${ruta(aquel, k)}${location.search}`;
        const seccion = !k || k === 'right' ? 'center' : k;
        escena.dataset.seccion = seccion;
        if (seccion !== 'center' && !document.documentElement.hasAttribute('data-presentando')) escena.querySelectorAll('#nombre .marca').forEach((m) => m.getAnimations().forEach((a) => a.cancel()));
        let nombre = '';
        escena.querySelectorAll<HTMLElement>('.isla-ir').forEach((b) => {
            if (b.dataset.rumbo !== seccion) {
                b.removeAttribute('aria-current');
                return;
            }
            b.setAttribute('aria-current', 'location');
            nombre = b.dataset.texto ?? '';
        });
        if (titulo && seccion !== 'center' && titulo.textContent !== nombre) {
            titulo.textContent = nombre;
            titulo.classList.remove('cambia');
            void titulo.offsetWidth;
            titulo.classList.add('cambia');
        }
    };

    const leer = () => {
        const desde = location.hash ? location.hash.slice(1) : location.pathname.replace(/^\/(es\/?)?/, '');
        const [slug = '', subslug = ''] = decodeURIComponent(desde).replace(/\/$/, '').split('/');
        const k = claveDe(slug);
        if (!k) return;
        if (k === 'contacto') {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'auto' });
            return;
        }
        if (k === 'top' || k === 'ecosistema' || k === 'bottom') {
            escena.dispatchEvent(new CustomEvent('vista:poner', { detail: { vista: k === 'ecosistema' ? 'ecosistema' : 'proyectos', inmediato: true } }));
        }
        if (k === 'bottom') escena.dispatchEvent(new CustomEvent('modo:poner', { detail: 'tecnologias' }));
        ctx.mover(k === 'bottom' ? 'top' : k, true);
        const id = k === 'ecosistema' ? casoDe(subslug) : null;
        if (id) window.setTimeout(() => escena.dispatchEvent(new CustomEvent('caso:poner', { detail: id })), 1200);
    };

    escena.addEventListener('caso:cambio', (e) => {
        caso = (e as CustomEvent<string | null>).detail;
        escribir();
    });

    leer();
    window.addEventListener('hashchange', leer);
    window.setTimeout(() => {
        escribir();
        new MutationObserver(escribir).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
        if (lamina) new MutationObserver(escribir).observe(lamina, { attributes: true, attributeFilter: ['data-vista'] });
        if (pie) new IntersectionObserver(([e]) => {
            const ahora = e.isIntersecting || e.boundingClientRect.top < 0;
            if (ahora === enPieAhora) return;
            enPieAhora = ahora;
            escribir();
        }, { rootMargin: '0px 0px -50% 0px' }).observe(pie);
    }, 600);
}
