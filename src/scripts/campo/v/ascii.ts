import { anim, distV, f1 } from './comun';

const RAMPA = '.:-=+*#%@';

export const caracteres = () => {
    let semilla = 11;
    const azar = () => {
        semilla = (semilla * 16807) % 2147483647;
        return semilla / 2147483647;
    };
    let cuerpo = '';
    for (let y = 27; y <= 92; y += 15) {
        for (let x = 20; x <= 80; x += 12) {
            const d = distV(x, y - 7);
            if (d > 10) continue;
            const c = RAMPA[Math.min(RAMPA.length - 1, Math.floor((1 - d / 10) * RAMPA.length + 2 + azar() * 2))] ?? '.';
            const tono = azar() < 0.16;
            const parpadeo = azar() < 0.3 ? anim('opacity', '1;0.25;1', 1.2 + azar() * 1.8, azar() * 2) : '';
            cuerpo += `<text x="${f1(x)}" y="${f1(y)}"${tono ? ' fill="var(--tono)"' : ''}>${c}${parpadeo}</text>`;
        }
    }
    return `<g fill="currentColor" stroke="none" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="21" font-weight="800" text-anchor="middle">${cuerpo}</g>`;
};
