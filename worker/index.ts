interface Dataset {
    writeDataPoint(punto: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void;
}

interface Entorno {
    ASSETS: { fetch(peticion: Request): Promise<Response> };
    EVENTOS?: Dataset;
}

const TIPOS = new Set(['cv', 'correo', 'copiar', 'red', 'proyecto', 'seccion', 'idioma', 'tema']);

const texto = (valor: unknown, maximo: number) => (typeof valor === 'string' ? valor.slice(0, maximo) : '');

const registrar = async (peticion: Request, entorno: Entorno) => {
    if (peticion.method !== 'POST') return new Response(null, { status: 405 });
    const datos: unknown = await peticion.json().catch(() => null);
    if (!datos || typeof datos !== 'object') return new Response(null, { status: 400 });
    const { t, d, l } = datos as Record<string, unknown>;
    const evento = texto(t, 20);
    if (!TIPOS.has(evento)) return new Response(null, { status: 400 });
    const detalle = texto(d, 200);
    const idioma = l === 'es' ? 'es' : 'en';
    const cf = (peticion as Request & { cf?: { country?: string } }).cf;
    const pais = cf?.country ?? '';
    console.log({ evento, detalle, idioma, pais });
    entorno.EVENTOS?.writeDataPoint({ blobs: [evento, detalle, idioma, pais], doubles: [1], indexes: [evento] });
    return new Response(null, { status: 204 });
};

export default {
    fetch(peticion: Request, entorno: Entorno) {
        if (new URL(peticion.url).pathname === '/e') return registrar(peticion, entorno);
        return entorno.ASSETS.fetch(peticion);
    },
};
