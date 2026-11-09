export interface Bloque {
    texto: string;
    tam?: number;
    negrita?: boolean;
    antes?: number;
    sangria?: number;
    tenue?: boolean;
    regla?: boolean;
}

const ANCHO = 595.28;
const ALTO = 841.89;
const MARGEN = 56;

const WIN: Record<string, number> = { '–': 0x96, '—': 0x97, '“': 0x93, '”': 0x94, '‘': 0x91, '’': 0x92, '…': 0x85, '•': 0x95, '€': 0x80 };

const codigo = (c: string) => WIN[c] ?? ((c.codePointAt(0) ?? 63) < 256 ? (c.codePointAt(0) ?? 63) : 63);

const cadena = (s: string) =>
    [...s]
        .map(codigo)
        .map((n) => (n === 0x28 || n === 0x29 || n === 0x5c ? `\\${String.fromCharCode(n)}` : n < 32 || n > 126 ? `\\${n.toString(8).padStart(3, '0')}` : String.fromCharCode(n)))
        .join('');

const ancho = (c: string) => {
    if (c === ' ') return 0.278;
    if ('iljtf.,:;\'|!I()[]r'.includes(c)) return 0.3;
    if ('mwMW@'.includes(c)) return 0.86;
    if (/[0-9]/.test(c)) return 0.556;
    if (c !== c.toLowerCase()) return 0.68;
    return 0.53;
};

const medir = (s: string, tam: number, negrita: boolean) => [...s].reduce((t, c) => t + ancho(c), 0) * tam * (negrita ? 1.06 : 1);

const partir = (texto: string, tam: number, negrita: boolean, limite: number) => {
    const lineas: string[] = [];
    let actual = '';
    texto.split(/\s+/).filter(Boolean).forEach((palabra) => {
        const prueba = actual ? `${actual} ${palabra}` : palabra;
        if (actual && medir(prueba, tam, negrita) > limite) {
            lineas.push(actual);
            actual = palabra;
        } else actual = prueba;
    });
    if (actual) lineas.push(actual);
    return lineas;
};

export function crearPdf(bloques: Bloque[], meta: { titulo: string; autor: string; asunto: string }) {
    const paginas: string[][] = [[]];
    let y = ALTO - MARGEN;
    bloques.forEach((b) => {
        const tam = b.tam ?? 10;
        const negrita = b.negrita ?? false;
        const x = MARGEN + (b.sangria ?? 0);
        const alto = tam * 1.4;
        y -= b.antes ?? 0;
        if (b.regla) {
            paginas[paginas.length - 1]?.push(`0.82 G 0.6 w ${MARGEN} ${y.toFixed(2)} m ${(ANCHO - MARGEN).toFixed(2)} ${y.toFixed(2)} l S`);
            return;
        }
        partir(b.texto, tam, negrita, ANCHO - MARGEN - x).forEach((linea) => {
            if (y - alto < MARGEN) {
                paginas.push([]);
                y = ALTO - MARGEN;
            }
            y -= alto;
            const gris = b.tenue ? '0.4 g' : '0.1 g';
            paginas[paginas.length - 1]?.push(`BT ${gris} /${negrita ? 'F2' : 'F1'} ${tam} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${cadena(linea)}) Tj ET`);
        });
    });

    const objetos: string[] = [];
    const agregar = (cuerpo: string) => objetos.push(cuerpo);
    agregar('<< /Type /Catalog /Pages 2 0 R >>');
    const kids = paginas.map((_, i) => `${5 + i * 2} 0 R`).join(' ');
    agregar(`<< /Type /Pages /Kids [${kids}] /Count ${paginas.length} >>`);
    agregar('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    agregar('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    paginas.forEach((ops, i) => {
        const flujo = ops.join('\n');
        agregar(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`);
        agregar(`<< /Length ${flujo.length} >>\nstream\n${flujo}\nendstream`);
    });
    agregar(`<< /Title (${cadena(meta.titulo)}) /Author (${cadena(meta.autor)}) /Subject (${cadena(meta.asunto)}) /Producer (eavp.win) >>`);

    let salida = '%PDF-1.4\n';
    const posiciones = objetos.map((cuerpo, i) => {
        const pos = salida.length;
        salida += `${i + 1} 0 obj\n${cuerpo}\nendobj\n`;
        return pos;
    });
    const xref = salida.length;
    salida += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${posiciones.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
    salida += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R /Info ${objetos.length} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new TextEncoder().encode(salida);
}
