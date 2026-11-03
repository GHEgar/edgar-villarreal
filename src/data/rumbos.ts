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
