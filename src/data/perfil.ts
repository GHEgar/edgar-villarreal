import type { Idioma } from './idioma';
import { textosEn } from './perfil-en';
import { textosEs } from './perfil-es';

export const nombreCorto = 'Edgar Villarreal';
export const nombreLargo = 'Edgar Alejandro Villarreal Padilla';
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
export const paquetes = { npm: 18, PyPI: 2 };
export const whatsapp = '523327258020';
export const desde = { informatica: 2007, programando: 2020 };

export interface Puesto {
    periodo: string;
    rol: string;
    lugar: string;
    detalle: string;
    claves: string[];
    logros?: string[];
    formacion?: boolean;
}

export interface Textos {
    rol: string;
    rolBanner: string;
    titulo: string;
    descripcion: string;
    ubicacion: string;
    idiomas: { idioma: string; nivel: string }[];
    resumen: string;
    trayectoria: Puesto[];
    entrada: string;
    principios: { titulo: string; texto: string }[];
}

const textos: Record<Idioma, Textos> = { es: textosEs, en: textosEn };

export const perfilDe = (idioma: Idioma) => textos[idioma];
