import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const USUARIO = 'GHEgar';

const r = await fetch(`https://github.com/users/${USUARIO}/contributions`, { headers: { 'user-agent': 'Mozilla/5.0 eavp-github/1.0' } });
if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
const html = await r.text();

const cuentas = new Map();
for (const [, id, texto] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    const n = /^(\d[\d,]*) contribution/.exec(texto.trim());
    cuentas.set(id, n ? Number(n[1].replaceAll(',', '')) : 0);
}
const dias = [...html.matchAll(/<td[^>]*\bdata-date="([\d-]+)"[^>]*>/g)]
    .map(([celda, fecha]) => ({
        fecha,
        nivel: Number(/data-level="(\d)"/.exec(celda)?.[1] ?? 0),
        cuenta: cuentas.get(/\bid="([^"]+)"/.exec(celda)?.[1] ?? '') ?? 0,
    }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
if (!dias.length) throw new Error('No se encontró el calendario de contribuciones');

const salida = {
    usuario: USUARIO,
    inicio: dias[0].fecha,
    total: dias.reduce((s, d) => s + d.cuenta, 0),
    dias: dias.map((d) => [d.nivel, d.cuenta]),
};
await writeFile(fileURLToPath(new URL('../src/data/github.json', import.meta.url)), JSON.stringify(salida));
console.warn('github.json', salida.dias.length, 'días', salida.total, 'contribuciones');
