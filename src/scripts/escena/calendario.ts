import { contribuciones, enIngles, lang } from './idioma';
import { azar, golpe, iman, lerp, tramo, type Pintor } from './curvas';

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
        return { el, s: Number(el.style.getPropertyValue('--s')) - 1, a, d: 0.35 + azar(`d${i}`) * 0.65, giro: (azar(`g${i}`) - 0.5) * 240, pintada: false };
    });
    const semanas = Math.max(1, ...celdas.map((c) => c.s + 1));
    let radio = 900;
    let aparece = 0;
    const medir = () => {
        radio = Math.min(window.innerWidth, window.innerHeight) * 0.5;
        aparece = (cabeza?.offsetTop ?? 0) + (cabeza?.offsetHeight ?? 0) * 0.3;
    };
    const formato = new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'long', year: 'numeric' });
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
        if (cuenta) cuenta.textContent = `${contribuciones(dias[j]?.[1] ?? 0)} ${enIngles() ? 'that day' : 'ese día'}`;
        const fin = k >= dias.length;
        if (total) total.textContent = (fin ? Number(cifras?.dataset.total ?? suma) : suma).toLocaleString(lang());
        if (activos) activos.textContent = String(conDatos);
        if (recorrido && manual === null) recorrido.value = String(k);
        recorrido?.parentElement?.style.setProperty('--x', String(Number(recorrido.value) / Math.max(1, dias.length)));
    };

    const orden = [...iniciales, ...resto];
    const nota = t.querySelector<HTMLElement>('.nota');
    const corto = window.matchMedia('(max-width: 40rem)').matches ? nota?.dataset.corto : undefined;
    const texto = corto ?? nota?.dataset.texto ?? '';
    const escrito = nota?.querySelector<HTMLElement>('.escrito');
    const pendiente = nota?.querySelector<HTMLElement>('.pendiente');
    if (corto && pendiente) pendiente.textContent = corto;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    let enNombre = 0;
    let enNota = 0;
    let parpadeo = 0;
    const cerrar = () => {
        window.clearTimeout(parpadeo);
        if (enNombre === orden.length && enNota === texto.length) parpadeo = window.setTimeout(() => t.querySelectorAll('.carro').forEach((s) => s.classList.remove('carro')), 2600);
    };
    const teclado = (largo: number, salto: number, espera: (n: number) => number, mostrar: (n: number) => void) => {
        let n = 0;
        let meta = 0;
        let reloj = 0;
        const teclear = () => {
            reloj = 0;
            if (n === meta) return;
            const borra = meta < n;
            n = quieto.matches ? meta : borra ? Math.max(meta, n - salto) : Math.min(meta, n + salto);
            mostrar(n);
            cerrar();
            reloj = window.setTimeout(teclear, borra ? 16 : espera(n));
        };
        return (activo: boolean) => {
            meta = activo ? largo : 0;
            if (!reloj) teclear();
        };
    };
    const tituloNombre = teclado(orden.length, 1, (n) => (n <= iniciales.length ? 170 : 45 + Math.random() * 70), (n) => {
        enNombre = n;
        orden.forEach((s, k) => {
            s.classList.toggle('visible', k < n);
            s.classList.toggle('carro', k === n - 1);
        });
    });
    const descripcion = teclado(texto.length, 4, () => 10, (n) => {
        enNota = n;
        if (escrito) {
            escrito.textContent = texto.slice(0, n);
            escrito.classList.toggle('carro', n > 0 && n < texto.length);
        }
        if (pendiente) pendiente.textContent = texto.slice(n);
    });
    let escribiendo: boolean | null = null;

    const pintar = (p: number, entrada: number) => {
        const activo = entrada > aparece;
        if (activo !== escribiendo) {
            escribiendo = activo;
            tituloNombre(activo);
            descripcion(activo);
        }
        const gris = tramo(p, 0, 0.62) * (semanas + 2);
        celdas.forEach((c) => {
            const v = Math.max(0, Math.min(1, (gris - c.s) / 2));
            const g = iman(v);
            const lejos = radio * c.d * (1 - g);
            c.el.style.translate = g >= 1 ? '' : `${(Math.cos(c.a) * lejos).toFixed(1)}px ${(Math.sin(c.a) * lejos).toFixed(1)}px`;
            c.el.style.rotate = g >= 1 ? '' : `${(c.giro * (1 - g)).toFixed(0)}deg`;
            c.el.style.scale = golpe(v) > 0 ? (1 + golpe(v) * 0.4).toFixed(2) : '';
            c.el.style.opacity = g >= 1 ? '' : lerp(0.35, 1, g).toFixed(2);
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
    const corta = new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short', year: 'numeric' });
    rejilla?.addEventListener('click', (e) => {
        const i = celdas.findIndex((c) => c.el === e.target);
        const celda = celdas[i];
        if (!dato || !celda || !rejilla.parentElement) return;
        const d = new Date(inicio);
        d.setDate(d.getDate() + i);
        const n = dias[i]?.[1] ?? 0;
        dato.textContent = `${contribuciones(n)} · ${corta.format(d)}`;
        const caja = celda.el.getBoundingClientRect();
        const base = rejilla.parentElement.getBoundingClientRect();
        dato.hidden = false;
        const lado = rejilla.offsetHeight > rejilla.offsetWidth;
        dato.classList.toggle('lado', lado);
        const medio = dato.offsetWidth / 2;
        dato.style.left = lado ? `${caja.left - base.left}px` : `${Math.max(medio, Math.min(base.width - medio, caja.left + caja.width / 2 - base.left))}px`;
        dato.style.top = `${caja.top - base.top + (lado ? caja.height / 2 : 0)}px`;
        celdas.forEach((c) => c.el.classList.toggle('elegido', c === celda));
    });
    return { pintar, medir };
}
