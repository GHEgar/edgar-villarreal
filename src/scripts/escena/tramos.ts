import { calendario } from './calendario';
import { crearIman } from './iman';
import { iniciarProgreso } from './progreso';
import { crearPagina, suave as desplazamiento, type Contexto } from './contexto';
import { azar, deslizar, golpe, iman as atraer, largo, lerp, suave, tramo, type Pintor } from './curvas';

const extra = (t: HTMLElement) => (t.dataset.etapas ? (document.querySelector<HTMLElement>('.portada')?.offsetHeight ?? window.innerHeight) : 0);

function carrete(t: HTMLElement): Pintor {
    let hasta = Number(t.dataset.hasta);
    const fondo = t.querySelector<HTMLElement>('.anios-fondo');
    const anios = Array.from(t.querySelectorAll<HTMLElement>('.anios-fondo span'));
    const pila = t.querySelector<HTMLElement>('.pila');
    const lis = Array.from(t.querySelectorAll<HTMLElement>('.pila li'));
    const puestos = lis.map((li, i) => ({
        li,
        dx: 0.2 + azar(`px${i}`) * 0.8,
        x: 0,
        y: 0,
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
    let alto = 600;
    const medir = () => {
        fin = largo(t);
        ancho = t.clientWidth;
        alto = t.querySelector<HTMLElement>('.escenario')?.clientHeight ?? alto;
        if (fondo) fondo.style.translate = '';
        piso = fondo ? fondo.offsetTop + fondo.offsetHeight : 0;
        techo = Math.min(piso, (pila?.offsetTop ?? 0) + (pila?.querySelector('li')?.offsetHeight ?? 0) + (fondo?.offsetHeight ?? 0) + 24);
        arranque = (pila?.offsetTop ?? 0) + (pila?.querySelector('li')?.offsetHeight ?? 0) * 0.5;
        borde = pila?.offsetLeft ?? ancho * 0.1;
        anchos = anios.map((s) => s.offsetWidth);
        paso = ((anchos[0] ?? 200) * 1.25) / 2;
        altos = new Map(puestos.map((q) => [q.li, q.li.offsetHeight + 18]));
        const tope = pila?.offsetTop ?? 0;
        const total = puestos.reduce((s, q) => s + (altos.get(q.li) ?? 64), 0);
        let y = Math.max(alto * 0.3, alto * 0.9 - total) - tope;
        puestos.forEach((q) => {
            q.x = q.dx * Math.max(0, Math.min(ancho * 0.4, ancho - borde - q.li.offsetWidth - 16));
            q.y = y;
            y += altos.get(q.li) ?? 64;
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
        const llegados = puestos.filter((q) => ahora >= q.desde - 0.3).reverse();
        puestos.forEach((q) => {
            const v = tramo(ahora, q.desde - 0.3, q.desde + 0.4);
            const k = atraer(v);
            const i = llegados.indexOf(q);
            const arriba = llegados.slice(0, Math.max(0, i)).reduce((s, x) => s + (altos.get(x.li) ?? 64), 0);
            const vigente = ahora >= q.desde && ahora <= q.hasta;
            q.li.style.translate = k >= 1 ? `0 ${arriba.toFixed(1)}px` : `${((1 - k) * q.x).toFixed(1)}px ${lerp(q.y, arriba, k).toFixed(1)}px`;
            q.li.style.scale = golpe(v) > 0 ? (1 + golpe(v) * 0.05).toFixed(3) : '';
            q.li.style.opacity = String(lerp(0.3, 1, k) * (vigente ? 1 : 0.45));
            q.li.classList.toggle('vigente', vigente);
        });
    };
    return { pintar, medir };
}

function constelacion(t: HTMLElement): Pintor {
    const nodos = Array.from(t.querySelectorAll<SVGGElement>('.cielo .nodo')).map((g) => {
        const svg = g.ownerSVGElement;
        const caja = svg?.viewBox.baseVal;
        const r = Math.min(caja?.width ?? 800, caja?.height ?? 600) * (0.2 + azar(`r${g.dataset.i}`) * 0.25);
        const a = azar(`${g.dataset.i}${svg?.classList.contains('cielo-movil') ? 'm' : 'a'}`) * Math.PI * 2;
        return { g, dx: Math.cos(a) * r, dy: Math.sin(a) * r, t0: 0, orden: azar(`t${g.dataset.i}`) };
    });
    for (const svg of new Set(nodos.map((n) => n.g.ownerSVGElement))) {
        const propios = nodos.filter((n) => n.g.ownerSVGElement === svg).sort((a, b) => a.orden - b.orden);
        propios.forEach((n, k) => (n.t0 = (k / propios.length) * 0.7));
    }
    const llegada = (a: SVGPathElement, i: string | undefined) => (nodos.find((n) => n.g.ownerSVGElement === a.ownerSVGElement && n.g.dataset.i === i)?.t0 ?? 0) + 0.1;
    const aristas = Array.from(t.querySelectorAll<SVGPathElement>('.cielo .arista')).map((a) => ({ a, t0: Math.max(llegada(a, a.dataset.a), llegada(a, a.dataset.b)) }));
    const cielos = Array.from(t.querySelectorAll<SVGSVGElement>('.cielo'));
    const lamina = t.querySelector<HTMLElement>('.lamina');
    let arranque = 0;
    let fin = 1;
    const medir = () => {
        fin = largo(t) - extra(t);
        arranque = (lamina?.offsetTop ?? 0) + window.innerHeight * 0.05;
    };
    let listo = false;
    const pintar = (_p: number, entrada: number) => {
        const p = tramo(entrada, arranque, fin);
        if (p >= 1 && listo) return;
        listo = p >= 1;
        cielos.forEach((c) => c.classList.toggle('armando', !listo));
        nodos.forEach((n) => {
            const v = tramo(p, n.t0, n.t0 + 0.16);
            const k = atraer(v);
            n.g.style.translate = listo ? '' : `${((1 - k) * n.dx).toFixed(1)}px ${((1 - k) * n.dy).toFixed(1)}px`;
            n.g.style.opacity = listo ? '' : lerp(0.35, 1, k).toFixed(2);
            n.g.classList.toggle('pega', !listo && golpe(v) > 0);
        });
        aristas.forEach(({ a, t0 }) => {
            const v = suave(tramo(p, t0, t0 + 0.12));
            a.style.strokeDasharray = listo ? '' : '1';
            a.style.strokeDashoffset = listo ? '' : String(1 - v);
            a.classList.toggle('tendida', listo || v >= 1);
        });
    };
    return { pintar, medir };
}

function teselado(t: HTMLElement): Pintor {
    const lista = t.querySelector<HTMLElement>('.mosaico-stack');
    const iman = lista ? crearIman(lista) : null;
    const escenario = t.querySelector<HTMLElement>('.escenario') ?? t;
    const teselas = Array.from(t.querySelectorAll<HTMLElement>('.tesela')).map((el) => ({ el, ia: el.classList.contains('ia') && !el.classList.contains('polo'), pareja: el, t0: 0 }));
    let arranque = 0;
    let llegada = 1;
    let listo = false;
    const barajar = () => {
        ['t1', 't2', 't3'].forEach((s) => {
            const grupo = teselas.filter((q) => q.el.classList.contains(s));
            const destinos = [...grupo].sort((a, b) => azar(`b${a.el.dataset.tec}`) - azar(`b${b.el.dataset.tec}`));
            grupo.forEach((q, k) => (q.pareja = destinos[k]?.el ?? q.el));
        });
        const polo = lista?.querySelector<HTMLElement>('.polo');
        const lejos = (el: HTMLElement) => Math.hypot(el.offsetLeft - (polo?.offsetLeft ?? 0), el.offsetTop - (polo?.offsetTop ?? 0));
        const ias = teselas.filter((q) => q.ia).sort((a, b) => lejos(a.el) - lejos(b.el));
        teselas.forEach((q) => (q.t0 = q.ia ? 0.45 + (ias.indexOf(q) / Math.max(1, ias.length)) * 0.25 : azar(`d${q.el.dataset.tec}`) * 0.45));
    };
    const medir = () => {
        const alto = escenario.clientHeight;
        llegada = largo(t) * 0.92;
        listo = false;
        if (!lista) return;
        const libre = alto - (escenario.querySelector<HTMLElement>('.titulo-seccion')?.offsetHeight ?? 0) - 24;
        let columnas = window.matchMedia('(max-width: 40rem)').matches ? 12 : 18;
        lista.style.setProperty('--columnas', String(columnas));
        iman?.soltar();
        while (lista.offsetHeight > libre && columnas < 48) lista.style.setProperty('--columnas', String(++columnas));
        iman?.ordenar();
        barajar();
        arranque = lista.offsetTop + alto * 0.08;
    };
    const pintar = (_p: number, entrada: number) => {
        const q0 = tramo(entrada, arranque, llegada);
        if (q0 >= 1 && listo) return;
        listo = q0 >= 1;
        lista?.classList.toggle('armada', listo);
        const pos = new Map(teselas.map((q) => [q.el, [q.el.offsetLeft, q.el.offsetTop] as const]));
        teselas.forEach((q) => {
            if (q.el.classList.contains('arrastrada')) return;
            const t1 = tramo(q0, q.t0, q.t0 + 0.3);
            const v = atraer(t1);
            const [x, y] = pos.get(q.el) ?? [0, 0];
            const [px, py] = pos.get(q.pareja) ?? [x, y];
            q.el.style.translate = v >= 1 ? '' : `${((1 - v) * (px - x)).toFixed(1)}px ${((1 - v) * (py - y)).toFixed(1)}px`;
            q.el.style.scale = golpe(t1) > 0 ? (1 + golpe(t1) * 0.1).toFixed(3) : '';
            q.el.style.zIndex = t1 > 0 && t1 < 1 ? '1' : '';
            if (q.ia) q.el.classList.toggle('pegada', v >= 1);
        });
    };
    return { pintar, medir };
}

const FABRICAS: Record<string, (t: HTMLElement) => Pintor> = {
    left: carrete,
    top: constelacion,
    bottom: teselado,
    right: calendario,
};

export function iniciarTramos(ctx: Contexto) {
    const { escena } = ctx;
    const lienzo = document.getElementById('lienzo');
    const portada = lienzo?.querySelector<HTMLElement>('.portada');
    if (!lienzo || !portada) return;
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
        if (y > portada.offsetHeight * 0.5) {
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
    medir();

    ctx.mover = (pos: string, silencioso = false) => {
        const etapa = tramos.find(({ t }) => (t.dataset.etapas ?? '').split(' ')[1] === pos)?.t;
        const destino = etapa ?? tramos.find(({ t }) => t.dataset.panel === pos)?.t;
        const top = pos === 'center' || !destino ? 0 : finDe(destino, etapa ? pos : '');
        pagina.ir(top, silencioso ? 'auto' : desplazamiento());
        return true;
    };
}
