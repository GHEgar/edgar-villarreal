import type { Idioma } from '../idioma';

type Texto = Record<Idioma, string>;

export type Icono = 'punto' | 'ia' | 'usuario' | 'dato' | 'latido' | 'llave' | 'paquete' | 'espadas' | 'avion' | 'falla';

export type Despliegue = 'sube' | 'mueve' | 'retira';

export type Actor = 'atacante' | 'guardia' | 'agente';

export interface Paso {
    de: string;
    a: string;
    texto: Texto;
    icono: Icono;
    bloquea?: boolean;
    escala?: boolean;
    rafaga?: number;
    despliegue?: Despliegue;
    porcentaje?: number;
    actor?: Actor;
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

const r = (de: string, a: string, es: string, en: string, icono: Icono, rafaga: number, bloquea = false): Paso => ({ ...p(de, a, es, en, icono, bloquea), rafaga });

const d = (de: string, a: string, es: string, en: string, icono: Icono, despliegue: Despliegue, porcentaje?: number): Paso => ({ ...p(de, a, es, en, icono), despliegue, porcentaje, rafaga: porcentaje ? 4 : undefined });

const como = (actor: Actor, paso: Paso): Paso => ({ ...paso, actor });

const GUARDIA = como('guardia', p('bastion', 'sso', 'La guardia entra por la VPN del bastión e identidad le exige MFA: es la única puerta para administrar.', 'On-call connects through the bastion VPN and identity demands MFA: it is the only door to administer.', 'llave'));

export const casos: Caso[] = [
    {
        id: 'ataque',
        categoria: 'seguridad',
        nombre: { es: 'Intento de ataque', en: 'Attack attempt' },
        resumen: { es: 'Una ráfaga maliciosa choca con el borde y nunca toca los datos.', en: 'A malicious burst hits the edge and never reaches the data.' },
        pasos: [
            como('atacante', r('cdn', 'gateway', 'Llega una ráfaga desde internet: el WAF filtra firmas conocidas y el gateway limita la tasa.', 'A burst arrives from the internet: the WAF filters known signatures and the gateway rate-limits.', 'espadas', 6, true)),
            r('gateway', 'obs', 'El gateway reporta cada rechazo: sus logs y métricas llegan a monitoreo.', 'The gateway reports every rejection: its logs and metrics reach monitoring.', 'latido', 3),
            p('obs', 'alertas', 'Monitoreo ve el pico de rechazos y avisa a la guardia.', 'Monitoring sees the spike of rejections and alerts on-call.', 'avion'),
            GUARDIA,
            como('guardia', p('sso', 'gateway', 'Con la sesión validada, la guardia bloquea el origen en el gateway.', 'With a validated session, on-call blocks the origin at the gateway.', 'llave')),
            como('atacante', r('cdn', 'gateway', 'La siguiente ráfaga ya ni siquiera pasa del borde.', 'The next burst does not even get past the edge.', 'espadas', 3, true)),
        ],
    },
    {
        id: 'robo',
        categoria: 'seguridad',
        nombre: { es: 'Credencial robada', en: 'Stolen credential' },
        resumen: { es: 'Alguien consigue una contraseña de administrador: sin el segundo factor no entra, y la credencial se rota sin tocar código.', en: 'Someone gets an admin password: without the second factor it gets nowhere, and the credential is rotated without touching code.' },
        pasos: [
            como('atacante', r('bastion', 'sso', 'Con la contraseña robada intentan entrar una y otra vez: sin MFA, identidad rechaza cada intento y bloquea la cuenta.', 'With the stolen password they try again and again: without MFA, identity rejects every attempt and locks the account.', 'espadas', 5, true)),
            r('sso', 'obs', 'Identidad reporta los intentos fallidos desde un origen extraño.', 'Identity reports the failed attempts from an unusual origin.', 'latido', 3),
            p('obs', 'alertas', 'Monitoreo avisa a la guardia.', 'Monitoring alerts on-call.', 'avion'),
            como('guardia', p('bastion', 'sso', 'La guardia entra con su propio MFA e invalida las sesiones de esa cuenta.', 'On-call signs in with their own MFA and revokes that account’s sessions.', 'llave')),
            como('guardia', p('sso', 'secretos', 'Ordena a la bóveda revocar las credenciales que esa cuenta podía usar y emitir nuevas.', 'It tells the vault to revoke every credential that account could use and issue new ones.', 'llave')),
            p('secretos', 'api', 'La API toma la credencial nueva sin reiniciarse.', 'The API picks up the new credential without restarting.', 'llave'),
            p('secretos', 'mapas', 'Mapas también.', 'So does Maps.', 'llave'),
            p('api', 'db', 'Las conexiones siguen; la credencial vieja ya no abre nada.', 'Connections keep working; the old credential opens nothing.', 'dato'),
            p('secretos', 'runner', 'El siguiente despliegue la lee de la bóveda: nada vive en el código.', 'The next deployment reads it from the vault: nothing lives in the code.', 'llave'),
        ],
    },
    {
        id: 'agente',
        categoria: 'seguridad',
        nombre: { es: 'Agente de IA fuera de sus permisos', en: 'AI agent beyond its permissions' },
        resumen: { es: 'Un asistente recibe instrucciones ocultas en un documento e insiste en leer datos que no le tocan.', en: 'An assistant gets hidden instructions inside a document and keeps trying to read data it should not.' },
        pasos: [
            como('agente', p('cdn', 'gateway', 'El asistente entra por la misma puerta pública que todos.', 'The assistant comes in through the same public door as everyone.', 'ia')),
            p('gateway', 'mcp', 'El gateway lo enruta al servidor MCP.', 'The gateway routes it to the MCP server.', 'ia'),
            p('mcp', 'sso', 'Se autentica: hereda solo los roles de quien lo usa.', 'It authenticates and inherits only its user’s roles.', 'llave'),
            como('agente', r('mcp', 'api', 'Obedece la instrucción oculta y pide datos de otra área, una y otra vez.', 'It follows the hidden instruction and asks for another team’s data, again and again.', 'ia', 4)),
            p('api', 'sso', 'La API valida sus roles con la identidad.', 'The API checks its roles with identity.', 'llave'),
            r('sso', 'api', 'Ese permiso no existe: la API niega cada consulta.', 'That permission does not exist: the API denies every query.', 'falla', 4, true),
            r('api', 'obs', 'La API reporta cada negativa: queda auditada como la de cualquier persona.', 'The API reports every denial: it is audited like anyone else’s.', 'latido', 4),
            p('obs', 'alertas', 'Al pasar el umbral, monitoreo alerta por comportamiento anómalo del agente.', 'Past the threshold, monitoring alerts on the agent’s anomalous behavior.', 'avion'),
        ],
    },
    {
        id: 'nuevo',
        categoria: 'seguridad',
        nombre: { es: 'Servicio nuevo, credencial nueva', en: 'New service, new credential' },
        resumen: { es: 'Nace un servicio y la bóveda le crea su propia credencial de base: nace al pedirla, viaja cifrada y caduca sola.', en: 'A service is born and the vault creates its own database credential: it is born on request, travels encrypted and expires on its own.' },
        pasos: [
            GUARDIA,
            como('guardia', p('sso', 'secretos', 'Crea en la bóveda una política y un rol AppRole para el servicio: solo podrá pedir sus credenciales.', 'It creates a policy and an AppRole in the vault for the service: it can only ask for its own credentials.', 'llave')),
            p('runner', 'secretos', 'El despliegue pide un secret_id envuelto: de un solo uso y con caducidad de segundos.', 'The deployment asks for a wrapped secret_id: single-use and expiring in seconds.', 'llave'),
            p('runner', 'api', 'Despliega el contenedor con su role_id y el secret_id envuelto. Ninguna contraseña viaja en el código.', 'It deploys the container with its role_id and the wrapped secret_id. No password travels in the code.', 'paquete'),
            p('api', 'secretos', 'El servicio se presenta con ambos por TLS; el secret_id se gasta y la bóveda le devuelve un token de una hora.', 'The service presents both over TLS; the secret_id is spent and the vault returns a one-hour token.', 'llave'),
            p('secretos', 'db', 'Con ese token pide credenciales: la bóveda crea en PostgreSQL un usuario nuevo con contraseña aleatoria y vigencia de una hora.', 'With that token it asks for credentials: the vault creates a new PostgreSQL user with a random password and a one-hour lifetime.', 'dato'),
            p('secretos', 'api', 'Entrega usuario y contraseña por TLS. No es un hash: la base necesita la contraseña real, así que va cifrada en tránsito.', 'It delivers user and password over TLS. It is not a hash: the database needs the real password, so it is encrypted in transit.', 'llave'),
            p('api', 'db', 'El servicio conecta con esa credencial; ninguna otra pieza la conoce.', 'The service connects with that credential; no other piece knows it.', 'dato'),
            p('obs', 'secretos', 'Monitoreo registra cada lectura de la bóveda: quién pidió qué y cuándo.', 'Monitoring records every vault read: who asked for what, and when.', 'latido'),
            p('secretos', 'db', 'A la hora la bóveda borra ese usuario; el servicio pide otro y sigue sin reiniciarse.', 'After an hour the vault drops that user; the service asks for another and keeps running without a restart.', 'llave'),
        ],
    },
    {
        id: 'falla',
        categoria: 'resiliencia',
        nombre: { es: 'Falla de la base', en: 'Database failure' },
        resumen: { es: 'Una consulta bloqueada agota las conexiones de la base primaria y la réplica toma su lugar.', en: 'A stuck query exhausts the primary database’s connections and the replica takes over.' },
        pasos: [
            r('api', 'db', 'La API consulta la base y no obtiene respuesta: una consulta bloqueada agotó las conexiones.', 'The API queries the database and gets no answer: a stuck query exhausted the connections.', 'falla', 3, true),
            r('api', 'obs', 'La API reporta los errores y la latencia que sube.', 'The API reports the errors and rising latency.', 'latido', 3),
            p('obs', 'db', 'Monitoreo lo confirma con su chequeo de salud: la base no contesta.', 'Monitoring confirms with its health check: the database does not answer.', 'falla', true),
            p('obs', 'alertas', 'Avisa a la guardia por WhatsApp, Telegram o Discord.', 'It alerts on-call via WhatsApp, Telegram or Discord.', 'avion'),
            GUARDIA,
            como('guardia', p('bastion', 'db', 'Desde el bastión encuentra la causa: conexiones agotadas por la consulta bloqueada.', 'From the bastion they find the cause: connections exhausted by the stuck query.', 'usuario')),
            p('db', 'replica', 'Se promueve la réplica: el servicio vuelve.', 'The replica is promoted: service is back.', 'dato'),
            p('api', 'obs', 'La API vuelve a responder y monitoreo lo confirma.', 'The API answers again and monitoring confirms it.', 'latido'),
            p('respaldo', 'replica', 'Los respaldos siguen saliendo de la réplica.', 'Backups keep running from the replica.', 'dato'),
        ],
    },
    {
        id: 'desastre',
        categoria: 'resiliencia',
        nombre: { es: 'Recuperación ante desastre', en: 'Disaster recovery' },
        resumen: { es: 'Se pierde el sitio principal y todo vuelve desde el respaldo en otro sitio.', en: 'The main site is lost and everything comes back from the off-site backup.' },
        pasos: [
            p('obs', 'db', 'Monitoreo, fuera de banda, hace su chequeo y la base no responde.', 'Out-of-band monitoring runs its check and the database does not answer.', 'falla', true),
            r('obs', 'db', 'Reintenta con espera creciente: tres chequeos fallidos seguidos.', 'It retries with growing backoff: three failed checks in a row.', 'latido', 3, true),
            r('obs', 'api', 'La API tampoco responde: cayó el sitio principal.', 'The API does not answer either: the main site is down.', 'latido', 3, true),
            p('obs', 'alertas', 'Declara la caída y avisa a la guardia.', 'It declares the outage and alerts on-call.', 'avion'),
            GUARDIA,
            p('respaldo', 'replica', 'Se restaura la base desde la copia cifrada en otro sitio.', 'The database is restored from the encrypted off-site copy.', 'dato'),
            p('respaldo', 's3', 'Se restauran los objetos.', 'Objects are restored.', 'paquete'),
            p('runner', 'registro', 'Las imágenes salen del registro, no de un servidor perdido.', 'Images come from the registry, not from a lost server.', 'paquete'),
            p('runner', 'api', 'El runner redespliega los servicios.', 'The runner redeploys the services.', 'paquete'),
            r('obs', 'api', 'Monitoreo vuelve a chequear hasta ver todo en verde dentro del tiempo objetivo.', 'Monitoring checks again until everything is green within the recovery target.', 'latido', 3),
        ],
    },
    {
        id: 'escala',
        categoria: 'entrega',
        nombre: { es: 'Pico de tráfico', en: 'Traffic spike' },
        resumen: { es: 'Llegan miles de usuarios a la vez y la plataforma crece sin caerse.', en: 'Thousands of users arrive at once and the platform grows without going down.' },
        pasos: [
            r('cdn', 'gateway', 'El CDN responde lo que ya tiene en caché; solo lo nuevo llega al gateway.', 'The CDN answers what it already caches; only new requests reach the gateway.', 'usuario', 6),
            r('gateway', 'obs', 'El gateway reporta la tasa de peticiones a monitoreo.', 'The gateway reports the request rate to monitoring.', 'latido', 3),
            e('obs', 'api', 'Monitoreo ve la carga y dispara el autoescalado: más contenedores idénticos de la API.', 'Monitoring sees the load and triggers autoscaling: more identical API containers.', 'latido'),
            e('gateway', 'web', 'El gateway reparte la carga entre réplicas de los frontends, que no guardan estado.', 'The gateway spreads load across frontend replicas, which hold no state.'),
            e('gateway', 'mapas', 'Mapas sirve desde su caché de teselas y suma instancias.', 'Maps serves from its tile cache and adds instances.'),
            p('api', 'cola', 'Lo pesado se encola para no frenar las respuestas.', 'Heavy work is queued so responses stay fast.', 'paquete'),
            r('api', 'db', 'Más réplicas abren más conexiones; el pool las reparte en la base.', 'More replicas open more connections; the pool spreads them over the database.', 'dato', 4),
            r('db', 'obs', 'La base reporta su carga a monitoreo.', 'The database reports its load to monitoring.', 'latido', 2),
            p('db', 'replica', 'Las lecturas se reparten a la réplica; la primaria queda para escribir.', 'Reads go to the replica; the primary keeps the writes.', 'dato'),
            p('obs', 'api', 'Al bajar la carga, monitoreo retira las réplicas sobrantes.', 'When the load drops, monitoring removes the extra replicas.', 'latido'),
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
            d('runner', 'api', 'Se levanta la versión verde junto a la azul, que sigue atendiendo.', 'The green version starts next to the blue one, which keeps serving.', 'paquete', 'sube'),
            r('api', 'obs', 'La verde reporta errores y latencia; monitoreo los compara con la azul.', 'Green reports errors and latency; monitoring compares them with blue.', 'latido', 2),
            d('gateway', 'api', 'El gateway pasa el 10 % del tráfico a la verde.', 'The gateway moves 10% of the traffic to green.', 'usuario', 'mueve', 10),
            d('gateway', 'api', 'Sin errores: 50 %.', 'No errors: 50%.', 'usuario', 'mueve', 50),
            d('gateway', 'api', 'Todo el tráfico va a la verde.', 'All traffic goes to green.', 'usuario', 'mueve', 100),
            d('runner', 'api', 'Nadie notó el cambio: la azul se retira.', 'Nobody noticed the switch: blue is retired.', 'paquete', 'retira'),
        ],
    },
];

export const casosDe = (idioma: Idioma) =>
    casos.map((c) => ({ id: c.id, categoria: categorias[c.categoria][idioma], nombre: c.nombre[idioma], resumen: c.resumen[idioma], pasos: c.pasos.map((x) => ({ de: x.de, a: x.a, texto: x.texto[idioma], icono: x.icono, bloquea: Boolean(x.bloquea), escala: Boolean(x.escala), rafaga: x.rafaga, despliegue: x.despliegue, porcentaje: x.porcentaje, actor: x.actor })) }));
