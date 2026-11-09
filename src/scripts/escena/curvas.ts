export type Pintor = { pintar: (p: number, entrada: number) => void; medir?: () => void };

export const tramo = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const suave = (t: number) => t * t * (3 - 2 * t);
export const largo = (t: HTMLElement) => t.offsetHeight - (parseFloat(getComputedStyle(t).getPropertyValue('--reposo')) || 0) * (t.querySelector<HTMLElement>('.escenario')?.offsetHeight ?? 0);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rebote = (t: number) => (t <= 0 ? 0 : 1 + 2.6 * (t - 1) ** 3 + 1.6 * (t - 1) ** 2);
export const azar = (texto: string) => {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};
