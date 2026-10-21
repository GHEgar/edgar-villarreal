import { trayectoria } from '../perfil';
import { proyectos } from '../proyectos';
import { anim, esc, f1 } from './comun';

export const ANCHO = 900;
export const ALTO = 400;
const HOY = 2026.8;

const anios = (periodo: string): [number, number] => {
    const [a = '', b] = periodo.split('—').map((s) => s.trim());
    if (b === undefined) return [Number(a), Number(a) + 1];
    return [Number(a), b === 'hoy' ? HOY : Number(b)];
};

const x = (a: number) => 70 + ((a - 2006) / (2027.4 - 2006)) * (ANCHO - 120);
const cota = (a: number) => 330 - Math.min(1, (a - 2006) / 21.4) ** 1.25 * 175 - Math.sin(a * 1.6) * 5 - Math.sin(a * 0.7) * 4;

export const hitos = trayectoria
    .map((t) => ({ ...t, rango: anios(t.periodo) }))
    .sort((a, b) => a.rango[0] - b.rango[0] || a.rol.localeCompare(b.rol));

let ruta = `M${f1(x(2006))} ${f1(cota(2006))}`;
for (let a = 2006.2; a <= 2027.4; a += 0.2) ruta += `L${f1(x(a))} ${f1(cota(a))}`;
const area = `${ruta}L${f1(x(2027.4))} 360L${f1(x(2006))} 360Z`;

let bandas = '';
let maestras = '';
for (let y = 150, k = 0; y < 360; y += 9, k++) {
    if (k % 5) bandas += `M40 ${y}H${ANCHO - 30}`;
    else maestras += `M40 ${y}H${ANCHO - 30}`;
}

const filas = [300, 250, 200, 112, 64];

const bandera = (h: (typeof hitos)[number], i: number) => {
    const a = h.rango[0];
    const px = x(a);
    const py = cota(a);
    const ly = Math.min(filas[i] ?? 64, py - 34);
    const derecha = px > ANCHO - 260;
    const tx = px + (derecha ? -16 : 16);
    const ancla = derecha ? 'end' : 'start';
    return `<g class="hito" data-i="${i}" tabindex="0" role="button" aria-label="${esc(h.rol)}, ${esc(h.periodo)}">` +
        `<path d="M${f1(px)} ${f1(py)}V${f1(ly - 2)}" class="asta"/>` +
        `<path class="bandera" d="M${f1(px)} ${f1(ly - 2)}l${derecha ? -12 : 12} 4l${derecha ? 12 : -12} 4Z"/>` +
        `<circle cx="${f1(px)}" cy="${f1(py)}" r="3" class="pie"/>` +
        `<text x="${f1(tx)}" y="${f1(ly + 4)}" text-anchor="${ancla}" class="etq">${esc(h.periodo).toUpperCase()}</text>` +
        `<text x="${f1(tx)}" y="${f1(ly + 19)}" text-anchor="${ancla}" class="etq-f">${esc(h.rol)}</text></g>`;
};

const ejeX = [2007, 2011, 2015, 2020, 2022, 2025, 2026]
    .map((a) => `<path d="M${f1(x(a))} 360v6" class="eje"/><text x="${f1(x(a))}" y="380" text-anchor="middle" class="etq">${a}</text>`)
    .join('');
const ejeY = [0, 5, 10, 15, 19]
    .map((n) => `<path d="M58 ${f1(cota(2007 + n))}h6" class="eje"/><text x="54" y="${f1(cota(2007 + n) + 3)}" text-anchor="end" class="etq">${n}</text>`)
    .join('');
const estela = [0, 0.18, 0.36, 0.54]
    .map((d, k) => `<circle r="${f1(3.6 - k * 0.7)}" class="caminante" opacity="${f1(1 - k * 0.22)}"><animateMotion path="${ruta}" dur="10s" begin="-${d}s" repeatCount="indefinite"/></circle>`)
    .join('');
const cimaY = cota(HOY) + 26;

const pila = new Map<string, number>();
const inicios = [...proyectos]
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .map((p) => {
        const [anio = 2026, mes = 1] = p.inicio.split('-').map(Number);
        const n = pila.get(p.inicio) ?? 0;
        pila.set(p.inicio, n + 1);
        const a = anio + (mes - 0.5) / 12;
        const px = Math.min(x(2027.2), x(a) + ((n % 3) - 1) * 7);
        const py = Math.min(352, cota(a) + 12 + Math.floor(n / 3) * 7);
        return `<circle cx="${f1(px)}" cy="${f1(py)}" r="2.6" class="inicio"><title>${esc(p.nombre)} · ${p.inicio}</title></circle>`;
    })
    .join('');

export const svgPerfil = `<defs><clipPath id="terreno"><path d="${area}"/></clipPath><clipPath id="cima-perfil"><rect x="0" y="0" width="${ANCHO}" height="${f1(cimaY)}"/></clipPath><filter id="suave-perfil" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.2"/></filter></defs>` +
    `<g clip-path="url(#terreno)"><path d="${bandas}" class="banda"/><path d="${maestras}" class="maestra"/>` +
    `<g clip-path="url(#cima-perfil)"><path d="${area}" class="cima" filter="url(#suave-perfil)">${anim('opacity', '0.45;0.25;0.45', 3.2)}</path></g></g>` +
    `<g class="inicios-perfil">${inicios}</g><path d="${ruta}" class="ruta"/><path d="M40 360H${ANCHO - 30}" class="eje"/>${ejeX}${ejeY}` +
    hitos.map(bandera).join('') + estela +
    `<text x="${f1(x(HOY))}" y="${f1(cota(HOY) - 14)}" text-anchor="middle" class="etq hoy">HOY</text>`;

export const duracion = (h: (typeof hitos)[number]) => {
    if (h.periodo.includes('hoy')) return 'en curso';
    const n = Math.round(h.rango[1] - h.rango[0]);
    return `${n} ${n === 1 ? 'año' : 'años'}`;
};

export const SENDERO_ANCHO = 250;
export const SENDERO_ALTO = 760;
const sy = (a: number) => SENDERO_ALTO - 40 - ((a - 2006) / 21) * (SENDERO_ALTO - 120);
const sx = (a: number) => {
    const t = Math.max(0, a - 2006) / 21;
    const deriva = 18 + t ** 1.35 * 96;
    const ondas = (Math.sin(t * 11 + 1.3) * 7 + Math.sin(t * 27 + 0.4) * 2.5) * (0.4 + t);
    const vuelta = Math.exp(-((t - 0.45) ** 2) / 0.0012) * 12 - Math.exp(-((t - 0.77) ** 2) / 0.0008) * 10;
    return deriva + ondas + vuelta;
};

let sendero = `M${f1(sx(2006))} ${f1(sy(2006))}`;
for (let a = 2006.2; a <= 2027; a += 0.2) sendero += `L${f1(sx(a))} ${f1(sy(a))}`;
let curvasSendero = '';
for (let y = 30; y < SENDERO_ALTO; y += 14) curvasSendero += `M0 ${y}H${SENDERO_ANCHO}`;

const corto = (t: string) => (t.length > 19 ? `${t.slice(0, 18)}…` : t);
const banderin = (h: (typeof hitos)[number], i: number) => {
    const px = sx(h.rango[0]);
    const py = sy(h.rango[0]);
    return `<g class="hito" data-i="${i}" tabindex="0" role="button" aria-label="${esc(h.rol)}, ${esc(h.periodo)}">` +
        `<path d="M${f1(px)} ${f1(py)}V${f1(py - 14)}" class="asta"/>` +
        `<path class="bandera" d="M${f1(px)} ${f1(py - 14)}l11 4-11 4Z"/>` +
        `<circle cx="${f1(px)}" cy="${f1(py)}" r="3.5" class="pie"/>` +
        `<text x="${f1(px + 15)}" y="${f1(py - 6)}" class="etq">${esc(h.periodo).toUpperCase()}</text>` +
        `<text x="${f1(px + 15)}" y="${f1(py + 8)}" class="etq-f">${esc(corto(h.rol))}</text></g>`;
};

export const svgSendero = `<path d="${curvasSendero}" class="banda"/><path d="${sendero}" class="ruta"/>` +
    hitos.map(banderin).join('') +
    `<circle r="4" class="caminante"><animateMotion path="${sendero}" dur="9s" repeatCount="indefinite"/></circle>` +
    `<text x="${f1(sx(HOY))}" y="${f1(sy(HOY) - 12)}" text-anchor="middle" class="etq hoy">HOY</text>`;
