import { iniciarAcomodo } from './acomodo';

interface Detalle {
    grupo: string;
    u: number;
    usan: string[];
}

const SALTO = 'cubic-bezier(0.34, 1.4, 0.5, 1)';
const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SECO = 'steps(6, jump-end)';

export interface Mosaico {
    teselas: HTMLElement[];
    abrir: (t: HTMLElement, cine?: boolean) => void;
    cerrar: (cine?: boolean) => void;
    abierta: () => HTMLElement | null;
}

export function iniciarMosaico(escena: HTMLElement): Mosaico | null {
    const mosaico = escena.querySelector<HTMLElement>('.mosaico-stack');
    const ficha = escena.querySelector<HTMLElement>('.detalle-tesela');
    if (!mosaico || !ficha) return null;
    let datos: Record<string, Detalle> = {};
    try {
        datos = JSON.parse(escena.querySelector('#datos-mosaico')?.textContent ?? '{}') as Record<string, Detalle>;
    } catch {
        return null;
    }
    const teselas = Array.from(mosaico.querySelectorAll<HTMLElement>('.tesela'));
    iniciarAcomodo(mosaico);
    const total = Number(ficha.querySelector('.uso span')?.textContent?.match(/\d+/)?.[0] ?? 0);
    const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let abierta: HTMLElement | null = null;
    let cuenta = 0;

    const onda = (origen: HTMLElement) => {
        const r = origen.getBoundingClientRect();
        const [ox, oy] = [r.left + r.width / 2, r.top + r.height / 2];
        teselas.forEach((t) => {
            const q = t.getBoundingClientRect();
            const d = Math.hypot(q.left + q.width / 2 - ox, q.top + q.height / 2 - oy);
            t.animate(
                [{ transform: 'scale(1)' }, { transform: 'scale(0.82)', filter: 'brightness(1.08)' }, { transform: 'scale(1)' }],
                { duration: 520, delay: d * 0.9, easing: SUAVE }
            );
        });
    };

    const contar = (hasta: number) => {
        const cifra = ficha.querySelector<HTMLElement>('.cifra');
        if (!cifra) return;
        cancelAnimationFrame(cuenta);
        if (quieto()) {
            cifra.textContent = String(hasta);
            return;
        }
        const t0 = performance.now() + 180;
        const paso = (t: number) => {
            const k = Math.min(1, Math.max(0, (t - t0) / 900));
            cifra.textContent = String(Math.round((1 - (1 - k) ** 3) * hasta));
            if (k < 1) cuenta = requestAnimationFrame(paso);
        };
        cuenta = requestAnimationFrame(paso);
    };

    const llenar = (t: HTMLElement) => {
        const tec = t.dataset.tec ?? '';
        const d = datos[tec];
        if (!d) return;
        const estilo = getComputedStyle(t);
        ficha.style.setProperty('--h', estilo.getPropertyValue('--h'));
        ficha.style.setProperty('--marca', estilo.color);
        const logo = ficha.querySelector<HTMLElement>('.logo');
        if (logo) logo.innerHTML = t.querySelector('svg, .monograma')?.outerHTML ?? '';
        const nombre = ficha.querySelector('h3');
        if (nombre) nombre.textContent = tec;
        const grupo = ficha.querySelector('.grupo-detalle');
        if (grupo) grupo.textContent = d.u ? d.grupo : `${d.grupo} · por explorar`;
        ficha.style.setProperty('--uso', String(total ? d.u / total : 0));
        const lista = ficha.querySelector('.usan');
        if (lista) {
            lista.innerHTML = '';
            d.usan.forEach((p, i) => {
                const li = document.createElement('li');
                li.textContent = p;
                li.style.setProperty('--i', String(i));
                lista.append(li);
            });
        }
        contar(d.u);
    };

    const desde = (t: HTMLElement) => {
        const a = t.getBoundingClientRect();
        const b = ficha.getBoundingClientRect();
        const s = Math.max(a.width / b.width, 0.05);
        return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${s}, ${Math.max(a.height / b.height, 0.05)})`;
    };

    const abrir = (t: HTMLElement, cine = false) => {
        teselas.forEach((x) => x.classList.toggle('elegida', x === t));
        llenar(t);
        const cambio = abierta !== null;
        abierta = t;
        ficha.hidden = false;
        ficha.classList.remove('entrando');
        void ficha.offsetWidth;
        ficha.classList.add('entrando');
        if (quieto()) return;
        if (cine) {
            ficha.animate(
                [
                    { clipPath: 'inset(0 0 100% 0)', transform: 'translateX(-10px)' },
                    { clipPath: 'inset(0 0 40% 0)', transform: 'translateX(8px)' },
                    { clipPath: 'inset(0 0 0 0)', transform: 'translateX(-4px)' },
                    { clipPath: 'inset(0 0 0 0)', transform: 'none' },
                ],
                { duration: 420, easing: SECO }
            );
            return;
        }
        onda(t);
        if (cambio) {
            ficha.animate([{ transform: 'scale(0.96)' }, { transform: 'none' }], { duration: 420, easing: SALTO });
            return;
        }
        ficha.animate([{ transform: desde(t), borderRadius: '8px', opacity: 0.6 }, { transform: 'none', borderRadius: '22px', opacity: 1 }], {
            duration: 620,
            easing: SALTO,
            fill: 'backwards',
        });
    };

    const cerrar = (cine = false) => {
        const t = abierta;
        if (!t) return;
        abierta = null;
        t.classList.remove('elegida');
        const fin = () => {
            if (abierta) return;
            ficha.hidden = true;
            ficha.classList.remove('entrando');
        };
        if (quieto()) {
            fin();
            return;
        }
        if (cine) {
            ficha.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(50% 0 50% 0)' }], { duration: 160, easing: 'steps(3, jump-end)' }).finished.then(fin, fin);
            return;
        }
        ficha.animate([{ transform: 'none', opacity: 1 }, { transform: desde(t), opacity: 0 }], { duration: 380, easing: SUAVE }).finished.then(fin, fin);
        t.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 480, delay: 260, easing: SALTO });
    };

    teselas.forEach((t) => {
        t.addEventListener('click', (e) => {
            e.stopPropagation();
            if (abierta === t) cerrar();
            else abrir(t);
        });
        t.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            if (abierta === t) cerrar();
            else abrir(t);
        });
    });
    ficha.addEventListener('click', (e) => e.stopPropagation());
    ficha.querySelector('.cerrar-detalle')?.addEventListener('click', () => cerrar());
    escena.addEventListener('click', () => {
        if (abierta) cerrar();
    });
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && abierta) {
            e.stopImmediatePropagation();
            cerrar();
        }
    }, true);
    new MutationObserver(() => {
        if (escena.dataset.pos !== 'bottom' && abierta) cerrar();
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });

    return { teselas, abrir, cerrar, abierta: () => abierta };
}
