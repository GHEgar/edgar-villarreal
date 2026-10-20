import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const publico = join(raiz, 'public');
const fuente = await readFile(join(publico, 'favicon.svg'));

const CLARO = { r: 251, g: 251, b: 252, alpha: 1 };
const TRANSPARENTE = { r: 0, g: 0, b: 0, alpha: 0 };

async function marca(lado) {
    return sharp(fuente, { density: 1024 })
        .resize(lado, lado, { fit: 'contain', background: TRANSPARENTE })
        .png()
        .toBuffer();
}

async function conFondo(lado, fondo, ocupacion) {
    const interior = Math.round(lado * ocupacion);
    const pieza = await marca(interior);
    const margen = Math.round((lado - interior) / 2);
    return sharp({ create: { width: lado, height: lado, channels: 4, background: fondo } })
        .composite([{ input: pieza, top: margen, left: margen }])
        .png()
        .toBuffer();
}

function empaquetarIco(piezas) {
    const cabecera = Buffer.alloc(6);
    cabecera.writeUInt16LE(0, 0);
    cabecera.writeUInt16LE(1, 2);
    cabecera.writeUInt16LE(piezas.length, 4);

    const entradas = [];
    const cuerpos = [];
    let desplazamiento = 6 + piezas.length * 16;

    for (const { lado, datos } of piezas) {
        const entrada = Buffer.alloc(16);
        entrada.writeUInt8(lado >= 256 ? 0 : lado, 0);
        entrada.writeUInt8(lado >= 256 ? 0 : lado, 1);
        entrada.writeUInt8(0, 2);
        entrada.writeUInt8(0, 3);
        entrada.writeUInt16LE(1, 4);
        entrada.writeUInt16LE(32, 6);
        entrada.writeUInt32LE(datos.length, 8);
        entrada.writeUInt32LE(desplazamiento, 12);
        desplazamiento += datos.length;
        entradas.push(entrada);
        cuerpos.push(datos);
    }

    return Buffer.concat([cabecera, ...entradas, ...cuerpos]);
}

const lados = [16, 32, 48];
const piezas = [];
for (const lado of lados) {
    piezas.push({ lado, datos: await marca(lado) });
}

await writeFile(join(publico, 'favicon.ico'), empaquetarIco(piezas));
await writeFile(join(publico, 'apple-touch-icon.png'), await conFondo(180, CLARO, 0.74));
await writeFile(join(publico, 'icon-512.png'), await conFondo(512, CLARO, 0.74));

console.warn('favicon.ico', lados.join('/'));
console.warn('apple-touch-icon.png 180');
console.warn('icon-512.png 512');
