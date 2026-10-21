import { fuentes as fondos } from '../../config/fondos';
import { ENTRADA, SALIDA, type Contexto } from './contexto';
import { iniciarDisparo } from './disparo';

const UMBRAL_RUEDA = 70;
const UMBRAL_DESLIZ = 48;
const QUIETO = 150;

const TITULO: Record<string, string> = {
    top: 'titulo-proyectos',
    bottom: 'titulo-stack',
    left: 'titulo-trayectoria',
    right: 'titulo-quien',
};

const visible = (el: HTMLElement) => el.getClientRects().length > 0;

const escribiendo = (objetivo: EventTarget | null) =>
    objetivo instanceof HTMLElement &&
    Boolean(objetivo.closest('input, textarea, select, [contenteditable="true"]'));

export function iniciarNavegacion(ctx: Contexto) {
    const { escena, enSeleccion } = ctx;
    const rumbos = Array.from(escena.querySelectorAll<HTMLElement>('.rumbo'));

    const enCentro = () => (escena.dataset.pos ?? 'center') === 'center';

    const rotularCentro = (b: HTMLElement) => {
        const letra = b.dataset.letra ?? '';
        b.classList.remove('activo');
        b.removeAttribute('aria-current');
        const etiquetas: Record<string, () => string> = {
            E: ctx.etiquetaTema,
            A: () => `Cambiar el color de las partículas a ${ctx.polvoSiguiente()}`,
            V: () => `Cambiar el fondo a ${ctx.fondoSiguiente()}`,
        };
        const etiqueta = etiquetas[letra];
        if (etiqueta) {
            b.removeAttribute('tabindex');
            b.removeAttribute('aria-hidden');
            b.setAttribute('aria-label', etiqueta());
            return;
        }
        b.setAttribute('tabindex', '-1');
        b.setAttribute('aria-hidden', 'true');
        b.removeAttribute('aria-label');
    };

    const rotularRumbos = () => {
        rumbos.forEach((b) => {
            const r = b.dataset.rumbo;
            if (!r) return;
            if (enCentro()) {
                rotularCentro(b);
                return;
            }
            b.removeAttribute('tabindex');
            b.removeAttribute('aria-hidden');
            const activo = escena.dataset.pos === r;
            b.classList.toggle('activo', activo);
            const letra = b.dataset.letra ?? '';
            b.setAttribute(
                'aria-label',
                activo ? `${letra}: volver al centro` : `${letra}: ir a ${b.dataset.seccion ?? 'la sección'}`
            );
            if (activo) b.setAttribute('aria-current', 'location');
            else b.removeAttribute('aria-current');
        });
    };

    rotularRumbos();
    document.addEventListener('escena:tema', rotularRumbos);

    const enfocarDestino = (pos: string, previo: string) => {
        if (pos === 'center') {
            const letra =
                rumbos.find((b) => b.dataset.rumbo === previo && visible(b) && !b.hasAttribute('tabindex')) ??
                rumbos.find((b) => visible(b) && !b.hasAttribute('tabindex'));
            letra?.focus({ preventScroll: true });
            return;
        }
        document.getElementById(TITULO[pos] ?? '')?.focus({ preventScroll: true });
    };

    let bloqueado = false;

    const mover = (pos: string, silencioso = false) => {
        if (pos === 'right') {
            ctx.abrirCajon();
            return true;
        }
        ctx.cerrarCajon();
        if (bloqueado || escena.dataset.pos === pos) return false;
        bloqueado = true;
        const previo = escena.dataset.pos ?? 'center';
        escena.dispatchEvent(new CustomEvent('campo:mover', { detail: { pos, silencioso } }));
        escena.classList.add('cambiando');
        window.setTimeout(() => {
            escena.dataset.pos = pos;
            rotularRumbos();
            escena.querySelectorAll('.panel').forEach((p) => {
                p.scrollTop = 0;
            });
            enfocarDestino(pos, previo);
            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    escena.classList.remove('cambiando');
                });
            });
        }, SALIDA);
        window.setTimeout(() => {
            bloqueado = false;
        }, SALIDA + ENTRADA);
        return true;
    };

    ctx.mover = mover;

    const porVector = (dx: number, dy: number) => {
        if (Math.abs(dx) > Math.abs(dy)) {
            mover(dx > 0 ? 'right' : 'left');
        } else {
            mover(dy > 0 ? 'bottom' : 'top');
        }
    };

    const escala = (e: WheelEvent) => {
        if (e.deltaMode === 1) return 16;
        if (e.deltaMode === 2) return window.innerHeight;
        return 1;
    };

    let ignorando = false;
    let accX = 0;
    let accY = 0;
    let quieto: number | undefined;

    escena.addEventListener(
        'wheel',
        (e) => {
            if (!enSeleccion() || e.ctrlKey) return;
            e.preventDefault();
            const k = escala(e);
            window.clearTimeout(quieto);
            quieto = window.setTimeout(() => {
                accX = 0;
                accY = 0;
                ignorando = false;
            }, QUIETO);
            if (ignorando) return;
            accX += e.deltaX * k;
            accY += e.deltaY * k;
            if (Math.max(Math.abs(accX), Math.abs(accY)) < UMBRAL_RUEDA) return;
            porVector(-accX, -accY);
            accX = 0;
            accY = 0;
            ignorando = true;
        },
        { passive: false }
    );

    let desliz: { id: number; x: number; y: number; t: number } | null = null;

    escena.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || !e.isPrimary || !enSeleccion()) return;
        if ((e.target as Element | null)?.closest('.rumbo, .salto')) return;
        desliz = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    });

    escena.addEventListener('pointerup', (e) => {
        if (!desliz || e.pointerId !== desliz.id) return;
        const dx = e.clientX - desliz.x;
        const dy = e.clientY - desliz.y;
        const rapido = e.timeStamp - desliz.t < 800;
        desliz = null;
        if (!rapido || Math.max(Math.abs(dx), Math.abs(dy)) < UMBRAL_DESLIZ) return;
        porVector(dx, dy);
    });

    escena.addEventListener('pointercancel', () => {
        desliz = null;
    });

    iniciarDisparo(ctx);

    let rotacion: number | undefined;
    const programar = () => {
        window.clearInterval(rotacion);
        rotacion = window.setInterval(() => {
            if (!document.hidden && !escena.classList.contains('cargando')) rotarFondo();
        }, fondos.rotacion * 1000);
    };
    const rotarFondo = (v?: HTMLElement) => {
        const letra = v ?? rumbos.find((b) => b.dataset.letra === 'V' && visible(b));
        const r = letra?.getBoundingClientRect();
        const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
        const y = r ? r.top + r.height / 2 : window.innerHeight / 2;
        anunciar(ctx.siguienteFondo(x, y));
        rotularRumbos();
        programar();
    };
    programar();

    const rotulo = escena.querySelector<HTMLElement>('.capa');
    let ocultar: number | undefined;
    const anunciar = (nombre: string) => {
        if (!rotulo || !nombre) return;
        rotulo.textContent = nombre;
        rotulo.classList.add('visible');
        window.clearTimeout(ocultar);
        ocultar = window.setTimeout(() => rotulo.classList.remove('visible'), 1800);
    };

    rumbos.forEach((boton) => {
        boton.addEventListener('click', (e) => {
            e.stopPropagation();
            if (enCentro()) {
                if (boton.dataset.letra === 'E') ctx.alternarTema();
                const r = boton.getBoundingClientRect();
                const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
                if (boton.dataset.letra === 'V') rotarFondo(boton);
                if (boton.dataset.letra === 'A') anunciar(`Partículas · ${ctx.siguientePolvo(x, y)}`);
                rotularRumbos();
                return;
            }
            const rumbo = boton.dataset.rumbo;
            if (!rumbo) return;
            mover(escena.dataset.pos === rumbo ? 'center' : rumbo);
        });
    });

    escena.querySelectorAll<HTMLElement>('#nombre .centro, .volver').forEach((b) =>
        b.addEventListener('click', (e) => {
            e.stopPropagation();
            mover('center');
        })
    );

    const volver = escena.querySelector<HTMLElement>('.volver');
    let apagar: number | undefined;
    const asomar = () => {
        if (!volver || enCentro()) return;
        volver.classList.add('visible');
        window.clearTimeout(apagar);
        apagar = window.setTimeout(() => volver.classList.remove('visible'), 2600);
    };
    window.addEventListener('pointermove', asomar, { passive: true });
    window.addEventListener('pointerdown', asomar, { passive: true });
    escena.addEventListener('scroll', asomar, { capture: true, passive: true });

    escena.querySelectorAll<HTMLElement>('.salto').forEach((boton) => {
        boton.addEventListener('click', () => {
            const rumbo = boton.dataset.rumbo;
            if (rumbo) mover(rumbo);
        });
    });

    window.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || escribiendo(e.target)) return;
        const mapa: Record<string, string> = {
            ArrowUp: 'top',
            ArrowDown: 'bottom',
            ArrowLeft: 'left',
            ArrowRight: 'right',
            Escape: 'center',
        };
        const destino = mapa[e.key];
        if (!destino) return;
        if (e.key === 'Escape' && ctx.cerrarCajon()) {
            e.preventDefault();
            return;
        }
        if (destino === 'right') {
            e.preventDefault();
            ctx.abrirCajon();
            return;
        }
        if (destino !== 'center' && !enSeleccion()) return;
        e.preventDefault();
        mover(destino);
    });
}
