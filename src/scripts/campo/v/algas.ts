import { anim, f1 } from './comun';

const hebra = (bx: number, by: number, tx: number, ty: number, fase: number, amp: number) => (t: number) => {
    const dx = tx - bx;
    const dy = ty - by;
    const l = Math.hypot(dx, dy);
    const nx = -dy / l;
    const ny = dx / l;
    let d = '';
    for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        const off = amp * q * Math.sin(2 * Math.PI * (q * 0.85 - t) + fase);
        d += `${i ? 'L' : 'M'}${f1(bx + dx * q + nx * off)} ${f1(by + dy * q + ny * off)}`;
    }
    return d;
};

export const algasSueltas = () => {
    const desplazamientos = [-5, 0, 5];
    const largos = [1, 0.8, 0.62];
    return [22, 78]
        .map((tx, b) =>
            desplazamientos
                .map((o, k) => {
                    const f = largos[k] ?? 1;
                    const gen = hebra(50 + o * 0.15, 78, 50 + (tx + o - 50) * f, 78 - 56 * f, k * 1.7 + b * 2.3, 3.2 + k * 0.4);
                    const cuadros = Array.from({ length: 9 }, (_, n) => gen(n / 8));
                    return `<path d="${cuadros[0] ?? ''}" stroke-width="3.6">${anim('d', cuadros.join(';'), 2.8 + k * 0.45 + b * 0.3)}</path>`;
                })
                .join('')
        )
        .join('');
};
