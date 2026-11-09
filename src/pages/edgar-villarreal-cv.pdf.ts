import { crearPdf, type Bloque } from '../lib/pdf';
import { correos, cv, enlaces, idiomas, nombreLargo, rol, trayectoria, ubicacion } from '../data/perfil';
import { proyectos } from '../data/proyectos';
import { stack } from '../data/stack';

const seccion = (titulo: string): Bloque[] => [
    { texto: titulo.toUpperCase(), tam: 10, negrita: true, antes: 14 },
    { texto: '', regla: true, antes: 3 },
];

const vinculo = (p: { demo?: string; codigo?: string }) => p.demo ?? p.codigo;

export function GET() {
    const fin = (periodo: string) => (periodo.includes('hoy') ? 9999 : Number(periodo.slice(-4)));
    const trabajos = trayectoria.filter((t) => !t.formacion).sort((a, b) => fin(b.periodo) - fin(a.periodo));
    const estudios = trayectoria.filter((t) => t.formacion);
    const destacados = cv.destacados.map((n) => proyectos.find((p) => p.nombre === n)).filter((p) => p !== undefined);
    const red = (n: string) => enlaces.find((e) => e.nombre === n)?.url.replace('https://', '') ?? '';
    const bloques: Bloque[] = [
        { texto: nombreLargo, tam: 19, negrita: true },
        { texto: rol, tam: 11, antes: 2 },
        { texto: `${ubicacion} · ${correos[0]?.dir ?? ''} · eavp.win`, tam: 9, tenue: true, antes: 4 },
        { texto: `${red('LinkedIn')} · ${red('GitHub')}`, tam: 9, tenue: true },
        ...seccion('Perfil'),
        { texto: cv.resumen, tam: 9.5, antes: 2 },
        ...seccion('Experiencia'),
        ...trabajos.flatMap((t, i): Bloque[] => [
            { texto: `${t.rol} · ${t.periodo}`, tam: 10.5, negrita: true, antes: i ? 9 : 3 },
            { texto: t.lugar, tam: 9, tenue: true, antes: 1 },
            ...(t.logros ?? [t.detalle]).map((l): Bloque => ({ texto: `•  ${l}`, tam: 9.5, sangria: 8, antes: 2 })),
            { texto: t.claves.join(' · '), tam: 8.5, tenue: true, sangria: 8, antes: 2 },
        ]),
        ...seccion('Proyectos destacados'),
        ...destacados.flatMap((p, i): Bloque[] => [
            { texto: `${p.nombre}${vinculo(p) ? `  ·  ${vinculo(p)?.replace('https://', '')}` : ''}`, tam: 10, negrita: true, antes: i ? 7 : 3 },
            { texto: p.descripcion, tam: 9.5, antes: 1 },
            { texto: p.tecnologias.slice(0, 8).join(' · '), tam: 8.5, tenue: true, antes: 1 },
        ]),
        ...seccion('Tecnologías'),
        ...stack.map((g, i): Bloque => ({ texto: `${g.grupo}: ${g.items.slice(0, 9).join(', ')}`, tam: 9.5, antes: i ? 2 : 3 })),
        ...seccion('Formación'),
        ...estudios.flatMap((t, i): Bloque[] => [
            { texto: `${t.rol} · ${t.periodo}`, tam: 10, negrita: true, antes: i ? 6 : 3 },
            { texto: t.lugar, tam: 9, tenue: true, antes: 1 },
        ]),
        ...seccion('Idiomas'),
        { texto: idiomas.map((x) => `${x.idioma} (${x.nivel})`).join(' · '), tam: 9.5, antes: 3 },
    ];
    const pdf = crearPdf(bloques, { titulo: `${nombreLargo} · CV`, autor: nombreLargo, asunto: cv.resumen });
    return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
}
