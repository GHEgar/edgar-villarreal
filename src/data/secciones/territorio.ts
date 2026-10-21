import { proyectos } from '../proyectos';
import { stack } from '../stack';
import { anim, esc, f1, SEGMENTOS } from './comun';

export const ANCHO = 1100;
export const ALTO = 640;
export const MOVIL_ANCHO = 260;
export const MOVIL_ALTO = 470;

export const usos = (t: string) => proyectos.filter((p) => p.tecnologias.includes(t)).length;
const maxUso = Math.max(...stack.flatMap((g) => g.items.map(usos)), 1);

interface Cota {
    t: string;
    x: number;
    y: number;
    u: number;
}

interface Relieve {
    ancho: number;
    alto: number;
    celda: number;
    radio: [number, number];
    paso: number;
    escala: [number, number];
    peso: [number, number];
    sigma: number;
    niveles: number;
    base: number;
    cada: number;
    cima: number;
}

const disponer = (r: Relieve) => {
    const centros = stack.map((_, i): [number, number] => {
        const a = -Math.PI / 2 + (i / stack.length) * Math.PI * 2;
        return [r.ancho / 2 + Math.cos(a) * r.radio[0], r.alto / 2 + Math.sin(a) * r.radio[1]];
    });
    const cotas: Cota[] = stack.flatMap((g, gi) => {
        const [gx, gy] = centros[gi] ?? [0, 0];
        return g.items
            .filter((t) => usos(t) > 0)
            .sort((a, b) => usos(b) - usos(a))
            .map((t, k) => {
                const a = k * 2.399;
                const d = r.paso / 2.2 + Math.sqrt(k) * r.paso;
                return { t, x: gx + Math.cos(a) * d * r.escala[0], y: gy + Math.sin(a) * d * r.escala[1], u: usos(t) };
            });
    });
    return { centros, cotas };
};

const dibujar = (r: Relieve, centros: Array<[number, number]>, cotas: Cota[]) => {
    const C = r.celda;
    const nx = Math.ceil(r.ancho / C) + 1;
    const ny = Math.ceil(r.alto / C) + 1;
    const campo = new Float32Array(nx * ny);
    const region = new Int8Array(nx * ny);
    for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
            let v = 0;
            for (const p of cotas) {
                const d2 = (i * C - p.x) ** 2 + (j * C - p.y) ** 2;
                v += (r.peso[0] + (p.u / maxUso) * r.peso[1]) * Math.exp(-d2 / r.sigma);
            }
            campo[j * nx + i] = v;
            let m = 0;
            let md = Infinity;
            centros.forEach(([cx, cy], k) => {
                const d = (i * C - cx) ** 2 + (j * C - cy) ** 2;
                if (d < md) {
                    md = d;
                    m = k;
                }
            });
            region[j * nx + i] = m;
        }
    }
    const valor = (i: number, j: number) => campo[j * nx + i] ?? 0;
    const max = Math.max(...campo);
    const niveles = Array.from({ length: r.niveles }, (_, k) => r.base + (k * (max - r.base)) / r.niveles);
    const umbral = niveles[r.cima] ?? max;
    let menores = '';
    let maestras = '';
    let cima = '';
    let fronteras = '';
    for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
            const A = valor(i, j);
            const B = valor(i + 1, j);
            const E = valor(i + 1, j + 1);
            const D = valor(i, j + 1);
            const x = i * C;
            const y = j * C;
            if ((A + B + E + D) / 4 > umbral) cima += `M${x} ${y}h${C + 0.3}v${C + 0.3}h-${C + 0.3}Z`;
            niveles.forEach((lv, k) => {
                const codigo = (A > lv ? 8 : 0) | (B > lv ? 4 : 0) | (E > lv ? 2 : 0) | (D > lv ? 1 : 0);
                const punto = (e: number): [number, number] => {
                    if (e === 0) return [x + (C * (lv - A)) / (B - A), y];
                    if (e === 1) return [x + C, y + (C * (lv - B)) / (E - B)];
                    if (e === 2) return [x + (C * (lv - D)) / (E - D), y + C];
                    return [x, y + (C * (lv - A)) / (D - A)];
                };
                for (const [e1, e2] of SEGMENTOS[codigo] ?? []) {
                    const [ax, ay] = punto(e1);
                    const [bx, by] = punto(e2);
                    const seg = `M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}`;
                    if (k % r.cada === 0) maestras += seg;
                    else menores += seg;
                }
            });
            const reg = region[j * nx + i];
            if (region[j * nx + i + 1] !== reg) fronteras += `M${(i + 1) * C} ${j * C}v${C}`;
            if (region[(j + 1) * nx + i] !== reg) fronteras += `M${i * C} ${(j + 1) * C}h${C}`;
        }
    }
    return `<path d="${cima}" class="cima">${anim('opacity', '0.4;0.22;0.4', 3.4)}</path>` +
        `<path d="${menores}" class="menor">${anim('opacity', '0.3;0.5;0.3', 7)}</path>` +
        `<path d="${maestras}" class="maestra">${anim('opacity', '0.5;0.65;0.5', 9, 2)}</path>` +
        `<path d="${fronteras}" class="frontera">${anim('stroke-dashoffset', '0;-25', 8)}</path>`;
};

const alto = (u: number) => u / maxUso >= 0.45;

const amplio: Relieve = {
    ancho: ANCHO, alto: ALTO, celda: 8, radio: [370, 215], paso: 25, escala: [1.2, 0.8],
    peso: [0.4, 14], sigma: 1500, niveles: 12, base: 0.5, cada: 4, cima: 9,
};
const vertical: Relieve = {
    ancho: MOVIL_ANCHO, alto: MOVIL_ALTO, celda: 5, radio: [72, 178], paso: 11, escala: [0.9, 1.1],
    peso: [0.3, 10], sigma: 620, niveles: 12, base: 0.35, cada: 3, cima: 10,
};

const a = disponer(amplio);
export const cotas = a.cotas;
const latido = (u: number, k: number) => (alto(u) ? anim('r', '3.2;4.6;3.2', 2.6 + (k % 4) * 0.5, (k % 7) * 0.4) : '');
const marcas = a.cotas
    .map((p, k) => `<g class="cota" data-tec="${esc(p.t)}" data-u="${p.u}" tabindex="0"><circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${alto(p.u) ? 3.2 : 2}" class="${alto(p.u) ? 'alta' : ''}">${latido(p.u, k)}</circle>` +
        `<text x="${f1(p.x + 5)}" y="${f1(p.y - 4)}" class="etq-t${p.u / maxUso >= 0.2 ? '' : ' chica'}">${esc(p.t)}</text></g>`)
    .join('');

export const svgTerritorio = `<defs><filter id="suave-territorio" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2"/></filter>` +
    `<radialGradient id="luz-territorio"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>` +
    `<mask id="foco-territorio"><circle class="foco" r="170" fill="url(#luz-territorio)"/></mask></defs>` +
    dibujar(amplio, a.centros, a.cotas).replace('class="cima"', 'class="cima" filter="url(#suave-territorio)"') +
    stack.map((g, i) => `<text x="${f1(a.centros[i]?.[0] ?? 0)}" y="${f1((a.centros[i]?.[1] ?? 0) - 58)}" text-anchor="middle" class="region">${esc(g.grupo.toUpperCase())}</text>`).join('') +
    `<g class="luz" mask="url(#foco-territorio)"></g><circle class="pulso" r="5"/>` +
    marcas;

const v = disponer(vertical);
const nombresMovil = v.cotas
    .filter((p) => p.u > 0)
    .map((p) => `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="0.9" class="${alto(p.u) ? 'alta' : ''}"/><text x="${f1(p.x + 1.6)}" y="${f1(p.y - 1.2)}">${esc(p.t)} · ${p.u}</text>`)
    .join('');

export const svgTerritorioMovil = `<defs><clipPath id="lente-stack"><circle class="lente" r="52"/></clipPath></defs>` +
    `<g id="territorio-movil">${dibujar(vertical, v.centros, v.cotas)}` +
    stack.map((g, i) => `<text x="${f1(Math.min(MOVIL_ANCHO - 44, Math.max(44, v.centros[i]?.[0] ?? 0)))}" y="${f1((v.centros[i]?.[1] ?? 0) - 30)}" text-anchor="middle" class="region">${esc(g.grupo.toUpperCase())}</text>`).join('') +
    `</g><g class="lupa"><g clip-path="url(#lente-stack)"><rect width="${MOVIL_ANCHO}" height="${MOVIL_ALTO}" class="fondo-lente"/>` +
    `<g class="zoom"><g class="nombres">${nombresMovil}</g></g></g>` +
    `<circle class="aro" r="52"/><circle class="dedo" r="4"/></g>`;

export const total = proyectos.length;
