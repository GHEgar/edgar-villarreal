const MAXIMO = 28;
const DURACION = 900;
const DESTELLO = 520;

interface Arista {
    el: SVGPathElement;
    a: number;
    b: number;
}

export function iniciarPulsos(escena: HTMLElement) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cielos = Array.from(escena.querySelectorAll<SVGSVGElement>('.cielo'));
    let vivos = 0;
    let reloj: number | undefined;

    const visible = () => cielos.find((c) => c.getClientRects().length > 0 && c.getBoundingClientRect().width > 0);
    const enVista = (c: SVGSVGElement) => {
        const caja = c.getBoundingClientRect();
        return caja.bottom > 0 && caja.top < window.innerHeight;
    };
    const activo = (c: SVGSVGElement) =>
        (escena.dataset.pos === 'top' || (c.classList.contains('armando') && enVista(c))) && !document.hidden && !reduce.matches && !c.classList.contains('moviendo');

    const aristasDe = (c: SVGSVGElement): Arista[] =>
        Array.from(c.querySelectorAll<SVGPathElement>('.arista.tendida')).map((el) => ({ el, a: Number(el.dataset.a), b: Number(el.dataset.b) }));

    const destellar = (c: SVGSVGElement, i: number) => {
        const nodo = c.querySelector<SVGGElement>(`.nodo[data-i="${i}"]`);
        if (!nodo) return;
        nodo.classList.add('recibe');
        window.setTimeout(() => nodo.classList.remove('recibe'), DESTELLO);
    };

    const enviar = (c: SVGSVGElement, desde: number, previa: Arista | null, saltos: number) => {
        const tendidas = aristasDe(c).filter((x) => x.a === desde || x.b === desde);
        const salidas = tendidas.filter((x) => x.el !== previa?.el);
        const opciones = salidas.length ? salidas : tendidas;
        const ruta = opciones[Math.floor(Math.random() * opciones.length)];
        if (!ruta || vivos >= MAXIMO) return;
        const hacia = ruta.a === desde ? ruta.b : ruta.a;
        const pulso = ruta.el.cloneNode() as SVGPathElement;
        pulso.removeAttribute('class');
        pulso.removeAttribute('stroke-width');
        pulso.removeAttribute('style');
        pulso.classList.add('pulso');
        pulso.style.strokeDasharray = '0.07 2';
        ruta.el.after(pulso);
        vivos++;
        const ida = ruta.a === desde;
        const animacion = pulso.animate(
            [{ strokeDashoffset: ida ? 0.07 : -1 }, { strokeDashoffset: ida ? -1 : 0.07 }],
            { duration: DURACION * (0.7 + Math.random() * 0.6), easing: 'cubic-bezier(.45,0,.55,1)' }
        );
        animacion.onfinish = () => {
            pulso.remove();
            vivos--;
            destellar(c, hacia);
            if (!activo(c) || saltos <= 0) return;
            const azar = Math.random();
            if (azar < 0.5) window.setTimeout(() => enviar(c, hacia, ruta, saltos - 1), 80 + Math.random() * 220);
            else if (azar < 0.72) window.setTimeout(() => enviar(c, hacia, null, 0), 140 + Math.random() * 260);
        };
    };

    const programar = () => {
        window.clearTimeout(reloj);
        reloj = window.setTimeout(() => {
            const c = visible();
            if (c && activo(c)) {
                const aristas = aristasDe(c);
                const inicio = aristas[Math.floor(Math.random() * aristas.length)];
                if (inicio) {
                    destellar(c, inicio.a);
                    enviar(c, inicio.a, null, 1 + Math.floor(Math.random() * 4));
                }
            }
            programar();
        }, 90 + Math.random() * 325);
    };
    programar();
}
