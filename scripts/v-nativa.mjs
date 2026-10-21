import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const LADO = 1300;
const BRAZOS = [[22, 22, 50, 78], [78, 22, 50, 78]];
const f1 = (n) => Math.round(n * 10) / 10;

const distSeg = (px, py, [ax, ay, bx, by]) => {
    const dx = bx - ax;
    const dy = by - ay;
    const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
};
const distV = (x, y) => Math.min(...BRAZOS.map((b) => distSeg(x, y, b)));

const origen = fileURLToPath(new URL('../src/data/calles.json', import.meta.url));
const destino = fileURLToPath(new URL('../src/data/v-nativa.json', import.meta.url));
const datos = JSON.parse(await readFile(origen, 'utf8'));
const x0 = datos.ancho / 2 - LADO / 2 - 150;
const y0 = datos.alto / 2 - LADO / 2;

const decodificar = (delta) => {
    const pts = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < delta.length; i += 2) {
        x += delta[i];
        y += delta[i + 1];
        pts.push([f1(((x - x0) / LADO) * 70 + 15), f1(((y - y0) / LADO) * 70 + 15)]);
    }
    return pts;
};

const vias = (lista) => lista.map(decodificar).filter((p) => p.some(([x, y]) => x >= 10 && x <= 90 && y >= 10 && y <= 90));
const trazo = (p) => `M${p.map(([x, y]) => `${x} ${y}`).join('L')}`;
const mayores = vias(datos.mayores);
const menores = vias(datos.menores);
const puntos = [...mayores, ...menores].flat();

const celdas = [];
for (let j = 0; j < 10; j++) {
    for (let i = 0; i < 10; i++) {
        const x = 14 + i * 8.2 + (j % 2 ? 4.1 : 0);
        const y = 17 + j * 7.1;
        if (distV(x, y) >= 7.2) continue;
        const n = puntos.filter(([px, py]) => Math.hypot(px - x, py - y) < 4.6).length;
        celdas.push({ x: f1(x), y: f1(y), n, t: f1(x < 50 ? (y - 15) / 70 : 1 + (85 - y) / 70) });
    }
}
const max = Math.max(...celdas.map((c) => c.n), 1);

const salida = {
    mayor: mayores.map(trazo).join(''),
    menor: menores.map(trazo).join(''),
    trafico: mayores.filter((p) => p.length > 3 && p.some(([x, y]) => distV(x, y) < 5)).slice(0, 7).map(trazo),
    hex: celdas.map((c) => [c.x, c.y, Math.min(4, Math.floor((c.n / max) * 5)), c.t]),
};

await writeFile(destino, JSON.stringify(salida));
console.warn('v-nativa.json', salida.trafico.length, 'rutas', salida.hex.length, 'celdas');
