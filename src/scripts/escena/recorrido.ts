import type { Mosaico } from './mosaico';

const QUIETUD = 4000;
const PERMANENCIA = 2600;
const MEMORIA = 8;

export function iniciarRecorrido(escena: HTMLElement, mosaico: Mosaico) {
    const lista = escena.querySelector<HTMLElement>('.mosaico-stack');
    const panel = escena.querySelector<HTMLElement>('.panel[data-panel="bottom"]');
    if (!lista || !panel) return;
    const visor = document.createElement('div');
    visor.className = 'visor';
    visor.hidden = true;
    visor.setAttribute('aria-hidden', 'true');
    lista.append(visor);

    const movil = window.matchMedia('(max-width: 40rem)');
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const vistas: HTMLElement[] = [];
    let espera: number | undefined;
    let paso: number | undefined;
    let activo = false;
    let propio = false;

    const puede = () => escena.dataset.pos === 'bottom' && movil.matches && !reducido.matches && !document.hidden;

    const saltar = (destino: number) => {
        const inicio = panel.scrollTop;
        propio = true;
        [0.35, 0.8, 1].forEach((k, i) =>
            window.setTimeout(() => {
                panel.scrollTop = inicio + (destino - inicio) * k + (i < 2 ? (Math.random() - 0.5) * 24 : 0);
            }, i * 90)
        );
        window.setTimeout(() => {
            propio = false;
        }, 400);
    };

    const elegir = () => {
        const libres = mosaico.teselas.filter((t) => !vistas.includes(t));
        const ultima = vistas[vistas.length - 1];
        const lejos = ultima
            ? libres.filter((t) => Math.abs(t.offsetTop - ultima.offsetTop) > ultima.offsetHeight * 1.5)
            : libres;
        const pool = lejos.length ? lejos : libres;
        const t = pool[Math.floor(Math.random() * pool.length)] ?? mosaico.teselas[0];
        if (!t) return null;
        vistas.push(t);
        if (vistas.length > MEMORIA) vistas.shift();
        return t;
    };

    const apuntar = (t: HTMLElement) => {
        const a = { left: `${visor.offsetLeft}px`, top: `${visor.offsetTop}px`, width: `${visor.offsetWidth}px`, height: `${visor.offsetHeight}px` };
        const b = { left: `${t.offsetLeft - 4}px`, top: `${t.offsetTop - 4}px`, width: `${t.offsetWidth + 8}px`, height: `${t.offsetHeight + 8}px` };
        const indice = mosaico.teselas.indexOf(t) + 1;
        visor.dataset.rotulo = `${String(indice).padStart(2, '0')}/${mosaico.teselas.length} · ${t.dataset.tec ?? ''}`;
        Object.assign(visor.style, b);
        if (visor.hidden) {
            visor.hidden = false;
            visor.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 260, easing: 'steps(4, jump-end)' });
            return;
        }
        visor.animate([a, { ...b, offset: 0.85 }, b], { duration: 520, easing: 'steps(5, jump-end)' });
        visor.animate(
            [{ translate: '0 0' }, { translate: '4px -3px' }, { translate: '-3px 2px' }, { translate: '2px 1px' }, { translate: '0 0' }],
            { duration: 220, delay: 520, easing: 'steps(4, jump-end)' }
        );
    };

    const ciclo = () => {
        if (!activo || !puede()) {
            parar();
            return;
        }
        const t = elegir();
        if (!t) return;
        mosaico.cerrar(true);
        saltar(Math.max(0, t.offsetTop + lista.offsetTop - panel.clientHeight * 0.12));
        paso = window.setTimeout(() => {
            apuntar(t);
            paso = window.setTimeout(() => {
                if (!activo) return;
                mosaico.abrir(t, true);
                paso = window.setTimeout(ciclo, PERMANENCIA);
            }, 760);
        }, 300);
    };

    function parar() {
        window.clearTimeout(paso);
        if (activo) {
            activo = false;
            visor.hidden = true;
            if (mosaico.abierta()) mosaico.cerrar(true);
        }
        armar();
    }

    function armar() {
        window.clearTimeout(espera);
        if (!puede()) return;
        espera = window.setTimeout(() => {
            if (!puede()) return;
            activo = true;
            ciclo();
        }, QUIETUD);
    }

    const despertar = () => {
        if (propio) return;
        if (activo) parar();
        else armar();
    };

    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((tipo) => window.addEventListener(tipo, despertar, { capture: true, passive: true }));
    panel.addEventListener('scroll', despertar, { passive: true });
    document.addEventListener('visibilitychange', parar);
    new MutationObserver(parar).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
}
