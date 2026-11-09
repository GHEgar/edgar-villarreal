import { crearPdf, type Bloque } from '../lib/pdf';
import { correos, descripcion, enlaces, nombreLargo, perfil, rol, trayectoria } from '../data/perfil';
import { proyectos } from '../data/proyectos';
import { stack } from '../data/stack';
import { version } from '../../package.json';

const seccion = (titulo: string): Bloque => ({ texto: titulo, tam: 13, negrita: true, antes: 16 });

export function GET() {
    const hoy = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    const bloques: Bloque[] = [
        { texto: nombreLargo, tam: 20, negrita: true },
        { texto: rol, tam: 11, antes: 2 },
        { texto: descripcion, antes: 6 },
        { texto: `Sitio: https://eavp.win · Versión ${version} · Actualizado el ${hoy}`, tam: 8.5, tenue: true, antes: 4 },
        seccion('Contacto'),
        ...correos.map((c): Bloque => ({ texto: `${c.nombre}: ${c.dir}`, antes: 2 })),
        ...enlaces.map((e): Bloque => ({ texto: `${e.nombre}: ${e.url}`, antes: 2 })),
        seccion('Quién soy'),
        { texto: perfil.entrada, antes: 2 },
        ...perfil.principios.flatMap((p): Bloque[] => [
            { texto: p.titulo, negrita: true, antes: 8 },
            { texto: p.texto, antes: 1 },
        ]),
        seccion('Trayectoria'),
        ...trayectoria.flatMap((t): Bloque[] => [
            { texto: `${t.rol} (${t.periodo})`, tam: 11, negrita: true, antes: 10 },
            { texto: t.lugar, tenue: true, antes: 1 },
            { texto: t.detalle, antes: 3 },
            { texto: `Claves: ${t.claves.join(', ')}`, tam: 9, tenue: true, antes: 2 },
        ]),
        seccion('Tecnologías'),
        ...stack.map((g): Bloque => ({ texto: `${g.grupo}: ${g.items.join(', ')}`, antes: 4 })),
        seccion('Proyectos'),
        ...proyectos.flatMap((p): Bloque[] => [
            { texto: `${p.nombre} (desde ${p.inicio})`, tam: 11, negrita: true, antes: 10 },
            { texto: p.descripcion, antes: 2 },
            { texto: `Tecnologías: ${p.tecnologias.join(', ')}`, tam: 9, tenue: true, antes: 2 },
            ...(p.demo ? [{ texto: `Demo: ${p.demo}`, tam: 9, tenue: true }] : []),
            ...(p.codigo ? [{ texto: `Código: ${p.codigo}`, tam: 9, tenue: true }] : []),
        ]),
    ];
    const pdf = crearPdf(bloques, { titulo: `${nombreLargo} · CV`, autor: nombreLargo, asunto: descripcion });
    return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
}
