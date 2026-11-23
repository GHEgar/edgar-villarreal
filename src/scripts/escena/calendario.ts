import { contribuciones, lang } from './idioma';

export function crearCalendario(escena: HTMLElement) {
    const figura = escena.querySelector<HTMLElement>('.calendario');
    const totales = Array.from(escena.querySelectorAll<HTMLElement>('.datos .total'));
    let dias: Array<[number, number]> = [];
    try {
        dias = JSON.parse(escena.querySelector('#datos-github')?.textContent ?? '[]') as Array<[number, number]>;
    } catch {
        dias = [];
    }
    const inicio = new Date(`${figura?.dataset.inicio ?? '2025-01-01'}T12:00:00`);
    const celdas = Array.from(figura?.querySelectorAll<HTMLElement>('.dias i') ?? []).map((el) => ({ el, pintada: false }));
    let ultimo = -1;

    const colorear = (avance: number) => {
        const k = avance >= 1 ? dias.length : Math.floor(Math.max(0, avance) * dias.length);
        if (k === ultimo) return;
        ultimo = k;
        let suma = 0;
        celdas.forEach((c, i) => {
            const pinta = i < k;
            if (pinta !== c.pintada) {
                c.pintada = pinta;
                c.el.classList.toggle('pintado', pinta);
            }
            if (!pinta) return;
            suma += dias[i]?.[1] ?? 0;
        });
        const texto = (k >= dias.length ? Number(figura?.dataset.total ?? suma) : suma).toLocaleString(lang());
        totales.forEach((t) => {
            t.textContent = texto;
        });
    };

    const dato = figura?.querySelector<HTMLElement>('.dato-dia');
    const rejilla = figura?.querySelector<HTMLElement>('.dias');
    const corta = new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short', year: 'numeric' });
    rejilla?.addEventListener('click', (e) => {
        const i = celdas.findIndex((c) => c.el === e.target);
        const celda = celdas[i];
        if (!dato || !celda || !figura) return;
        const d = new Date(inicio);
        d.setDate(d.getDate() + i);
        dato.textContent = `${contribuciones(dias[i]?.[1] ?? 0)} · ${corta.format(d)}`;
        const caja = celda.el.getBoundingClientRect();
        const base = figura.getBoundingClientRect();
        dato.hidden = false;
        dato.style.left = `${caja.left - base.left}px`;
        dato.style.top = `${caja.top - base.top + caja.height / 2}px`;
        celdas.forEach((c) => c.el.classList.toggle('elegido', c === celda));
    });

    return { colorear };
}
