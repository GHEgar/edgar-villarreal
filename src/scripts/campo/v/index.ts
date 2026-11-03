import type { IdFondo } from '../../fondos/tipos';
import { algasSueltas } from './algas';
import { caracteres } from './ascii';
import { distV, mascaras, V } from './comun';
import { cargarDatos, type DatosV } from './datos';
import { cimas } from './relieve';
import { trafico } from './urbanas';

const conDatos: Partial<Record<IdFondo, (u: string, d: DatosV) => string>> = {
    calles: trafico,
};

const sinDatos: Partial<Record<IdFondo, (u: string) => string>> = {
    relieve: (u) => cimas(u, (x, y) => distV(x, y) < 5.5),
    viento: () => algasSueltas(),
    ascii: () => caracteres(),
};

const quieta = (svg: string) => svg.replace(/<animate(Motion)?\b[^>]*\/>/g, '');

export async function dibujarV(id: IdFondo, u: string, animada: boolean): Promise<string> {
    const simple = sinDatos[id];
    let cuerpo = simple ? simple(u) : '';
    const conD = conDatos[id];
    if (conD) cuerpo = conD(u, await cargarDatos());
    if (!cuerpo) cuerpo = `<path d="${V}"/>`;
    const svg = `<defs>${mascaras(u)}</defs>${cuerpo}`;
    return animada ? svg : quieta(svg);
}
