export interface DatosV {
    mayor: string;
    menor: string;
    trafico: string[];
    hex: Array<[number, number, number, number]>;
}

let promesa: Promise<DatosV> | null = null;

export const cargarDatos = () => {
    promesa ??= import('../../../data/v-nativa.json').then((m) => m.default as DatosV);
    return promesa;
};
