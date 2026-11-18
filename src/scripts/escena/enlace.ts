import type { Contexto } from './contexto';
import { enIngles } from './idioma';

type Clave = 'left' | 'top' | 'ecosistema' | 'bottom' | 'right' | 'contacto';

const SLUGS: Record<'en' | 'es', Record<Clave, string>> = {
    en: { left: 'experience', top: 'projects', ecosistema: 'ecosystem', bottom: 'stack', right: 'about', contacto: 'contact' },
    es: { left: 'trayectoria', top: 'proyectos', ecosistema: 'ecosistema', bottom: 'tecnologias', right: 'quien-soy', contacto: 'contacto' },
};

const claveDe = (slug: string): Clave | null => {
    for (const mapa of Object.values(SLUGS)) {
        const k = (Object.keys(mapa) as Clave[]).find((c) => mapa[c] === slug);
        if (k) return k;
    }
    return null;
};

export function iniciarEnlace(ctx: Contexto) {
    const { escena } = ctx;
    const propio = SLUGS[enIngles() ? 'en' : 'es'];
    const otro = SLUGS[enIngles() ? 'es' : 'en'];
    const idioma = document.querySelector<HTMLAnchorElement>('.accion.idioma');
    const baseIdioma = idioma?.getAttribute('href') ?? '';
    const lamina = escena.querySelector<HTMLElement>('.lamina.constelacion');

    const actual = (): Clave | null => {
        const pos = escena.dataset.pos ?? 'center';
        if (pos === 'center') return null;
        if (pos === 'top' && lamina?.dataset.vista === 'ecosistema') return 'ecosistema';
        return pos as Clave;
    };

    const escribir = () => {
        const k = actual();
        const hash = k ? `#${propio[k]}` : '';
        if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
        if (idioma) idioma.href = `${baseIdioma}${location.search}${k ? `#${otro[k]}` : ''}`;
    };

    const leer = () => {
        const k = claveDe(decodeURIComponent(location.hash.slice(1)));
        if (!k) return;
        if (k === 'contacto') {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'auto' });
            return;
        }
        if (k === 'top' || k === 'ecosistema') {
            escena.dispatchEvent(new CustomEvent('vista:poner', { detail: { vista: k === 'ecosistema' ? 'ecosistema' : 'proyectos', inmediato: true } }));
        }
        ctx.mover(k, true);
    };

    leer();
    window.addEventListener('hashchange', leer);
    window.setTimeout(() => {
        escribir();
        new MutationObserver(escribir).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
        if (lamina) new MutationObserver(escribir).observe(lamina, { attributes: true, attributeFilter: ['data-vista'] });
    }, 600);
}
