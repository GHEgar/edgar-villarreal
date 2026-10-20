import { campo, limites, type Campo, type Par } from '../../config/campo';
import { montarColores } from './colores';
import ESTILO from './estilo.css?raw';

const GRUPOS: Array<[string, Array<keyof Campo>]> = [
    ['flecha', ['opacidad', 'letra', 'grosor', 'velocidad', 'cadencia']],
    ['cola de polvo', ['opacidadPolvo', 'polvo', 'grano', 'vida', 'arrastre', 'abanico', 'topePolvo']],
    [
        'fogonazo',
        ['destello', 'caida', 'rescoldo', 'expansion', 'halo', 'horizonte', 'lejania', 'grueso', 'resplandor'],
    ],
];

const BANDERAS: Array<[keyof Campo, string]> = [
    ['centrado', 'filo centrado en el borde'],
];

const CLAVE = 'campo-afinado-2';

const decimales = (paso: number) => (paso >= 1 ? 0 : paso >= 0.1 ? 1 : 2);

export function montar() {
    const previo = localStorage.getItem(CLAVE);
    if (previo) {
        try {
            const guardado = JSON.parse(previo) as Record<string, unknown>;
            for (const k of Object.keys(campo) as Array<keyof Campo>) {
                const v = guardado[k];
                const base = campo[k];
                if (v === undefined) continue;
                if (typeof base === 'object' && base !== null) {
                    const par = v as Partial<Par>;
                    if (par && typeof par.claro === 'string' && typeof par.oscuro === 'string') {
                        (campo[k] as Par) = { claro: par.claro, oscuro: par.oscuro };
                    }
                } else if (typeof v === typeof base) {
                    (campo[k] as unknown) = v;
                }
            }
        } catch {
            localStorage.removeItem(CLAVE);
        }
    }

    const hoja = document.createElement('style');
    hoja.textContent = ESTILO;
    document.head.appendChild(hoja);

    const panel = document.createElement('div');
    panel.id = 'afinador';
    panel.dataset.plegado = 'no';

    const cab = document.createElement('div');
    cab.className = 'afinador-cab';
    cab.innerHTML = '<span>afinador</span>';
    const plegar = document.createElement('button');
    plegar.type = 'button';
    plegar.textContent = 'ocultar';
    plegar.addEventListener('click', () => {
        const plegado = panel.dataset.plegado === 'si';
        panel.dataset.plegado = plegado ? 'no' : 'si';
        plegar.textContent = plegado ? 'ocultar' : 'mostrar';
    });
    cab.appendChild(plegar);
    panel.appendChild(cab);

    const cuerpo = document.createElement('div');
    cuerpo.className = 'afinador-cuerpo';
    panel.appendChild(cuerpo);

    const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(campo));

    for (const [titulo, claves] of GRUPOS) {
        const cabGrupo = document.createElement('p');
        cabGrupo.className = 'afinador-grupo';
        cabGrupo.textContent = titulo;
        cuerpo.appendChild(cabGrupo);

        for (const clave of claves) {
            const rango = limites[clave as string];
            if (!rango) continue;
            const [min, max, paso] = rango;
            const dec = decimales(paso);

            const fila = document.createElement('div');
            fila.className = 'afinador-fila';

            const etiqueta = document.createElement('label');
            etiqueta.htmlFor = `afinar-${clave}`;
            const salida = document.createElement('b');
            salida.textContent = Number(campo[clave]).toFixed(dec);
            etiqueta.append(String(clave), salida);

            const input = document.createElement('input');
            input.type = 'range';
            input.id = `afinar-${clave}`;
            input.min = String(min);
            input.max = String(max);
            input.step = String(paso);
            input.value = String(campo[clave]);
            input.addEventListener('input', () => {
                (campo[clave] as number) = Number(input.value);
                salida.textContent = Number(input.value).toFixed(dec);
                guardar();
            });

            fila.append(etiqueta, input);
            cuerpo.appendChild(fila);
        }
    }

    const cabBanderas = document.createElement('p');
    cabBanderas.className = 'afinador-grupo';
    cabBanderas.textContent = 'interruptores';
    cuerpo.appendChild(cabBanderas);

    for (const [clave, texto] of BANDERAS) {
        const etiqueta = document.createElement('label');
        etiqueta.className = 'afinador-check';
        const caja = document.createElement('input');
        caja.type = 'checkbox';
        caja.id = `afinar-${clave}`;
        caja.checked = Boolean(campo[clave]);
        caja.addEventListener('change', () => {
            (campo[clave] as boolean) = caja.checked;
            guardar();
        });
        etiqueta.append(caja, texto);
        cuerpo.appendChild(etiqueta);
    }

    montarColores(cuerpo, guardar);

    const volcado = document.createElement('textarea');
    volcado.readOnly = true;
    volcado.hidden = true;
    cuerpo.appendChild(volcado);

    const acciones = document.createElement('div');
    acciones.className = 'afinador-acciones';

    const exportar = document.createElement('button');
    exportar.type = 'button';
    exportar.textContent = 'exportar';
    exportar.addEventListener('click', () => {
        const cuerpoTexto = (Object.keys(campo) as Array<keyof Campo>)
            .map((k) => `  ${k}: ${JSON.stringify(campo[k])},`)
            .join('\n');
        volcado.value = `export const campo: Campo = {\n${cuerpoTexto}\n};`;
        volcado.hidden = false;
        volcado.select();
        navigator.clipboard?.writeText(volcado.value).then(
            () => {
                exportar.textContent = 'copiado';
                window.setTimeout(() => (exportar.textContent = 'exportar'), 1600);
            },
            () => undefined
        );
    });

    const limpiar = document.createElement('button');
    limpiar.type = 'button';
    limpiar.textContent = 'descartar';
    limpiar.addEventListener('click', () => {
        localStorage.removeItem(CLAVE);
        location.reload();
    });

    acciones.append(exportar, limpiar);
    panel.appendChild(acciones);
    document.body.appendChild(panel);
}
