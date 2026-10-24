import { proyectos } from '../proyectos';
import { AMPLIO, curva, MOVIL, radio, REGLA, REGLA_MOVIL, rotulo, type Lienzo, type Punto } from './cielo';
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
        libre[i] = vertical ? [l.x0 + r * (l.x1 - l.x0 - 60), t] : [t, l.y0 + r * (l.y1 - l.y0)];
    });
    const [eje, otro, cerca, minimo, desde, hasta] = vertical ? [1, 0, 14, 84, l.x0, l.x1 - 60] : [0, 1, 74, 24, l.y0, l.y1];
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

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function tramos(clave: (inicio: string) => string, inicio: number, paso: number) {
    const lista: Array<{ clave: string; desde: number; hasta: number }> = [];
    porFecha.forEach((i, k) => {
        const c = clave(proyectos[i]?.inicio ?? '');
        const ultimo = lista[lista.length - 1];
        if (ultimo?.clave === c) ultimo.hasta = k;
        else lista.push({ clave: c, desde: k, hasta: k });
    });
    return lista.map((t) => ({ ...t, a: inicio + t.desde * paso, b: inicio + (t.hasta + 1) * paso, mes: MESES[Number(t.clave.slice(5, 7)) - 1] ?? '' }));
}

function regla(l: Lienzo, vertical: boolean) {
    const paso = pasoDe(l, vertical);
    const inicio = vertical ? l.y0 : l.x0;
    const fin = vertical ? l.y1 : l.x1;
    const c = vertical ? REGLA_MOVIL : REGLA;
    const linea = (t: number, desde: number, hasta: number, clase: string) =>
        `<path class="${clase}" d="${vertical ? `M${f1(desde)} ${f1(t)}H${f1(hasta)}` : `M${f1(t)} ${f1(desde)}V${f1(hasta)}`}"/>`;
    const texto = (t: number, o: number, clase: string, ancla: string, valor: string) =>
        `<text x="${f1(vertical ? o : t)}" y="${f1(vertical ? t + 3 : o)}" text-anchor="${ancla}" class="${clase}">${valor}</text>`;
    const anios = tramos((f) => f.slice(0, 4), inicio, paso)
        .map((t, k) => {
            const largo = t.b - t.a;
            const valor = vertical || largo >= 34 ? t.clave : `’${t.clave.slice(2)}`;
            const corto = vertical && largo < 30 ? `’${t.clave.slice(2)}` : valor;
            return (k ? linea(t.a, vertical ? c - 30 : c - 9, vertical ? c + 9 : c + 30, 'corte') : '') +
                (vertical ? texto((t.a + t.b) / 2, c - 6, 'anio', 'end', corto) : texto((t.a + t.b) / 2, c + 30, 'anio', 'middle', valor));
        })
        .join('');
    const meses = tramos((f) => f.slice(0, 7), inicio, paso)
        .map((t, k) => {
            const largo = t.b - t.a;
            const valor = !vertical && largo >= 70 ? `${t.mes} ${t.clave.slice(0, 4)}` : largo >= (vertical ? 15 : 17) ? t.mes : '';
            return (k ? linea(t.a, c - 5, c + 5, 'corte menor') : '') +
                (valor ? (vertical ? texto((t.a + t.b) / 2, c + 7, 'mes', 'start', valor) : texto((t.a + t.b) / 2, c + 16, 'mes', 'middle', valor)) : '');
        })
        .join('');
    const marcas = porFecha.map((i, k) => linea(inicio + (k + 0.5) * paso, c - 4, c + 4, 'marca').replace('<path ', `<path data-i="${i}" `)).join('');
    const eje = vertical ? `<path class="eje" d="M${c} ${inicio}V${fin}"/>` : `<path class="eje" d="M${inicio} ${c}H${fin}"/>`;
    const nota = vertical ? '' : `<text x="${fin}" y="${c + 46}" text-anchor="end" class="nota">cada marca es un proyecto, por fecha de inicio</text>`;
    return `<g class="regla" aria-hidden="true">${eje}${meses}${anios}${marcas}${nota}</g>`;
}

function cielo(l: Lienzo, vertical: boolean, puntos: Punto[]) {
    const punto = (i: number): Punto => puntos[i] ?? l.centro;
    const enlaces = aristas
        .map(([a, b, s], k) => {
            const d = curva(punto(a), punto(b), l.centro);
            const viajero = vertical
                ? ''
                : `<circle class="viajero" data-a="${a}" data-b="${b}" r="1.8"><animateMotion path="${d}" dur="${f1(2.6 + (k % 4) * 0.5)}s" begin="${f1(k * 0.3)}s" repeatCount="indefinite"/></circle>`;
            return `<path class="arista" data-a="${a}" data-b="${b}" d="${d}" stroke-width="${f1(0.5 + s * 1.4)}"/>${viajero}`;
        })
        .join('');
    const nodos = proyectos
        .map((p, i) => {
            const producto = !p.iconoId;
            const [px, py] = punto(i);
            const r = rotulo([px, py], producto, null, l);
            const guia = vertical ? `M${f1(-radio(producto) - 3)} 0H${f1(REGLA_MOVIL + 6 - px)}` : `M0 ${f1(radio(producto) + 3)}V${f1(REGLA - 6 - py)}`;
            return `<g class="nodo${producto ? ' producto' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.nombre)}, ${p.inicio.slice(0, 4)}" transform="translate(${f1(px)} ${f1(py)})">` +
                (vertical ? '<circle r="16" class="toque"/>' : '') +
                (producto ? `<circle r="${radio(true) + 7}" class="halo"/>` : '') +
                `<path class="guia" d="${guia}"/><circle r="${radio(producto)}" class="cuerpo"/>` +
                `<text x="${r.x}" y="${r.y}" text-anchor="${r.ancla}" class="${producto ? 'etq-f' : 'etq-t'}">${esc(p.nombre)}</text></g>`;
        })
        .join('');
    return `${regla(l, vertical)}<g class="enlaces">${enlaces}</g>${nodos}`;
}

export const svgConstelacion = cielo(AMPLIO, false, libre);
export const svgConstelacionMovil = cielo(MOVIL, true, libreMovil);
