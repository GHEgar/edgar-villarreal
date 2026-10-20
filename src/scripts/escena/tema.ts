const guardar = (tema: 'light' | 'dark') => {
    try {
        window.localStorage.setItem('tema', tema);
        return true;
    } catch {
        return false;
    }
};

const leerGuardado = () => {
    try {
        const t = window.localStorage.getItem('tema');
        return t === 'dark' || t === 'light' ? t : null;
    } catch {
        return null;
    }
};

export function iniciarTema(campoApi: { leerPaleta: () => void } | undefined) {
    const raiz = document.documentElement;
    const prefiereClaro = window.matchMedia('(prefers-color-scheme: light)');

    const temaActual = () => (raiz.dataset.theme === 'light' ? 'light' : 'dark');

    const etiqueta = () => (temaActual() === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');

    const aplicar = (tema: 'light' | 'dark') => {
        raiz.dataset.theme = tema;
        campoApi?.leerPaleta();
        document.dispatchEvent(new CustomEvent('escena:tema'));
    };

    const origenE = (): [number, number] => {
        const e = Array.from(document.querySelectorAll<HTMLElement>('#nombre .rumbo[data-letra="E"]')).find(
            (b) => b.getClientRects().length > 0
        );
        const r = e?.getBoundingClientRect();
        return r ? [r.left + r.width / 2, r.top + r.height / 2] : [window.innerWidth / 2, window.innerHeight / 2];
    };

    const perillas = () =>
        Array.from(document.querySelectorAll<SVGGElement>('#nombre .letras .marca-e .perilla')).filter(
            (p) => p.getClientRects().length > 0
        );

    const fuera = { transform: 'translateX(-70px)', opacity: 0 };

    const alternar = () => {
        const siguiente = temaActual() === 'dark' ? 'light' : 'dark';
        guardar(siguiente);
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (quieto || !document.startViewTransition) {
            aplicar(siguiente);
            return;
        }
        const [x, y] = origenE();
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const destino = siguiente === 'light' ? 'translateX(0px)' : 'translateX(12.5px)';
        const ps = perillas();
        const salidas = ps.map((p) =>
            p.animate([{ transform: getComputedStyle(p).transform, opacity: 1 }, fuera], {
                duration: 380,
                easing: 'cubic-bezier(.55,0,.8,.2)',
                fill: 'forwards',
            })
        );
        Promise.allSettled(salidas.map((a) => a.finished)).then(() => {
            raiz.style.setProperty('--tema-x', `${x}px`);
            raiz.style.setProperty('--tema-y', `${y}px`);
            raiz.style.setProperty('--tema-r', `${r}px`);
            raiz.classList.add(siguiente === 'light' ? 'a-claro' : 'a-oscuro');
            const transicion = document.startViewTransition(() => {
                aplicar(siguiente);
                salidas.forEach((a) => a.cancel());
                ps.forEach((p) =>
                    p.animate([fuera, { transform: destino, opacity: 1 }], {
                        duration: 560,
                        delay: 300,
                        easing: 'cubic-bezier(.22,1,.36,1)',
                        fill: 'backwards',
                    })
                );
            });
            transicion.finished.finally(() => raiz.classList.remove('a-claro', 'a-oscuro'));
        });
    };

    prefiereClaro.addEventListener('change', () => {
        if (!leerGuardado()) aplicar(prefiereClaro.matches ? 'light' : 'dark');
    });

    window.addEventListener('keydown', (e) => {
        if (e.code !== 'KeyT' || !e.altKey || !e.shiftKey) return;
        if (e.ctrlKey || e.metaKey || e.repeat) return;
        e.preventDefault();
        const foco = e.target;
        if (foco instanceof HTMLElement && foco.closest('input, textarea, select, [contenteditable="true"]')) return;
        alternar();
    });

    return { alternar, etiqueta };
}
