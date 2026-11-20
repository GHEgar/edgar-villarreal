const archivos = import.meta.glob<string>('../assets/medios/*', { query: '?url', import: 'default', eager: true });

export const slugDe = (nombre: string) =>
    nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');

export const medioDe = (nombre: string) =>
    Object.entries(archivos).find(([ruta]) => ruta.split('/').pop()?.replace(/\.[^.]+$/, '') === slugDe(nombre))?.[1];
