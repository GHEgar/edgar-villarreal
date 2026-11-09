import { correos, cv, descripcion, enlaces, nombreLargo, perfil, rol, trayectoria, ubicacion } from '../data/perfil';
import { proyectos } from '../data/proyectos';
import { stack } from '../data/stack';
import { version } from '../../package.json';

export function GET() {
    const lineas = [
        `# ${nombreLargo}`,
        '',
        `> ${rol}. ${descripcion}`,
        '',
        `${cv.resumen} Vive en ${ubicacion}. Sitio: https://eavp.win (versión ${version}). CV en PDF: https://eavp.win/edgar-villarreal-cv.pdf`,
        '',
        '## Contacto',
        '',
        ...correos.map((c) => `- ${c.nombre}: ${c.dir}`),
        ...enlaces.map((e) => `- [${e.nombre}](${e.url})`),
        '',
        '## Quién soy',
        '',
        perfil.entrada,
        '',
        ...perfil.principios.map((p) => `- **${p.titulo}.** ${p.texto}`),
        '',
        '## Trayectoria',
        '',
        ...trayectoria.flatMap((t) => [`### ${t.rol} (${t.periodo})`, '', `${t.lugar}.`, '', t.detalle, '', `Claves: ${t.claves.join(', ')}.`, '']),
        '## Tecnologías',
        '',
        ...stack.map((g) => `- ${g.grupo}: ${g.items.join(', ')}`),
        '',
        '## Proyectos',
        '',
        ...proyectos.map((p) => {
            const url = p.demo ?? p.codigo;
            const nombre = url ? `[${p.nombre}](${url})` : p.nombre;
            return `- ${nombre} (desde ${p.inicio}): ${p.descripcion} Tecnologías: ${p.tecnologias.join(', ')}.`;
        }),
        '',
    ];
    return new Response(lineas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
