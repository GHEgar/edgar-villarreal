export function iniciarColorNavegador() {
    const raiz = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const muestra = document.createElement('canvas');
    muestra.width = muestra.height = 1;
    const ctx = muestra.getContext('2d', { willReadFrequently: true });
    if (!meta || !ctx) return;

    const aHex = (color: string) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
        return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    };

    const pintar = () => {
        const polvo = raiz.style.getPropertyValue('--tono-polvo').trim();
        const color = aHex(polvo || getComputedStyle(raiz).getPropertyValue('--color-surface').trim());
        if (meta.content !== color) meta.content = color;
    };

    new MutationObserver(pintar).observe(raiz, { attributes: true, attributeFilter: ['data-theme', 'style'] });
    pintar();
}
