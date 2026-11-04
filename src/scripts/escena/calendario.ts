import { azar, suave, tramo, type Pintor } from './curvas';

export function calendario(t: HTMLElement): Pintor {
    const cifras = t.querySelector<HTMLElement>('.cifras');
    const cabeza = t.querySelector<HTMLElement>('.encabezado-quien');
    const nombre = Array.from(t.querySelectorAll<HTMLElement>('.nombre-titulo .palabra > span'));
    const iniciales = nombre.filter((s) => s.classList.contains('inicial'));
    const resto = nombre.filter((s) => !s.classList.contains('inicial'));
    const fecha = t.querySelector<HTMLElement>('.fecha');
    const cuenta = t.querySelector<HTMLElement>('.cuenta');
    const total = t.querySelector<HTMLElement>('.total');
    const activos = t.querySelector<HTMLElement>('.activos');
    const recorrido = t.querySelector<HTMLInputElement>('.recorrido');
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
    let aparece = 0;
    const medir = () => {
        radio = Math.max(window.innerWidth, window.innerHeight) * 0.9;
        aparece = (cabeza?.offsetTop ?? 0) + (cabeza?.offsetHeight ?? 0) * 0.3;
    };
    const formato = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    let manual: number | null = null;
    let ultimo = -1;

    const colorear = (k: number) => {
        let suma = 0;
        let conDatos = 0;
        celdas.forEach((c, i) => {
            const pinta = i < k;
            if (pinta !== c.pintada) {
                c.pintada = pinta;
                c.el.classList.toggle('pintado', pinta);
            }
            if (pinta) {
                suma += dias[i]?.[1] ?? 0;
                if ((dias[i]?.[1] ?? 0) > 0) conDatos++;
            }
        });
        const j = Math.max(0, Math.min(dias.length - 1, k - 1));
        const d = new Date(inicio);
        d.setDate(d.getDate() + j);
        if (fecha) fecha.textContent = formato.format(d);
        if (cuenta) cuenta.textContent = `${dias[j]?.[1] === 1 ? '1 contribución' : `${dias[j]?.[1] ?? 0} contribuciones`} ese día`;
        const fin = k >= dias.length;
        if (total) total.textContent = (fin ? Number(cifras?.dataset.total ?? suma) : suma).toLocaleString('es-MX');
        if (activos) activos.textContent = String(conDatos);
        if (recorrido && manual === null) recorrido.value = String(k);
        recorrido?.parentElement?.style.setProperty('--x', String(Number(recorrido.value) / Math.max(1, dias.length)));
    };

    const orden = [...iniciales, ...resto];
    const nota = t.querySelector<HTMLElement>('.nota');
    const texto = nota?.dataset.texto ?? '';
    const escrito = nota?.querySelector<HTMLElement>('.escrito');
    const pendiente = nota?.querySelector<HTMLElement>('.pendiente');
    const largo = orden.length + texto.length;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    let escritas = 0;
    let objetivo = 0;
    let reloj = 0;
    let parpadeo = 0;
    const mostrarLetras = () => {
        const enNombre = escritas <= orden.length;
        orden.forEach((s, k) => {
            s.classList.toggle('visible', k < escritas);
            s.classList.toggle('carro', enNombre && k === escritas - 1 && escritas > 0);
        });
        const n = Math.max(0, escritas - orden.length);
        if (escrito) {
            escrito.textContent = texto.slice(0, n);
            escrito.classList.toggle('carro', !enNombre);
        }
        if (pendiente) pendiente.textContent = texto.slice(n);
        window.clearTimeout(parpadeo);
        if (escritas === largo) parpadeo = window.setTimeout(() => t.querySelectorAll('.carro').forEach((s) => s.classList.remove('carro')), 2600);
    };
    const teclear = () => {
        reloj = 0;
        if (escritas === objetivo) return;
        const borra = objetivo < escritas;
        const salto = escritas >= orden.length ? 4 : 1;
        escritas = quieto.matches ? objetivo : borra ? Math.max(objetivo, escritas - salto) : Math.min(objetivo, escritas + salto);
        mostrarLetras();
        const espera = borra ? 16 : escritas <= iniciales.length ? 170 : escritas <= orden.length ? 45 + Math.random() * 70 : 10;
        reloj = window.setTimeout(teclear, espera);
    };

    const pintar = (p: number, entrada: number) => {
        const meta = entrada > aparece ? largo : 0;
        if (meta !== objetivo) {
            objetivo = meta;
            if (!reloj) teclear();
        }
        const gris = tramo(p, 0, 0.62) * (semanas + 2);
        celdas.forEach((c) => {
            const g = suave(Math.max(0, Math.min(1, (gris - c.s) / 2)));
            c.el.style.translate = g >= 1 ? '' : `${(Math.cos(c.a) * radio * (1 - g)).toFixed(1)}px ${(Math.sin(c.a) * radio * (1 - g)).toFixed(1)}px`;
            c.el.style.rotate = g >= 1 ? '' : `${(c.giro * (1 - g)).toFixed(0)}deg`;
            c.el.style.opacity = g > 0 ? '' : '0';
        });
        if (p !== ultimo) manual = null;
        ultimo = p;
        colorear(manual ?? (p >= 0.9 ? dias.length : Math.floor(tramo(p, 0.18, 0.9) * dias.length)));
    };

    if (recorrido) {
        recorrido.max = String(dias.length);
        recorrido.addEventListener('pointerdown', () => recorrido.classList.add('tomado'));
        ['pointerup', 'pointercancel', 'blur'].forEach((ev) => recorrido.addEventListener(ev, () => recorrido.classList.remove('tomado')));
        const fijar = (k: number) => {
            manual = Math.max(1, Math.min(dias.length, k));
            recorrido.value = String(manual);
            colorear(manual);
        };
        recorrido.addEventListener('input', () => fijar(Number(recorrido.value)));
    }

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
