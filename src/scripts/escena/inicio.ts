import { crearCalendario } from './calendario';
import { suave, tramo } from './curvas';

const HEX: Array<[number, number]> = [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]];
const CARA: [number, number] = [46, 30];

export function iniciarInicio(escena: HTMLElement) {
    const tramoInicio = escena.querySelector<HTMLElement>('.inicio-tramo');
    const portada = tramoInicio?.querySelector<HTMLElement>('.portada');
    if (!tramoInicio || !portada) return;
    const avatar = portada.querySelector<HTMLElement>('.inicio-avatar');
    const texto = portada.querySelector<HTMLButtonElement>('.presentacion-texto');
    const mas = texto?.querySelector<HTMLElement>('.presentacion-mas');
    const banda = portada.querySelector<HTMLElement>('.vitrina-proyectos .vitrina-banda');
    const calendario = crearCalendario(escena);
    const lado = portada.querySelector<HTMLElement>('.inicio-lado');
    const datos = lado?.querySelector<HTMLElement>('.datos');
    const figura = lado?.querySelector<HTMLElement>('.calendario');
    const reposo = () => (parseFloat(getComputedStyle(tramoInicio).getPropertyValue('--reposo-inicio')) || 0) * portada.offsetHeight;

    const medirCelda = () => {
        const dias = figura?.querySelector<HTMLElement>('.dias');
        if (!lado || !datos || !figura || !dias) return;
        const semanas = Number(figura.style.getPropertyValue('--semanas')) || 53;
        const hueco = parseFloat(getComputedStyle(dias).rowGap) || 2;
        const libre = lado.getBoundingClientRect().bottom - figura.getBoundingClientRect().top - (parseFloat(getComputedStyle(figura.querySelector('.meses') ?? figura).paddingTop) || 0);
        const celda = Math.floor((libre - (semanas - 1) * hueco) / semanas);
        figura.style.setProperty('--celda', `${Math.max(3, Math.min(28, celda))}px`);
    };
    const raton = window.matchMedia('(hover: hover)');
    let fijo = false;
    let asomado = false;
    let llenado = 0;
    let previo = -1;
    let cuadro = 0;

    const iris = (k: number) => {
        if (!avatar) return;
        avatar.style.setProperty('--k', k.toFixed(3));
        if (k >= 1) {
            avatar.style.clipPath = 'none';
            return;
        }
        const r = k * 95;
        const puntos = HEX.map(([x, y]) => `${(CARA[0] + x * r).toFixed(2)}% ${(CARA[1] + y * r).toFixed(2)}%`);
        avatar.style.clipPath = `polygon(${puntos.join(', ')})`;
    };

    const abierto = () => fijo || asomado;

    const escribir = () => {
        if (!texto || !mas) return;
        const tres = (parseFloat(getComputedStyle(mas).lineHeight) || 24) * 3;
        const total = mas.scrollHeight;
        const k = abierto() ? 1 : llenado;
        const alto = tres + (total - tres) * k;
        mas.style.maxHeight = `${Math.ceil(alto)}px`;
        texto.classList.toggle('completa', alto >= total - 1);
        texto.setAttribute('aria-expanded', String(abierto()));
    };

    const pintar = () => {
        cuadro = 0;
        const recorrido = tramoInicio.offsetHeight - portada.offsetHeight - reposo();
        const p = recorrido > 0 ? Math.max(0, Math.min(1, (portada.getBoundingClientRect().top - tramoInicio.getBoundingClientRect().top) / recorrido)) : 1;
        if (p === previo) return;
        previo = p;
        iris(suave(tramo(p, 0.02, 0.4)));
        portada.style.setProperty('--tira', suave(tramo(p, 0, 0.35)).toFixed(3));
        calendario.colorear(tramo(p, 0.25, 0.95));
        llenado = tramo(p, 0.08, 0.9);
        escribir();
        if (banda && p > 0) banda.scrollLeft = tramo(p, 0.05, 1) * (banda.scrollWidth - banda.clientWidth);
    };

    const pedir = () => {
        cuadro ||= window.requestAnimationFrame(pintar);
    };

    texto?.addEventListener('click', (e) => {
        e.stopPropagation();
        fijo = !abierto();
        asomado = false;
        escribir();
    });
    texto?.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || !raton.matches) return;
        asomado = true;
        escribir();
    });
    texto?.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        asomado = false;
        escribir();
    });

    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', () => {
        previo = -1;
        medirCelda();
        pedir();
    });
    document.fonts?.ready.then(medirCelda);
    medirCelda();
    pintar();
}
