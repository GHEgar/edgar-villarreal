import { iniciarAcomodo } from './acomodo';
import { tr } from './idioma';
import { nacer, quieto, recoger } from './modal';
import { alLlegar } from './llegada';

interface Detalle {
    grupo: string;
    u: number;
    usan: string[];
}

const SALTO = 'cubic-bezier(0.34, 1.4, 0.5, 1)';
const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function iniciarMosaico(escena: HTMLElement) {
    const mosaico = escena.querySelector<HTMLElement>('.mosaico-stack');
    const ficha = escena.querySelector<HTMLElement>('.detalle-tesela');
    if (!mosaico || !ficha) return;
    let datos: Record<string, Detalle> = {};
    try {
        datos = JSON.parse(escena.querySelector('#datos-mosaico')?.textContent ?? '{}') as Record<string, Detalle>;
    } catch {
        return;
    }
    const teselas = Array.from(mosaico.querySelectorAll<HTMLElement>('.tesela'));
    iniciarAcomodo(mosaico);
    const total = Number(ficha.querySelector('.uso span')?.textContent?.match(/\d+/)?.[0] ?? 0);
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
        if (logo) logo.innerHTML = t.querySelector('.logo-ia, svg, .monograma')?.outerHTML ?? '';
        const nombre = ficha.querySelector('h3');
        if (nombre) nombre.textContent = tec;
        const grupo = ficha.querySelector('.grupo-detalle');
        if (grupo) grupo.textContent = d.u ? d.grupo : `${d.grupo} · ${tr('por explorar')}`;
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

    const abrir = (t: HTMLElement) => {
        teselas.forEach((x) => x.classList.toggle('elegida', x === t));
        llenar(t);
        const cambio = abierta !== null;
        abierta = t;
        ficha.hidden = false;
        if (!quieto()) onda(t);
        nacer(ficha, t, cambio);
    };

    const cerrar = () => {
        const t = abierta;
        if (!t) return;
        abierta = null;
        t.classList.remove('elegida');
        recoger(ficha, t, () => {
            if (!abierta) ficha.hidden = true;
        });
        if (!quieto()) t.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 480, delay: 260, easing: SALTO });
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
    escena.addEventListener('tecnologia:elegir', (e) => {
        const t = teselas.find((x) => x.dataset.tec === (e as CustomEvent<string>).detail);
        if (t) alLlegar(escena, 'bottom', () => abrir(t), 700);
    });
    ficha.addEventListener('click', (e) => e.stopPropagation());
    ficha.querySelector('.cerrar-modal')?.addEventListener('click', () => cerrar());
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

}
