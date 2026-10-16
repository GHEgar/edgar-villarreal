import { campo } from '../../config/campo';
import { pintarFilo, pintarHalo } from './bordes';
import { crearPaleta } from './color';
import { pintarFlecha, pintarPolvo, soltarMota } from './particulas';
import { DIRV, GLIFOS, LADOS, ORDEN, clamp } from './tipos';
import type { Colores, Flecha, Lado, Mota } from './tipos';

export function iniciarCampo(escena: HTMLElement, lienzo: HTMLCanvasElement, nombre: HTMLElement) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { estado, leerPaleta, resolverColores } = crearPaleta();

  const c: Colores = {
    flecha: estado.acento,
    polvo: estado.acento,
    filo: estado.acento,
    sombra: estado.acento,
    halo: estado.acento,
    quema: estado.quemaAuto,
  };

  const trazos: Record<Lado, Path2D> = {
    top: new Path2D(GLIFOS.top),
    right: new Path2D(GLIFOS.right),
    bottom: new Path2D(GLIFOS.bottom),
    left: new Path2D(GLIFOS.left),
  };

  const flechas: Flecha[] = [];
  const polvo: Mota[] = [];
  const chispa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
  const brasa: Record<Lado, number> = { top: 0, right: 0, bottom: 0, left: 0 };
  const alcanceL: Record<Lado, number> = { top: 1, right: 1, bottom: 1, left: 1 };
  const golpe: Record<Lado, number> = { top: 0.5, right: 0.5, bottom: 0.5, left: 0.5 };

  let ox = 0;
  let oy = 0;
  let nw = 160;
  let nh = 30;
  let ahora = 0;
  let presentado = false;
  let apurando = false;
  let proximoTour = 0;
  const origen: Record<Lado, { x: number; y: number; w: number; h: number }> = {
    top: { x: 0, y: 0, w: 0, h: 0 },
    right: { x: 0, y: 0, w: 0, h: 0 },
    bottom: { x: 0, y: 0, w: 0, h: 0 },
    left: { x: 0, y: 0, w: 0, h: 0 },
  };
  const ultimoRoce: Record<Lado, number> = { top: -1e9, right: -1e9, bottom: -1e9, left: -1e9 };
  let apuntado: Lado | null = null;
  let intensidad = 0;

  const enCentro = () => escena.dataset.pos === 'center';

  const medir = () => {
    const r = nombre.getBoundingClientRect();
    ox = r.left + r.width / 2;
    oy = r.top + r.height / 2;
    nw = r.width;
    nh = r.height;

    for (const lado of LADOS) {
      const o = origen[lado];
      o.x = ox;
      o.y = oy;
      o.w = nw;
      o.h = nh;
      const nodos = escena.querySelectorAll<HTMLElement>(`.rumbo[data-rumbo="${lado}"]`);
      nodos.forEach((n) => {
        const cr = n.getBoundingClientRect();
        if (cr.width < 1) return;
        o.x = cr.left + cr.width / 2;
        o.y = cr.top + cr.height / 2;
        o.w = cr.width;
        o.h = cr.height;
      });
    }

    origen.right.x = r.right - origen.right.w / 2;
    origen.left.x = r.left + origen.left.w / 2;
  };

  const lanzar = (t: number, lado: Lado) => {
    if (flechas.length >= 64) flechas.shift();
    const u = DIRV[lado];
    const o = origen[lado];
    const medio = (o.w * Math.abs(u[0]) + o.h * Math.abs(u[1])) / 2 + campo.letra * 0.55;
    flechas.push({
      t0: t,
      d: 0,
      v: campo.velocidad,
      mudo: false,
      ux: u[0],
      uy: u[1],
      x0: o.x + u[0] * medio,
      y0: o.y + u[1] * medio,
      lado,
      pd: 0,
    });
  };

  const impactar = (lado: Lado, x: number, y: number, w: number, h: number) => {
    chispa[lado] = Math.min(1.8, chispa[lado] + campo.destello);
    brasa[lado] = Math.min(1, brasa[lado] + campo.destello * 0.32);
    alcanceL[lado] = 0.14;
    const s = lado === 'top' || lado === 'bottom' ? x / w : y / h;
    golpe[lado] += (clamp(s, 0.04, 0.96) - golpe[lado]) * 0.45;
  };

  let anterior = 0;

  const pintar = (now: number) => {
    window.requestAnimationFrame(pintar);

    const t = now / 1000;
    if (!anterior) anterior = now;
    let dt = (now - anterior) / 1000;
    anterior = now;
    if (dt > 0.05) dt = 0.05;
    ahora = t;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (lienzo.width !== Math.round(w * dpr) || lienzo.height !== Math.round(h * dpr)) {
      lienzo.width = Math.round(w * dpr);
      lienzo.height = Math.round(h * dpr);
      medir();
    }

    resolverColores(c);

    const activo = enCentro();

    if (activo && !reduce.matches && !presentado) {
      if (proximoTour === 0) proximoTour = t + 0.35;
      if (t >= proximoTour) {
        for (const lado of ORDEN) lanzar(t, lado);
        presentado = true;
      }
    }

    const kc = Math.exp(-dt / campo.caida);
    const kb = Math.exp(-dt / campo.rescoldo);
    const ke = 1 - Math.exp(-dt / campo.expansion);
    for (const L of LADOS) {
      const apagon = Math.exp(-dt / 0.25);
      chispa[L] *= activo && !apurando ? kc : apagon;
      brasa[L] *= activo && !apurando ? kb : apagon;
      alcanceL[L] += (1 - alcanceL[L]) * ke;
    }
    if (activo && reduce.matches && apuntado && intensidad > 0.15) {
      brasa[apuntado] = intensidad * 0.7;
      alcanceL[apuntado] = 1;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (const L of LADOS) {
      const tot = chispa[L] + brasa[L];
      if (tot < 0.004) continue;
      const s0 = campo.centrado ? 0.5 : golpe[L];
      const hot = clamp((tot - 0.55) / 0.75, 0, 1);
      pintarHalo(ctx, c, L, tot, s0, hot, w, h);
      pintarFilo(ctx, c, L, tot, s0, alcanceL[L], hot, w, h);
    }

    const paso = campo.polvo > 0 ? 100 / campo.polvo : 1e9;
    let vivas = 0;

    for (let i = 0; i < flechas.length; i++) {
      const f = flechas[i]!;
      f.d += f.v * (apurando ? 9 : 1) * dt;
      const d = f.d;
      if (d < 0) {
        flechas[vivas++] = f;
        continue;
      }

      let lim: number;
      if (f.ux > 0.5) lim = w - f.x0;
      else if (f.ux < -0.5) lim = f.x0;
      else if (f.uy > 0.5) lim = h - f.y0;
      else lim = f.y0;

      const tope = Math.min(d, lim);
      if (activo) {
        let n = 0;
        while (f.pd + paso <= tope && n < 60) {
          f.pd += paso;
          soltarMota(polvo, f, f.pd, t);
          n++;
        }
        if (n >= 60) f.pd = tope;
      } else if (f.pd < tope) {
        f.pd = tope;
      }

      if (d >= lim) {
        impactar(f.lado, f.x0 + f.ux * lim, f.y0 + f.uy * lim, w, h);
        continue;
      }

      flechas[vivas++] = f;

      if (!activo || f.mudo) continue;

      pintarFlecha(ctx, trazos[f.lado], f.x0 + f.ux * d, f.y0 + f.uy * d, c.flecha);
    }
    flechas.length = vivas;

    pintarPolvo(ctx, polvo, t, dt, activo, c.polvo);
  };

  escena.addEventListener('campo:arrastre', ((e: CustomEvent<{ activo: boolean }>) => {
    apurando = e.detail.activo;
  }) as EventListener);

  escena.addEventListener('campo:disparo', ((
    e: CustomEvent<{ lado: string; x: number; y: number; v: number }>
  ) => {
    const lado = e.detail.lado as Lado;
    if (!DIRV[lado]) return;
    if (flechas.length >= 64) flechas.shift();
    const u = DIRV[lado];
    flechas.push({
      t0: ahora,
      d: 0,
      v: e.detail.v,
      mudo: true,
      ux: u[0],
      uy: u[1],
      x0: e.detail.x,
      y0: e.detail.y,
      lado,
      pd: 0,
    });
  }) as EventListener);

  escena.addEventListener('campo:mover', ((
    e: CustomEvent<{ pos: string; silencioso?: boolean }>
  ) => {
    const pos = e.detail.pos;
    if (pos === 'center') {
      flechas.length = 0;
      return;
    }
    if (!LADOS.includes(pos as Lado)) return;
    const lado = pos as Lado;
    apuntado = lado;
    intensidad = 1;
    presentado = true;
    if (!e.detail.silencioso) lanzar(ahora, lado);
  }) as EventListener);

  escena.querySelectorAll<HTMLElement>('.rumbo').forEach((boton) => {
    boton.addEventListener('pointerenter', () => {
      const lado = boton.dataset.rumbo as Lado | undefined;
      if (!lado || !DIRV[lado] || !enCentro() || reduce.matches || apurando) return;
      if (ahora - ultimoRoce[lado] < campo.cadencia) return;
      ultimoRoce[lado] = ahora;
      presentado = true;
      apuntado = lado;
      intensidad = 1;
      medir();
      lanzar(ahora, lado);
    });
  });

  const olvidar = () => {
    apuntado = null;
    intensidad = 0;
  };
  escena.addEventListener('pointerleave', olvidar);
  window.addEventListener('blur', olvidar);

  window.addEventListener('resize', medir);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', leerPaleta);

  leerPaleta();
  medir();
  if (document.fonts?.ready) document.fonts.ready.then(medir);
  window.requestAnimationFrame(pintar);

  return { medir, leerPaleta };
}
