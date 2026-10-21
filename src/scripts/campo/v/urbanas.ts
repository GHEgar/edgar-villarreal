import { anim, f1, hexagono } from './comun';
import type { DatosV } from './datos';

const OPACIDAD = [0.18, 0.34, 0.52, 0.74, 1];

const columna = (x: number, y: number, h: number) => {
    const r = 3.4;
    const w = r * 0.866;
    const p = (pts: Array<[number, number]>) => `M${pts.map(([px, py]) => `${f1(px)} ${f1(py)}`).join('L')}Z`;
    return {
        izq: p([[x - w, y + r / 2 - h], [x - w, y + r / 2], [x, y + r], [x, y + r - h]]),
        der: p([[x, y + r - h], [x, y + r], [x + w, y + r / 2], [x + w, y + r / 2 - h]]),
        tapa: hexagono(x, y - h, r),
    };
};

export const ecualizador = (d: DatosV) =>
    d.hex
        .map(([x, y, clase, t], k) => ({ x, y, clase, t, k }))
        .sort((a, b) => a.y - b.y)
        .map(({ x, y, clase, t }) => {
            const h = 1 + clase * 1.6;
            const alturas = [h * 0.35, h * 1.35, h * 0.35];
            const cara = (nombre: 'izq' | 'der' | 'tapa') =>
                anim('d', alturas.map((a) => columna(x, y, a)[nombre]).join(';'), 1.6, t * 1.6);
            const g = columna(x, y, h);
            const tapa = clase >= 2
                ? `<path d="${g.tapa}" fill="var(--tono)" stroke="none" opacity="${f1(0.35 + clase * 0.16)}">${cara('tapa')}</path>`
                : `<path d="${g.tapa}" fill="currentColor" stroke="none" opacity="${f1(0.55 + (OPACIDAD[clase] ?? 0.2) * 0.4)}">${cara('tapa')}</path>`;
            return `<path d="${g.izq}" fill="currentColor" stroke="none" opacity="0.42">${cara('izq')}</path>` +
                `<path d="${g.der}" fill="currentColor" stroke="none" opacity="0.22">${cara('der')}</path>` + tapa;
        })
        .join('');

export const trafico = (u: string, d: DatosV) =>
    `<path d="${d.menor}" stroke-width="0.8" opacity="0.85" mask="url(#mv${u})"/>` +
    `<path d="${d.mayor}" stroke-width="1.7" opacity="0.85" mask="url(#ma${u})"/>` +
    `<g mask="url(#ma${u})">${d.trafico
        .map((p, k) => `<circle r="1.9" fill="var(--tono)" stroke="none"><animateMotion path="${p}" dur="${3 + (k % 3)}s" begin="${f1(k * 0.45)}s" repeatCount="indefinite"/></circle>`)
        .join('')}</g>`;

export const coordenadas = (u: string) => {
    let d = '';
    for (let k = 15; k <= 85; k += 3.5) d += `M${k} 10V90M10 ${k}H90`;
    return `<path d="${d}" stroke-width="0.6" opacity="0.55" mask="url(#mv${u})"/>` +
        `<path d="M10 50H90M50 10V90" stroke-width="1.1" mask="url(#ma${u})"/>` +
        `<path d="M15 64H85M43 15V85" stroke="var(--tono)" stroke-width="0.9" stroke-dasharray="2 2" mask="url(#ma${u})"/>` +
        `<circle cx="43" cy="64" r="2.4" fill="var(--tono)" stroke="none"/>` +
        `<circle cx="43" cy="64" r="3" stroke="var(--tono)" stroke-width="1">${anim('r', '3;10;3', 1.8)}${anim('opacity', '1;0;1', 1.8)}</circle>`;
};
