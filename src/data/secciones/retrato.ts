import { perfil } from '../perfil';
import { f1 } from './comun';

export const RETRATO_ANCHO = 880;
export const RETRATO_ALTO = 236;

const C = 10;
const COLS = 30;
const FILAS = 22;
const ox = RETRATO_ANCHO / 2 - (COLS * C) / 2;
const oy = 8;

const hoy = new Date().getFullYear();
export const informatica = hoy - perfil.desde.informatica;
export const programando = hoy - perfil.desde.programando;

const dentro = (c: number, f: number) => {
    const x = c - COLS / 2 + 0.5;
    const cabeza = (x * x) / 26 + (f - 6.5) ** 2 / 34 < 1;
    const cuello = Math.abs(x) < 2.6 && f > 11 && f < 14.5;
    const hombros = f >= 14 && (x * x) / 150 + (f - 23) ** 2 / 90 < 1;
    return cabeza || cuello || hombros;
};

let semilla = 3;
const azar = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;

const celdas: Array<[number, number]> = [];
for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) if (dentro(c, f)) celdas.push([c, f]);

const anios: number[] = [];
for (let k = 0; anios.length < Math.min(informatica, celdas.length); k++) {
    const i = Math.floor((((k * 0.6180339887 + 0.31) % 1) * celdas.length));
    if (!anios.includes(i)) anios.push(i);
}
const desdeProgramando = anios.length - programando;

const teselas = celdas
    .map(([c, f], i) => {
        const k = anios.indexOf(i);
        const clase = k < 0 ? '' : k >= desdeProgramando ? ' anio prog' : ' anio';
        const estilo = `--dx: ${f1((azar() - 0.5) * 900)}; --dy: ${f1((azar() - 0.5) * 500)}; --giro: ${f1((azar() - 0.5) * 540)}; --d: ${Math.round(200 + f * 40 + azar() * 500)}` +
            (k < 0 ? '' : `; --k: ${k}`);
        return `<rect class="tesela-r${clase}" x="${ox + c * C}" y="${oy + f * C}" width="${C - 2}" height="${C - 2}" rx="2" style="${estilo}"/>`;
    })
    .join('');

const cifra = (x: number, y: number, ancla: string, valor: number, rotulo: string, clase: string) =>
    `<g class="cifra-r ${clase}"><text x="${x}" y="${y}" text-anchor="${ancla}" class="num">${valor}</text>` +
    `<text x="${x}" y="${y + 24}" text-anchor="${ancla}" class="rot">${rotulo}</text></g>`;

export const svgRetrato = teselas +
    cifra(ox - 70, 110, 'end', informatica, 'AÑOS EN INFORMÁTICA', 'izq') +
    cifra(ox + COLS * C + 70, 170, 'start', programando, 'AÑOS PROGRAMANDO', 'der');
