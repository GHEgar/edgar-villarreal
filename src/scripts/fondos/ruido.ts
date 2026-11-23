const atenuar = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mezclar = (a: number, b: number, t: number) => a + t * (b - a);

const gradiente = (h: number, x: number, y: number) => {
    const u = h & 4 ? y : x;
    const v = h & 4 ? x : y;
    return (h & 1 ? -u : u) + (h & 2 ? -2 * v : 2 * v);
};

export function crearRuido(azar: () => number = Math.random) {
    const base = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1));
        const t = base[i] ?? 0;
        base[i] = base[j] ?? 0;
        base[j] = t;
    }
    const p = new Uint8Array(512);
    for (let i = 0; i < 512; i++) p[i] = base[i & 255] ?? 0;
    const en = (i: number) => p[i] ?? 0;

    const ruido = (x: number, y: number) => {
        const fx = Math.floor(x);
        const fy = Math.floor(y);
        const X = fx & 255;
        const Y = fy & 255;
        const xf = x - fx;
        const yf = y - fy;
        const u = atenuar(xf);
        const v = atenuar(yf);
        const a = en(X) + Y;
        const b = en(X + 1) + Y;
        return mezclar(
            mezclar(gradiente(en(a), xf, yf), gradiente(en(b), xf - 1, yf), u),
            mezclar(gradiente(en(a + 1), xf, yf - 1), gradiente(en(b + 1), xf - 1, yf - 1), u),
            v
        );
    };
    return Object.assign(ruido, { tabla: p });
}
