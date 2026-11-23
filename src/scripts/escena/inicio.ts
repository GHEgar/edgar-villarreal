import { createScrollEdges, edgeMask } from 'scroll-edges';
import { crearCalendario } from './calendario';
import { suave, tramo } from './curvas';

const HEX: Array<[number, number]> = [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]];
const CARA: [number, number] = [46, 30];

export function iniciarInicio(escena: HTMLElement) {
    const tramoInicio = escena.querySelector<HTMLElement>('.inicio-tramo');
    const portada = tramoInicio?.querySelector<HTMLElement>('.portada');
    if (!tramoInicio || !portada) return;
    const inicio = portada.querySelector<HTMLElement>('.inicio');
    const avatar = portada.querySelector<HTMLElement>('.inicio-avatar');
    const presentacion = portada.querySelector<HTMLElement>('.presentacion');
    const mas = portada.querySelector<HTMLElement>('.presentacion-mas');
    const banda = portada.querySelector<HTMLElement>('.vitrina-proyectos .vitrina-banda');
    const calendario = crearCalendario(escena);
    const lado = portada.querySelector<HTMLElement>('.inicio-lado');
    const figura = lado?.querySelector<HTMLElement>('.calendario');
    const movil = window.matchMedia('(max-width: 40rem)');
    const reposo = () => (parseFloat(getComputedStyle(tramoInicio).getPropertyValue('--reposo-inicio')) || 0) * portada.offsetHeight;
    const orilla = () => parseFloat(getComputedStyle(portada).getPropertyValue('--orilla')) * 16 || 16;

    const medir = () => {
        const dias = figura?.querySelector<HTMLElement>('.dias');
        if (!lado || !figura || !dias) return;
        const semanas = Number(figura.style.getPropertyValue('--semanas')) || 53;
        const hueco = parseFloat(getComputedStyle(dias).rowGap) || 2;
        const libre = lado.getBoundingClientRect().bottom - figura.getBoundingClientRect().top - (parseFloat(getComputedStyle(figura.querySelector('.meses') ?? figura).paddingTop) || 0);
        const celda = (libre - (semanas - 1) * hueco) / semanas;
        figura.style.setProperty('--celda', `${Math.max(3, Math.min(24, celda)).toFixed(2)}px`);
        portada.style.setProperty('--lado-ancho', `${figura.offsetWidth}px`);
        if (!inicio || movil.matches) {
            portada.style.removeProperty('--vitrina-ancho');
            if (movil.matches) ajustarNombre();
            return;
        }
        const hasta = lado.offsetLeft + figura.offsetLeft;
        portada.style.setProperty('--vitrina-ancho', `${Math.max(240, hasta - orilla() - inicio.offsetLeft)}px`);
    };

    const bordes = createScrollEdges({ axis: 'y' });
    bordes.subscribe(() => {
        mas?.style.setProperty('mask-image', edgeMask(bordes.getState(), { size: '1.6em' }).maskImage ?? 'none');
    });
    bordes.attach(mas);

    let previo = -1;
    let cuadro = 0;
    let ladoAbajo = -1;
    const nombre = portada.querySelector<HTMLElement>('.presentacion-nombre');
    const ajustarNombre = () => {
        if (!nombre || !presentacion) return;
        const estilo = getComputedStyle(presentacion);
        const libre = presentacion.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
        nombre.style.setProperty('--nombre-fuente', '20px');
        const rango = document.createRange();
        rango.selectNodeContents(nombre);
        const ancho = rango.getBoundingClientRect().width;
        if (ancho > 0 && libre > 0) nombre.style.setProperty('--nombre-fuente', `${Math.min(30, (20 * libre) / ancho).toFixed(2)}px`);
    };
    let asomado = false;
    const raton = window.matchMedia('(hover: hover)');
    const texto = portada.querySelector<HTMLElement>('.presentacion-texto');
    const asomar = (si: boolean) => (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || !raton.matches) return;
        asomado = si;
        previo = -1;
        pintar();
    };
    texto?.addEventListener('pointerenter', asomar(true));
    texto?.addEventListener('pointerleave', asomar(false));
    banda?.querySelectorAll<HTMLElement>('.vitrina-tarjeta').forEach((tarjeta) => {
        let reloj = 0;
        tarjeta.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse') return;
            window.clearTimeout(reloj);
            reloj = window.setTimeout(() => tarjeta.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }), 400);
        });
        tarjeta.addEventListener('pointerleave', () => window.clearTimeout(reloj));
    });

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

    const abrir = (k: number) => {
        if (!mas) return;
        mas.style.maxHeight = k >= 1 ? '' : `${Math.ceil(mas.scrollHeight * k)}px`;
        mas.style.opacity = k.toFixed(3);
        bordes.check();
    };

    const pintar = () => {
        cuadro = 0;
        const recorrido = tramoInicio.offsetHeight - portada.offsetHeight - reposo();
        const p = recorrido > 0 ? Math.max(0, Math.min(1, (portada.getBoundingClientRect().top - tramoInicio.getBoundingClientRect().top) / recorrido)) : 1;
        if (p === previo) return;
        previo = p;
        iris(suave(tramo(p, 0.15, 0.5)));
        const tira = suave(tramo(p, 0.1, 0.45));
        portada.style.setProperty('--tira', tira.toFixed(3));
        escena.toggleAttribute('data-calendario', tira > 0.05 && p < 1.01);
        calendario.colorear(tramo(p, 0.3, 0.95));
        const abre = asomado ? 1 : suave(tramo(p, 0.2, 0.8));
        presentacion?.style.setProperty('--abre', abre.toFixed(3));
        abrir(abre);
        const crece = suave(tramo(p, 0.45, 0.85));
        portada.style.setProperty('--vitrina-k', crece.toFixed(3));
        portada.style.setProperty('--vitrina-color', crece.toFixed(3));
        const vitrina = portada.querySelector<HTMLElement>('.vitrina');
        if (movil.matches && vitrina) {
            if (Math.abs(crece - ladoAbajo) > 0.01) {
                ladoAbajo = crece;
                medir();
            }
            ajustarNombre();
        }
        if (banda && p > 0 && !banda.matches(':hover')) banda.scrollLeft = tramo(p, 0.05, 1) * (banda.scrollWidth - banda.clientWidth);
    };

    const pedir = () => {
        cuadro ||= window.requestAnimationFrame(pintar);
    };

    escena.querySelectorAll<HTMLElement>('.dato').forEach((d) =>
        d.addEventListener('click', (e) => {
            e.stopPropagation();
            d.classList.toggle('abierto');
        })
    );
    escena.addEventListener('click', () => escena.querySelectorAll('.dato.abierto').forEach((d) => d.classList.remove('abierto')));
    window.addEventListener('scroll', () => {
        if (escena.dataset.pos !== 'center') escena.querySelectorAll('.dato.abierto').forEach((d) => d.classList.remove('abierto'));
        pedir();
    }, { passive: true });
    window.addEventListener('resize', () => {
        previo = -1;
        medir();
        pedir();
    });
    document.fonts?.ready.then(() => {
        medir();
        previo = -1;
        pintar();
    });
    medir();
    pintar();
}
