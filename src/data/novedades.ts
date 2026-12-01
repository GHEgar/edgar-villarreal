import type { Idioma } from './idioma';

interface Novedad {
    version: string;
    fecha: string;
    es: string[];
    en: string[];
}

const novedades: Novedad[] = [
    {
        version: '1.0.0',
        fecha: '2026-11-30',
        es: [
            'El repositorio es público: el código es MIT y el contenido personal queda con todos los derechos reservados.',
        ],
        en: [
            'The repository is now public: the code is MIT and the personal content is all rights reserved.',
        ],
    },
    {
        version: '0.24.0',
        fecha: '2026-11-27',
        es: [
            'Ecosistema: caso «Servicio nuevo, credencial nueva»; la bóveda crea la credencial de base de un servicio nuevo y caduca sola.',
        ],
        en: [
            'Ecosystem: “New service, new credential” case; the vault creates the base credential for a new service and it expires on its own.',
        ],
    },
    {
        version: '0.23.1',
        fecha: '2026-11-27',
        es: [
            'La vitrina de proyectos crece de gris a color con el scroll o el hover, y se mueve con scroll lateral sin mover el parallax.',
            'Celular: npm y PyPI en una sola fila y el nombre pegado a la vitrina.',
        ],
        en: [
            'The project showcase grows from gray to color on scroll or hover, and moves with sideways scroll without moving the parallax.',
            'Mobile: npm and PyPI in a single row and the name sitting right above the showcase.',
        ],
    },
    {
        version: '0.23.0',
        fecha: '2026-11-24',
        es: [
            'Celular: los paneles inferiores se minimizan sin cerrarse; en los casos de uso muestran el paso en curso.',
            'Celular: menú con píldora de vidrio, ajustes con nombre y el logo como botón para volver arriba.',
            'Animaciones más fluidas en celular y sin hueco bajo el inicio al ocultarse la barra del navegador.',
            'El menú anuncia la siguiente sección mientras avanzas; calor del cursor en viento, meteorito en calles y proyectil en ASCII.',
            'Sello «En producción» en los proyectos que ya están en uso y CV más visible.',
        ],
        en: [
            'Mobile: bottom panels minimize without closing; use cases show the current step.',
            'Mobile: glass pill menu, labeled settings and the logo as the back-to-top button.',
            'Smoother animations on mobile and no gap under the home screen when the browser bar hides.',
            'The menu announces the next section as you scroll; cursor heat on wind, a meteor on streets and the projectile on ASCII.',
            '“In production” badge on projects already in use and a more visible CV.',
        ],
    },
    {
        version: '0.22.1',
        fecha: '2026-11-24',
        es: ['Inicio más estable y ligero al hacer scroll: nada se recorre mientras aparece la descripción.'],
        en: ['Steadier, lighter home screen on scroll: nothing jumps while the description appears.'],
    },
    {
        version: '0.22.0',
        fecha: '2026-11-23',
        es: [
            'Inicio: la descripción aparece con el scroll y los proyectos crecen de gris a color, con su nombre y tecnologías en una barra de vidrio.',
            'Proyectos a todo lo ancho en dos hileras: arriba los que tienen captura o video, abajo tarjetas con sus tecnologías.',
            'Trayectoria abre la descripción de cada puesto en un panel lateral conforme avanza.',
            'Casos de uso más claros: personajes, el paso en curso junto al título, botón para reiniciar y despliegue azul y verde.',
            'Fondos que responden al clic: ráfaga en el viento, terreno que se eleva, proyectil en calles y estallido en ASCII.',
        ],
        en: [
            'Home: the description appears on scroll and projects grow from gray to color, with their name and stack on a glass bar.',
            'Full-width projects in two rows: the ones with a screenshot or video on top, cards with their stack below.',
            'Career opens each role’s description in a side panel as it advances.',
            'Clearer use cases: characters, the current step next to the title, a restart button and a blue-green release.',
            'Backgrounds that react to clicks: a gust in the wind, rising terrain, a projectile on streets and a burst in ASCII.',
        ],
    },
    {
        version: '0.21.0',
        fecha: '2026-11-23',
        es: [
            'Proyectos en tarjetas, con la constelación y las tecnologías como vistas opcionales.',
            'Acerca de vive en el inicio: avatar, calendario y descripción completa entran con el scroll; el menú queda en cuatro secciones.',
            'Botón para ocultar el contenido y ver solo el fondo.',
        ],
        en: [
            'Projects as cards, with the constellation and the stack as optional views.',
            'About now lives on the home page: avatar, calendar and the full description arrive on scroll; the menu has four sections.',
            'A button to hide the content and see only the background.',
        ],
    },
    {
        version: '0.20.0',
        fecha: '2026-11-20',
        es: [
            'En celular: redes en un solo botón, menú que aparece al deslizar con Ecosistema y Contacto, y avatar junto al nombre en Quién soy.',
            'Métricas anónimas sin cookies y el tema guardado vuelve a aplicarse al cargar.',
        ],
        en: [
            'On mobile: socials behind one button, a menu that appears on scroll with Ecosystem and Contact, and the avatar beside the name in About.',
            'Anonymous, cookie-free metrics, and the saved theme applies on load again.',
        ],
    },
    {
        version: '0.19.3',
        fecha: '2026-11-20',
        es: ['Cabeceras de aislamiento de origen y security.txt para reportar vulnerabilidades.'],
        en: ['Cross-origin isolation headers and a security.txt for reporting vulnerabilities.'],
    },
    {
        version: '0.19.2',
        fecha: '2026-11-20',
        es: ['De Proyectos a Ecosistema se pasa deslizando de derecha a izquierda con el scroll.'],
        en: ['Projects slide into Ecosystem from right to left as you scroll.'],
    },
    {
        version: '0.19.1',
        fecha: '2026-11-20',
        es: ['El avatar de Quién soy sube tras Stack y espera junto al nombre; el calendario llega de fuera de la vista.'],
        en: ['The About avatar rises after Stack and waits beside the name; the calendar flies in from off screen.'],
    },
    {
        version: '0.19.0',
        fecha: '2026-11-20',
        es: ['El fondo ASCII del inicio trae un retrato que lleva a Quién soy, donde un avatar acompaña el scroll hasta el pie.'],
        en: ['The home ASCII background shows a portrait that leads to About, where an avatar follows the scroll down to the footer.'],
    },
    {
        version: '0.18.1',
        fecha: '2026-11-20',
        es: ['CV y perfil con el nuevo titular: plataformas geoespaciales, IA agéntica y stack.'],
        en: ['CV and profile with the new headline: geospatial platforms, agentic AI and stack.'],
    },
    {
        version: '0.18.0',
        fecha: '2026-11-19',
        es: [
            'Inicio con presentación y una vitrina de proyectos y tecnologías que abre cada ficha.',
            'Redes en la cabecera y márgenes parejos en todas las orillas.',
            'Menú sin submenús y fichas de proyecto con el estilo del Ecosistema.',
            'Los proyectos enlazan a sus librerías y tecnologías.',
        ],
        en: [
            'Home with an introduction and a showcase of projects and technologies that opens each card.',
            'Profiles in the header and even margins on every edge.',
            'Menu without submenus and project cards styled like the Ecosystem.',
            'Projects link to their libraries and technologies.',
        ],
    },
    {
        version: '0.17.0',
        fecha: '2026-11-19',
        es: ['Tema, fondo, partículas, idioma y CV como íconos en la cabecera; el logo lleva al inicio.', 'En celular la cabecera se pliega en un botón de ajustes al bajar, y el menú usa íconos.', 'El pico de tráfico escala máquina por máquina.', 'Más tecnologías del CV en el mosaico.'],
        en: ['Theme, background, particles, language and CV as header icons; the logo takes you home.', 'On mobile the header folds into a settings button as you scroll, and the menu uses icons.', 'The traffic spike scales machine by machine.', 'More technologies from the CV in the mosaic.'],
    },
    {
        version: '0.16.0',
        fecha: '2026-11-18',
        es: ['Casos de uso animados en el Ecosistema por categoría: ataques, credenciales robadas, agentes de IA, secretos, fallas, desastres, picos de tráfico y despliegues sin caída.', 'Cada sección y caso de uso tiene su propio enlace, sin #.', 'Alternativas de código abierto y comerciales para cada componente.', 'Submenús en la navegación para Proyectos, Ecosistema, Quién soy y Contacto.', 'Esta ventana de novedades.'],
        en: ['Animated use cases in the Ecosystem by category: attacks, stolen credentials, AI agents, secrets, failures, disasters, traffic spikes and zero-downtime releases.', 'Every section and use case has its own link, no # needed.', 'Open source and commercial alternatives for every component.', 'Submenus in the navigation for Projects, Ecosystem, About and Contact.', 'This what’s-new window.'],
    },
    {
        version: '0.15.0',
        fecha: '2026-11-18',
        es: ['Enlaces directos a cada sección y configuración por URL: tema, fondo y partículas.', 'El Ecosistema es una parada más del recorrido al bajar desde Proyectos.', 'El tema sigue al del sistema si no has elegido uno.'],
        en: ['Direct links to every section and settings in the URL: theme, background and particles.', 'The Ecosystem is one more stop when scrolling down from Projects.', 'The theme follows your system unless you pick one.'],
    },
    {
        version: '0.14.0',
        fecha: '2026-11-18',
        es: ['Arquitectura de referencia ampliada: acceso por VPN, CDN, registro de imágenes, staging, secretos, réplica y correo.', 'Especificaciones recomendadas por máquina.'],
        en: ['Expanded reference architecture: VPN access, CDN, image registry, staging, secrets, replica and email.', 'Recommended specs for every machine.'],
    },
    {
        version: '0.13.0',
        fecha: '2026-11-17',
        es: ['Los enlaces del Ecosistema se dibujan al entrar y luego se disipan.', 'El panel de información se puede cerrar.'],
        en: ['Ecosystem links draw in on entry and then fade away.', 'The information panel can be closed.'],
    },
    {
        version: '0.12.0',
        fecha: '2026-11-17',
        es: ['Sitio en inglés y en español.', 'Vista Ecosistema: cómo montaría una plataforma completa.', 'CV descargable en PDF.'],
        en: ['Site in English and Spanish.', 'Ecosystem view: how I would build a complete platform.', 'Downloadable CV in PDF.'],
    },
    {
        version: '0.11.0',
        fecha: '2026-11-09',
        es: ['Contacto y CV a un clic desde la cabecera.', 'Tecnologías se acomoda con el scroll.'],
        en: ['Contact and CV one click away in the header.', 'Stack falls into place as you scroll.'],
    },
    {
        version: '0.10.0',
        fecha: '2026-11-09',
        es: ['Cada etapa de la trayectoria abre su detalle.', 'La barra del navegador toma el color de las partículas.'],
        en: ['Every career stage opens its detail.', 'The browser bar takes the particle color.'],
    },
    {
        version: '0.9.0',
        fecha: '2026-11-05',
        es: ['Una sola página que se arma con el scroll.', 'Barra de progreso que vibra como cuerda.', 'Fondo ASCII que se teje con el cursor.'],
        en: ['A single page that builds itself as you scroll.', 'A progress bar that vibrates like a string.', 'An ASCII background woven by your cursor.'],
    },
];

export const novedadesDe = (idioma: Idioma) => novedades.map((n) => ({ version: n.version, fecha: n.fecha, cambios: n[idioma] }));
