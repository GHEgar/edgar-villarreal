const RAPIDEZ = 3;
const UMBRAL = 8;

export function iniciarCarrusel(escena: HTMLElement) {
    const filas = Array.from(escena.querySelectorAll<HTMLElement>('.tarjetas-carrusel'));
    if (!filas.length) return;

    const factor = (fila: HTMLElement) => {
        const sobra = (c: HTMLElement) => {
            const pista = c.querySelector<HTMLElement>('.tarjetas-pista');
            return pista ? Math.max(0, pista.scrollWidth - c.clientWidth) : 0;
        };
        const propia = sobra(fila);
        if (!propia) return 0;
        const lateral = Math.max(...filas.map(sobra));
        return (lateral / (RAPIDEZ * propia)) * (fila.classList.contains('contrario') ? -1 : 1);
    };

    filas.forEach((fila) => {
        let toque: { x: number; y: number; t: number; eje: 'x' | 'y' | null; k: number; v: number } | null = null;

        fila.addEventListener('touchstart', (e) => {
            const p = e.touches[0];
            if (e.touches.length !== 1 || !p) return;
            toque = { x: p.clientX, y: p.clientY, t: performance.now(), eje: null, k: factor(fila), v: 0 };
        }, { passive: true });

        fila.addEventListener('touchmove', (e) => {
            const p = e.touches[0];
            if (!toque || !p) return;
            const dx = p.clientX - toque.x;
            const dy = p.clientY - toque.y;
            if (!toque.eje && Math.hypot(dx, dy) > UMBRAL) toque.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            if (toque.eje !== 'x' || !toque.k) return;
            e.preventDefault();
            const ahora = performance.now();
            const paso = -dx * toque.k;
            toque.v = paso / Math.max(1, ahora - toque.t);
            window.scrollBy(0, paso);
            toque.x = p.clientX;
            toque.y = p.clientY;
            toque.t = ahora;
        }, { passive: false });

        fila.addEventListener('touchend', () => {
            if (toque?.eje === 'x' && Math.abs(toque.v) > 0.05) window.scrollBy({ top: toque.v * 260, behavior: 'smooth' });
            toque = null;
        });

        fila.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            const k = factor(fila);
            if (!k) return;
            e.preventDefault();
            window.scrollBy(0, e.deltaX * k);
        }, { passive: false });
    });
}
