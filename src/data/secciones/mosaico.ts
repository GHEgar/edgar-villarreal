import { proyectos } from '../proyectos';
import { icono, stack } from '../stack';

export const usos = (t: string) => proyectos.filter((p) => p.tecnologias.includes(t)).length;
export const total = proyectos.length;

const luz = (hex: string) => {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

const tamano = (u: number) => (u >= 12 ? 3 : u >= 6 ? 2 : 1);

export const teselas = stack.flatMap((g, grupo) =>
    [...g.items]
        .sort((a, b) => usos(b) - usos(a))
        .map((t, k) => {
            const ic = icono(t);
            const l = ic ? luz(ic.hex) : 0.5;
            return {
                t,
                grupo,
                nombreGrupo: g.grupo,
                primera: k === 0,
                u: usos(t),
                tam: tamano(usos(t)),
                path: ic?.path ?? null,
                color: ic ? `#${ic.hex}` : null,
                contraste: l < 0.25 ? 'oscuro' : l > 0.85 ? 'claro' : null,
                monograma: t.replace(/[^A-Za-z0-9]/g, '').slice(0, 3),
            };
        })
);

export const detalles = Object.fromEntries(
    teselas.map((m) => [m.t, { grupo: m.nombreGrupo, u: m.u, usan: proyectos.filter((p) => p.tecnologias.includes(m.t)).map((p) => p.nombre) }])
);
