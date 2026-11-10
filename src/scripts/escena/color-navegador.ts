export function iniciarColorNavegador() {
    const raiz = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const muestra = document.createElement('canvas');
    muestra.width = muestra.height = 1;
    const ctx = muestra.getContext('2d', { willReadFrequently: true });
    const icono = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
    const original = icono?.getAttribute('href') ?? '';
    if (!meta || !ctx) return;

    const aHex = (color: string) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
        return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    };

    const conPolvo = (polvo: string) =>
        `data:image/svg+xml,${encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>.t{fill:none;stroke:#22252b;stroke-width:22;stroke-linecap:round}@media (prefers-color-scheme:dark){.t{stroke:#eef0f4}}</style><path class="t" d="M25 22L62.5 22M25 78L75 78"/><path class="t" style="stroke:${polvo}" d="M25 50L50 50"/></svg>`,
        )}`;

    const pintar = () => {
        const polvo = raiz.style.getPropertyValue('--tono-polvo').trim();
        const color = aHex(polvo || getComputedStyle(raiz).getPropertyValue('--color-surface').trim());
        if (meta.content !== color) meta.content = color;
        const href = polvo ? conPolvo(aHex(polvo)) : original;
        if (icono && icono.getAttribute('href') !== href) icono.setAttribute('href', href);
    };

    new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-theme', 'style'] });
    pintar();
}
