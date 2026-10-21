const archivos = import.meta.glob<string>('../assets/medios/*', { query: '?url', import: 'default', eager: true });

export const medioDe = (slug: string) =>
    Object.entries(archivos).find(([ruta]) => ruta.split('/').pop()?.replace(/\.[^.]+$/, '') === slug)?.[1];
