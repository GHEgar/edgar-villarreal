import { suave as desplazamiento, type Contexto } from './contexto';

type Pintor = { pintar: (p: number) => void; medir?: () => void };

const tramo = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const suave = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rebote = (t: number) => (t <= 0 ? 0 : 1 + 2.6 * (t - 1) ** 3 + 1.6 * (t - 1) ** 2);
const azar = (texto: string) => {
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};

function carrete(t: HTMLElement): Pintor {
    const desde = Number(t.dataset.desde);
    let hasta = Number(t.dataset.hasta);
    const fondo = t.querySelector<HTMLElement>('.anios-fondo');
    const anios = Array.from(t.querySelectorAll<HTMLElement>('.anios-fondo span'));
    const puestos = Array.from(t.querySelectorAll<HTMLElement>('.pila li')).map((li) => ({
        li,
        desde: Number(li.dataset.desde),
        hasta: li.dataset.hasta ? Number(li.dataset.hasta) : Infinity,
    }));
    let paso = 120;
    let ancho = 800;
    let altos = new Map<HTMLElement, number>();
    const medir = () => {
        ancho = t.clientWidth;
        paso = ((anios[0]?.offsetWidth ?? 200) * 1.25) / 2;
        altos = new Map(puestos.map((q) => [q.li, q.li.offsetHeight + 18]));
        anios.forEach((s) => (s.style.left = `${(Number(s.dataset.anio) - desde) * paso}px`));
        const ultimo = anios[anios.length - 1];
        if (ultimo) hasta = Math.max(Number(t.dataset.hasta), Number(ultimo.dataset.anio) + (ancho * 0.62 + ultimo.offsetWidth) / paso + 0.2);
    };
    const pintar = (p: number) => {
        const ahora = lerp(desde, hasta, p);
        if (fondo) fondo.style.translate = `${ancho * 0.62 - (ahora - desde) * paso}px 0`;
        const llegados = puestos.filter((q) => ahora >= q.desde - 0.3).reverse();
        puestos.forEach((q) => {
            const v = suave(tramo(ahora, q.desde - 0.3, q.desde + 0.4));
            const k = llegados.indexOf(q);
            const arriba = llegados.slice(0, Math.max(0, k)).reduce((s, x) => s + (altos.get(x.li) ?? 64), 0);
            const vigente = ahora >= q.desde && ahora <= q.hasta;
            q.li.style.translate = `0 ${lerp(-(altos.get(q.li) ?? 64) * 1.5, arriba, v).toFixed(1)}px`;
            q.li.style.opacity = String(v * (vigente ? 1 : 0.45));
            q.li.classList.toggle('vigente', vigente);
        });
    };
    return { pintar, medir };
}

function constelacion(t: HTMLElement): Pintor {
    const nodos = Array.from(t.querySelectorAll<SVGGElement>('.cielo .nodo')).map((g) => {
        const svg = g.ownerSVGElement;
        const caja = svg?.viewBox.baseVal;
        const r = Math.max(caja?.width ?? 800, caja?.height ?? 600) * 0.85;
        const a = azar(`${g.dataset.i}${svg?.classList.contains('cielo-movil') ? 'm' : 'a'}`) * Math.PI * 2;
        return { g, dx: Math.cos(a) * r, dy: Math.sin(a) * r, t0: 0, orden: azar(`t${g.dataset.i}`) };
    });
    for (const svg of new Set(nodos.map((n) => n.g.ownerSVGElement))) {
        const propios = nodos.filter((n) => n.g.ownerSVGElement === svg).sort((a, b) => a.orden - b.orden);
        propios.forEach((n, k) => (n.t0 = (k / propios.length) * 0.68));
    }
    const aristas = Array.from(t.querySelectorAll<SVGPathElement>('.cielo .arista'));
    const cielos = Array.from(t.querySelectorAll<SVGSVGElement>('.cielo'));
    let listo = false;
    const pintar = (p: number) => {
        if (p >= 1 && listo) return;
        listo = p >= 1;
        cielos.forEach((c) => c.classList.toggle('armando', !listo));
        nodos.forEach((n) => {
            const k = rebote(tramo(p, n.t0, n.t0 + 0.1));
            n.g.style.translate = listo ? '' : `${((1 - k) * n.dx).toFixed(1)}px ${((1 - k) * n.dy).toFixed(1)}px`;
            n.g.style.opacity = listo || k > 0 ? '' : '0';
        });
        const e = tramo(p, 0.8, 1);
        aristas.forEach((a, i) => {
            const v = suave(tramo(e, (i / aristas.length) * 0.6, (i / aristas.length) * 0.6 + 0.4));
            a.style.strokeDasharray = listo ? '' : '1';
            a.style.strokeDashoffset = listo ? '' : String(1 - v);
        });
    };
    return { pintar };
}

function teselado(t: HTMLElement): Pintor {
    const teselas = Array.from(t.querySelectorAll<HTMLElement>('.tesela')).map((el) => {
        const grupo = Number([...el.classList].find((c) => /^g\d$/.test(c))?.slice(1) ?? 0);
        const nombre = el.dataset.tec ?? '';
        return { el, grupo, x: azar(`x${nombre}`) - 0.5, y: azar(`y${nombre}`) - 0.5, s: 1.3 + azar(`s${nombre}`) * 0.7 };
    });
    const lista = t.querySelector<HTMLElement>('.mosaico-stack');
    const escenario = t.querySelector<HTMLElement>('.escenario') ?? t;
    let ancho = 600;
    let alto = 400;
    const medir = () => {
        ancho = escenario.clientWidth;
        alto = escenario.clientHeight;
        if (!lista) return;
        const libre = alto - (escenario.querySelector<HTMLElement>('.titulo-seccion')?.offsetHeight ?? 0) - 24;
        let columnas = window.matchMedia('(max-width: 40rem)').matches ? 12 : 18;
        lista.style.setProperty('--columnas', String(columnas));
        while (lista.offsetHeight > libre && columnas < 48) lista.style.setProperty('--columnas', String(++columnas));
    };
    const pintar = (p: number) =>
        teselas.forEach((q) => {
            const v = suave(tramo(p, 0.08 + (q.grupo / 8) * 0.66, 0.08 + (q.grupo / 8) * 0.66 + 0.26));
            q.el.style.translate = v >= 1 ? '' : `${((1 - v) * q.x * ancho * 0.8).toFixed(1)}px ${((1 - v) * q.y * alto * 0.8).toFixed(1)}px`;
            q.el.style.scale = v >= 1 ? '' : lerp(q.s, 1, v).toFixed(2);
            q.el.style.opacity = v >= 1 ? '' : v.toFixed(2);
        });
    return { pintar, medir };
}

function calendario(t: HTMLElement): Pintor {
    const cifras = t.querySelector<HTMLElement>('.cifras');
    const nombre = Array.from(t.querySelectorAll<HTMLElement>('.nombre-titulo span'));
    const resto = nombre.filter((s) => !s.classList.contains('inicial'));
    const fecha = t.querySelector<HTMLElement>('.fecha');
    const cuenta = t.querySelector<HTMLElement>('.cuenta');
    const total = t.querySelector<HTMLElement>('.total');
    const activos = t.querySelector<HTMLElement>('.activos');
    let dias: Array<[number, number]> = [];
    try {
        dias = JSON.parse(t.querySelector('#datos-github')?.textContent ?? '[]') as Array<[number, number]>;
    } catch {
        dias = [];
    }
    const inicio = new Date(`${cifras?.dataset.inicio ?? '2025-01-01'}T12:00:00`);
    const celdas = Array.from(t.querySelectorAll<HTMLElement>('.dias i')).map((el, i) => {
        const a = azar(`c${i}`) * Math.PI * 2;
        return { el, s: Number(el.style.getPropertyValue('--s')) - 1, a, giro: (azar(`g${i}`) - 0.5) * 540, pintada: false };
    });
    const semanas = Math.max(1, ...celdas.map((c) => c.s + 1));
    let radio = 900;
    const medir = () => (radio = Math.max(window.innerWidth, window.innerHeight) * 0.9);
    const formato = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    const pintar = (p: number) => {
        const escritas = Math.round(tramo(p, 0.02, 0.2) * resto.length);
        resto.forEach((s, k) => s.classList.toggle('escrita', k < escritas));
        nombre.forEach((s) => s.classList.toggle('visible', s.classList.contains('inicial') || s.classList.contains('escrita')));
        const gris = tramo(p, 0, 0.62) * (semanas + 2);
        const color = tramo(p, 0.18, 0.9) * (semanas + 2);
        const k = Math.floor(tramo(p, 0.18, 0.9) * dias.length);
        let suma = 0;
        let conDatos = 0;
        celdas.forEach((c, i) => {
            const g = suave(Math.max(0, Math.min(1, (gris - c.s) / 2)));
            c.el.style.translate = g >= 1 ? '' : `${(Math.cos(c.a) * radio * (1 - g)).toFixed(1)}px ${(Math.sin(c.a) * radio * (1 - g)).toFixed(1)}px`;
            c.el.style.rotate = g >= 1 ? '' : `${(c.giro * (1 - g)).toFixed(0)}deg`;
            c.el.style.opacity = g > 0 ? '' : '0';
            const pinta = color - c.s > 0;
            if (pinta !== c.pintada) {
                c.pintada = pinta;
                c.el.classList.toggle('pintado', pinta);
            }
            if (i < k) {
                suma += dias[i]?.[1] ?? 0;
                if ((dias[i]?.[1] ?? 0) > 0) conDatos++;
            }
        });
        const j = Math.max(0, Math.min(dias.length - 1, k - 1));
        const d = new Date(inicio);
        d.setDate(d.getDate() + j);
        if (fecha) fecha.textContent = formato.format(d);
        if (cuenta) cuenta.textContent = `${dias[j]?.[1] === 1 ? '1 contribución' : `${dias[j]?.[1] ?? 0} contribuciones`} ese día`;
        const fin = p >= 0.9;
        if (total) total.textContent = (fin ? Number(cifras?.dataset.total ?? suma) : suma).toLocaleString('es-MX');
        if (activos) activos.textContent = String(fin ? dias.filter(([, n]) => n > 0).length : conDatos);
    };
    const dato = t.querySelector<HTMLElement>('.dato-dia');
    const rejilla = t.querySelector<HTMLElement>('.dias');
    const corta = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
    rejilla?.addEventListener('click', (e) => {
        const i = celdas.findIndex((c) => c.el === e.target);
        const celda = celdas[i];
        if (!dato || !celda || !rejilla.parentElement) return;
        const d = new Date(inicio);
        d.setDate(d.getDate() + i);
        const n = dias[i]?.[1] ?? 0;
        dato.textContent = `${n === 1 ? '1 contribución' : `${n} contribuciones`} · ${corta.format(d)}`;
        const caja = celda.el.getBoundingClientRect();
        const base = rejilla.parentElement.getBoundingClientRect();
        dato.hidden = false;
        const medio = dato.offsetWidth / 2;
        dato.style.left = `${Math.max(medio, Math.min(base.width - medio, caja.left + caja.width / 2 - base.left))}px`;
        dato.style.top = `${caja.top - base.top}px`;
        celdas.forEach((c) => c.el.classList.toggle('elegido', c === celda));
    });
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
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tramos = Array.from(lienzo.querySelectorAll<HTMLElement>('.tramo')).map((t) => ({ t, pintor: FABRICAS[t.dataset.panel ?? '']?.(t) }));
    let cuadro = 0;

    const progreso = (t: HTMLElement) => {
        if (reducido.matches) return 1;
        const recorrido = t.offsetHeight - lienzo.clientHeight;
        return recorrido > 0 ? Math.max(0, Math.min(1, (lienzo.scrollTop - t.offsetTop) / recorrido)) : 1;
    };

    const actualizar = (todos = false) => {
        cuadro = 0;
        const y = lienzo.scrollTop;
        const alto = lienzo.clientHeight;
        tramos.forEach(({ t, pintor }) => {
            if (todos || (y + alto > t.offsetTop && y < t.offsetTop + t.offsetHeight)) pintor?.pintar(progreso(t));
        });
        let pos = 'center';
        if (y > portada.offsetHeight * 0.5) {
            const centro = y + alto / 2;
            const distancia = (t: HTMLElement) => Math.max(0, t.offsetTop - centro, centro - t.offsetTop - t.offsetHeight);
            pos = [...tramos].sort((a, b) => distancia(a.t) - distancia(b.t))[0]?.t.dataset.panel ?? 'center';
        }
        if (escena.dataset.pos !== pos) {
            escena.dataset.pos = pos;
            escena.dispatchEvent(new CustomEvent('campo:mover', { detail: { pos, silencioso: true } }));
        }
    };

    const medir = () => {
        tramos.forEach(({ pintor }) => pintor?.medir?.());
        actualizar(true);
    };

    lienzo.addEventListener('scroll', () => {
        cuadro ||= window.requestAnimationFrame(() => actualizar());
    }, { passive: true });
    window.addEventListener('resize', medir);
    document.fonts?.ready.then(medir);
    medir();

    ctx.mover = (pos: string) => {
        const destino = tramos.find(({ t }) => t.dataset.panel === pos)?.t;
        const top = pos === 'center' || !destino ? 0 : destino.offsetTop + destino.offsetHeight - lienzo.clientHeight;
        lienzo.scrollTo({ top, behavior: desplazamiento() });
        return true;
    };
}
