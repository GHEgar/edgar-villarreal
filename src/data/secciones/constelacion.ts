import { proyectos } from '../proyectos';
import { AMPLIO, curva, MOVIL, radio, rotulo, type Lienzo, type Punto } from './cielo';
import { esc, f1 } from './comun';

export const ANCHO = AMPLIO.ancho;
export const ALTO = AMPLIO.alto;
export const MOVIL_ANCHO = MOVIL.ancho;
export const MOVIL_ALTO = MOVIL.alto;

const frecuencia = new Map<string, number>();
for (const p of proyectos) for (const t of new Set(p.tecnologias)) frecuencia.set(t, (frecuencia.get(t) ?? 0) + 1);
const peso = (t: string) => Math.log(proyectos.length / (frecuencia.get(t) ?? 1)) ** 2;
const norma = (a: string[]) => Math.sqrt([...new Set(a)].reduce((s, t) => s + peso(t), 0));

const afinidad = (a: string[], b: string[]) => {
    const B = new Set(b);
    const comun = [...new Set(a)].filter((t) => B.has(t)).reduce((s, t) => s + peso(t), 0);
    const n = norma(a) * norma(b);
    return n ? comun / n : 0;
};

const productos = proyectos.map((_, i) => i).filter((i) => !proyectos[i]?.iconoId);
const tec = (i: number) => proyectos[i]?.tecnologias ?? [];

const indice = new Map(proyectos.map((p, i) => [p.nombre, i]));
const vistas = new Set<string>();
export const aristas: Array<[number, number, number]> = productos.flatMap((j) =>
    (proyectos[j]?.usa ?? []).flatMap((nombre) => {
        const i = indice.get(nombre);
        const clave = [i, j].sort().join('-');
        if (i === undefined || vistas.has(clave)) return [];
        vistas.add(clave);
        return [[i, j, afinidad(tec(i), tec(j))] as [number, number, number]];
    })
);

export const vecinosDe = (i: number) => aristas.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a));

const porFecha = proyectos
    .map((_, i) => i)
    .sort((a, b) => (proyectos[a]?.inicio ?? '').localeCompare(proyectos[b]?.inicio ?? '') || (proyectos[a]?.nombre ?? '').localeCompare(proyectos[b]?.nombre ?? ''));

const azar = (t: string) => {
    let h = 2166136261;
    for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};

const pasoDe = (l: Lienzo, vertical: boolean) => ((vertical ? l.y1 - l.y0 : l.x1 - l.x0) / proyectos.length);

function disponer(l: Lienzo, vertical: boolean): Punto[] {
    const paso = pasoDe(l, vertical);
    const libre: Punto[] = [];
    porFecha.forEach((i, k) => {
        const t = (vertical ? l.y0 : l.x0) + (k + 0.5) * paso;
        const r = azar(proyectos[i]?.nombre ?? '');
        libre[i] = vertical ? [l.x0 + r * (l.x1 - l.x0 - 70), t] : [t, l.y0 + r * (l.y1 - l.y0)];
    });
    const [eje, otro, cerca, minimo, desde, hasta] = vertical ? [1, 0, 22, 104, l.x0, l.x1 - 70] : [0, 1, 74, 24, l.y0, l.y1];
    for (let vuelta = 0; vuelta < 120; vuelta++) {
        for (let a = 0; a < libre.length; a++) {
            for (let b = a + 1; b < libre.length; b++) {
                const pa = libre[a];
                const pb = libre[b];
                if (!pa || !pb || Math.abs(pa[eje] - pb[eje]) > cerca) continue;
                const d = pb[otro] - pa[otro];
                if (Math.abs(d) >= minimo) continue;
                const empuje = (minimo - Math.abs(d)) / 2;
                const signo = d >= 0 ? 1 : -1;
                pa[otro] = Math.min(hasta, Math.max(desde, pa[otro] - signo * empuje));
                pb[otro] = Math.min(hasta, Math.max(desde, pb[otro] + signo * empuje));
            }
        }
    }
    return libre;
}

export const libre = disponer(AMPLIO, false);
export const libreMovil = disponer(MOVIL, true);

const poligono = (lados: number, r: number, giro: number) =>
    `M${Array.from({ length: lados }, (_, k) => {
        const a = giro + (k * Math.PI * 2) / lados;
        return `${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`;
    }).join('L')}Z`;

const figura = (forma: 'grande' | 'mediano' | 'chico') =>
    forma === 'grande' ? poligono(6, 8.5, Math.PI / 6) : forma === 'mediano' ? poligono(4, 7.6, Math.PI / 4) : poligono(3, 5.6, -Math.PI / 2);

function cielo(l: Lienzo, vertical: boolean, puntos: Punto[]) {
    const punto = (i: number): Punto => puntos[i] ?? l.centro;
    const enlaces = aristas
        .map(([a, b, s]) => {
            const d = curva(punto(a), punto(b), l.centro);
            return `<path class="arista" data-a="${a}" data-b="${b}" d="${d}" pathLength="1" stroke-width="${f1(0.5 + s * 1.4)}"/>`;
        })
        .join('');
    const nodos = proyectos
        .map((p, i) => {
            const producto = !p.iconoId;
            const forma = !producto ? 'chico' : vecinosDe(i).length >= 4 ? 'grande' : 'mediano';
            const [px, py] = punto(i);
            const r = rotulo([px, py], producto, null, l);
            return `<g class="nodo${producto ? ' producto' : ''} ${forma}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${p.inicio.slice(0, 4)}" transform="translate(${f1(px)} ${f1(py)})">` +
                (vertical ? '<circle r="16" class="toque"/>' : '') +
                (forma === 'grande' ? `<path d="${poligono(6, radio(true) + 8, Math.PI / 6)}" class="halo"/>` : '') +
                `<path d="${figura(forma)}" class="cuerpo"/>` +
                `<text x="${r.x}" y="${r.y}" text-anchor="${r.ancla}" class="${producto ? 'etq-f' : 'etq-t'}">${esc(p.nombre)}</text></g>`;
        })
        .join('');
    return `<g class="enlaces">${enlaces}</g>${nodos}`;
}

export const svgConstelacion = cielo(AMPLIO, false, libre);
export const svgConstelacionMovil = cielo(MOVIL, true, libreMovil);
