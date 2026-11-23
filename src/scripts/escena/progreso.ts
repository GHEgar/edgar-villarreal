import { suave, type Pagina } from './contexto';

const TOPE = 3;
const GROSOR = 4;
const AMPLITUD = 6;
const PASO = 4;
const CURVA = 0.3;
const TRANSICION = 0.12;
const AMARRE = 60;
const COLGADO = 28;
const HILO = 18;
const CUENTA = 4;
const JALON = 46;
const ESTIRON = 90;
const ALCANCE = 22;
const DESPEGUE = 30;
const RIGIDEZ = 45;
const DECISION = 6;
const TIRON = 420;
const PAUSA = 90;
const RADIO_ESQUIVE = 34;
const ESQUIVE = 16;

export function iniciarProgreso(pagina: Pagina, barra: HTMLCanvasElement) {
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    const raiz = document.documentElement;
    const ctx = barra.getContext('2d');
    if (!ctx) return null;
    let previa = pagina.y();
    let antes = performance.now();
    let empuje = 0;
    let cuadro = 0;
    let tiro = 0;
    let impulso = 0;
    let agarre: number | null = null;
    let arrastro = false;
    let eje: 'x' | 'y' | null = null;
    let inicio = [0, 0];
    let desfase = 0;
    let ancla = 0;
    let sobre = false;
    let cuenta: [number, number] | null = null;
    let tirando = false;

    let reserva = 0;
    const ajustar = () => {
        reserva = parseFloat(getComputedStyle(barra).getPropertyValue('--reserva-cuerda')) || 0;
        const dpr = window.devicePixelRatio || 1;
        barra.width = Math.round(barra.clientWidth * dpr);
        barra.height = Math.round(barra.clientHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const acciones = Array.from(document.querySelectorAll<HTMLElement>('.acciones-cabecera .accion, .tramo.etapas .titulo-fila .icono-boton'));
    const desvio = new Map<HTMLElement, number>();
    const esquivar = (punta: [number, number] | null) => {
        acciones.forEach((el) => {
            const r = el.getBoundingClientRect();
            const previo = desvio.get(el) ?? 0;
            const centro = r.left + r.width / 2 - previo;
            const dx = punta ? centro - punta[0] : Infinity;
            const cerca = punta && r.top < punta[1] + 8 && r.width > 0 ? Math.max(0, 1 - Math.abs(dx) / RADIO_ESQUIVE) : 0;
            const lado = r.right - previo + ESQUIVE > window.innerWidth ? -1 : Math.sign(dx || 1);
            const x = cerca * ESQUIVE * lado;
            if (Math.abs(x - previo) < 0.3) return;
            desvio.set(el, x);
            el.style.translate = x ? `${x.toFixed(1)}px 0` : '';
            el.style.rotate = x ? `${(x * 0.6).toFixed(1)}deg` : '';
        });
    };

    const pintar = (ahora: number) => {
        const total = pagina.total();
        const y = pagina.y();
        const velocidad = (Math.abs(y - previa) / pagina.alto() / Math.max(ahora - antes, 1)) * 1000;
        const meta = reducido.matches ? 0 : Math.min(1, velocidad / TOPE);
        empuje += (meta - empuje) * (meta > empuje ? 0.35 : 0.04);
        if (empuje < 0.01) empuje = 0;
        previa = y;
        antes = ahora;
        if (agarre === null && !tirando) {
            impulso = (impulso - tiro * 0.22) * 0.8;
            tiro += impulso;
            if (Math.abs(tiro) < 0.1 && Math.abs(impulso) < 0.05) tiro = impulso = 0;
        }

        const ancho = barra.clientWidth;
        const p = total > 0 ? Math.min(1, y / total) : 0;
        const largo = p * ancho;
        const a = AMPLITUD * empuje;
        const fase = ahora * 0.05;
        const lobulos = 1 + Math.max(0, Math.min(1, (p - CURVA) / TRANSICION));
        const amarre = Math.max(1, Math.min(AMARRE, largo / 2));
        const ax = Math.min(largo, ancho - reserva) - COLGADO;
        ancla = ax;
        const despegue = largo > COLGADO * 2 ? DESPEGUE * (1 - Math.exp(-tiro / RIGIDEZ)) : 0;
        const jalada = (px: number) => despegue * (px <= ax ? Math.pow(px / ax, 1.6) : 1 - (0.35 * (px - ax)) / COLGADO);
        const altura = (px: number) => {
            const u = px / largo;
            const onda = 0.75 * Math.sin(lobulos * Math.PI * u) * Math.sin(fase) + 0.25 * Math.sin((lobulos + 1) * Math.PI * u) * Math.sin(2.1 * fase);
            const r = Math.min(1, px / amarre, (largo - px) / amarre);
            return GROSOR / 2 + a * (1 + onda) * r * r * (3 - 2 * r) + jalada(px);
        };
        const estilo = getComputedStyle(barra);
        ctx.clearRect(0, 0, ancho, barra.clientHeight);
        ctx.strokeStyle = estilo.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (largo > 0) {
            ctx.beginPath();
            for (let x = 0; x <= largo + PASO; x += PASO) {
                const px = Math.min(x, largo);
                if (x) ctx.lineTo(px, altura(px));
                else ctx.moveTo(px, altura(px));
            }
            ctx.lineWidth = GROSOR;
            ctx.stroke();
        }
        cuenta = null;
        if (largo > COLGADO * 2) {
            const ay = altura(ax);
            const cx = ax + (reducido.matches ? 0 : Math.sin(ahora * 0.006) * empuje * 10);
            const cy = ay - despegue + HILO + tiro;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo(ax, (ay + cy) / 2, cx, cy);
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy, agarre !== null || sobre ? CUENTA + 1.5 : CUENTA, 0, Math.PI * 2);
            ctx.fillStyle = estilo.outlineColor;
            ctx.fill();
            cuenta = [cx, cy];
        }
        esquivar(cuenta);
        cuadro = empuje > 0 || agarre !== null || tirando || tiro !== 0 ? window.requestAnimationFrame(pintar) : 0;
    };

    const pedir = () => {
        if (cuadro) return;
        antes = performance.now();
        cuadro = window.requestAnimationFrame(pintar);
    };

    const toca = (x: number, y: number) => cuenta !== null && Math.hypot(x - cuenta[0], y - cuenta[1]) < ALCANCE;

    const soltar = () => {
        if (agarre === null) return;
        agarre = null;
        raiz.classList.remove('jalando');
        const jalon = eje === 'y' && tiro > JALON;
        eje = null;
        if (!reducido.matches) empuje = Math.max(empuje, tiro / ESTIRON);
        if (jalon) pagina.ir(0, suave());
        window.setTimeout(() => (arrastro = false));
        pedir();
    };

    window.addEventListener('pointerdown', (e) => {
        if (!toca(e.clientX, e.clientY)) return;
        e.preventDefault();
        agarre = e.clientY - tiro;
        inicio = [e.clientX, e.clientY];
        desfase = e.clientX - ancla;
        eje = null;
        arrastro = true;
        raiz.classList.add('jalando');
        pedir();
    }, { capture: true });
    window.addEventListener('pointermove', (e) => {
        if (agarre === null) {
            const ahora = toca(e.clientX, e.clientY);
            if (ahora === sobre) return;
            sobre = ahora;
            raiz.classList.toggle('sobre-cuenta', sobre);
            pedir();
            return;
        }
        if (!eje) {
            const dx = e.clientX - (inicio[0] ?? 0);
            const dy = e.clientY - (inicio[1] ?? 0);
            if (Math.max(Math.abs(dx), Math.abs(dy)) < DECISION) return;
            eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        }
        if (eje === 'y') {
            tiro = Math.max(0, Math.min(ESTIRON, e.clientY - agarre));
            impulso = 0;
            return;
        }
        const ancho = barra.clientWidth;
        const p = (e.clientX - desfase + COLGADO) / ancho;
        pagina.ir(Math.max((COLGADO * 2 + 1) / ancho, Math.min(1, p)) * pagina.total());
    });
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    window.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        if (t && toca(t.clientX, t.clientY)) e.preventDefault();
    }, { passive: false });
    window.addEventListener('click', (e) => {
        if (!arrastro) return;
        e.preventDefault();
        e.stopPropagation();
    }, { capture: true });

    const jalar = () => {
        if (cuenta === null || agarre !== null || tirando || reducido.matches) return false;
        tirando = true;
        const t0 = performance.now();
        const bajar = (ahora: number) => {
            const k = Math.min(1, (ahora - t0) / TIRON);
            tiro = (JALON + 14) * (1 - (1 - k) ** 3);
            impulso = 0;
            if (k < 1) {
                window.requestAnimationFrame(bajar);
                return;
            }
            window.setTimeout(() => {
                tirando = false;
                empuje = Math.max(empuje, tiro / ESTIRON);
                pagina.ir(0, suave());
                pedir();
            }, PAUSA);
        };
        window.requestAnimationFrame(bajar);
        pedir();
        return true;
    };

    window.addEventListener('scroll', pedir, { passive: true });
    new ResizeObserver(() => {
        ajustar();
        pedir();
    }).observe(barra);
    const escena = barra.closest<HTMLElement>('#escena');
    if (escena) new MutationObserver(() => {
        ajustar();
        pedir();
    }).observe(escena, { attributes: true, attributeFilter: ['data-pos'] });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pedir);
    new MutationObserver(pedir).observe(raiz, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    ajustar();
    pedir();
    return { jalar };
}
