export const nombreCorto = 'Edgar Villarreal';
export const nombreLargo = 'Edgar Alejandro Villarreal Padilla';
export const rol = 'Desarrollador Full-Stack · Sistemas geoespaciales';
export const titulo = 'Edgar Villarreal — Sistemas geoespaciales';
export const descripcion =
    'Desarrollador de software en sistemas geoespaciales: OpenLayers, MapLibre, PostGIS y GeoServer. Autor de librerías abiertas como tesela, rotulo y cartela.';
export const enlaces = [
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/edgar-alejandro-villarreal-padilla' },
    { nombre: 'GitHub', url: 'https://github.com/GHEgar' },
    { nombre: 'GitLab', url: 'https://gitlab.com/GLEdgar' },
    { nombre: 'npm', url: 'https://www.npmjs.com/~npmegar' },
    { nombre: 'PyPI', url: 'https://pypi.org/user/PYEgar/' },
    { nombre: 'Scilit', url: 'https://www.scilit.com/scholars/019f2a1a709571068b8917ed035c4db4' },
];

export const trayectoria = [
    {
        periodo: '2025 — 2026',
        rol: 'Coordinador de representaciones visuales',
        lugar: 'Instituto de Información Estadística y Geográfica de Jalisco (IIEG)',
        detalle:
            'Coordiné la plataforma de mapas del instituto: el visor web, la publicación de capas en GeoServer sobre PostGIS y los entornos en Docker. Llevé la forma en que se muestran los datos estadísticos y geográficos, y saqué como librerías abiertas las piezas que se repetían entre proyectos.',
        claves: ['OpenLayers', 'MapLibre', 'GeoServer', 'PostGIS', 'Docker'],
    },
    {
        periodo: '2026 — hoy',
        rol: 'Forward Deployed Engineer',
        lugar: 'Visor geoespacial comercial · proyecto independiente',
        detalle:
            'Llevo un visor geoespacial comercial hasta los datos y la infraestructura de cada cliente: integro sus fuentes, ajusto el despliegue y convierto lo que piden en funciones del producto.',
        claves: ['React', 'TypeScript', 'MapLibre', 'FastAPI'],
    },
    {
        periodo: '2020 — 2024',
        rol: 'Desarrollador Front-End',
        lugar: 'Administración de Unidad de Apoyo',
        detalle:
            'Desarrollé interfaces web para sistemas internos: formularios, tablas y tableros con React, conectados a servicios que también ayudé a mantener.',
        claves: ['React', 'JavaScript', 'CSS'],
    },
    {
        periodo: '2015 — 2022',
        rol: 'Ingeniería en Informática',
        lugar: 'Universidad de Guadalajara, CUCEI',
        detalle:
            'Formación en ingeniería de software, bases de datos, redes y sistemas operativos. Ahí empecé a programar en serio y a interesarme por los datos geográficos.',
        claves: ['Software', 'Bases de datos', 'Redes'],
    },
    {
        periodo: '2007 — 2011',
        rol: 'Técnico Profesional en Informática',
        lugar: 'Universidad de Guadalajara, Preparatoria Técnica No. 10',
        detalle: 'Bachillerato técnico: mantenimiento de equipo, redes y mis primeros programas.',
        claves: ['Soporte', 'Redes', 'Programación'],
    },
];

export const perfil = {
    entrada:
        'Construyo sistemas geoespaciales de extremo a extremo: del modelo de datos y la generación de tiles hasta la interfaz que usa la gente. Hoy desarrollo la plataforma de mapas del IIEG y publico librerías abiertas para mapas, interfaz y tipografía, con React y TypeScript en la interfaz, Python y FastAPI detrás, y GeoServer y PostGIS para los datos.',
    desde: { informatica: 2007, programando: 2020 },
    principios: [
        {
            titulo: 'Reproducible antes que ingenioso',
            texto:
                'Si un entorno no se levanta con un comando, no está terminado. Por eso cada proyecto vive en Docker y un Makefile, del primer día de desarrollo al despliegue en la nube.',
        },
        {
            titulo: 'Los datos mandan',
            texto:
                'El modelo correcto ahorra más código que cualquier abstracción. Lo que PostGIS y GeoServer resuelven en la capa de datos no tiene que reinventarse en el navegador.',
        },
        {
            titulo: 'Lo simple sobrevive',
            texto:
                'Prefiero una pieza aburrida que opere sola a una elegante que exija atención: una SPA detrás de Nginx con metadatos desde FastAPI antes que un framework de renderizado en servidor.',
        },
    ],
};
