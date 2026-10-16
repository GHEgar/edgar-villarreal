export const simbolo = (id: string, svg: string) => {
  const partes = svg.trim().match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/);
  if (!partes) throw new Error(`Ícono inválido: ${id}`);
  const viewBox = partes[1]!.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  const atributos = partes[1]!.replace(/\s(xmlns|viewBox|width|height|aria-hidden)="[^"]*"/g, '');
  return `<symbol id="${id}" viewBox="${viewBox}"><g${atributos}>${partes[2]}</g></symbol>`;
};
