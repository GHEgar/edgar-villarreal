import type { Textos } from './perfil';

export const textosEn: Textos = {
    rol: 'Full-Stack Engineer · Forward Deployed Engineer · Geospatial & AI agents',
    rolBanner: 'Full-Stack Engineer',
    titulo: 'Edgar Villarreal — Full-Stack Engineer',
    descripcion:
        'Geospatial portals, data visualization and AI agent workflows, shipped end to end. Author of 20+ open-source libraries on npm and PyPI.',
    ubicacion: 'Guadalajara, Jalisco, Mexico',
    idiomas: [
        { idioma: 'Spanish', nivel: 'native' },
        { idioma: 'English', nivel: 'professional technical proficiency, reading and writing' },
    ],
    resumen:
        'Full-Stack Engineer and Forward Deployed Engineer with 6+ years designing, building, deploying and operating end-to-end web platforms in production. I work directly with stakeholders and end users to turn ambiguous requirements into shipped products: geospatial portals, statistical data explorers, public search services, data collection systems, internal tools, REST APIs and the infrastructure behind them. AI-native engineer who builds with LLM agents every day.',
    trayectoria: [
        {
            periodo: '2025 — 2026',
            rol: 'Visual Representations Coordinator',
            lugar: 'Institute of Statistical and Geographical Information of Jalisco',
            detalle:
                'Full-stack, geospatial and platform engineering lead. I owned the architecture and delivery of the institutional WebGIS and statistical data explorer, and of mariachi, the shared FastAPI backend with an MCP server that exposes map data to LLM agents. I operated the geospatial stack (GeoServer, PostGIS, object storage, NGINX gateway) with CI/CD, observability and single sign-on, directed the Intranet, SIEEJ and Vine, set up the MEL design system and extracted the reusable pieces into open-source packages.',
            claves: ['OpenLayers', 'MapLibre', 'React', 'FastAPI', 'GeoServer', 'PostGIS', 'Docker'],
            logros: [
                'Owned the institutional WebGIS: layer catalog, choropleths, H3 hexbins, time-series playback, attribute tables, 2D/3D terrain, PDF export and an embeddable widget.',
                'Built mariachi, the shared FastAPI backend: dynamic forms, reports SDK, multi-tenancy, SLD generation and an MCP server for LLM agents.',
                'Ran DevOps and observability: Proxmox staging mirror, GitHub Actions, Prometheus, Grafana, Loki, GlitchTip and OIDC SSO.',
                'Extracted reusable UI, mapping, iconography and map-export modules into open-source packages on npm and PyPI.',
            ],
        },
        {
            periodo: '2026 — present',
            rol: 'Forward Deployed Engineer',
            lugar: 'Independent consultant',
            detalle:
                'I embed with clients and teams to scope, prototype, build and deploy custom full-stack solutions, from discovery to production rollout, training and support. I launched a client business website on Cloudflare, created VoBo, a multi-instance UAT platform, I am building tukun, a geospatial portal that composes all my libraries, and I contribute to Atlas, an open-source geospatial engine in Rust.',
            claves: ['React', 'TypeScript', 'FastAPI', 'MapLibre', 'Rust', 'Cloudflare', 'Claude Code'],
            logros: [
                'Built and launched a client website (Astro, Tailwind CSS) on Cloudflare Pages with a serverless contact form, SEO and WCAG audits.',
                'Created VoBo, a multi-instance QA / UAT platform where teams validate release cycles and leadership decides deploy or defer per tool.',
                'Building tukun: MapLibre with PMTiles and 3D globe, deck.gl, on-demand OpenLayers, H3 and DuckDB analytics and URL state.',
                'Core contributor to Atlas, a Rust geospatial engine over PostGIS: code reviews, ADRs and issue triage.',
                'Authored garita, a Claude Code / opencode plugin with hooks, guardrails and context linking for 25+ repositories.',
            ],
        },
        {
            periodo: '2020 — 2024',
            rol: 'Full-Stack Developer',
            lugar: 'Support Unit Administration · State Registry of Missing Persons',
            detalle:
                'Frontend-focused full-stack work on the State Registry of Missing Persons platform: data ingestion, search, deduplication and record unification for the operations portal, and then the public search interface where families query records. React and MUI over Django REST Framework and PostgreSQL, deployed with Docker.',
            claves: ['React', 'MUI', 'Django', 'PostgreSQL', 'Docker'],
            logros: [
                'Built data ingestion, search, deduplication and record unification workflows for the internal operations portal.',
                'Delivered the accessible, mobile-friendly public search interface used by families.',
                'Worked directly with operations staff to gather requirements and support production use of sensitive data.',
            ],
        },
        {
            periodo: '2015 — 2022',
            rol: 'B.S. in Computer Engineering',
            lugar: 'University of Guadalajara, CUCEI',
            detalle:
                'Computer engineering at the University Center for Exact Sciences and Engineering: programming, databases, networks and operating systems. I finished it while already working as a developer.',
            claves: ['Programming', 'Databases', 'Networks', 'Operating systems'],
            formacion: true,
        },
        {
            periodo: '2007 — 2011',
            rol: 'Professional Technician in Computer Science',
            lugar: 'University of Guadalajara, Technical High School No. 10',
            detalle:
                'Technical high school in computer science: hardware support and maintenance, local networks and my first steps in programming. My years in computing count from here.',
            claves: ['Tech support', 'Networks', 'Programming'],
            formacion: true,
        },
    ],
    entrada:
        'Full-Stack Engineer and Forward Deployed Engineer (FDE) with 6+ years of professional experience designing, building, deploying and operating end-to-end web platforms in production. I work directly with stakeholders and end users to turn ambiguous, real-world requirements into shipped products: interactive geospatial portals (GIS / WebGIS), statistical data explorers, public search services, dynamic form and data collection systems, internal tools, REST APIs and the infrastructure behind them. Led the frontend architecture, backend services and self-hosted infrastructure of a government statistical and geographic data ecosystem, and extracted that work into 20+ open-source libraries published on npm and PyPI. AI-native engineer who builds with LLM agents every day: agent harnesses, Agent Skills, MCP servers, hooks, plugins, subagents and context engineering for multi-repository workflows. Strong in product ownership, technical leadership, rapid prototyping, customer-facing delivery, documentation and mentoring non-technical users.',
    entradaCorta:
        'I build web platforms end to end: the data model, the map services and the interface people use. I work directly with the people who need them to turn ambiguous requirements into shipped products, and I build with AI agents every day: harnesses, skills, MCP servers and hooks. React and TypeScript up front, Python and FastAPI behind, GeoServer and PostGIS for the data.',
    principios: [
        {
            titulo: 'Reproducible over clever',
            texto:
                'If an environment does not come up with one command, it is not done. That is why every project lives in Docker and a Makefile, from the first day of development to the cloud deployment.',
        },
        {
            titulo: 'Data leads',
            texto:
                'The right model saves more code than any abstraction. What PostGIS and GeoServer solve in the data layer does not have to be reinvented in the browser.',
        },
        {
            titulo: 'Simple survives',
            texto:
                'I prefer a boring piece that runs on its own to an elegant one that demands attention: an SPA behind Nginx with metadata from FastAPI before a server-side rendering framework.',
        },
    ],
};
