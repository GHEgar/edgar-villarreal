export const V = 'M22 22L50 78M78 22L50 78';
export const CAJA = 'x="0" y="0" width="100" height="100"';

const BRAZOS: Array<[number, number, number, number]> = [
    [22, 22, 50, 78],
    [78, 22, 50, 78],
];

export const f1 = (n: number) => n.toFixed(1);

const distSeg = (px: number, py: number, [ax, ay, bx, by]: [number, number, number, number]) => {
    const dx = bx - ax;
    const dy = by - ay;
    const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
};

export const distV = (x: number, y: number) => Math.min(...BRAZOS.map((b) => distSeg(x, y, b)));

export const anim = (atributo: string, valores: string, dur: number, begin = 0, extra = '') =>
    `<animate attributeName="${atributo}" values="${valores}" dur="${f1(dur)}s" begin="${f1(begin)}s" repeatCount="indefinite"${extra}/>`;

export const hexagono = (x: number, y: number, r: number) =>
    `M${Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        return `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`;
    }).join('L')}Z`;

export const mascaras = (u: string) =>
    `<mask id="mv${u}" maskUnits="userSpaceOnUse" ${CAJA}><path d="${V}" stroke="white" stroke-width="11"/></mask>` +
    `<mask id="ma${u}" maskUnits="userSpaceOnUse" ${CAJA}><path d="${V}" stroke="white" stroke-width="21"/></mask>`;
