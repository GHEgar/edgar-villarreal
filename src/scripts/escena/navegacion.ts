import { ENTRADA, SALIDA, type Contexto } from './contexto';

export function iniciarNavegacion(ctx: Contexto) {
  const { escena, enSeleccion } = ctx;

  const rotularRumbos = () => {
    escena.querySelectorAll<HTMLElement>('.rumbo').forEach((b) => {
      const r = b.dataset.rumbo;
      if (!r) return;
      const activo = escena.dataset.pos === r;
      b.classList.toggle('activo', activo);
      b.setAttribute(
        'aria-label',
        activo ? 'Volver al selector de secciones' : `Ir a ${b.dataset.seccion ?? 'la sección'}`
      );
      b.setAttribute('aria-current', activo ? 'true' : 'false');
    });
  };

  rotularRumbos();

  const UMBRAL_RUEDA = 70;
  const UMBRAL_LETRA = 190;
  const VUELO = 420;
  const QUIETO = 150;

  let bloqueado = false;
  let ignorando = false;
  let accX = 0;
  let accY = 0;
  let quieto: number | undefined;

  const mover = (pos: string, silencioso = false) => {
    if (bloqueado || escena.dataset.pos === pos) return;
    bloqueado = true;
    escena.dispatchEvent(new CustomEvent('campo:mover', { detail: { pos, silencioso } }));
    escena.classList.add('cambiando');
    window.setTimeout(() => {
      escena.dataset.pos = pos;
      rotularRumbos();
      escena.querySelectorAll('.panel').forEach((p) => {
        p.scrollTop = 0;
      });
      ctx.encajar();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          escena.classList.remove('cambiando');
        });
      });
    }, SALIDA);
    window.setTimeout(() => {
      bloqueado = false;
    }, SALIDA + ENTRADA);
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

  escena.addEventListener(
    'wheel',
    (e) => {
      if (!enSeleccion()) return;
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

  const EJE: Record<string, [number, number]> = {
    top: [0, -1],
    right: [1, 0],
    bottom: [0, 1],
    left: [-1, 0],
  };

  let tirando: { boton: HTMLElement; lado: string; x: number; y: number; tiro: number } | null =
    null;

  const faltaAlBorde = (lado: string, r: DOMRect) => {
    if (lado === 'left') return r.right + 8;
    if (lado === 'right') return window.innerWidth - r.left + 8;
    if (lado === 'top') return r.bottom + 8;
    return window.innerHeight - r.top + 8;
  };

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

    ctx.consumido = true;
    const eje = EJE[lado]!;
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
      mover(lado, true);
    }, VUELO);
  };

  const alMoverTiro = (e: PointerEvent) => {
    if (!tirando) return;
    const { boton, lado } = tirando;
    const eje = EJE[lado]!;
    const avance = (e.clientX - tirando.x) * eje[0] + (e.clientY - tirando.y) * eje[1];
    if (avance >= UMBRAL_LETRA) {
      soltarLetra(true);
      return;
    }
    const tiro = Math.max(0, avance) * 0.62;
    tirando.tiro = tiro;
    boton.style.transform = `translate(${(eje[0] * tiro).toFixed(1)}px, ${(eje[1] * tiro).toFixed(1)}px)`;
  };

  const alSoltarTiro = () => soltarLetra(false);

  escena.querySelectorAll<HTMLElement>('.rumbo').forEach((boton) => {
    const lado = boton.dataset.rumbo;
    if (!lado || !EJE[lado]) return;

    boton.addEventListener('pointerdown', (e) => {
      ctx.consumido = false;
      if (!enSeleccion()) return;
      e.preventDefault();
      tirando = { boton, lado, x: e.clientX, y: e.clientY, tiro: 0 };
      boton.classList.add('tirando');
      escena.dispatchEvent(new CustomEvent('campo:arrastre', { detail: { activo: true } }));
      window.addEventListener('pointermove', alMoverTiro);
      window.addEventListener('pointerup', alSoltarTiro);
      window.addEventListener('pointercancel', alSoltarTiro);
    });
  });

  escena.querySelectorAll<HTMLElement>('.rumbo').forEach((boton) => {
    boton.addEventListener('click', (e) => {
      e.stopPropagation();
      if (ctx.consumido) return;
      const rumbo = boton.dataset.rumbo;
      if (!rumbo) return;
      mover(escena.dataset.pos === rumbo ? 'center' : rumbo);
    });
  });

  window.addEventListener('keydown', (e) => {
    const mapa: Record<string, string> = {
      ArrowUp: 'top',
      ArrowDown: 'bottom',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      Escape: 'center',
      Home: 'center',
    };
    const destino = mapa[e.key];
    if (!destino) return;
    if (destino !== 'center' && !enSeleccion()) return;
    e.preventDefault();
    mover(destino);
  });
}
