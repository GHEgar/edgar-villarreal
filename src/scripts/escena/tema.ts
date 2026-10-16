export function iniciarTema(campoApi: { leerPaleta: () => void } | undefined) {
  const raiz = document.documentElement;
  const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)');

  const temaActual = () => (raiz.dataset.theme === 'light' ? 'light' : 'dark');

  const alternarTema = () => {
    const siguiente = temaActual() === 'dark' ? 'light' : 'dark';
    raiz.dataset.theme = siguiente;
    try {
      window.localStorage.setItem('tema', siguiente);
    } catch {}
    campoApi?.leerPaleta();
  };

  prefiereOscuro.addEventListener('change', () => campoApi?.leerPaleta());

  window.addEventListener('keydown', (e) => {
    if (e.key !== 't' && e.key !== 'T') return;
    const foco = e.target;
    if (foco instanceof HTMLElement && foco.closest('input, textarea, select')) return;
    alternarTema();
  });
}
