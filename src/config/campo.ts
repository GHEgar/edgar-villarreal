export interface Par {
  claro: string;
  oscuro: string;
}

export interface Campo {
  opacidad: number;
  letra: number;
  ancho: number;
  fondo: number;
  grosor: number;
  curva: number;
  velocidad: number;
  cadencia: number;
  cola: number;
  opacidadPolvo: number;
  polvo: number;
  grano: number;
  vida: number;
  arrastre: number;
  abanico: number;
  destello: number;
  caida: number;
  rescoldo: number;
  expansion: number;
  halo: number;
  horizonte: number;
  lejania: number;
  grueso: number;
  resplandor: number;
  recorrer: boolean;
  centrado: boolean;
  forzarContinua: boolean;
  topePolvo: number;
  colorFlecha: Par;
  colorPolvo: Par;
  colorFilo: Par;
  colorSombra: Par;
  colorHalo: Par;
  colorQuema: Par;
}

export const colores: Array<[keyof Campo, string]> = [
  ['colorFlecha', 'flecha'],
  ['colorPolvo', 'polvo'],
  ['colorFilo', 'filo del borde'],
  ['colorSombra', 'sombra del filo'],
  ['colorHalo', 'halo'],
  ['colorQuema', 'quemado del pico'],
];

export const campo: Campo = {
  opacidad: 0.15,
  letra: 40,
  ancho: 30,
  fondo: 27,
  grosor: 13,
  curva: -1,
  velocidad: 40,
  cadencia: 3,
  cola: 6,
  opacidadPolvo: 0.25,
  polvo: 50,
  grano: 2.1,
  vida: 20,
  arrastre: 0.7,
  abanico: 40,
  destello: 0.5,
  caida: 1.5,
  rescoldo: 6,
  expansion: 0.5,
  halo: 15,
  horizonte: 2.5,
  lejania: 0.5,
  grueso: 8,
  resplandor: 0.5,
  recorrer: true,
  centrado: true,
  forzarContinua: true,
  topePolvo: 5000,
  colorFlecha: { claro: '#3a3d44', oscuro: '#e6e8ee' },
  colorPolvo: { claro: '#e2e6e9', oscuro: '#a1a3a5' },
  colorFilo: { claro: '#2e3138', oscuro: '#f4f6fa' },
  colorSombra: { claro: '#6b6f78', oscuro: '#aeb3bd' },
  colorHalo: { claro: '#4a4e57', oscuro: '#ccd1da' },
  colorQuema: { claro: '#101828', oscuro: '#ffffff' },
};

export const limites: Record<string, [number, number, number]> = {
  opacidad: [0.01, 1, 0.01],
  letra: [10, 160, 2],
  ancho: [4, 60, 1],
  fondo: [2, 60, 1],
  grosor: [2, 40, 0.5],
  curva: [-10, 16, 0.5],
  velocidad: [10, 900, 5],
  cadencia: [0.05, 3, 0.05],
  cola: [0, 6, 0.1],
  opacidadPolvo: [0.01, 1, 0.01],
  polvo: [0, 80, 1],
  grano: [0.4, 8, 0.1],
  vida: [0.2, 20, 0.1],
  arrastre: [0, 1, 0.01],
  abanico: [0, 80, 1],
  destello: [0, 2, 0.05],
  caida: [0.05, 2, 0.05],
  rescoldo: [0.3, 10, 0.1],
  expansion: [0.05, 2, 0.01],
  halo: [0, 60, 1],
  horizonte: [1, 9, 0.1],
  lejania: [0, 1.4, 0.02],
  grueso: [1, 30, 1],
  resplandor: [0, 1, 0.01],
  topePolvo: [200, 5000, 100],
};
