import { medioDe } from './medios';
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

const fichas: Array<{ repo: string; inicio: string; descripcion: string; tecnologias: string[]; demo?: boolean }> = [
    {
        repo: 'tesela',
        inicio: '2026-10-13',
        descripcion:
            'Set de íconos con identidad de mosaico: cinco trazos exactos, un detalle a cinco tonos, variantes y transiciones.',
        tecnologias: base,
    },
    {
        repo: 'rotulo',
        inicio: '2026-10-15',
        descripcion:
            'Tipografía monolínea generada desde esqueletos de rectas y arcos, con una variante de lectura para dislexia.',
        tecnologias: ['Python', 'Pytest', 'Ruff', 'PyPI', 'npm', 'GeoServer', 'GitHub Actions', 'Git'],
    },
    {
        repo: 'telar',
        inicio: '2026-10-13',
        descripcion:
            'Componentes React headless publicados por separado: calendario, archivos, diálogo, pestañas, tooltip, menú y combobox.',
        tecnologias: e2e,
    },
    {
        repo: 'biombo',
        inicio: '2026-10-08',
        descripcion: 'Gestor headless de paneles y ventanas para React.',
        tecnologias: e2e,
    },
    {
        repo: 'scroll-edges',
        inicio: '2026-10-09',
        descripcion: 'Detector headless de desborde de scroll para React.',
        tecnologias: e2e,
    },
    {
        repo: 'cartela',
        inicio: '2026-10-09',
        descripcion:
            'Exportación de mapas OpenLayers a PNG, PDF y video: hoja, leyendas, escala, retícula, minimapa, ruta y órbita.',
        tecnologias: [...e2e, 'OpenLayers'],
    },
    {
        repo: 'tamiz',
        inicio: '2026-10-09',
        descripcion: 'Tabla de atributos headless para capas WFS de GeoServer, con puente a OpenLayers.',
        tecnologias: [...e2e, 'OpenLayers', 'GeoServer'],
    },
    {
        repo: 'teodolito',
        inicio: '2026-10-09',
        descripcion: 'Herramientas headless de medición y dibujo para OpenLayers.',
        tecnologias: [...e2e, 'OpenLayers'],
    },
    {
        repo: 'zootropo',
        inicio: '2026-10-13',
        descripcion:
            'Reproductor temporal headless para capas WMS: secuencias por fecha, play y pausa, y reloj compartido para comparar.',
        tecnologias: [...e2e, 'OpenLayers', 'GeoServer'],
    },
    {
        repo: 'panal',
        inicio: '2026-10-13',
        descripcion: 'Hexbin headless sobre H3 para OpenLayers: agregación, resolución por zoom, clasificación y leyenda.',
        tecnologias: [...e2e, 'OpenLayers', 'H3'],
    },
    {
        repo: 'traza',
        inicio: '2026-10-13',
        descripcion:
            'Infografías de calles: póster de la traza, rosa de orientación, estadísticas de la red y nombres, desde OSM o GeoJSON.',
        tecnologias: ['TypeScript', 'Vite', 'Vitest', 'ESLint', 'OpenLayers', 'npm', 'GitHub Actions', 'Git'],
    },
    {
        repo: 'alzado',
        inicio: '2026-10-13',
        descripcion: 'Puente de cámara entre OpenLayers 2D y MapLibre 3D: centro, zoom, rumbo, pitch y terreno.',
        tecnologias: [...e2e, 'OpenLayers', 'MapLibre'],
    },
    {
        repo: 'alebrije',
        inicio: '2026-10-05',
        descripcion: 'Avatares low-poly headless para three.js: humanoide con esqueleto, animaciones y exportación glTF.',
        tecnologias: [...base, 'Three.js', 'MapLibre'],
    },
    {
        repo: 'tequio',
        inicio: '2026-10-19',
        descripcion:
            'Grafo vivo de participación: proyectos al centro, personas alrededor y enlaces tan gruesos como el trabajo, para TV y para imprimir.',
        tecnologias: e2e,
    },
    {
        repo: 'urdimbre',
        inicio: '2026-10-18',
        descripcion:
            'Núcleo headless de capas de mapa: cliente OGC, compositor de filtros CQL, catálogo de capas y reconciliador entre OpenLayers y MapLibre.',
        tecnologias: ['TypeScript', 'Vitest', 'ESLint', 'OpenLayers', 'MapLibre', 'GeoServer', 'npm', 'Git'],
        demo: false,
    },
    {
        repo: 'calco',
        inicio: '2026-10-13',
        descripcion: 'Genera y lee estilos SLD en ambos sentidos y traduce sus etiquetas a capas de MapLibre.',
        tecnologias: ['Python', 'Pytest', 'Ruff', 'PyPI', 'GeoServer', 'MapLibre', 'GitHub Actions', 'Git'],
        demo: false,
    },
    {
        repo: 'sacbe',
        inicio: '2026-10-13',
        descripcion: 'Imagen Docker mínima de GeoServer: WAR oficial, extensiones elegidas y sin privilegios de root.',
        tecnologias: ['Docker', 'GeoServer', 'Bash', 'GitHub Actions', 'Git'],
        demo: false,
    },
    {
        repo: 'eslint-config',
        inicio: '2026-10-13',
        descripcion: 'Configuración compartida de ESLint en formato flat, con presets para React y TypeScript.',
        tecnologias: ['JavaScript', 'ESLint', 'Vitest', 'npm', 'GitHub Actions', 'Git'],
        demo: false,
    },
    {
        repo: 'garita',
        inicio: '2026-10-13',
        descripcion:
            'Plugin de Claude Code que cuida los repos de contexto: bloquea el push, rechaza atribuciones de agentes y confirma cada commit.',
        tecnologias: ['JavaScript', 'Node.js', 'Bash', 'Git'],
        demo: false,
    },
];

export const librerias = fichas.map((f) => ({
    nombre: f.repo,
    descripcion: f.descripcion,
    tecnologias: f.tecnologias,
    inicio: f.inicio,
    medio: medioDe(f.repo),
    iconoId: `p-${f.repo}`,
    simbolo: simboloDe(f.repo),
    demo: f.demo === false ? undefined : `https://ghegar.github.io/${f.repo}/`,
    codigo: `https://github.com/GHEgar/${f.repo}`,
}));
