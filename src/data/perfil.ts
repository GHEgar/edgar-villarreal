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
        periodo: '2025',
        rol: 'Coordinador de representaciones visuales',
        lugar: 'Instituto de Información Estadística y Geográfica de Jalisco (IIEG)',
    },
    {
        periodo: '2026 — hoy',
        rol: 'Forward Deployed Engineer',
        lugar: 'Visor geoespacial comercial · proyecto independiente',
    },
    { periodo: '2020 — 2024', rol: 'Desarrollador Front-End', lugar: 'Administración de Unidad de Apoyo' },
    { periodo: '2015 — 2022', rol: 'Ingeniería en Informática', lugar: 'Universidad de Guadalajara, CUCEI' },
    {
        periodo: '2007 — 2011',
        rol: 'Técnico Profesional en Informática',
        lugar: 'Universidad de Guadalajara, Preparatoria Técnica No. 10',
    },
];

export const perfil = {
    entrada:
        'Construyo sistemas geoespaciales: del modelo de datos y la generación de tiles hasta la interfaz que usa la gente. Llevo seis años haciendo aplicaciones web para el sector público, con React y TypeScript en la interfaz, Python y FastAPI detrás, y GeoServer y PostGIS para los datos.',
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
    cierre:
        'Hoy desarrollo de extremo a extremo la plataforma de mapas del IIEG y publico librerías abiertas para mapas, interfaz y tipografía.',
};
