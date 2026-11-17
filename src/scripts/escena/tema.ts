import { tr } from './idioma';

const guardar = (tema: 'light' | 'dark') => {
    try {
        window.localStorage.setItem('tema', tema);
        return true;
    } catch {
        return false;
    }
};

export function iniciarTema(campoApi: { leerPaleta: () => void } | undefined) {
    const raiz = document.documentElement;

    const temaActual = () => (raiz.dataset.theme === 'light' ? 'light' : 'dark');

    const etiqueta = () => tr(temaActual() === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');

    const aplicar = (tema: 'light' | 'dark') => {
        raiz.dataset.theme = tema;
        campoApi?.leerPaleta();
        document.dispatchEvent(new CustomEvent('escena:tema'));
    };

    const origenA = (): [number, number] => {
        const a = Array.from(document.querySelectorAll<HTMLElement>('#nombre .rumbo[data-letra="A"]')).find(
            (b) => b.getClientRects().length > 0
        );
        const r = a?.getBoundingClientRect();
        return r ? [r.left + r.width / 2, r.top + r.height / 2] : [window.innerWidth / 2, window.innerHeight / 2];
    };

    const alternar = () => {
        const siguiente = temaActual() === 'dark' ? 'light' : 'dark';
        guardar(siguiente);
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (quieto || !document.startViewTransition) {
            aplicar(siguiente);
            return;
        }
        const [x, y] = origenA();
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        raiz.style.setProperty('--tema-x', `${x}px`);
        raiz.style.setProperty('--tema-y', `${y}px`);
        raiz.style.setProperty('--tema-r', `${r}px`);
        raiz.classList.add(siguiente === 'light' ? 'a-claro' : 'a-oscuro');
        const transicion = document.startViewTransition(() => aplicar(siguiente));
        transicion.finished.finally(() => raiz.classList.remove('a-claro', 'a-oscuro'));
    };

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
