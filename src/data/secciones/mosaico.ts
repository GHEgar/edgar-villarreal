import { proyectos } from '../proyectos';
import { cube, renderIcon } from 'tesela';
import { herramientas, icono, POLO, stack } from '../stack';

const TRAZOS = { cube };

export const usos = (t: string) => proyectos.filter((p) => p.tecnologias.includes(t)).length;
export const total = proyectos.length;

const luz = (hex: string) => {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

const tamano = (u: number) => (u >= 12 ? 3 : u >= 6 ? 2 : 1);

const ordenadas = stack.flatMap((g, grupo) =>
    [...g.items]
        .sort((a, b) => usos(b) - usos(a))
        .map((t, k) => {
            const ic = icono(t);
            const l = ic ? luz(ic.hex) : 0.5;
            return {
                t,
                grupo,
                nombreGrupo: g.grupo,
                ia: g.grupo === 'IA',
                tipo: herramientas[t]?.tipo ?? null,
                polo: t === POLO,
                trazo: herramientas[t]?.trazo ? renderIcon(TRAZOS[herramientas[t].trazo], { size: 24, stroke: 1.75 }) : null,
                logo: herramientas[t]?.logo ?? null,
                logoOscuro: herramientas[t]?.oscuro ?? null,
                invertir: herramientas[t]?.invertir ?? false,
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

const sueltas = ordenadas.filter((m) => m.ia && !m.polo);
const polo = ordenadas.filter((m) => m.polo);
const resto = ordenadas.filter((m) => !m.ia);
resto.splice(Math.round(resto.length * 0.55), 0, ...polo);
export const teselas = [...resto];
sueltas.forEach((m, k) => teselas.splice(Math.round(((k + 0.6) / (sueltas.length + 0.4)) * resto.length * 0.92) + k, 0, m));

export const detalles = Object.fromEntries(
    teselas.map((m) => [m.t, { grupo: m.tipo ? `${m.nombreGrupo} · ${m.tipo}` : m.nombreGrupo, u: m.u, usan: proyectos.filter((p) => p.tecnologias.includes(m.t)).map((p) => p.nombre) }])
);
