import type { Contexto } from './contexto';

const UMBRAL_LETRA = 190;
const VUELO = 420;

const EJE: Record<string, [number, number]> = {
    top: [0, -1],
    right: [1, 0],
    bottom: [0, 1],
    left: [-1, 0],
};

const faltaAlBorde = (lado: string, r: DOMRect) => {
    if (lado === 'left') return r.right + 8;
    if (lado === 'right') return window.innerWidth - r.left + 8;
    if (lado === 'top') return r.bottom + 8;
    return window.innerHeight - r.top + 8;
};

export function iniciarArrastre(ctx: Contexto) {
    const { escena, enSeleccion } = ctx;
    let consumido = false;
    let tirando: {
        boton: HTMLElement;
        lado: string;
        id: number;
        x: number;
        y: number;
        tiro: number;
    } | null = null;

    const soltarLetra = (disparar: boolean) => {
        if (!tirando) return;
        const { boton, lado, tiro } = tirando;
        tirando = null;
        window.removeEventListener('pointermove', alMoverTiro);
        window.removeEventListener('pointerup', alSoltarTiro);
        window.removeEventListener('pointercancel', alSoltarTiro);
        boton.classList.remove('tirando');
        escena.dispatchEvent(new CustomEvent('campo:arrastre', { detail: { activo: false } }));

        if (!disparar) {
            boton.style.transform = '';
            return;
        }

        consumido = true;
        const eje = EJE[lado] ?? [0, 0];
        const r = boton.getBoundingClientRect();
        const falta = faltaAlBorde(lado, r);
        const total = tiro + falta;

        escena.dispatchEvent(
            new CustomEvent('campo:disparo', {
                detail: {
                    lado,
                    x: r.left + r.width / 2,
                    y: r.top + r.height / 2,
                    v: (falta / VUELO) * 1000,
                },
            })
        );
        boton.classList.add('disparada');
        boton.style.transform = `translate(${(eje[0] * total).toFixed(1)}px, ${(eje[1] * total).toFixed(1)}px)`;

        window.setTimeout(() => {
            boton.classList.remove('disparada');
            boton.style.transform = '';
            ctx.mover(lado, true);
        }, VUELO);
    };

    const alMoverTiro = (e: PointerEvent) => {
        if (!tirando || e.pointerId !== tirando.id) return;
        const { boton, lado } = tirando;
        const eje = EJE[lado] ?? [0, 0];
        const avance = (e.clientX - tirando.x) * eje[0] + (e.clientY - tirando.y) * eje[1];
        if (avance >= UMBRAL_LETRA) {
            soltarLetra(true);
            return;
        }
        const tiro = Math.max(0, avance) * 0.62;
        tirando.tiro = tiro;
        boton.style.transform = `translate(${(eje[0] * tiro).toFixed(1)}px, ${(eje[1] * tiro).toFixed(1)}px)`;
    };

    const alSoltarTiro = (e: PointerEvent) => {
        if (!tirando || e.pointerId !== tirando.id) return;
        soltarLetra(false);
    };

    window.addEventListener(
        'pointerup',
        () => {
            if (consumido) window.setTimeout(() => (consumido = false), 0);
        },
        true
    );

    escena.querySelectorAll<HTMLElement>('.rumbo').forEach((boton) => {
        const lado = boton.dataset.rumbo;
        if (!lado || !EJE[lado]) return;

        boton.addEventListener('pointerdown', (e) => {
            consumido = false;
            if (tirando || !e.isPrimary || e.button !== 0 || !enSeleccion()) return;
            e.preventDefault();
            tirando = { boton, lado, id: e.pointerId, x: e.clientX, y: e.clientY, tiro: 0 };
            boton.classList.add('tirando');
            escena.dispatchEvent(new CustomEvent('campo:arrastre', { detail: { activo: true } }));
            window.addEventListener('pointermove', alMoverTiro);
            window.addEventListener('pointerup', alSoltarTiro);
            window.addEventListener('pointercancel', alSoltarTiro);
        });
    });

    return {
        tomarConsumido: () => {
            const habia = consumido;
            consumido = false;
            return habia;
        },
    };
}
