import type { Idioma } from './idioma';
import brutoE from '../assets/marca/e.svg?raw';
import brutoA from '../assets/marca/a.svg?raw';
import brutoV from '../assets/marca/v.svg?raw';
import brutoP from '../assets/marca/p.svg?raw';

export const rumbos = [
    { letra: 'E', rumbo: 'left', seccion: 'Trayectoria', corto: 'Trayectoria', glifo: brutoE.trim() },
    { letra: 'A', rumbo: 'top', seccion: 'Proyectos', corto: 'Proyectos', glifo: brutoA.trim() },
    { letra: 'V', rumbo: 'bottom', seccion: 'Tecnologías', corto: 'Tecnologías', glifo: brutoV.trim() },
    { letra: 'P', rumbo: 'right', seccion: 'Quién soy', corto: 'Quién soy', glifo: brutoP.trim() },
] as const;

export type Rumbo = (typeof rumbos)[number]['rumbo'];

const EN: Record<string, string> = { Trayectoria: 'Experience', Proyectos: 'Projects', Tecnologías: 'Stack', 'Quién soy': 'About' };

export const rumbosDe = (idioma: Idioma) =>
    rumbos.map((r) => (idioma === 'es' ? r : { ...r, seccion: EN[r.seccion] ?? r.seccion, corto: EN[r.corto] ?? r.corto }));

export const seccionDe = (idioma: Idioma, rumbo: Rumbo) => rumbosDe(idioma).find((r) => r.rumbo === rumbo)?.seccion;
