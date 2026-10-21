export const f1 = (n: number) => n.toFixed(1);

export const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const anim = (atributo: string, valores: string, dur: number, begin = 0) =>
    `<animate attributeName="${atributo}" values="${valores}" dur="${f1(dur)}s" begin="${f1(begin)}s" repeatCount="indefinite"/>`;

export const SEGMENTOS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
    [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];
