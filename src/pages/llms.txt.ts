import { grupoDe } from '../data/idioma';
import { correos, enlaces, nombreLargo, perfilDe } from '../data/perfil';
import { proyectosDe } from '../data/proyectos';
import { stack } from '../data/stack';
import { version } from '../../package.json';

export function GET() {
    const { descripcion, entrada, principios, resumen, rol, trayectoria, ubicacion } = perfilDe('en');
    const proyectos = proyectosDe('en');
    const lineas = [
        `# ${nombreLargo}`,
        '',
        `> ${rol}. ${descripcion}`,
        '',
        `${resumen} Based in ${ubicacion}. Site: https://eavp.win (version ${version}), in Spanish at https://eavp.win/es/. CV as PDF: https://eavp.win/edgar-villarreal-cv.pdf`,
        '',
        '## Contact',
        '',
        ...correos.map((c) => `- ${c.nombre}: ${c.dir}`),
        ...enlaces.map((e) => `- [${e.nombre}](${e.url})`),
        '',
        '## About',
        '',
        entrada,
        '',
        ...principios.map((p) => `- **${p.titulo}.** ${p.texto}`),
        '',
        '## Experience',
        '',
        ...trayectoria.flatMap((t) => [`### ${t.rol} (${t.periodo})`, '', `${t.lugar}.`, '', t.detalle, '', `Keys: ${t.claves.join(', ')}.`, '']),
        '## Stack',
        '',
        ...stack.map((g) => `- ${grupoDe('en', g.grupo)}: ${g.items.join(', ')}`),
        '',
        '## Projects',
        '',
        ...proyectos.map((p) => {
            const url = p.demo ?? p.codigo;
            const nombre = url ? `[${p.nombre}](${url})` : p.nombre;
            return `- ${nombre} (since ${p.inicio}): ${p.descripcion} Technologies: ${p.tecnologias.join(', ')}.`;
        }),
        '',
    ];
    return new Response(lineas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
