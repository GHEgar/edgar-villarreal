import type { Idioma } from '../idioma';

type Texto = Record<Idioma, string>;

export type Icono = 'punto' | 'ia' | 'usuario' | 'dato' | 'latido' | 'llave' | 'paquete' | 'espadas' | 'avion' | 'falla';

export interface Paso {
    de: string;
    a: string;
    texto: Texto;
    icono: Icono;
    bloquea?: boolean;
    escala?: boolean;
}

export type Categoria = 'seguridad' | 'resiliencia' | 'entrega';

export const categorias: Record<Categoria, Texto> = {
    seguridad: { es: 'Seguridad', en: 'Security' },
    resiliencia: { es: 'Resiliencia', en: 'Resilience' },
    entrega: { es: 'Escala y entregas', en: 'Scale and delivery' },
};

export interface Caso {
    id: string;
    categoria: Categoria;
    nombre: Texto;
    resumen: Texto;
    pasos: Paso[];
}

const p = (de: string, a: string, es: string, en: string, icono: Icono = 'punto', bloquea = false): Paso => ({ de, a, texto: { es, en }, icono, bloquea });

const e = (de: string, a: string, es: string, en: string, icono: Icono = 'punto'): Paso => ({ ...p(de, a, es, en, icono), escala: true });

export const casos: Caso[] = [
    {
        id: 'ataque',
        categoria: 'seguridad',
        nombre: { es: 'Intento de ataque', en: 'Attack attempt' },
        resumen: { es: 'Una ráfaga maliciosa choca con el borde y nunca toca los datos.', en: 'A malicious burst hits the edge and never reaches the data.' },
        pasos: [
            p('cdn', 'gateway', 'El WAF filtra firmas conocidas y el gateway limita la tasa.', 'The WAF filters known signatures and the gateway rate-limits.', 'espadas', true),
            p('obs', 'gateway', 'Monitoreo ve el pico de peticiones rechazadas.', 'Monitoring sees the spike of rejected requests.', 'latido'),
            p('obs', 'alertas', 'Avisa a la guardia.', 'It alerts on-call.', 'avion'),
            p('bastion', 'sso', 'Solo la VPN con MFA llega a administrar: no hay otra puerta.', 'Only the VPN with MFA can administer: there is no other door.', 'llave'),
        ],
    },
    {
        id: 'robo',
        categoria: 'seguridad',
        nombre: { es: 'Credencial de administrador robada', en: 'Stolen admin credential' },
        resumen: { es: 'Alguien consigue la contraseña de un administrador; sin el segundo factor no llega a ningún lado.', en: 'Someone gets an admin password; without the second factor it leads nowhere.' },
        pasos: [
            p('bastion', 'sso', 'Con la contraseña robada intentan entrar por la VPN: falta el MFA y la identidad lo rechaza.', 'With the stolen password they try the VPN: MFA is missing and identity rejects it.', 'espadas', true),
            p('obs', 'sso', 'Monitoreo ve intentos fallidos repetidos desde un origen extraño.', 'Monitoring sees repeated failures from an unusual origin.', 'latido'),
            p('obs', 'alertas', 'Avisa a la guardia.', 'It alerts on-call.', 'avion'),
            p('bastion', 'sso', 'La guardia, con su propio MFA, invalida las sesiones de esa cuenta.', 'On-call, with their own MFA, revokes that account’s sessions.', 'llave'),
            p('obs', 'secretos', 'La bóveda rota las credenciales a las que esa cuenta tenía acceso.', 'The vault rotates every credential that account could reach.', 'llave'),
            p('api', 'sso', 'Los tokens de esa cuenta dejan de validar en la API.', 'That account’s tokens stop validating at the API.', 'llave'),
        ],
    },
    {
        id: 'agente',
        categoria: 'seguridad',
        nombre: { es: 'Agente de IA fuera de sus permisos', en: 'AI agent beyond its permissions' },
        resumen: { es: 'Un asistente recibe instrucciones ocultas en un documento e intenta leer datos que no le tocan.', en: 'An assistant gets hidden instructions inside a document and tries to read data it should not.' },
        pasos: [
            p('cdn', 'gateway', 'El asistente entra por la misma puerta pública que todos.', 'The assistant comes in through the same public door as everyone.', 'ia'),
            p('gateway', 'mcp', 'El gateway lo enruta al servidor MCP.', 'The gateway routes it to the MCP server.', 'ia'),
            p('mcp', 'sso', 'Se autentica: hereda solo los roles de quien lo usa.', 'It authenticates and inherits only its user’s roles.', 'llave'),
            p('mcp', 'api', 'Obedece la instrucción oculta y pide datos de otra área.', 'It follows the hidden instruction and asks for another team’s data.', 'ia'),
            p('api', 'sso', 'La API valida sus roles con la identidad.', 'The API checks its roles with identity.', 'llave'),
            p('sso', 'api', 'Ese permiso no existe: la API niega la consulta.', 'That permission does not exist: the API denies the query.', 'falla', true),
            p('obs', 'api', 'El intento queda auditado como el de cualquier persona.', 'The attempt is audited like anyone else’s.', 'latido'),
            p('obs', 'alertas', 'Y alerta por comportamiento anómalo del agente.', 'And it alerts on the agent’s anomalous behavior.', 'avion'),
        ],
    },
    {
        id: 'rotacion',
        categoria: 'seguridad',
        nombre: { es: 'Rotación de secretos', en: 'Secret rotation' },
        resumen: { es: 'Se filtra una credencial y se reemplaza sin tocar código ni detener servicios.', en: 'A credential leaks and is replaced without touching code or stopping services.' },
        pasos: [
            p('obs', 'alertas', 'Monitoreo detecta el uso anómalo de una credencial y avisa.', 'Monitoring detects anomalous use of a credential and alerts.', 'avion'),
            p('bastion', 'sso', 'La guardia entra con MFA.', 'On-call signs in with MFA.', 'llave'),
            p('obs', 'secretos', 'La bóveda revoca la credencial comprometida y emite una nueva.', 'The vault revokes the compromised credential and issues a new one.', 'llave'),
            p('api', 'secretos', 'La API toma la nueva sin reiniciarse.', 'The API picks up the new one without restarting.', 'llave'),
            p('mapas', 'secretos', 'Mapas también.', 'So does Maps.', 'llave'),
            p('api', 'db', 'Las conexiones siguen; la credencial vieja ya no abre nada.', 'Connections keep working; the old credential opens nothing.', 'dato'),
            p('runner', 'secretos', 'El siguiente despliegue la lee de la bóveda: nada vive en el código.', 'The next deployment reads it from the vault: nothing lives in the code.', 'llave'),
        ],
    },
    {
        id: 'falla',
        categoria: 'resiliencia',
        nombre: { es: 'Falla de la base', en: 'Database failure' },
        resumen: { es: 'Se cae la base primaria y la guardia la recupera.', en: 'The primary database fails and on-call recovers it.' },
        pasos: [
            p('obs', 'db', 'Monitoreo detecta que la base no responde.', 'Monitoring detects the database is down.', 'falla', true),
            p('obs', 'alertas', 'Avisa a la guardia por WhatsApp, Telegram o Discord.', 'It alerts on-call via WhatsApp, Telegram or Discord.', 'avion'),
            p('bastion', 'sso', 'La guardia entra por la VPN con MFA.', 'On-call connects through the VPN with MFA.', 'llave'),
            p('bastion', 'db', 'Diagnostica desde el bastión.', 'They diagnose from the bastion.', 'usuario'),
            p('db', 'replica', 'Se promueve la réplica: el servicio vuelve.', 'The replica is promoted: service is back.', 'dato'),
            p('respaldo', 'replica', 'Los respaldos siguen saliendo de la réplica.', 'Backups keep running from the replica.', 'dato'),
        ],
    },
    {
        id: 'desastre',
        categoria: 'resiliencia',
        nombre: { es: 'Recuperación ante desastre', en: 'Disaster recovery' },
        resumen: { es: 'Se pierde el sitio principal y todo vuelve desde el respaldo en otro sitio.', en: 'The main site is lost and everything comes back from the off-site backup.' },
        pasos: [
            p('obs', 'db', 'El sitio principal cae: la base no responde.', 'The main site goes down: the database does not answer.', 'falla', true),
            p('obs', 'alertas', 'Monitoreo, fuera de banda, sigue vivo y avisa a la guardia.', 'Out-of-band monitoring stays up and alerts on-call.', 'avion'),
            p('bastion', 'sso', 'La guardia entra por la VPN con MFA.', 'On-call connects through the VPN with MFA.', 'llave'),
            p('respaldo', 'replica', 'Se restaura la base desde la copia cifrada en otro sitio.', 'The database is restored from the encrypted off-site copy.', 'dato'),
            p('respaldo', 's3', 'Se restauran los objetos.', 'Objects are restored.', 'paquete'),
            p('runner', 'registro', 'Las imágenes salen del registro, no de un servidor perdido.', 'Images come from the registry, not from a lost server.', 'paquete'),
            p('runner', 'api', 'El runner redespliega los servicios.', 'The runner redeploys the services.', 'paquete'),
            p('obs', 'api', 'Monitoreo confirma que todo responde dentro del tiempo objetivo.', 'Monitoring confirms everything answers within the recovery target.', 'latido'),
        ],
    },
    {
        id: 'escala',
        categoria: 'entrega',
        nombre: { es: 'Pico de tráfico', en: 'Traffic spike' },
        resumen: { es: 'Llegan miles de usuarios a la vez y la plataforma crece sin caerse.', en: 'Thousands of users arrive at once and the platform grows without going down.' },
        pasos: [
            p('cdn', 'gateway', 'El CDN responde lo que ya tiene en caché; solo lo nuevo llega al gateway.', 'The CDN answers what it already caches; only new requests reach the gateway.', 'usuario'),
            e('gateway', 'web', 'El gateway reparte la carga entre réplicas de los frontends, que no guardan estado.', 'The gateway spreads load across frontend replicas, which hold no state.'),
            e('gateway', 'api', 'La API escala en horizontal: más contenedores idénticos.', 'The API scales out: more identical containers.'),
            p('api', 'cola', 'Lo pesado se encola para no frenar las respuestas.', 'Heavy work is queued so responses stay fast.', 'paquete'),
            e('gateway', 'mapas', 'Mapas sirve desde su caché de teselas y suma instancias.', 'Maps serves from its tile cache and adds instances.'),
            p('db', 'replica', 'Las lecturas se reparten a la réplica; la primaria queda para escribir.', 'Reads go to the replica; the primary keeps the writes.', 'dato'),
            p('obs', 'api', 'Monitoreo ve la carga y dispara el autoescalado; al bajar, se retiran las réplicas.', 'Monitoring sees the load and triggers autoscaling; when it drops, replicas are removed.', 'latido'),
        ],
    },
    {
        id: 'sincaida',
        categoria: 'entrega',
        nombre: { es: 'Despliegue sin caída', en: 'Zero-downtime release' },
        resumen: { es: 'Sale una versión nueva y nadie lo nota: azul y verde conviven hasta el cambio.', en: 'A new version ships and nobody notices: blue and green coexist until the switch.' },
        pasos: [
            p('runner', 'ci', 'Sale una versión nueva de la CI.', 'A new version comes out of CI.'),
            p('runner', 'registro', 'El runner baja la imagen firmada.', 'The runner pulls the signed image.', 'paquete'),
            p('runner', 'staging', 'Se valida en staging.', 'It is validated in staging.', 'paquete'),
            e('runner', 'api', 'Se levanta la versión verde junto a la azul.', 'The green version starts next to the blue one.', 'paquete'),
            p('obs', 'api', 'Monitoreo compara errores y latencia de la verde.', 'Monitoring compares the green version’s errors and latency.', 'latido'),
            p('gateway', 'api', 'El gateway mueve el tráfico poco a poco a la verde.', 'The gateway gradually shifts traffic to green.', 'usuario'),
            p('gateway', 'web', 'Los usuarios no notan el cambio y la azul se retira.', 'Users never notice and the blue version is retired.', 'usuario'),
        ],
    },
];

export const casosDe = (idioma: Idioma) =>
    casos.map((c) => ({ id: c.id, categoria: categorias[c.categoria][idioma], nombre: c.nombre[idioma], resumen: c.resumen[idioma], pasos: c.pasos.map((x) => ({ de: x.de, a: x.a, texto: x.texto[idioma], icono: x.icono, bloquea: Boolean(x.bloquea), escala: Boolean(x.escala) })) }));
