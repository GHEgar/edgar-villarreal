import { curva, juntar, rotulo, type Lienzo, type Punto } from '../../data/secciones/cielo';

const DURACION = 820;
const suave = (t: number) => 1 - (1 - t) ** 4;

export function crearCielo(svg: SVGSVGElement, libre: Punto[], vecinos: number[][], base: Lienzo) {
    let lienzo = base;
    let CENTRO = lienzo.centro;
    const original: Punto[] = libre.map(([x, y]) => [x, y]);
    const nodos = Array.from(svg.querySelectorAll<SVGGElement>('.nodo'));
    const aristas = Array.from(svg.querySelectorAll<SVGPathElement>('.arista'));
    const marcas = Array.from(svg.querySelectorAll<SVGPathElement>('.regla .marca'));
    const actual: Punto[] = libre.map(([x, y]) => [x, y]);
    let cuadro = 0;

    const colocar = (centro: Punto | null) => {
        nodos.forEach((g) => {
            const i = Number(g.dataset.i);
            const [x, y] = actual[i] ?? CENTRO;
            g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
            const texto = g.querySelector('text');
            if (!texto) return;
            const r = rotulo([x, y], g.classList.contains('producto'), centro, lienzo);
            texto.setAttribute('x', String(r.x));
            texto.setAttribute('y', String(r.y));
            texto.setAttribute('text-anchor', r.ancla);
        });
        aristas.forEach((a) => {
            a.setAttribute('d', curva(actual[Number(a.dataset.a)] ?? CENTRO, actual[Number(a.dataset.b)] ?? CENTRO, centro ?? CENTRO));
        });
    };

    const mover = (destino: Punto[], centro: Punto | null) => {
        cancelAnimationFrame(cuadro);
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const origen = actual.map(([x, y]): Punto => [x, y]);
        const retraso = origen.map(([x, y]) => Math.min(160, Math.hypot(x - CENTRO[0], y - CENTRO[1]) * 0.45));
        const fin = () => svg.classList.remove('moviendo');
        if (quieto) {
            destino.forEach((p, i) => (actual[i] = [p[0], p[1]]));
            colocar(centro);
            fin();
            return;
        }
        svg.classList.add('moviendo');
        const t0 = performance.now();
        const paso = (ahora: number) => {
            let falta = false;
            destino.forEach(([dx, dy], i) => {
                const [ox, oy] = origen[i] ?? [dx, dy];
                const t = Math.min(1, Math.max(0, (ahora - t0 - (retraso[i] ?? 0)) / DURACION));
                if (t < 1) falta = true;
                const k = suave(t);
                actual[i] = [ox + (dx - ox) * k, oy + (dy - oy) * k];
            });
            colocar(centro);
            if (falta) cuadro = requestAnimationFrame(paso);
            else fin();
        };
        cuadro = requestAnimationFrame(paso);
    };

    const marcar = (cerca: Set<number>, elegido: number | null) => {
        marcas.forEach((m) => {
            const i = Number(m.dataset.i);
            m.classList.toggle('cerca', cerca.has(i));
            m.classList.toggle('activa', i === elegido);
        });
    };

    let centroActual: Punto | null = null;

    return {
        ajustar: (k: number) => {
            lienzo = { ...base, alto: base.alto * k, y0: base.y0 * k, y1: base.y1 * k, ry: base.ry * k, centro: [base.centro[0], base.centro[1] * k] };
            CENTRO = lienzo.centro;
            const xs = original.map(([x]) => x);
            const [mx, Mx] = [Math.min(...xs), Math.max(...xs)];
            const [a, b] = [base.x0 + 8, base.x1 - 14];
            const ex = Mx > mx ? (b - a) / (Mx - mx) : 1;
            original.forEach(([x, y], i) => {
                const p: Punto = [a + (x - mx) * ex, y * k];
                libre[i] = p;
                actual[i] = [p[0], p[1]];
            });
            svg.setAttribute('viewBox', `0 0 ${base.ancho} ${(base.alto * k).toFixed(1)}`);
            colocar(centroActual);
        },
        arrastrar: (i: number, punto: Punto) => {
            cancelAnimationFrame(cuadro);
            actual[i] = punto;
            libre[i] = [punto[0], punto[1]];
            colocar(centroActual);
        },
        juntar: (i: number) => {
            marcar(new Set(vecinos[i] ?? []), i);
            centroActual = CENTRO;
            mover(juntar(i, vecinos[i] ?? [], libre, lienzo), CENTRO);
        },
        soltar: () => {
            marcar(new Set(), null);
            centroActual = null;
            mover(libre, null);
        },
    };
}
