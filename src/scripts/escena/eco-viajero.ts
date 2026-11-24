import { ICONOS, PELIGRO } from '../../data/secciones/iconos-pulso';

const SVG = 'http://www.w3.org/2000/svg';
const DURACION = 1400;

interface Tramo {
    g: Element;
    puntos: number[];
    fase: number;
    capa?: { k: number; x: number; y: number };
}

const MUESTRAS = 64;

const muestrear = (camino: SVGPathElement) => {
    const largo = camino.getTotalLength();
    return Array.from({ length: MUESTRAS + 1 }, (_, i) => {
        const p = camino.getPointAtLength((largo * i) / MUESTRAS);
        return [p.x, p.y];
    }).flat();
};

export interface Viajeros {
    ir: (par: string, reversa: boolean, icono: string, alLlegar: () => void, cuantos?: number) => void;
    parar: () => void;
}

export const enVm = (svg: SVGSVGElement, id: string) => Boolean(svg.querySelector(`.vm[data-miembros~="${id}"]`));

export const sello = (icono: string, movil: boolean, cuenta: number, lado = false) =>
    `<g class="sello ${icono}${PELIGRO.has(icono) ? ' peligro' : ''}" transform="translate(${lado ? (movil ? '19 0' : '27 0') : movil ? '13 -13' : '17 -17'})"><g class="marca">` +
    `<circle r="9" class="fondo"/><g class="icono">${ICONOS[icono] ?? ICONOS.punto}</g>` +
    `${cuenta > 2 ? `<g class="cuenta" transform="translate(10 -10)"><circle r="7.5"/><text dy="3.4">${cuenta}</text></g>` : ''}</g></g>`;

const capas = new WeakMap<SVGSVGElement, HTMLElement>();

const capaDe = (svg: SVGSVGElement) => {
    let capa = capas.get(svg);
    if (!capa) {
        capa = document.createElement('div');
        capa.className = 'capa-viajeros';
        capa.setAttribute('aria-hidden', 'true');
        svg.after(capa);
        capas.set(svg, capa);
    }
    const padre = capa.offsetParent ?? document.body;
    const r = svg.getBoundingClientRect();
    const q = padre.getBoundingClientRect();
    capa.style.left = `${r.left - q.left - padre.clientLeft + padre.scrollLeft}px`;
    capa.style.top = `${r.top - q.top - padre.clientTop + padre.scrollTop}px`;
    const m = svg.getScreenCTM();
    return { capa, k: m?.a ?? 1, x: (m?.e ?? r.left) - r.left, y: (m?.f ?? r.top) - r.top };
};

const suave = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function crearViajeros(ecos: SVGSVGElement[]): Viajeros {
    let cuadro = 0;
    let tramos: Tramo[] = [];
    const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const parar = () => {
        window.cancelAnimationFrame(cuadro);
        tramos.forEach(({ g }) => g.remove());
        tramos = [];
    };

    const colocar = (t: number, reversa: boolean) => {
        tramos.forEach(({ g, puntos, fase, capa }) => {
            const u = suave((t + fase) % 1);
            const s = (reversa ? 1 - u : u) * MUESTRAS;
            const i = Math.min(MUESTRAS - 1, Math.floor(s));
            const f = s - i;
            const x = puntos[i * 2] + (puntos[i * 2 + 2] - puntos[i * 2]) * f;
            const y = puntos[i * 2 + 1] + (puntos[i * 2 + 3] - puntos[i * 2 + 1]) * f;
            if (capa) (g as HTMLElement).style.transform = `translate3d(${(capa.x + x * capa.k).toFixed(1)}px, ${(capa.y + y * capa.k).toFixed(1)}px, 0)`;
            else g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        });
    };

    const ir = (par: string, reversa: boolean, icono: string, alLlegar: () => void, cuantos = 1) => {
        parar();
        tramos = ecos.filter((svg) => svg.getClientRects().length && !svg.matches('.eco-movil.eco-bajo')).flatMap((svg) => {
            const caminos = Array.from(svg.querySelectorAll<SVGPathElement>(`.eco-arista${par}, .enlace-replica${par}`));
            const porCamino = Math.max(1, Math.ceil(cuantos / caminos.length));
            const html = svg.classList.contains('eco-movil') ? capaDe(svg) : null;
            const clase = `viajero ${icono}${PELIGRO.has(icono) ? ' peligro' : ''}`;
            const marca = `<g class="marca"><circle r="9" class="fondo"/><g class="icono">${ICONOS[icono] ?? ICONOS.punto}</g></g>`;
            return caminos.flatMap((camino, c) => {
                const puntos = muestrear(camino);
                return Array.from({ length: porCamino }, (_, k) => {
                    const fase = (k + c / caminos.length) / porCamino;
                    if (html) {
                        const lado = 28 * html.k;
                        const el = document.createElement('div');
                        el.className = 'viajero-html';
                        el.innerHTML = `<svg class="eco" viewBox="-14 -14 28 28" width="${lado.toFixed(1)}" height="${lado.toFixed(1)}" style="margin:${(-lado / 2).toFixed(1)}px 0 0 ${(-lado / 2).toFixed(1)}px"><g class="${clase}">${marca}</g></svg>`;
                        html.capa.append(el);
                        return { g: el, puntos, fase, capa: html };
                    }
                    const g = document.createElementNS(SVG, 'g');
                    g.setAttribute('class', clase);
                    g.innerHTML = marca;
                    svg.appendChild(g);
                    return { g, puntos, fase };
                });
            });
        });
        if (quieto()) {
            colocar(0.5, reversa);
            alLlegar();
            return;
        }
        const inicio = performance.now();
        let vuelta = 0;
        const animar = (ahora: number) => {
            const transcurrido = ahora - inicio;
            const ciclo = Math.floor(transcurrido / DURACION);
            if (ciclo > vuelta) {
                vuelta = ciclo;
                alLlegar();
            }
            colocar((transcurrido % DURACION) / DURACION, reversa);
            cuadro = window.requestAnimationFrame(animar);
        };
        cuadro = window.requestAnimationFrame(animar);
    };

    return { ir, parar };
}
