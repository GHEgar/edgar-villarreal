export const simbolo = (id: string, svg: string) => {
    const partes = svg.trim().match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/);
    const [, cabecera, cuerpo] = partes ?? [];
    if (cabecera === undefined || cuerpo === undefined) throw new Error(`Ícono inválido: ${id}`);
    const viewBox = cabecera.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
    const atributos = cabecera.replace(/\s(xmlns|viewBox|width|height|aria-hidden)="[^"]*"/g, '');
    return `<symbol id="${id}" viewBox="${viewBox}"><g${atributos}>${cuerpo}</g></symbol>`;
};
