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
    let enfocado = -2;
    const medir = () => {
        fin = largo(t);
        ancho = t.clientWidth;
        if (fondo) fondo.style.translate = '';
        piso = fondo ? fondo.offsetTop + fondo.offsetHeight : 0;
        techo = Math.min(piso, (pila?.offsetTop ?? 0) + (pila?.querySelector('li')?.offsetHeight ?? 0) + (fondo?.offsetHeight ?? 0) + 24);
        arranque = (t.querySelector<HTMLElement>('.escenario')?.offsetHeight ?? window.innerHeight) * 1.12;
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
            const v = suave(tramo(ahora, desde, desde + 0.7)) * (1 - suave(tramo(entrada, fin * 0.92, fin)));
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
        let ultimo = -1;
        puestos.forEach((q, i) => {
            const vigente = ahora >= q.desde && ahora <= q.hasta;
            q.li.style.opacity = vigente ? '1' : '0.4';
            q.li.classList.toggle('vigente', vigente);
            if (vigente) ultimo = i;
        });
        if (ultimo !== enfocado) {
            enfocado = ultimo;
            t.dispatchEvent(new CustomEvent('puesto:vigente', { detail: ultimo, bubbles: true }));
        }
    };
    const avanceDe = (i: number) => {
        const q = puestos[i];
        if (!q) return 0;
        const k = Math.max(0, Math.min(1, (q.desde + 0.35 - desde) / Math.max(0.01, hasta - desde)));
        return arranque + k * (fin - arranque) - (t.querySelector<HTMLElement>('.escenario')?.offsetHeight ?? window.innerHeight);
    };
    return { pintar, medir, avanceDe };
}

const RAPIDEZ = 3;

function tarjetas(t: HTMLElement): Pintor {
    const lista = t.querySelector<HTMLElement>('.tarjetas');
    const lamina = t.querySelector<HTMLElement>('.lamina');
    const escenario = t.querySelector<HTMLElement>('.escenario');
    const filas = Array.from(t.querySelectorAll<HTMLElement>('.tarjetas-carrusel')).map((c) => ({ c, pista: c.querySelector<HTMLElement>('.tarjetas-pista'), sobra: 0, contraria: c.classList.contains('contrario') }));
    let lateral = 0;
    let vertical = 0;
    const preparar = () => {
        if (!lista || !lamina || !lista.offsetHeight) return;
        lista.style.translate = '';
        filas.forEach((f) => {
            if (!f.pista) return;
            f.pista.style.translate = '';
            f.sobra = Math.max(0, f.pista.scrollWidth - f.c.clientWidth);
        });
        lateral = Math.max(0, ...filas.map((f) => f.sobra));
        vertical = Math.max(0, lista.scrollHeight - lamina.clientHeight);
        t.style.setProperty('--desborde', `${Math.round(lateral / RAPIDEZ + vertical)}px`);
    };
    const pintar = () => {
        if (!lista || !escenario) return;
        const avance = Math.max(0, escenario.getBoundingClientRect().top - t.getBoundingClientRect().top);
        const q = lateral > 0 ? Math.min(1, (avance * RAPIDEZ) / lateral) : 0;
        filas.forEach((f) => {
            if (!f.pista) return;
            const x = f.contraria ? f.sobra * (1 - q) : f.sobra * q;
            f.pista.style.translate = x > 0 ? `${(-x).toFixed(1)}px 0` : '';
        });
        const y = Math.min(vertical, Math.max(0, avance - lateral / RAPIDEZ));
        lista.style.translate = y > 0 ? `0 ${(-y).toFixed(1)}px` : '';
    };
    const avanceDe = (i: number) => {
        for (const f of filas) {
            const li = f.pista?.querySelector(`.cubierta[data-i="${i}"]`)?.parentElement;
            if (!li || !f.sobra) continue;
            const x = Math.min(f.sobra, Math.max(0, li.offsetLeft - (f.c.clientWidth - li.offsetWidth) / 2));
            const q = f.contraria ? 1 - x / f.sobra : x / f.sobra;
            return (q * lateral) / RAPIDEZ;
        }
        return 0;
    };
    return { pintar, preparar, avanceDe };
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
        avanceDe: (i) => partes[0]?.avanceDe?.(i) ?? 0,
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

    let techos = new Map<HTMLElement, number>();

    const recortar = () => {
        const fondo = window.innerHeight - pie;
        recortables.forEach((el) => {
            const r = el.getBoundingClientRect();
            const techo = techos.get(el) ?? cabecera;
            const arriba = techo === 0 && r.top < -0.5 ? cabecera - r.top : Math.max(0, techo - r.top);
            const abajo = Math.max(0, r.bottom - fondo);
            el.toggleAttribute('data-entrando', r.top > 1 && r.top < window.innerHeight);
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
        escena.toggleAttribute('data-asoma', y + alto - 120 >= (tramos[0]?.t.offsetTop ?? Infinity));
        let pos = 'center';
        if (y >= (tramos[0]?.t.offsetTop ?? finInicio() + portada.offsetHeight) - 1) {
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
            const corrido = deslizar((y - fin + extra(t)) / Math.max(1, extra(t)));
            t.style.setProperty('--deslizar', `${corrido.toFixed(2)}%`);
            t.toggleAttribute('data-deslizando', Math.abs(corrido) > 0.01);
            if (t.dataset.etapa === etapa) return;
            const inicial = t.dataset.etapa === undefined;
            t.dataset.etapa = etapa;
            if (!inicial || etapa === segunda) escena.dispatchEvent(new CustomEvent('vista:poner', { detail: { vista: etapa } }));
        });
    }

    const medir = () => {
        cabecera = lienzo.offsetTop;
        pie = parseFloat(getComputedStyle(lienzo).paddingBottom) || 0;
        techos = new Map(recortables.map((el) => [el, parseFloat(getComputedStyle(el).paddingTop) >= cabecera - 1 && cabecera > 0 ? 0 : cabecera]));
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

    escena.addEventListener('trayectoria:ir', (e) => {
        const destino = tramos.find(({ t }) => t.dataset.panel === 'left');
        if (destino?.pintor?.avanceDe) pagina.ir(destino.t.offsetTop + destino.pintor.avanceDe((e as CustomEvent<number>).detail), desplazamiento());
    });

    escena.addEventListener('proyecto:ir', (e) => {
        const destino = tramos.find(({ t }) => t.dataset.panel === 'top');
        if (!destino) return;
        escena.dispatchEvent(new CustomEvent('vista:poner', { detail: { vista: 'proyectos', inmediato: true } }));
        escena.dispatchEvent(new CustomEvent('modo:poner', { detail: 'tarjetas' }));
        pagina.ir(destino.t.offsetTop + (destino.pintor?.avanceDe?.((e as CustomEvent<number>).detail) ?? 0), desplazamiento());
    });

    ctx.mover = (pos: string, silencioso = false) => {
        const etapa = tramos.find(({ t }) => (t.dataset.etapas ?? '').split(' ')[1] === pos)?.t;
        const destino = etapa ?? tramos.find(({ t }) => t.dataset.panel === pos)?.t;
        const inicioEtapas = !etapa && destino?.dataset.etapas;
        const top = pos === 'right' ? finAnimacion() : pos === 'center' || !destino ? 0 : inicioEtapas ? destino.offsetTop : finDe(destino, etapa ? pos : '');
        pagina.ir(top, silencioso ? 'auto' : desplazamiento());
        return true;
    };
}
