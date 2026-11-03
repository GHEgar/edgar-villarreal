import { f1 } from './comun';
import type { DatosV } from './datos';

export const trafico = (u: string, d: DatosV) =>
    `<path d="${d.menor}" stroke-width="0.8" opacity="0.85" mask="url(#mv${u})"/>` +
    `<path d="${d.mayor}" stroke-width="1.7" opacity="0.85" mask="url(#ma${u})"/>` +
    `<g mask="url(#ma${u})">${d.trafico
        .map((p, k) => `<circle r="1.9" fill="var(--tono)" stroke="none"><animateMotion path="${p}" dur="${3 + (k % 3)}s" begin="${f1(k * 0.45)}s" repeatCount="indefinite"/></circle>`)
        .join('')}</g>`;
