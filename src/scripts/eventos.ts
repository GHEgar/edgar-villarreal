const vistas = new Set<string>();

export function evento(tipo: string, detalle = '') {
    const cuerpo = JSON.stringify({ t: tipo, d: detalle, l: document.documentElement.lang.startsWith('es') ? 'es' : 'en' });
    try {
        if (navigator.sendBeacon?.('/e', new Blob([cuerpo], { type: 'application/json' }))) return;
        void fetch('/e', { method: 'POST', body: cuerpo, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {});
    } catch {
        return;
    }
}

export function seccionVista(clave: string) {
    if (vistas.has(clave)) return;
    vistas.add(clave);
    evento('seccion', clave);
}

const clasificar = (objetivo: Element): [string, string] | null => {
    const copiar = objetivo.closest<HTMLElement>('button.copiar');
    if (copiar) return ['copiar', copiar.dataset.copia ?? ''];
    const enlace = objetivo.closest<HTMLAnchorElement>('a[href]');
    if (!enlace) return null;
    const href = enlace.getAttribute('href') ?? '';
    if (href.endsWith('.pdf')) return ['cv', href];
    if (href.startsWith('mailto:')) return ['correo', href.split('@')[1] ?? ''];
    if (enlace.classList.contains('idioma')) return ['idioma', enlace.hreflang];
    if (enlace.closest('.ficha')) return ['proyecto', enlace.href];
    if (enlace.relList.contains('me')) return ['red', enlace.hostname];
    return null;
};

export function iniciarEventos() {
    document.addEventListener('click', (e) => {
        const par = e.target instanceof Element ? clasificar(e.target) : null;
        if (par) evento(...par);
    }, { capture: true });
    document.addEventListener('escena:tema', () => evento('tema', document.documentElement.dataset.theme ?? ''));
}
