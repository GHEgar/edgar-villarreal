import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const INTERES = [20.6035, -103.4185, 20.6765, -103.3845];
const CAJA = [20.597, -103.465, 20.683, -103.338];
const VECINDAD = [20.599, -103.432, 20.681, -103.371];
const MAYORES = /^(motorway|trunk|primary|secondary|tertiary)(_link)?$/;
const TOLERANCIA = 6;
const SERVIDOR = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter';
const CONSULTA = `[out:json][timeout:120];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link)$"](${CAJA.join(',')});way["highway"~"^(unclassified|residential|living_street|pedestrian)$"](${VECINDAD.join(',')}););out geom;`;

const leer = async (archivo) => {
    if (archivo) return JSON.parse(await readFile(archivo, 'utf8'));
    const r = await fetch(SERVIDOR, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'eavp-calles/1.0' },
        body: new URLSearchParams({ data: CONSULTA }),
    });
    if (!r.ok) throw new Error(`Overpass respondió ${r.status}`);
    return r.json();
};

const distancia = ([x, y], [ax, ay], [bx, by]) => {
    const dx = bx - ax;
    const dy = by - ay;
    const l = dx * dx + dy * dy;
    const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};

const simplificar = (pts) => {
    if (pts.length < 3) return pts;
    let max = 0;
    let k = 0;
    for (let i = 1; i < pts.length - 1; i++) {
        const d = distancia(pts[i], pts[0], pts[pts.length - 1]);
        if (d > max) {
            max = d;
            k = i;
        }
    }
    if (max <= TOLERANCIA) return [pts[0], pts[pts.length - 1]];
    return [...simplificar(pts.slice(0, k + 1)).slice(0, -1), ...simplificar(pts.slice(k))];
};

const datos = await leer(process.argv[2]);
const [sur, oeste, norte, este] = CAJA;
const kx = Math.cos(((sur + norte) / 2) * (Math.PI / 180)) * 111320;
const ky = 110540;
const ancho = Math.round((este - oeste) * kx);
const alto = Math.round((norte - sur) * ky);
const plano = ([lat, lon]) => [Math.round((lon - oeste) * kx), Math.round((norte - lat) * ky)];
const salida = { ancho, alto, interes: [...plano([INTERES[2], INTERES[1]]), ...plano([INTERES[0], INTERES[3]])], mayores: [], menores: [] };

for (const via of datos.elements) {
    if (!via.geometry?.length) continue;
    const pts = via.geometry.map((p) => [(p.lon - oeste) * kx, (norte - p.lat) * ky]);
    const planos = simplificar(pts).map(([x, y]) => [Math.round(x), Math.round(y)]);
    const delta = planos.flatMap(([x, y], i) => (i ? [x - planos[i - 1][0], y - planos[i - 1][1]] : [x, y]));
    (MAYORES.test(via.tags?.highway ?? '') ? salida.mayores : salida.menores).push(delta);
}

const destino = fileURLToPath(new URL('../src/data/calles.json', import.meta.url));
await writeFile(destino, JSON.stringify(salida));
console.warn('calles.json', salida.mayores.length, 'mayores', salida.menores.length, 'menores');
