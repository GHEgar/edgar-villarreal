import type { Idioma } from './idioma';

export type Clave = 'left' | 'top' | 'ecosistema' | 'bottom' | 'right' | 'contacto';

export const SECCIONES: Record<Idioma, Record<Clave, string>> = {
    en: { left: 'experience', top: 'projects', ecosistema: 'ecosystem', bottom: 'stack', right: 'about', contacto: 'contact' },
    es: { left: 'trayectoria', top: 'proyectos', ecosistema: 'ecosistema', bottom: 'tecnologias', right: 'quien-soy', contacto: 'contacto' },
};

export const CASOS: Record<Idioma, Record<string, string>> = {
    en: { ataque: 'attack', robo: 'stolen-credential', agente: 'ai-agent', rotacion: 'secret-rotation', falla: 'failure', desastre: 'disaster-recovery', escala: 'traffic-spike', sincaida: 'zero-downtime' },
    es: { ataque: 'ataque', robo: 'credencial-robada', agente: 'agente-de-ia', rotacion: 'rotacion-de-secretos', falla: 'falla', desastre: 'recuperacion-ante-desastre', escala: 'pico-de-trafico', sincaida: 'despliegue-sin-caida' },
};

export const rutasDe = (idioma: Idioma) => [
    ...Object.values(SECCIONES[idioma]),
    ...Object.values(CASOS[idioma]).map((c) => `${SECCIONES[idioma].ecosistema}/${c}`),
];
