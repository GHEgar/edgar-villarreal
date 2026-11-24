const EN: Record<string, string> = {
    'Curvas de nivel': 'Contour lines',
    Viento: 'Wind',
    'Calles de Guadalajara': 'Guadalajara streets',
    Gris: 'Gray',
    Cobre: 'Copper',
    Jade: 'Jade',
    Fucsia: 'Fuchsia',
    Ámbar: 'Amber',
    Violeta: 'Violet',
    Turquesa: 'Turquoise',
    'Fondo fijo': 'Background pinned',
    'Fondo en rotación': 'Background rotating',
    Partículas: 'Particles',
    Copiado: 'Copied',
    Copiar: 'Copy',
    'Cambiar a tema oscuro': 'Switch to dark theme',
    'Cambiar a tema claro': 'Switch to light theme',
    'por explorar': 'to explore',
    Minimizar: 'Minimize',
    'Vas a salir a': 'You are leaving for',
    'Abrir en otra pestaña': 'Open in a new tab',
    'Abrir aquí': 'Open here',
    Cancelar: 'Cancel',
    Expandir: 'Expand',
};

export const lang = () => document.documentElement.lang || 'es-MX';

export const enIngles = () => lang().startsWith('en');

export const tr = (texto: string) => (enIngles() ? (EN[texto] ?? texto) : texto);

export const contribuciones = (n: number) =>
    enIngles() ? `${n} contribution${n === 1 ? '' : 's'}` : `${n} contribuci${n === 1 ? 'ón' : 'ones'}`;
