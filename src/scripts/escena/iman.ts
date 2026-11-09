interface Celda {
    el: HTMLElement;
    c: number;
    f: number;
    s: number;
}

const tamano = (el: HTMLElement) => (el.classList.contains('t3') ? 3 : el.classList.contains('t2') ? 2 : 1);
const ocupa = (q: Celda) => Array.from({ length: q.s * q.s }, (_, k): [number, number] => [q.c + (k % q.s), q.f + Math.floor(k / q.s)]);
const lejania = (a: Celda, b: Celda) => Math.abs(a.c - b.c) + Math.abs(a.f - b.f);

export function crearIman(lista: HTMLElement) {
    const teselas = () => Array.from(lista.querySelectorAll<HTMLElement>('.tesela'));
    const polo = lista.querySelector<HTMLElement>('.tesela.polo');
    let celdas: Celda[] = [];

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

    const pegadas = () => {
        let cambio = true;
        while (cambio) {
            cambio = false;
            const p = placa();
            const q = sueltas().find((x) => distancia(x.c, x.f, p) === 1);
            if (q) {
                q.el.classList.add('pegada');
                cambio = true;
            }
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

    const cercana = () => {
        const p = placa();
        return sueltas().sort((a, b) => distancia(a.c, a.f, p) - distancia(b.c, b.f, p))[0];
    };

    const soltar = () => {
        teselas().forEach((el) => {
            el.style.gridColumn = '';
            el.style.gridRow = '';
            el.classList.remove('pegada');
        });
        celdas = [];
    };

    const ordenar = () => {
        soltar();
        if (!polo) return;
        polo.classList.add('pegada');
        fijar();
        pegadas();
        for (let k = 0; k < 400; k++) {
            const q = cercana();
            if (!q || !mover(q)) break;
            pegadas();
        }
    };

    lista.addEventListener('mosaico:acomodado', () => {
        if (!celdas.length) return;
        leer();
        teselas().forEach((el) => el !== polo && el.classList.remove('pegada'));
        pegadas();
    });
    return { ordenar, soltar };
}
