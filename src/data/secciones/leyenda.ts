import { icono } from '../stack';
import { anim, f1 } from './comun';

const LINKEDIN =
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';
const SCILIT = '<g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10.4"/><circle cx="13" cy="13.2" r="8.2"/><circle cx="14" cy="14.4" r="5.8"/><circle cx="13.4" cy="13.6" r="2.6"/></g>';

export const marca = (nombre: string) => {
    if (nombre === 'LinkedIn') return `<path d="${LINKEDIN}" fill="currentColor"/>`;
    if (nombre === 'Scilit') return SCILIT;
    const ic = icono(nombre);
    return ic ? `<path d="${ic.path}" fill="currentColor"/>` : '';
};

const reproducible = () => {
    const celdas = Array.from({ length: 12 }, (_, k) => [6 + (k % 4) * 16, 6 + Math.floor(k / 4) * 14] as const);
    return '<path d="M4 4H72M4 18H72M4 32H72M4 46H72M4 4V46M20 4V46M36 4V46M52 4V46M68 4V46" class="reticula"/>' +
        celdas.map(([x, y], k) => `<rect x="${x}" y="${y}" width="12" height="10" class="tono" opacity="0">${anim('opacity', '0;1;0.15;0', 2.4, (k / 12) * 2.4)}</rect>`).join('');
};

const columna = (x: number, y: number, h: number) => `M${x - 7} ${f1(y - h)}L${x - 7} ${y}L${x} ${y + 4}L${x} ${f1(y + 4 - h)}ZM${x} ${f1(y + 4 - h)}L${x} ${y + 4}L${x + 7} ${y}L${x + 7} ${f1(y - h)}Z`;
const tapa = (x: number, y: number, h: number) => `M${x} ${f1(y - h - 4)}L${x + 7} ${f1(y - h)}L${x} ${f1(y - h + 4)}L${x - 7} ${f1(y - h)}Z`;

const datos = () =>
    [[18, 40, 10], [38, 44, 22], [58, 40, 14]]
        .map(([x = 0, y = 0, h = 0], k) => {
            const valores = (fn: typeof columna) => [h * 0.5, h * 1.3, h * 0.5].map((hh) => fn(x, y, hh)).join(';');
            return `<path d="${columna(x, y, h)}" class="cara">${anim('d', valores(columna), 1.8, k * 0.3)}</path>` +
                `<path d="${tapa(x, y, h)}" class="${k === 1 ? 'tono' : 'tapa'}">${anim('d', valores(tapa), 1.8, k * 0.3)}</path>`;
        })
        .join('');

const CAMINO = 'M4 40C20 40 22 14 40 14S60 30 72 22';
const simple = () =>
    `<path d="${CAMINO}" class="camino"/><path d="${CAMINO}" class="carril"/>` +
    `<circle r="3.2" class="tono"><animateMotion path="${CAMINO}" dur="3s" repeatCount="indefinite"/></circle>`;

export const simbolos = [reproducible(), datos(), simple()];
