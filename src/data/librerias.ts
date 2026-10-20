import { simbolo } from './simbolo';

const iconos = import.meta.glob<string>('../assets/proyectos/*.svg', {
    query: '?raw',
    import: 'default',
    eager: true,
});

const simboloDe = (repo: string) =>
    simbolo(`p-${repo}`, iconos[`../assets/proyectos/${repo}.svg`] ?? '');

const base = ['TypeScript', 'React', 'Vite', 'Vitest', 'ESLint', 'npm', 'GitHub Actions', 'Git'];
const e2e = [...base, 'Playwright'];

const fichas = [
    {
        repo: 'tesela',
        descripcion:
            'Set de íconos con identidad de mosaico: cinco trazos exactos, un detalle a cinco tonos, variantes y transiciones.',
        tecnologias: base,
    },
    {
        repo: 'rotulo',
        descripcion:
            'Tipografía monolínea generada desde esqueletos de rectas y arcos, con una variante de lectura para dislexia.',
        tecnologias: ['Python', 'Pytest', 'Ruff', 'PyPI', 'npm', 'GeoServer', 'GitHub Actions', 'Git'],
    },
    {
        repo: 'telar',
        descripcion:
            'Componentes React headless publicados por separado: calendario, archivos, diálogo, pestañas, tooltip, menú y combobox.',
        tecnologias: e2e,
    },
    {
        repo: 'biombo',
        descripcion: 'Gestor headless de paneles y ventanas para React.',
        tecnologias: e2e,
    },
    {
        repo: 'scroll-edges',
        descripcion: 'Detector headless de desborde de scroll para React.',
        tecnologias: e2e,
    },
    {
        repo: 'cartela',
        descripcion:
            'Exportación de mapas OpenLayers a PNG, PDF y video: hoja, leyendas, escala, retícula, minimapa, ruta y órbita.',
        tecnologias: [...e2e, 'OpenLayers'],
    },
    {
        repo: 'tamiz',
        descripcion: 'Tabla de atributos headless para capas WFS de GeoServer, con puente a OpenLayers.',
        tecnologias: [...e2e, 'OpenLayers', 'GeoServer'],
    },
    {
        repo: 'teodolito',
        descripcion: 'Herramientas headless de medición y dibujo para OpenLayers.',
        tecnologias: [...e2e, 'OpenLayers'],
    },
    {
        repo: 'zootropo',
        descripcion:
            'Reproductor temporal headless para capas WMS: secuencias por fecha, play y pausa, y reloj compartido para comparar.',
        tecnologias: [...e2e, 'OpenLayers', 'GeoServer'],
    },
    {
        repo: 'panal',
        descripcion: 'Hexbin headless sobre H3 para OpenLayers: agregación, resolución por zoom, clasificación y leyenda.',
        tecnologias: [...e2e, 'OpenLayers', 'H3'],
    },
    {
        repo: 'traza',
        descripcion:
            'Infografías de calles: póster de la traza, rosa de orientación, estadísticas de la red y nombres, desde OSM o GeoJSON.',
        tecnologias: ['TypeScript', 'Vite', 'Vitest', 'ESLint', 'OpenLayers', 'npm', 'GitHub Actions', 'Git'],
    },
    {
        repo: 'alzado',
        descripcion: 'Puente de cámara entre OpenLayers 2D y MapLibre 3D: centro, zoom, rumbo, pitch y terreno.',
        tecnologias: [...e2e, 'OpenLayers', 'MapLibre'],
    },
    {
        repo: 'alebrije',
        descripcion: 'Avatares low-poly headless para three.js: humanoide con esqueleto, animaciones y exportación glTF.',
        tecnologias: [...base, 'Three.js', 'MapLibre'],
    },
];

export const librerias = fichas.map((f) => ({
    nombre: f.repo,
    descripcion: f.descripcion,
    tags: f.tecnologias.slice(0, 3),
    tecnologias: f.tecnologias,
    iconoId: `p-${f.repo}`,
    simbolo: simboloDe(f.repo),
    demo: `https://ghegar.github.io/${f.repo}/`,
    codigo: `https://github.com/GHEgar/${f.repo}`,
}));
