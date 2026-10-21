import { anim, f1 } from './comun';

const SEGS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
    [], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], [],
];
const N = 46;
const C = 2;

const tabla = Array.from({ length: 256 }, (_, i) => (((i * 167 + 13) * 2654435761) % 1000) / 1000);
const hash = (x: number, y: number) => tabla[((x * 73856093) ^ (y * 19349663)) & 255] ?? 0;
const suave = (t: number) => t * t * (3 - 2 * t);
const ruido = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = suave(x - xi);
    const fy = suave(y - yi);
    const a = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * fx;
    const b = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * fx;
    return a + (b - a) * fy;
};
const campo = (i: number, j: number) => ruido(i * 0.11, j * 0.11) + 0.5 * ruido(i * 0.27 + 9, j * 0.27);

const recorrer = (nivel: number, emitir: (seg: string) => void) => {
    for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
            const A = campo(i, j);
            const B = campo(i + 1, j);
            const D = campo(i, j + 1);
            const E = campo(i + 1, j + 1);
            const x = 4 + i * C;
            const y = 4 + j * C;
            const codigo = (A > nivel ? 8 : 0) | (B > nivel ? 4 : 0) | (E > nivel ? 2 : 0) | (D > nivel ? 1 : 0);
            const punto = (e: number): [number, number] => {
                if (e === 0) return [x + (C * (nivel - A)) / (B - A), y];
                if (e === 1) return [x + C, y + (C * (nivel - B)) / (E - B)];
                if (e === 2) return [x + (C * (nivel - D)) / (E - D), y + C];
                return [x, y + (C * (nivel - A)) / (D - A)];
            };
            for (const [e1, e2] of SEGS[codigo] ?? []) {
                const [ax, ay] = punto(e1);
                const [bx, by] = punto(e2);
                emitir(`M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}`);
            }
        }
    }
};

let memo: { menores: string; maestras: string; relleno: string; borde: string } | null = null;

const calcular = (dentro: (x: number, y: number) => boolean) => {
    if (memo) return memo;
    const r = { menores: '', maestras: '', relleno: '', borde: '' };
    Array.from({ length: 11 }, (_, k) => 0.3 + k * 0.1).forEach((nivel, k) => {
        recorrer(nivel, (seg) => {
            if (k % 5 === 0) r.maestras += seg;
            else r.menores += seg;
        });
    });
    const valores: number[] = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) if (dentro(4 + i * C, 4 + j * C)) valores.push(campo(i, j));
    valores.sort((a, b) => a - b);
    const umbral = valores[Math.floor(valores.length * 0.85)] ?? 1;
    for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
            const media = (campo(i, j) + campo(i + 1, j) + campo(i, j + 1) + campo(i + 1, j + 1)) / 4;
            if (media > umbral) r.relleno += `M${4 + i * C} ${4 + j * C}h2.05v2.05h-2.05Z`;
        }
    }
    recorrer(umbral, (seg) => {
        r.borde += seg;
    });
    memo = r;
    return r;
};

export const cimas = (u: string, dentro: (x: number, y: number) => boolean) => {
    const r = calcular(dentro);
    return `<filter id="sv${u}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.7"/></filter>` +
        `<path d="${r.relleno}" fill="var(--tono)" stroke="none" opacity="0.55" filter="url(#sv${u})" mask="url(#mv${u})"/>` +
        `<path d="${r.menores}" stroke-width="0.7" mask="url(#mv${u})"/><path d="${r.maestras}" stroke-width="1.5" mask="url(#ma${u})"/>` +
        `<path d="${r.borde}" stroke="var(--tono)" stroke-width="1.4" mask="url(#mv${u})">${anim('opacity', '1;0.6;1', 3.2)}</path>`;
};
