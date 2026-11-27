import { createScrollEdges, edgeMask } from 'scroll-edges';
import { crearCalendario } from './calendario';
import { suave, tramo } from './curvas';
import { flotante, nacer, recoger } from './modal';

const HEX: Array<[number, number]> = [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]];
const CARA: [number, number] = [46, 30];

export function iniciarInicio(escena: HTMLElement) {
    const tramoInicio = escena.querySelector<HTMLElement>('.inicio-tramo');
    const portada = tramoInicio?.querySelector<HTMLElement>('.portada');
    if (!tramoInicio || !portada) return;
    const inicio = portada.querySelector<HTMLElement>('.inicio');
    const avatar = portada.querySelector<HTMLElement>('.inicio-avatar');
    const rol = portada.querySelector<HTMLElement>('.presentacion-rol');
    const mas = portada.querySelector<HTMLElement>('.presentacion-mas');
    const banda = portada.querySelector<HTMLElement>('.vitrina-proyectos .vitrina-banda');
    const vitrina = portada.querySelector<HTMLElement>('.vitrina');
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
    const nombre = portada.querySelector<HTMLElement>('.presentacion-nombre');
    const ajustarNombre = () => {
        if (!nombre) return;
        nombre.style.setProperty('--nombre-fuente', '20px');
        const rango = document.createRange();
        rango.selectNodeContents(nombre);
        const ancho = rango.getBoundingClientRect().width;
        nombre.style.removeProperty('--nombre-fuente');
        if (ancho > 0) nombre.style.setProperty('--nombre-k', (20 / ancho).toFixed(5));
    };
    let asomado = false;
    let expandida = false;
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
    const expandir = (e: Event) => {
        if (expandida || (e instanceof PointerEvent && e.pointerType !== 'mouse')) return;
        expandida = true;
        vitrina?.setAttribute('data-expandida', '');
        previo = -1;
        pintar();
    };
    vitrina?.addEventListener('pointerenter', expandir);
    vitrina?.addEventListener('focusin', expandir);
    const ajustarVitrina = () => {
        const lis = banda?.querySelectorAll<HTMLElement>('.vitrina-pista > li');
        const tercera = lis?.[2];
        if (!banda || !tercera) return;
        const ajuste = movil.matches ? banda.clientWidth / (tercera.offsetLeft + tercera.offsetWidth / 3) : 0.6;
        vitrina?.style.setProperty('--min', Math.min(1, ajuste).toFixed(4));
        vitrina?.style.setProperty('--alto-vit', `${banda.offsetHeight}px`);
    };
    if (banda) new ResizeObserver(ajustarVitrina).observe(banda);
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

    let recorrido = 0;
    let arranque = 0;
    let cerca = true;
    const presentacion = portada.querySelector<HTMLElement>('.presentacion');
    const huecear = () => {
        if (!presentacion || !rol) return;
        const hueco = presentacion.getBoundingClientRect().bottom - rol.getBoundingClientRect().bottom;
        inicio?.style.setProperty('--hueco-abre', `${Math.max(0, hueco).toFixed(1)}px`);
    };
    if (presentacion) new ResizeObserver(huecear).observe(presentacion);
    const ubicar = () => {
        huecear();
        recorrido = tramoInicio.offsetHeight - portada.offsetHeight - reposo();
        arranque = tramoInicio.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(portada).top) || 0);
    };

    const pintar = () => {
        cuadro = 0;
        const p = recorrido > 0 ? Math.max(0, Math.min(1, (window.scrollY - arranque) / recorrido)) : 1;
        if (p === previo) return;
        const antes = previo;
        previo = p;
        iris(suave(tramo(p, 0.15, 0.5)));
        const tira = suave(tramo(p, 0.1, 0.45));
        portada.style.setProperty('--tira', tira.toFixed(3));
        escena.toggleAttribute('data-calendario', tira > 0.05 && p < 1.01);
        calendario.colorear(tramo(p, 0.3, 0.95));
        const crece = suave(tramo(p, 0.2, 0.8));
        const abre = asomado ? 1 : crece;
        inicio?.style.setProperty('--abre', abre.toFixed(3));
        if (p > 0.65) portada.setAttribute('data-color', '');
        inicio?.style.setProperty('--vit-p', crece.toFixed(3));
        if (expandida && p <= 0.02 && antes > 0.02) {
            expandida = false;
            vitrina?.removeAttribute('data-expandida');
            banda?.scrollTo({ left: 0, behavior: 'smooth' });
        }
        const grande = expandida ? 1 : crece;
        portada.toggleAttribute('data-color', grande > 0.65);
    };

    const pedir = () => {
        if (cerca || previo !== 1) cuadro ||= window.requestAnimationFrame(pintar);
    };

    new IntersectionObserver(([e]) => {
        cerca = Boolean(e?.isIntersecting);
        pedir();
    }).observe(tramoInicio);

    const hoja = escena.querySelector<HTMLElement>('.detalle-actividad');
    const origen = () => escena.querySelector('.datos-movil .dato');
    const cerrarHoja = () => {
        if (!hoja || hoja.hidden) return;
        recoger(hoja, origen(), () => {
            hoja.hidden = true;
        });
    };
    const abrirHoja = () => {
        if (!hoja) return;
        hoja.hidden = false;
        hoja.scrollTop = 0;
        nacer(hoja, origen());
    };
    escena.querySelectorAll<HTMLElement>('.dato').forEach((d) =>
        d.addEventListener('click', (e) => {
            e.stopPropagation();
            if ((e.target as Element).closest('a')) return;
            if (hoja && flotante(hoja)) {
                if (hoja.hidden) abrirHoja();
                else cerrarHoja();
                return;
            }
            d.classList.toggle('abierto');
        })
    );
    hoja?.addEventListener('click', (e) => e.stopPropagation());
    hoja?.querySelector('.cerrar-modal')?.addEventListener('click', cerrarHoja);
    escena.addEventListener('click', () => {
        escena.querySelectorAll('.dato.abierto').forEach((d) => d.classList.remove('abierto'));
        cerrarHoja();
    });
    window.addEventListener('scroll', () => {
        if (escena.dataset.pos !== 'center') {
            escena.querySelectorAll('.dato.abierto').forEach((d) => d.classList.remove('abierto'));
            cerrarHoja();
        }
        pedir();
    }, { passive: true });
    window.addEventListener('resize', () => {
        previo = -1;
        medir();
        ubicar();
        pedir();
    });
    document.fonts?.ready.then(() => {
        medir();
        ubicar();
        previo = -1;
        pintar();
    });
    medir();
    ubicar();
    pintar();
}
