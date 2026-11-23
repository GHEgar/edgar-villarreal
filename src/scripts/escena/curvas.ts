export type Pintor = { pintar: (p: number, entrada: number) => void; medir?: () => void; preparar?: () => void; avanceDe?: (i: number) => number };

export const tramo = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export const suave = (t: number) => t * t * (3 - 2 * t);
export const largo = (t: HTMLElement) => t.offsetHeight - (parseFloat(getComputedStyle(t).getPropertyValue('--reposo')) || 0) * (t.querySelector<HTMLElement>('.escenario')?.offsetHeight ?? 0);
export const iman = (t: number) => (t <= 0 ? 0 : t >= 0.8 ? 1 : (t / 0.8) ** 3);
export const golpe = (t: number) => (t <= 0.8 || t >= 1 ? 0 : Math.sin(((t - 0.8) / 0.2) * Math.PI));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const deslizar = (avance: number) => {
    const q = Math.min(1, Math.max(0, avance));
    return q < 0.5 ? -100 * suave(q * 2) : 100 * (1 - suave(q * 2 - 1));
};
export const azar = (texto: string) => {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};
