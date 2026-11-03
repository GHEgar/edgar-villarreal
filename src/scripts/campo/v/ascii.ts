import { anim, distV, f1 } from './comun';

const RAMPA = '.:-=+*#%@';

export const caracteres = () => {
    let semilla = 11;
    const azar = () => {
        semilla = (semilla * 16807) % 2147483647;
        return semilla / 2147483647;
    };
    let cuerpo = '';
    for (let y = 18; y <= 84; y += 6.5) {
        for (let x = 16; x <= 84; x += 4.6) {
            const d = distV(x, y - 2);
            if (d > 7.5) continue;
            const c = RAMPA[Math.min(RAMPA.length - 1, Math.floor((1 - d / 7.5) * RAMPA.length + azar() * 2))] ?? '.';
            const tono = azar() < 0.16;
            const parpadeo = azar() < 0.3 ? anim('opacity', '1;0.25;1', 1.2 + azar() * 1.8, azar() * 2) : '';
            cuerpo += `<text x="${f1(x)}" y="${f1(y)}"${tono ? ' fill="var(--tono)"' : ''}>${c}${parpadeo}</text>`;
        }
    }
    return `<g fill="currentColor" stroke="none" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="7.5" font-weight="700" text-anchor="middle">${cuerpo}</g>`;
};
