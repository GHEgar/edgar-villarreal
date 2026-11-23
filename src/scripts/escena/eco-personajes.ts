import { ICONOS } from '../../data/secciones/iconos-pulso';
import { enVm } from './eco-viajero';

const SVGNS = 'http://www.w3.org/2000/svg';
const clave = (li: HTMLLIElement) => `${li.dataset.actor}@${li.dataset.de}`;

export function crearPersonajes(raiz: HTMLElement, ecos: SVGSVGElement[]) {
    const rotulo = raiz.querySelector<HTMLElement>('.eco-paso');

    const quitar = () => {
        ecos.forEach((svg) => svg.querySelectorAll('.personaje').forEach((el) => el.remove()));
        if (rotulo) {
            rotulo.hidden = true;
            rotulo.textContent = '';
        }
    };

    const preparar = (pasos: HTMLLIElement[]) => {
        const vistos = new Set<string>();
        const porNodo = new Map<string, number>();
        new Set(pasos.filter((li) => li.dataset.actor).map(clave)).forEach((k) => {
            const de = k.split('@')[1] ?? '';
            porNodo.set(de, (porNodo.get(de) ?? 0) + 1);
        });
        pasos.filter((li) => li.dataset.actor).forEach((li) => {
            const k = clave(li);
            if (vistos.has(k)) return;
            vistos.add(k);
            const actor = li.dataset.actor ?? '';
            ecos.forEach((svg) => {
                const nodo = svg.querySelector<SVGGElement>(`.eco-nodo[data-id="${li.dataset.de}"]`);
                if (!nodo) return;
                const movil = svg.classList.contains('eco-movil');
                const n = movil ? 15 : 21;
                const abajo = nodo.querySelectorAll('.personaje').length % 2 === 1;
                const dentro = enVm(svg, li.dataset.de ?? '');
                const x = dentro ? -n * 1.3 : -n;
                const doble = (porNodo.get(li.dataset.de ?? '') ?? 0) > 1;
                const y = dentro ? (abajo ? n * 0.55 : doble ? -n * 0.55 : 0) : abajo ? n : -n;
                const g = document.createElementNS(SVGNS, 'g');
                g.setAttribute('class', `personaje ${actor}${abajo ? ' abajo' : ''}`);
                g.setAttribute('transform', `translate(${x} ${y})`);
                g.dataset.clave = k;
                g.innerHTML = `<g class="marca"><circle r="10" class="fondo"/><g class="icono">${ICONOS[actor] ?? ''}</g><text class="nombre-personaje${dentro ? ' al-lado' : ''}" ${dentro ? 'x="-14" y="3"' : `y="${abajo ? 22 : -15}"`}>${li.dataset.actorNombre ?? ''}</text></g>`;
                nodo.appendChild(g);
            });
        });
    };

    const poner = (li: HTMLLIElement, i: number, total: number) => {
        if (rotulo) {
            rotulo.hidden = false;
            rotulo.innerHTML = '';
            const n = document.createElement('b');
            n.textContent = `${i + 1}/${total}`;
            rotulo.append(n, ` ${li.textContent ?? ''}`);
            rotulo.classList.remove('cambia');
            void rotulo.offsetWidth;
            rotulo.classList.add('cambia');
        }
        const k = li.dataset.actor ? clave(li) : '';
        ecos.forEach((svg) => svg.querySelectorAll<SVGGElement>('.personaje').forEach((g) => g.classList.toggle('activo', g.dataset.clave === k)));
    };

    return { preparar, poner, quitar };
}
