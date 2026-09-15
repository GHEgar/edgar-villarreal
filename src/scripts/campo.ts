import { campo } from '../config/campo';

type Lado = 'top' | 'right' | 'bottom' | 'left';

interface Flecha {
  t0: number;
  d: number;
  v: number;
  mudo: boolean;
  ux: number;
  uy: number;
  x0: number;
  y0: number;
  lado: Lado;
  pd: number;
}

interface Mota {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t0: number;
  r: number;
  k: number;
}

const TAU = Math.PI * 2;
const LADOS: Lado[] = ['top', 'right', 'bottom', 'left'];
const ORDEN: Lado[] = ['left', 'top', 'bottom', 'right'];
const DIRV: Record<Lado, [number, number]> = {
  top: [0, -1],
  right: [1, 0],
  bottom: [0, 1],
  left: [-1, 0],
};

const clamp = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);

const GLIFOS: Record<Lado, string> = {
  left: 'M25 22L62.5 22M25 50L50 50M25 78L75 78',
  top: 'M50 22L22 78M50 22L78 78',
  bottom: 'M22 22L50 78M78 22L50 78',
  right: 'M22 22L78 50M78 50L22 78M22 22L22 34',
};

export function iniciarCampo(escena: HTMLElement, lienzo: HTMLCanvasElement, nombre: HTMLElement) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  type Rgb = [number, number, number];

  let acento: Rgb = [59, 111, 212];
  let quemaAuto: Rgb = [255, 255, 255];
  let oscuro = false;
  const memoria = new Map<string, Rgb>();

  const sonda = document.createElement('canvas');
  sonda.width = 1;
  sonda.height = 1;
  const sctx = sonda.getContext('2d', { willReadFrequently: true });

  const probar = (css: string): Rgb | null => {
    if (!css || !sctx) return null;
    sctx.fillStyle = '#000000';
    sctx.fillStyle = css;
    sctx.clearRect(0, 0, 1, 1);
    sctx.fillRect(0, 0, 1, 1);
    const d = sctx.getImageData(0, 0, 1, 1).data;
    return [d[0]!, d[1]!, d[2]!];
  };

  const leerToken = (nombreVar: string) =>
    probar(getComputedStyle(document.documentElement).getPropertyValue(nombreVar).trim());

  const leerPaleta = () => {
    memoria.clear();
    acento = leerToken('--color-accent') ?? acento;
    const s = leerToken('--color-surface') ?? [252, 252, 253];
    const lum = (0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]) / 255;
    oscuro = lum < 0.5;
    quemaAuto = oscuro ? [255, 255, 255] : [16, 40, 104];
  };

  const resolver = (css: string, porDefecto: Rgb): Rgb => {
    if (!css) return porDefecto;
    const guardado = memoria.get(css);
    if (guardado) return guardado;
    const v = probar(css) ?? porDefecto;
    memoria.set(css, v);
    return v;
  };

  const tinta = (c: Rgb, a: number) =>
    `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(4)})`;

  const mezcla = (c: Rgb, q: Rgb, a: number, hot: number) => {
    if (hot <= 0) return tinta(c, a);
    const r = Math.round(c[0] + (q[0] - c[0]) * hot);
    const g = Math.round(c[1] + (q[1] - c[1]) * hot);
    const b = Math.round(c[2] + (q[2] - c[2]) * hot);
    return `rgba(${r},${g},${b},${clamp(a, 0, 1).toFixed(4)})`;
  };

  let cFlecha: Rgb = acento;
  let cPolvo: Rgb = acento;
  let cFilo: Rgb = acento;
  let cSombra: Rgb = acento;
  let cHalo: Rgb = acento;
  let cQuema: Rgb = quemaAuto;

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
        const c = n.getBoundingClientRect();
        if (c.width < 1) return;
        o.x = c.left + c.width / 2;
        o.y = c.top + c.height / 2;
        o.w = c.width;
        o.h = c.height;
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

  const soltar = (f: Flecha, dd: number, t: number) => {
    const vel = f.v;
    if (polvo.length >= campo.topePolvo) polvo.shift();
    const px = -f.uy;
    const py = f.ux;
    const lat = (Math.random() * 2 - 1) * campo.letra * 0.34;
    const atras = campo.letra * (0.3 + Math.random() * 0.3);
    const retro = campo.arrastre * vel * (0.75 + Math.random() * 0.5);
    const fan = (Math.random() * 2 - 1) * campo.abanico;
    polvo.push({
      x: f.x0 + f.ux * (dd - atras) + px * lat,
      y: f.y0 + f.uy * (dd - atras) + py * lat,
      vx: -f.ux * retro + px * fan,
      vy: -f.uy * retro + py * fan,
      t0: t,
      r: campo.grano * (0.35 + Math.random() * 0.75),
      k: 0.3 + Math.random() * 0.7,
    });
  };

  const puntoBorde = (lado: Lado, s: number, w: number, h: number): [number, number] => {
    if (lado === 'top') return [s * w, 0];
    if (lado === 'bottom') return [s * w, h];
    if (lado === 'left') return [0, s * h];
    return [w, s * h];
  };

  const halo = (lado: Lado, b: number, s0: number, hot: number, w: number, h: number) => {
    if (campo.halo <= 0) return;
    const rad = Math.min(w, h) * (campo.halo / 100) * 2.4;
    if (rad < 6) return;
    const p = puntoBorde(lado, s0, w, h);
    const n = DIRV[lado];
    const horiz = lado === 'top' || lado === 'bottom';
    const a = clamp(b, 0, 1) * campo.resplandor;
    ctx.save();
    ctx.translate(p[0] + n[0] * rad * campo.lejania, p[1] + n[1] * rad * campo.lejania);
    ctx.scale(horiz ? campo.horizonte : 1, horiz ? 1 : campo.horizonte);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
    g.addColorStop(0, mezcla(cHalo, cQuema, a * 0.95, hot));
    g.addColorStop(0.3, mezcla(cHalo, cQuema, a * 0.62, hot * 0.5));
    g.addColorStop(0.62, tinta(cHalo, a * 0.2));
    g.addColorStop(1, tinta(cHalo, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
    ctx.restore();
  };

  const filo = (lado: Lado, b: number, s0: number, ext: number, hot: number, w: number, h: number) => {
    const N = 56;
    const gmax = campo.grueso * clamp(b, 0, 1);
    if (gmax < 0.2) return;
    const span = lado === 'top' || lado === 'bottom' ? w : h;

    ctx.beginPath();
    if (lado === 'top') {
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
    } else if (lado === 'bottom') {
      ctx.moveTo(0, h);
      ctx.lineTo(w, h);
    } else if (lado === 'left') {
      ctx.moveTo(0, 0);
      ctx.lineTo(0, h);
    } else {
      ctx.moveTo(w, 0);
      ctx.lineTo(w, h);
    }

    for (let i = N; i >= 0; i--) {
      const s = i / N;
      const costado = (s <= s0 ? s0 : 1 - s0) * ext;
      let f = costado > 1e-4 ? 1 - Math.abs(s - s0) / costado : 0;
      f = clamp(f, 0, 1);
      const g = gmax * (f * f * f * (f * (f * 6 - 15) + 10));
      const pos = s * span;
      if (lado === 'top') ctx.lineTo(pos, g);
      else if (lado === 'bottom') ctx.lineTo(pos, h - g);
      else if (lado === 'left') ctx.lineTo(g, pos);
      else ctx.lineTo(w - g, pos);
    }
    ctx.closePath();

    const a = clamp(b, 0, 1) * campo.resplandor;
    ctx.shadowColor = tinta(cSombra, a * 0.8);
    ctx.shadowBlur = campo.grueso * 3.2;
    ctx.fillStyle = mezcla(cFilo, cQuema, a, hot);
    ctx.fill();
    ctx.shadowBlur = 0;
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

    const tk = oscuro ? 'oscuro' : 'claro';
    cFlecha = resolver(campo.colorFlecha[tk], acento);
    cPolvo = resolver(campo.colorPolvo[tk], acento);
    cFilo = resolver(campo.colorFilo[tk], acento);
    cSombra = resolver(campo.colorSombra[tk], cFilo);
    cHalo = resolver(campo.colorHalo[tk], acento);
    cQuema = resolver(campo.colorQuema[tk], quemaAuto);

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
      halo(L, tot, s0, hot, w, h);
      filo(L, tot, s0, alcanceL[L], hot, w, h);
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
          soltar(f, f.pd, t);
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

      const tx = f.x0 + f.ux * d;
      const ty = f.y0 + f.uy * d;
      const s = campo.letra / 100;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(s, s);
      ctx.translate(-50, -50);
      ctx.lineWidth = campo.grosor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tinta(cFlecha, campo.opacidad);
      ctx.stroke(trazos[f.lado]);
      ctx.restore();
    }
    flechas.length = vivas;

    ctx.fillStyle = tinta(cPolvo, 1);
    const kv = Math.exp(-dt / 2.2);
    let vp = 0;
    for (let i = 0; i < polvo.length; i++) {
      const p = polvo[i]!;
      const e = (t - p.t0) / campo.vida;
      if (e >= 1) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= kv;
      p.vy *= kv;
      polvo[vp++] = p;
      if (!activo) continue;
      const q = clamp((e - 0.25) / 0.75, 0, 1);
      ctx.globalAlpha = clamp(campo.opacidadPolvo * p.k * (1 - q * q * (3 - 2 * q)), 0, 1);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 - e * 0.25), 0, TAU);
      ctx.fill();
    }
    polvo.length = vp;
    ctx.globalAlpha = 1;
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
