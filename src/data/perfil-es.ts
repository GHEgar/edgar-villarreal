import type { Textos } from './perfil';

export const textosEs: Textos = {
    rol: 'Ingeniero Full-Stack · Forward Deployed Engineer · Geoespacial y agentes de IA',
    rolBanner: 'Ingeniero Full-Stack',
    titulo: 'Edgar Villarreal — Ingeniero Full-Stack',
    descripcion:
        'Portales geoespaciales, visualización de datos y flujos con agentes de IA, de extremo a extremo. Autor de más de 20 librerías abiertas en npm y PyPI.',
    ubicacion: 'Guadalajara, Jalisco, México',
    idiomas: [
        { idioma: 'Español', nivel: 'nativo' },
        { idioma: 'Inglés', nivel: 'profesional técnico, lectura y escritura' },
    ],
    resumen:
        'Ingeniero Full-Stack y Forward Deployed Engineer con más de 6 años diseñando, construyendo, desplegando y operando plataformas web en producción. Trabajo directo con quienes las usan para convertir requisitos ambiguos en productos entregados: portales geoespaciales, exploradores de datos estadísticos, servicios de búsqueda pública, sistemas de captura, herramientas internas, APIs REST y la infraestructura que los sostiene. Construyo con agentes de IA todos los días.',
    trayectoria: [
        {
            periodo: '2025 — 2026',
            rol: 'Coordinador de representaciones visuales',
            lugar: 'Instituto de Información Estadística y Geográfica de Jalisco',
            detalle:
                'Líder full-stack, geoespacial y de plataforma. Llevé la arquitectura y la entrega del visor WebGIS y explorador de datos estadísticos del instituto, y de mariachi, el backend compartido en FastAPI con un servidor MCP que expone los datos de mapas a agentes de IA. Operé el stack geoespacial (GeoServer, PostGIS, almacenamiento de objetos, gateway Nginx) con CI/CD, observabilidad e inicio de sesión único, dirigí la Intranet, SIEEJ y Vine, armé el sistema de diseño MEL y saqué como librerías abiertas las piezas reutilizables.',
            claves: ['OpenLayers', 'MapLibre', 'React', 'FastAPI', 'GeoServer', 'PostGIS', 'Docker'],
            logros: [
                'Llevé el visor WebGIS institucional: catálogo de capas, coropletas, hexbin H3, series de tiempo, tabla de atributos, terreno 2D/3D, exportación a PDF y widget embebible.',
                'Construí mariachi, el backend compartido en FastAPI: formularios dinámicos, SDK de reportes, multi-tenencia, generación de SLD y un servidor MCP para agentes de IA.',
                'Operé DevOps y observabilidad: espejo en Proxmox, GitHub Actions, Prometheus, Grafana, Loki, GlitchTip y SSO con OIDC.',
                'Extraje módulos de interfaz, mapas, iconografía y exportación como paquetes abiertos en npm y PyPI.',
            ],
        },
        {
            periodo: '2026 — hoy',
            rol: 'Forward Deployed Engineer',
            lugar: 'Consultor independiente',
            detalle:
                'Me integro con clientes y equipos para acotar, prototipar, construir y desplegar soluciones full-stack a la medida, del levantamiento de requisitos a la puesta en producción, la capacitación y el soporte. Lancé el sitio de una clienta en Cloudflare, creé VoBo, una plataforma de pruebas de aceptación multi-instancia, construyo tukun, un geoportal que compone todas mis librerías, y contribuyo a Atlas, un motor geoespacial abierto en Rust.',
            claves: ['React', 'TypeScript', 'FastAPI', 'MapLibre', 'Rust', 'Cloudflare', 'Claude Code'],
            logros: [
                'Construí y lancé el sitio de una clienta (Astro, Tailwind CSS) en Cloudflare Pages con formulario serverless, SEO y auditorías WCAG.',
                'Creé VoBo, plataforma de QA / UAT multi-instancia donde los equipos validan ciclos y la coordinación decide desplegar o aplazar por herramienta.',
                'Construyo tukun: MapLibre con PMTiles y globo 3D, deck.gl, OpenLayers bajo demanda, análisis con H3 y DuckDB y estado en la URL.',
                'Contribuyo al núcleo de Atlas, motor geoespacial en Rust sobre PostGIS: revisiones de código, ADR y triage de issues.',
                'Escribí garita, plugin de Claude Code y opencode con hooks, reglas de commit y enlace de contexto para más de 25 repositorios.',
            ],
        },
        {
            periodo: '2020 — 2024',
            rol: 'Desarrollador Full-Stack',
            lugar: 'Administración de Unidad de Apoyo · Registro Estatal de Personas Desaparecidas',
            detalle:
                'Full-stack con enfoque en frontend sobre la plataforma del Registro Estatal de Personas Desaparecidas: ingesta, búsqueda, deduplicación y unificación de registros para el portal de operación y, después, la consulta pública donde las familias buscan cédulas. React y MUI sobre Django REST Framework y PostgreSQL, desplegados con Docker.',
            claves: ['React', 'MUI', 'Django', 'PostgreSQL', 'Docker'],
            logros: [
                'Construí la ingesta, búsqueda, deduplicación y unificación de registros del portal interno de operación.',
                'Entregué la consulta pública, accesible y adaptada a celular, que usan las familias.',
                'Trabajé directo con el personal de operación para levantar requisitos y dar soporte al uso en producción de datos sensibles.',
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
    ],
    entrada:
        'Ingeniero Full-Stack y Forward Deployed Engineer (FDE) con más de 6 años de experiencia profesional diseñando, construyendo, desplegando y operando plataformas web de extremo a extremo en producción. Trabajo directo con responsables y usuarios finales para convertir requisitos ambiguos del mundo real en productos entregados: portales geoespaciales interactivos (SIG / WebGIS), exploradores de datos estadísticos, servicios de búsqueda pública, sistemas de formularios dinámicos y captura de datos, herramientas internas, APIs REST y la infraestructura que los sostiene. Dirigí la arquitectura frontend, los servicios backend y la infraestructura autoalojada de un ecosistema gubernamental de datos estadísticos y geográficos, y extraje ese trabajo en más de 20 librerías de código abierto publicadas en npm y PyPI. Ingeniero nativo en IA que construye con agentes LLM todos los días: harnesses de agentes, Agent Skills, servidores MCP, hooks, plugins, subagentes e ingeniería de contexto para flujos con varios repositorios. Fuerte en ownership de producto, liderazgo técnico, prototipado rápido, entrega de cara al cliente, documentación y acompañamiento a usuarios no técnicos.',
    entradaCorta:
        'Construyo plataformas web de extremo a extremo: el modelo de datos, los servicios de mapas y la interfaz que usa la gente. Trabajo directo con quien las necesita para convertir requisitos ambiguos en productos entregados, y construyo con agentes de IA todos los días: harnesses, skills, servidores MCP y hooks. React y TypeScript al frente, Python y FastAPI detrás, GeoServer y PostGIS para los datos.',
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
