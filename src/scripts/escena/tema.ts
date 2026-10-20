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
    const boton = document.querySelector<HTMLButtonElement>('.tema');

    const temaActual = () => (raiz.dataset.theme === 'light' ? 'light' : 'dark');

    const rotular = () => {
        if (!boton) return;
        const claro = temaActual() === 'light';
        boton.setAttribute('aria-label', claro ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    };

    const aplicar = (tema: 'light' | 'dark') => {
        raiz.dataset.theme = tema;
        rotular();
        campoApi?.leerPaleta();
    };

    const alternarTema = () => {
        const siguiente = temaActual() === 'dark' ? 'light' : 'dark';
        guardar(siguiente);
        aplicar(siguiente);
    };

    prefiereClaro.addEventListener('change', () => {
        if (!leerGuardado()) aplicar(prefiereClaro.matches ? 'light' : 'dark');
    });

    boton?.addEventListener('click', alternarTema);
    rotular();

    window.addEventListener('keydown', (e) => {
        if (e.code !== 'KeyT' || !e.altKey || !e.shiftKey) return;
        if (e.ctrlKey || e.metaKey || e.repeat) return;
        e.preventDefault();
        const foco = e.target;
        if (foco instanceof HTMLElement && foco.closest('input, textarea, select, [contenteditable="true"]')) return;
        alternarTema();
    });
}
