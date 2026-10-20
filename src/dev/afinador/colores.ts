import { campo, colores, type Par } from '../../config/campo';

export function montarColores(cuerpo: HTMLElement, guardar: () => void) {
    const cabColor = document.createElement('p');
    cabColor.className = 'afinador-grupo';
    cabColor.textContent = 'color';
    cuerpo.appendChild(cabColor);

    const pincel = document.createElement('canvas');
    pincel.width = 1;
    pincel.height = 1;
    const pctx = pincel.getContext('2d', { willReadFrequently: true });

    const aHex = (css: string) => {
        if (!pctx || !css) return '#888888';
        pctx.fillStyle = '#000000';
        pctx.fillStyle = css;
        pctx.clearRect(0, 0, 1, 1);
        pctx.fillRect(0, 0, 1, 1);
        const d = pctx.getImageData(0, 0, 1, 1).data;
        return (
            '#' +
            [d[0], d[1], d[2]].map((v) => (v ?? 0).toString(16).padStart(2, '0')).join('')
        );
    };

    const heredado = () =>
        aHex(getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim());

    const leyenda = document.createElement('div');
    leyenda.className = 'afinador-leyenda';
    for (const t of ['rol', 'clar', 'oscu', '']) {
        const celda = document.createElement('span');
        celda.textContent = t;
        leyenda.appendChild(celda);
    }
    cuerpo.appendChild(leyenda);

    for (const [clave, texto] of colores) {
        const fila = document.createElement('div');
        fila.className = 'afinador-color';

        const etiqueta = document.createElement('label');
        etiqueta.htmlFor = `afinar-${clave}-claro`;
        etiqueta.textContent = texto;

        const cajaTexto = document.createElement('label');
        cajaTexto.className = 'heredar';
        const caja = document.createElement('input');
        caja.type = 'checkbox';
        cajaTexto.append(caja, 'tema');

        const muestras: Record<'claro' | 'oscuro', HTMLInputElement> = {
            claro: document.createElement('input'),
            oscuro: document.createElement('input'),
        };

        const pintarFila = () => {
            const par = campo[clave] as Par;
            const hereda = par.claro === '' && par.oscuro === '';
            fila.dataset.heredado = hereda ? 'si' : 'no';
            caja.checked = hereda;
            muestras.claro.value = par.claro ? aHex(par.claro) : heredado();
            muestras.oscuro.value = par.oscuro ? aHex(par.oscuro) : heredado();
        };

        for (const modo of ['claro', 'oscuro'] as const) {
            const muestra = muestras[modo];
            muestra.type = 'color';
            muestra.id = `afinar-${clave}-${modo}`;
            muestra.title = `${texto} en tema ${modo}`;
            muestra.addEventListener('input', () => {
                (campo[clave] as Par)[modo] = muestra.value;
                pintarFila();
                guardar();
            });
        }

        caja.addEventListener('change', () => {
            (campo[clave] as Par) = caja.checked
                ? { claro: '', oscuro: '' }
                : { claro: muestras.claro.value, oscuro: muestras.oscuro.value };
            pintarFila();
            guardar();
        });

        pintarFila();
        fila.append(etiqueta, muestras.claro, muestras.oscuro, cajaTexto);
        cuerpo.appendChild(fila);
    }
}
