interface Celda {
    el: HTMLElement;
    c: number;
    f: number;
    s: number;
}

const SALTO = 'cubic-bezier(0.34, 1.5, 0.5, 1)';
const PULSO = 200;

const tamano = (el: HTMLElement) => (el.classList.contains('t3') ? 3 : el.classList.contains('t2') ? 2 : 1);
const ocupa = (q: Celda) => Array.from({ length: q.s * q.s }, (_, k): [number, number] => [q.c + (k % q.s), q.f + Math.floor(k / q.s)]);
const lejania = (a: Celda, b: Celda) => Math.abs(a.c - b.c) + Math.abs(a.f - b.f);

export function crearIman(lista: HTMLElement) {
    const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const teselas = () => Array.from(lista.querySelectorAll<HTMLElement>('.tesela'));
    const polo = lista.querySelector<HTMLElement>('.tesela.polo');
    let celdas: Celda[] = [];
    let encendido = false;
    let reloj = 0;

    const ubicar = (q: Celda) => {
        q.el.style.gridColumn = `${q.c + 1} / span ${q.s}`;
        q.el.style.gridRow = `${q.f + 1} / span ${q.s}`;
    };

    const fijar = () => {
        const estilo = getComputedStyle(lista);
        const uno = teselas().find((el) => tamano(el) === 1);
        const paso = (uno?.offsetWidth ?? 20) + (parseFloat(estilo.columnGap) || 0);
        const dentro = (el: HTMLElement) => el.offsetParent === lista;
        const x0 = (parseFloat(estilo.paddingLeft) || 0) + (uno && !dentro(uno) ? lista.offsetLeft : 0);
        const y0 = (parseFloat(estilo.paddingTop) || 0) + (uno && !dentro(uno) ? lista.offsetTop : 0);
        celdas = teselas().map((el) => ({ el, c: Math.max(0, Math.round((el.offsetLeft - x0) / paso)), f: Math.max(0, Math.round((el.offsetTop - y0) / paso)), s: tamano(el) }));
        celdas.forEach(ubicar);
    };

    const leer = () => {
        celdas = teselas().map((el) => {
            const [c = 1] = el.style.gridColumn.split('/').map((v) => parseInt(v, 10));
            const [f = 1] = el.style.gridRow.split('/').map((v) => parseInt(v, 10));
            return { el, c: c - 1, f: f - 1, s: tamano(el) };
        });
    };

    const placa = () => celdas.filter((q) => q.el.classList.contains('pegada')).flatMap(ocupa);
    const distancia = (c: number, f: number, p = placa()) => Math.min(...p.map(([x, y]) => Math.abs(x - c) + Math.abs(y - f)));
    const sueltas = () => celdas.filter((q) => q.el.classList.contains('ia') && !q.el.classList.contains('pegada'));

    const pegar = (el: HTMLElement, animar: boolean) => {
        el.classList.add('pegada');
        if (!animar || quieto()) return;
        el.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(0.96)' }, { transform: 'none' }], { duration: 360, easing: SALTO });
        lista.querySelectorAll('.pegada').forEach((p, k) => p.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.18)' }, { filter: 'brightness(1)' }], { duration: 420, delay: k * 40 }));
    };

    const pegadas = (animar: boolean) => {
        let cambio = true;
        while (cambio) {
            cambio = false;
            const p = placa();
            sueltas().forEach((q) => {
                if (cambio || distancia(q.c, q.f, p) !== 1) return;
                pegar(q.el, animar);
                cambio = true;
            });
        }
    };

    const mover = (q: Celda) => {
        const p = placa();
        const d0 = distancia(q.c, q.f, p);
        const candidatas = celdas.filter((o) => o.s === 1 && !o.el.classList.contains('ia')).map((o) => ({ o, d: distancia(o.c, o.f, p), l: lejania(o, q) }));
        const elegir = (validas: typeof candidatas) => validas.sort((a, b) => a.d - b.d || a.l - b.l)[0];
        let mejor = [1, 2, 3, 5, 8, 13, 40].map((radio) => elegir(candidatas.filter((x) => x.l <= radio && x.d < d0))).find(Boolean);
        mejor ??= candidatas.filter((x) => x.d === 1).sort((a, b) => a.l - b.l)[0];
        if (!mejor) return false;
        const { o } = mejor;
        [q.c, q.f, o.c, o.f] = [o.c, o.f, q.c, q.f];
        ubicar(q);
        ubicar(o);
        return true;
    };

    const deslizar = (cambio: () => void) => {
        const antes = new Map(celdas.map((q) => [q.el, q.el.getBoundingClientRect()]));
        cambio();
        if (quieto()) return;
        celdas.forEach(({ el }) => {
            const a = antes.get(el);
            if (!a) return;
            const b = el.getBoundingClientRect();
            const dx = a.left - b.left;
            const dy = a.top - b.top;
            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
            const ia = el.classList.contains('ia');
            el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
                duration: ia ? 300 : 420,
                easing: ia ? 'cubic-bezier(0.5, 0, 0.2, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)',
            });
        });
    };

    const cercana = () => {
        const p = placa();
        return sueltas().sort((a, b) => distancia(a.c, a.f, p) - distancia(b.c, b.f, p))[0];
    };

    const avanzar = () => {
        reloj = 0;
        pegadas(true);
        const q = cercana();
        polo?.classList.toggle('atrae', Boolean(q));
        if (!q) return;
        let movio = false;
        deslizar(() => (movio = mover(q)));
        if (movio) reloj = window.setTimeout(avanzar, PULSO);
    };

    const completar = () => {
        pegadas(false);
        for (let k = 0; k < 400; k++) {
            const q = cercana();
            if (!q || !mover(q)) break;
            pegadas(false);
        }
        polo?.classList.remove('atrae');
    };

    const arrancar = () => {
        if (encendido || !polo) return;
        encendido = true;
        polo.classList.add('pegada');
        fijar();
        if (quieto()) completar();
        else avanzar();
    };

    const soltar = () => {
        window.clearTimeout(reloj);
        reloj = 0;
        teselas().forEach((el) => {
            el.style.gridColumn = '';
            el.style.gridRow = '';
            if (el !== polo) el.classList.remove('pegada');
        });
        celdas = [];
    };

    const rehacer = () => {
        if (!encendido) return;
        soltar();
        fijar();
        completar();
    };

    const revisar = () => {
        if (!encendido) return;
        leer();
        teselas().forEach((el) => {
            if (el !== polo) el.classList.remove('pegada');
        });
        pegadas(false);
        if (!reloj) reloj = window.setTimeout(avanzar, PULSO * 2);
    };

    lista.addEventListener('mosaico:acomodado', revisar);
    return { arrancar, soltar, rehacer };
}
