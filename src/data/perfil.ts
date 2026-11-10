export const nombreCorto = 'Edgar Villarreal';
export const nombreLargo = 'Edgar Alejandro Villarreal Padilla';
export const rol = 'Desarrollador Full-Stack · Sistemas geoespaciales';
export const rolBanner = 'Desarrollador de Software';
export const titulo = 'Edgar Villarreal — Desarrollador de Software';
export const descripcion =
    'Desarrollador de software en sistemas geoespaciales: OpenLayers, MapLibre, PostGIS y GeoServer. Autor de librerías abiertas como tesela, rotulo y cartela.';
export const correos = [
    { nombre: 'Gmail', dir: 'rabe.edgar.gp@gmail.com' },
    { nombre: 'Hotmail', dir: 'rabe_edgar@hotmail.com' },
];
export const enlaces = [
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/edgar-alejandro-villarreal-padilla' },
    { nombre: 'GitHub', url: 'https://github.com/GHEgar' },
    { nombre: 'GitLab', url: 'https://gitlab.com/GLEdgar' },
    { nombre: 'npm', url: 'https://www.npmjs.com/~npmegar' },
    { nombre: 'PyPI', url: 'https://pypi.org/user/PYEgar/' },
    { nombre: 'Scilit', url: 'https://www.scilit.com/scholars/019f2a1a709571068b8917ed035c4db4' },
];

export const ubicacion = 'Guadalajara, Jalisco, México';
export const idiomas = [{ idioma: 'Español', nivel: 'nativo' }];

export const cv = {
    resumen:
        'Desarrollador full-stack especializado en sistemas geoespaciales. Construyo de extremo a extremo: el modelo de datos, los servicios de mapas y la interfaz que usa la gente, con React y TypeScript, Python y FastAPI, y PostGIS y GeoServer. Autor de librerías abiertas de mapas, interfaz y tipografía publicadas en npm y PyPI.',
    destacados: ['tukun', 'Mapalab', 'tesela', 'cartela', 'rotulo'],
};

export const trayectoria: {
    periodo: string;
    rol: string;
    lugar: string;
    detalle: string;
    claves: string[];
    logros?: string[];
    formacion?: boolean;
}[] = [
    {
        periodo: '2025 — 2026',
        rol: 'Coordinador de representaciones visuales',
        lugar: 'Instituto de Información Estadística y Geográfica de Jalisco (IIEG)',
        detalle:
            'Coordiné el ecosistema de mapas y sistemas del instituto: el visor Mapalab, la API central mariachi, el servidor de capas Sextante sobre GeoServer y la base de datos, el almacenamiento y el monitoreo que los sostienen. También llevé sistemas internos como la Intranet, SIEEJ, Vine y el manual de estilo MEL, y saqué como librerías abiertas las piezas que se repetían entre proyectos.',
        claves: ['OpenLayers', 'React', 'FastAPI', 'GeoServer', 'PostGIS', 'Docker'],
        logros: [
            'Coordiné el visor Mapalab, la API central mariachi y el servidor de capas Sextante sobre GeoServer, con la base de datos, el almacenamiento y el monitoreo que los sostienen.',
            'Llevé los sistemas internos del instituto: Intranet, SIEEJ, Vine y el manual de estilo MEL.',
            'Extraje las piezas que se repetían entre proyectos como librerías abiertas publicadas en npm y PyPI.',
        ],
    },
    {
        periodo: '2026 — hoy',
        rol: 'Forward Deployed Engineer',
        lugar: 'Visor geoespacial comercial · proyecto independiente',
        detalle:
            'Llevo un visor geoespacial comercial hasta los datos y la infraestructura de cada cliente: MapaEngine, un stack de mapas configurable que se adapta a cada caso, y MapaMex, consulta cartográfica sobre datos abiertos de México. Integro sus fuentes, ajusto el despliegue y convierto lo que piden en funciones del producto.',
        claves: ['OpenLayers', 'React', 'FastAPI', 'PostGIS', 'GeoServer', 'Docker'],
        logros: [
            'Adapto MapaEngine, un stack de mapas configurable, a los datos y la infraestructura de cada cliente.',
            'Desarrollo MapaMex, consulta cartográfica sobre datos abiertos de México.',
            'Convierto lo que piden los clientes en funciones del producto.',
        ],
    },
    {
        periodo: '2020 — 2024',
        rol: 'Desarrollador Front-End',
        lugar: 'Administración de Unidad de Apoyo',
        detalle:
            'Desarrollé las interfaces del Registro Estatal de Personas Desaparecidas: la captura y unificación de registros para el personal y, después, la versión pública donde las familias consultan cédulas. Trabajé con React y MUI sobre servicios en Django y PostgreSQL, desplegados con Docker y Nginx.',
        claves: ['React', 'MUI', 'Django', 'PostgreSQL', 'Docker'],
        logros: [
            'Construí la captura y unificación de registros del Registro Estatal de Personas Desaparecidas para el personal.',
            'Desarrollé la versión pública donde las familias consultan cédulas.',
        ],
    },
    {
        periodo: '2015 — 2022',
        rol: 'Ingeniería en Informática',
        lugar: 'Universidad de Guadalajara, CUCEI',
        detalle:
            'Ingeniería en el Centro Universitario de Ciencias Exactas e Ingenierías: programación, bases de datos, redes y sistemas operativos. La cerré ya trabajando como desarrollador.',
        claves: ['Programación', 'Bases de datos', 'Redes', 'Sistemas operativos'],
        formacion: true,
    },
    {
        periodo: '2007 — 2011',
        rol: 'Técnico Profesional en Informática',
        lugar: 'Universidad de Guadalajara, Preparatoria Técnica No. 10',
        detalle:
            'Bachillerato técnico en informática: soporte y mantenimiento de equipo, redes locales y los primeros pasos en programación. De aquí cuento mis años en informática.',
        claves: ['Soporte técnico', 'Redes', 'Programación'],
        formacion: true,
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
