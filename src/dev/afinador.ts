import { campo, colores, limites, type Campo, type Par } from '../config/campo';

const ESTILO = `
#afinador {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 999;
  width: min(330px, 94vw);
  max-height: 100vh;
  display: flex;
  flex-direction: column;
  background: color-mix(in oklab, var(--color-surface) 92%, transparent);
  border-left: 1px solid var(--color-line);
  border-bottom: 1px solid var(--color-line);
  backdrop-filter: blur(8px);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: var(--color-ink);
}
#afinador[data-plegado='si'] .afinador-cuerpo { display: none; }
.afinador-cab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--color-line);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.afinador-cuerpo { overflow-y: auto; padding: 8px 10px 12px; }
.afinador-grupo {
  margin: 10px 0 6px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.5;
}
.afinador-fila { display: grid; gap: 2px; margin-bottom: 7px; }
.afinador-fila label { display: flex; justify-content: space-between; gap: 8px; color: var(--color-muted); }
.afinador-fila label b { color: var(--color-ink); font-variant-numeric: tabular-nums; }
.afinador-fila input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 2px;
  margin: 5px 0;
  background: var(--color-line);
  cursor: pointer;
}
.afinador-fila input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 11px;
  height: 11px;
  border: 0;
  background: var(--color-accent);
}
.afinador-check { display: flex; align-items: center; gap: 7px; margin-bottom: 6px; cursor: pointer; color: var(--color-muted); }
.afinador-color {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  align-items: center;
  gap: 8px;
  margin-bottom: 7px;
  color: var(--color-muted);
}
.afinador-leyenda { display: grid; grid-template-columns: 1fr auto auto auto; gap: 8px; margin-bottom: 4px; font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.45; }
.afinador-leyenda span:first-child { visibility: hidden; }
.afinador-color input[type='color'] {
  width: 26px;
  height: 18px;
  padding: 0;
  border: 1px solid var(--color-line);
  background: none;
  cursor: pointer;
}
.afinador-color .heredar { display: flex; align-items: center; gap: 4px; cursor: pointer; font-size: 10px; }
.afinador-color[data-heredado='si'] input[type='color'] { opacity: 0.35; }
.afinador-acciones { display: flex; gap: 6px; padding: 8px 10px; border-top: 1px solid var(--color-line); }
#afinador button {
  padding: 5px 9px;
  border: 1px solid var(--color-line);
  background: none;
  color: var(--color-ink);
  font: inherit;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
}
#afinador button:hover { border-color: var(--color-accent); color: var(--color-accent); }
#afinador textarea {
  width: 100%;
  height: 150px;
  margin-top: 8px;
  padding: 7px;
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  color: var(--color-ink);
  font: inherit;
  resize: vertical;
}
`;

const GRUPOS: Array<[string, Array<keyof Campo>]> = [
  ['flecha', ['opacidad', 'letra', 'ancho', 'fondo', 'grosor', 'curva', 'velocidad', 'cadencia', 'cola']],
  ['cola de polvo', ['opacidadPolvo', 'polvo', 'grano', 'vida', 'arrastre', 'abanico', 'topePolvo']],
  [
    'fogonazo',
    ['destello', 'caida', 'rescoldo', 'expansion', 'halo', 'horizonte', 'lejania', 'grueso', 'resplandor'],
  ],
];

const BANDERAS: Array<[keyof Campo, string]> = [
  ['recorrer', 'recorrer las cuatro'],
  ['centrado', 'filo centrado en el borde'],
  ['forzarContinua', 'emisión continua siempre'],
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
