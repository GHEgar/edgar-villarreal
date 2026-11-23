import { crearIman } from './iman';
import { iniciarProgreso } from './progreso';
import { crearPagina, suave as desplazamiento, type Contexto } from './contexto';
import { deslizar, largo, lerp, suave, tramo, type Pintor } from './curvas';

const extra = (t: HTMLElement) => (t.dataset.etapas ? (document.querySelector<HTMLElement>('.portada')?.offsetHeight ?? window.innerHeight) : 0);

function carrete(t: HTMLElement): Pintor {
    let hasta = Number(t.dataset.hasta);
    const fondo = t.querySelector<HTMLElement>('.anios-fondo');
    const anios = Array.from(t.querySelectorAll<HTMLElement>('.anios-fondo span'));
    const pila = t.querySelector<HTMLElement>('.pila');
    const lis = Array.from(t.querySelectorAll<HTMLElement>('.pila li'));
    const puestos = lis.map((li) => ({
        li,
        desde: Number(li.dataset.desde),
        hasta: li.dataset.hasta ? Number(li.dataset.hasta) : Infinity,
    }));
    const desde = Math.max(Number(t.dataset.desde), Math.min(...puestos.map((q) => q.desde)) - 0.3);
    let paso = 120;
    let ancho = 800;
    let borde = 80;
    let anchos: number[] = [];
    let altos = new Map<HTMLElement, number>();
    let arranque = 0;
    let piso = 0;
    let techo = 0;
    let fin = 1;
    const medir = () => {
        fin = largo(t);
        ancho = t.clientWidth;
        if (fondo) fondo.style.translate = '';
        piso = fondo ? fondo.offsetTop + fondo.offsetHeight : 0;
        techo = Math.min(piso, (pila?.offsetTop ?? 0) + (pila?.querySelector('li')?.offsetHeight ?? 0) + (fondo?.offsetHeight ?? 0) + 24);
        arranque = (pila?.offsetTop ?? 0) + (pila?.querySelector('li')?.offsetHeight ?? 0) * 0.5;
        borde = pila?.offsetLeft ?? ancho * 0.1;
        anchos = anios.map((s) => s.offsetWidth);
        paso = ((anchos[0] ?? 200) * 1.25) / 2;
        altos = new Map(puestos.map((q) => [q.li, q.li.offsetHeight + 18]));
        let arriba = 0;
        [...puestos].reverse().forEach((q) => {
            q.li.style.translate = `0 ${arriba.toFixed(1)}px`;
            arriba += altos.get(q.li) ?? 64;
        });
        const ultimo = anios[anios.length - 1];
        if (ultimo) hasta = Math.max(Number(t.dataset.hasta), Number(ultimo.dataset.anio) + (ancho * 0.62 - borde) / paso + 0.4);
    };
    const pintar = (_p: number, entrada: number) => {
        const ahora = lerp(desde, hasta, tramo(entrada, arranque, fin));
        if (fondo) {
            const v = suave(tramo(ahora, desde, desde + 0.7));
            fondo.style.translate = `0 ${(Math.min(piso, Math.max(techo, entrada - 16)) - piso).toFixed(1)}px`;
            fondo.style.opacity = v >= 1 ? '' : v.toFixed(2);
        }
        const natural = anios.map((s) => ancho * 0.62 - (ahora - Number(s.dataset.anio)) * paso);
        anios.forEach((s, i) => {
            const x = natural[i] ?? 0;
            const siguiente = natural[i + 1];
            const tope = siguiente === undefined ? Infinity : siguiente - (anchos[i] ?? 0) - paso * 0.2;
            s.style.translate = `${Math.min(Math.max(x, borde), tope).toFixed(1)}px 0`;
        });
        puestos.forEach((q) => {
            const vigente = ahora >= q.desde && ahora <= q.hasta;
            q.li.style.opacity = vigente ? '1' : '0.4';
            q.li.classList.toggle('vigente', vigente);
        });
    };
    return { pintar, medir };
}

function tarjetas(t: HTMLElement): Pintor {
    const lista = t.querySelector<HTMLElement>('.tarjetas');
    const lamina = t.querySelector<HTMLElement>('.lamina');
    const escenario = t.querySelector<HTMLElement>('.escenario');
    let desborde = 0;
    const preparar = () => {
        if (!lista || !lamina || !lista.offsetHeight) return;
        lista.style.translate = '';
        desborde = Math.max(0, lista.scrollHeight - lamina.clientHeight);
        t.style.setProperty('--desborde', `${Math.round(desborde)}px`);
    };
    const pintar = () => {
        if (!lista || !escenario) return;
        const avance = escenario.getBoundingClientRect().top - t.getBoundingClientRect().top;
        const y = Math.min(desborde, Math.max(0, avance));
        lista.style.translate = y > 0 ? `0 ${(-y).toFixed(1)}px` : '';
    };
    return { pintar, preparar };
}

function mosaico(t: HTMLElement): Pintor {
    const caja = t.querySelector<HTMLElement>('.teselado');
    const lista = t.querySelector<HTMLElement>('.mosaico-stack');
    const iman = lista ? crearIman(lista) : null;
    const medir = () => {
        if (!caja || !lista || !caja.clientHeight) return;
        const libre = caja.clientHeight - 8;
        let columnas = window.matchMedia('(max-width: 40rem)').matches ? 12 : 18;
        lista.style.setProperty('--columnas', String(columnas));
        iman?.soltar();
        while (lista.offsetHeight > libre && columnas < 48) lista.style.setProperty('--columnas', String(++columnas));
        iman?.ordenar();
        lista.classList.add('armada');
    };
    return { pintar: () => {}, medir };
}

function proyectos(t: HTMLElement): Pintor {
    const partes = [tarjetas(t), mosaico(t)];
    return {
        preparar: () => partes.forEach((q) => q.preparar?.()),
        medir: () => partes.forEach((q) => q.medir?.()),
        pintar: (p, entrada) => partes.forEach((q) => q.pintar(p, entrada)),
    };
}

const FABRICAS: Record<string, (t: HTMLElement) => Pintor> = {
    left: carrete,
    top: proyectos,
};

export function iniciarTramos(ctx: Contexto) {
    const { escena } = ctx;
    const lienzo = document.getElementById('lienzo');
    const portada = lienzo?.querySelector<HTMLElement>('.portada');
    const inicioTramo = lienzo?.querySelector<HTMLElement>('.inicio-tramo');
    if (!lienzo || !portada || !inicioTramo) return;
    const finInicio = () => inicioTramo.offsetHeight - portada.offsetHeight;
    const finAnimacion = () => finInicio() - (parseFloat(getComputedStyle(inicioTramo).getPropertyValue('--reposo-inicio')) || 0) * portada.offsetHeight;
    const pagina = crearPagina(lienzo);
    const barra = escena.querySelector<HTMLCanvasElement>('canvas.progreso');
    const cuerda = barra ? iniciarProgreso(pagina, barra) : null;
    if (cuerda) ctx.jalarCuerda = cuerda.jalar;
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tramos = Array.from(lienzo.querySelectorAll<HTMLElement>('.tramo')).map((t) => ({ t, pintor: FABRICAS[t.dataset.panel ?? '']?.(t) }));
    const recortables = Array.from(lienzo.querySelectorAll<HTMLElement>('.escenario, .pie-sitio'));
    let cuadro = 0;
    let largos = new Map<HTMLElement, number>();
    let cabecera = 0;
    let pie = 0;

    const progreso = (t: HTMLElement) => {
        if (reducido.matches) return 1;
        const recorrido = (largos.get(t) ?? t.offsetHeight) - pagina.alto();
        return recorrido > 0 ? Math.max(0, Math.min(1, (pagina.y() - t.offsetTop) / recorrido)) : 1;
    };

    const recortar = () => {
        const fondo = window.innerHeight - pie;
        recortables.forEach((el) => {
            const r = el.getBoundingClientRect();
            const arriba = Math.max(0, cabecera - r.top);
            const abajo = Math.max(0, r.bottom - fondo);
            el.style.clipPath = arriba > 0.5 || abajo > 0.5 ? `inset(${arriba.toFixed(1)}px 0 ${abajo.toFixed(1)}px)` : '';
        });
    };

    let anclaje: { t: HTMLElement; fraccion: number } | null = null;

    const actualizar = (todos = false) => {
        cuadro = 0;
        const y = pagina.y();
        const vigente = tramos.find(({ t }) => t.dataset.panel === escena.dataset.pos)?.t;
        if (!todos) anclaje = vigente ? { t: vigente, fraccion: (y - vigente.offsetTop) / vigente.offsetHeight } : null;
        const alto = pagina.alto();
        recortar();
        tramos.forEach(({ t, pintor }) => {
            if (todos || (y + alto > t.offsetTop && y < t.offsetTop + t.offsetHeight)) pintor?.pintar(progreso(t), reducido.matches ? Infinity : y + alto - t.offsetTop);
        });
        escena.toggleAttribute('data-desplazado', y > 4);
        let pos = 'center';
        if (y > finInicio() + portada.offsetHeight * 0.5) {
            const centro = y + alto / 2;
            const distancia = (t: HTMLElement) => Math.max(0, t.offsetTop - centro, centro - t.offsetTop - t.offsetHeight);
            pos = [...tramos].sort((a, b) => distancia(a.t) - distancia(b.t))[0]?.t.dataset.panel ?? 'center';
        }
        if (!reducido.matches) etapas(y, alto);
        if (escena.dataset.pos !== pos) {
            escena.dataset.pos = pos;
            escena.dispatchEvent(new CustomEvent('campo:mover', { detail: { pos, silencioso: true } }));
        }
    };

    const finDe = (t: HTMLElement, etapa: string) =>
        t.offsetTop + (largos.get(t) ?? t.offsetHeight) - pagina.alto() - (etapa === (t.dataset.etapas ?? '').split(' ')[1] ? 0 : extra(t));

    function etapas(y: number, alto: number) {
        tramos.forEach(({ t }) => {
            const [primera, segunda] = (t.dataset.etapas ?? '').split(' ');
            if (!primera || !segunda) return;
            const fin = t.offsetTop + (largos.get(t) ?? t.offsetHeight) - alto;
            const etapa = y >= fin - extra(t) / 2 ? segunda : primera;
            t.style.setProperty('--deslizar', `${deslizar((y - fin + extra(t)) / Math.max(1, extra(t))).toFixed(2)}%`);
            if (t.dataset.etapa === etapa) return;
            const inicial = t.dataset.etapa === undefined;
            t.dataset.etapa = etapa;
            if (!inicial || etapa === segunda) escena.dispatchEvent(new CustomEvent('vista:poner', { detail: { vista: etapa } }));
        });
    }

    const medir = () => {
        cabecera = lienzo.offsetTop;
        pie = parseFloat(getComputedStyle(lienzo).paddingBottom) || 0;
        tramos.forEach(({ pintor }) => pintor?.preparar?.());
        largos = new Map(tramos.map(({ t }) => [t, largo(t)]));
        tramos.forEach(({ pintor }) => pintor?.medir?.());
        actualizar(true);
    };

    window.addEventListener('scroll', () => {
        cuadro ||= window.requestAnimationFrame(() => actualizar());
    }, { passive: true });
    let tamano = `${window.innerWidth}x${window.innerHeight}`;
    window.addEventListener('resize', () => {
        const nuevo = `${window.innerWidth}x${window.innerHeight}`;
        const ancla = nuevo === tamano ? null : anclaje;
        tamano = nuevo;
        window.requestAnimationFrame(() => {
            if (ancla) pagina.ir(ancla.t.offsetTop + ancla.fraccion * ancla.t.offsetHeight);
            medir();
        });
    });
    document.fonts?.ready.then(medir);
    escena.addEventListener('modo:cambio', () => window.requestAnimationFrame(medir));
    medir();

    ctx.mover = (pos: string, silencioso = false) => {
        const etapa = tramos.find(({ t }) => (t.dataset.etapas ?? '').split(' ')[1] === pos)?.t;
        const destino = etapa ?? tramos.find(({ t }) => t.dataset.panel === pos)?.t;
        const inicioEtapas = !etapa && destino?.dataset.etapas;
        const top = pos === 'right' ? finAnimacion() : pos === 'center' || !destino ? 0 : inicioEtapas ? destino.offsetTop : finDe(destino, etapa ? pos : '');
        pagina.ir(top, silencioso ? 'auto' : desplazamiento());
        return true;
    };
}
