import { ICONOS, PELIGRO } from '../../data/secciones/iconos-pulso';

const SVG = 'http://www.w3.org/2000/svg';
const DURACION = 1400;

interface Tramo {
    g: SVGGElement;
    camino: SVGPathElement;
    fase: number;
}

export interface Viajeros {
    ir: (par: string, reversa: boolean, icono: string, alLlegar: () => void, cuantos?: number) => void;
    parar: () => void;
}

export const sello = (icono: string, movil: boolean, cuenta: number) =>
    `<g class="sello ${icono}${PELIGRO.has(icono) ? ' peligro' : ''}" transform="translate(${movil ? '13 -13' : '17 -17'})"><g class="marca">` +
    `<circle r="9" class="fondo"/><g class="icono">${ICONOS[icono] ?? ICONOS.punto}</g>` +
    `${cuenta > 2 ? `<g class="cuenta" transform="translate(10 -10)"><circle r="7.5"/><text dy="3.4">${cuenta}</text></g>` : ''}</g></g>`;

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
        tramos.forEach(({ g, camino, fase }) => {
            if (!g.ownerSVGElement?.getClientRects().length) return;
            const largo = camino.getTotalLength();
            const u = suave((t + fase) % 1);
            const p = camino.getPointAtLength(largo * (reversa ? 1 - u : u));
            g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        });
    };

    const ir = (par: string, reversa: boolean, icono: string, alLlegar: () => void, cuantos = 1) => {
        parar();
        tramos = ecos.flatMap((svg) => {
            const caminos = Array.from(svg.querySelectorAll<SVGPathElement>(`.eco-arista${par}, .enlace-replica${par}`));
            const porCamino = Math.max(1, Math.ceil(cuantos / caminos.length));
            return caminos.flatMap((camino, c) => Array.from({ length: porCamino }, (_, k) => {
                const g = document.createElementNS(SVG, 'g');
                g.setAttribute('class', `viajero ${icono}${PELIGRO.has(icono) ? ' peligro' : ''}`);
                g.innerHTML = `<g class="marca"><circle r="9" class="fondo"/><g class="icono">${ICONOS[icono] ?? ICONOS.punto}</g></g>`;
                svg.appendChild(g);
                return { g, camino, fase: (k + c / caminos.length) / porCamino };
            }));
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
