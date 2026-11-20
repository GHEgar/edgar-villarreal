const PROPIOS = ['biombo', 'scroll-edges', 'cartela', 'tamiz', 'teodolito', 'zootropo', 'tesela', 'telar', 'calco', 'panal', 'traza', 'garita', 'alebrije', 'vobo', 'tequio', 'rotulo', 'sacbe', 'urdimbre', 'tukun'];

const EXTERNOS: Record<string, string> = {
    Astro: 'https://astro.build',
    OpenStreetMap: 'https://www.openstreetmap.org',
    OSM: 'https://www.openstreetmap.org',
    GitHub: 'https://github.com/GHEgar',
    GeoServer: 'https://geoserver.org',
    PostgreSQL: 'https://www.postgresql.org',
    PostGIS: 'https://postgis.net',
    MapLibre: 'https://maplibre.org',
    OpenLayers: 'https://openlayers.org',
    React: 'https://react.dev',
    FastAPI: 'https://fastapi.tiangolo.com',
    Cloudflare: 'https://www.cloudflare.com',
    Nginx: 'https://nginx.org',
    'Three.js': 'https://threejs.org',
    'deck.gl': 'https://deck.gl',
    PMTiles: 'https://docs.protomaps.com/pmtiles/',
    DuckDB: 'https://duckdb.org',
    Rust: 'https://www.rust-lang.org',
    QGIS: 'https://qgis.org',
    H3: 'https://h3geo.org',
};

const destinos: Record<string, string> = {
    ...Object.fromEntries(PROPIOS.map((r) => [r, `https://github.com/GHEgar/${r}`])),
    ...EXTERNOS,
};

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const patron = new RegExp(`(?<![\\w-])(${Object.keys(destinos).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w-])`, 'gi');

export const enlazar = (texto: string, excluir = '') => {
    const usados = new Set<string>([excluir.toLowerCase()]);
    return escapar(texto).replace(patron, (m) => {
        const clave = Object.keys(destinos).find((k) => k.toLowerCase() === m.toLowerCase()) ?? m;
        const url = destinos[clave];
        if (!url || usados.has(url) || usados.has(clave.toLowerCase())) return m;
        usados.add(url);
        return `<a href="${url}" target="_blank" rel="noopener">${m}</a>`;
    });
};
