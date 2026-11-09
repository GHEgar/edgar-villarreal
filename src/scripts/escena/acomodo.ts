const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function iniciarAcomodo(mosaico: HTMLElement) {
    const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let toma: { el: HTMLElement; x: number; y: number; dx: number; dy: number; id: number } | null = null;
    let arrastrando = false;
    let debajo: HTMLElement | null = null;
    let traslado: [number, number] = [0, 0];

    const recolocar = (el: HTMLElement, x: number, y: number) => {
        if (!toma) return;
        const caja = mosaico.getBoundingClientRect();
        traslado = [x - caja.left - toma.dx - el.offsetLeft, y - caja.top - toma.dy - el.offsetTop];
        el.style.translate = `${traslado[0].toFixed(1)}px ${traslado[1].toFixed(1)}px`;
    };

    const mover = (el: HTMLElement, destino: HTMLElement) => {
        const teselas = Array.from(mosaico.children) as HTMLElement[];
        const antes = new Map(teselas.map((t) => [t, t.getBoundingClientRect()]));
        if (el.style.gridColumn) {
            if (['t1', 't2', 't3'].find((c) => el.classList.contains(c)) !== ['t1', 't2', 't3'].find((c) => destino.classList.contains(c))) return;
            [el.style.gridColumn, destino.style.gridColumn] = [destino.style.gridColumn, el.style.gridColumn];
            [el.style.gridRow, destino.style.gridRow] = [destino.style.gridRow, el.style.gridRow];
        } else if (teselas.indexOf(el) < teselas.indexOf(destino)) destino.after(el);
        else destino.before(el);
        if (quieto()) return;
        teselas.forEach((t) => {
            const a = antes.get(t);
            if (t === el || !a) return;
            const b = t.getBoundingClientRect();
            const [dx, dy] = [a.left - b.left, a.top - b.top];
            if (dx || dy) t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 280, easing: SUAVE });
        });
    };

    mosaico.addEventListener('pointerdown', (e) => {
        const el = (e.target as Element | null)?.closest<HTMLElement>('.tesela');
        if (!el || e.pointerType === 'touch' || e.button !== 0) return;
        const r = el.getBoundingClientRect();
        toma = { el, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
    });

    mosaico.addEventListener('pointermove', (e) => {
        if (!toma || e.pointerId !== toma.id) return;
        const { el } = toma;
        if (!arrastrando) {
            if (Math.hypot(e.clientX - toma.x, e.clientY - toma.y) < 5) return;
            arrastrando = true;
            el.setPointerCapture(e.pointerId);
            el.classList.add('arrastrada');
            mosaico.classList.add('acomodando');
        }
        const otra = document
            .elementsFromPoint(e.clientX, e.clientY)
            .map((x) => x.closest<HTMLElement>('.tesela'))
            .find((x) => x && x !== el);
        if (otra && otra !== el && otra !== debajo && mosaico.contains(otra)) mover(el, otra);
        debajo = otra ?? null;
        recolocar(el, e.clientX, e.clientY);
    });

    const soltar = () => {
        if (!toma) return;
        const { el } = toma;
        toma = null;
        debajo = null;
        if (!arrastrando) return;
        el.classList.remove('arrastrada');
        mosaico.classList.remove('acomodando');
        el.style.translate = '';
        if (!quieto()) el.animate([{ translate: `${traslado[0]}px ${traslado[1]}px` }, { translate: '0px 0px' }], { duration: 320, easing: SUAVE });
        window.setTimeout(() => (arrastrando = false));
        mosaico.dispatchEvent(new CustomEvent('mosaico:acomodado'));
    };
    mosaico.addEventListener('pointerup', soltar);
    mosaico.addEventListener('pointercancel', soltar);
    mosaico.addEventListener('click', (e) => {
        if (arrastrando) e.stopPropagation();
    }, true);
}
