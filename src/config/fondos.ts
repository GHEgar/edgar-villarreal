export const fuentes = {
    radioFlecha: 70,
    radioImpacto: 120,
    vidaImpacto: 1.4,
    revelado: 1.2,
    cambio: 1.6,
    respiro: 0.125,
    rotacion: 30,
};

export const calor = {
    celda: 14,
    enfriado: 1.6,
    radioCursor: 45,
    radioFlecha: 34,
    flecha: 0.8,
};

export const relieve = {
    celda: 10,
    escala: 0.0032,
    detalle: 0.5,
    niveles: 16,
    maestra: 5,
    opacidad: 0.1,
    opacidadMaestra: 0.22,
    grosor: 0.6,
    grosorMaestra: 1.1,
    deriva: 0.018,
    derivaDetalle: 0.03,
    opacidadCalor: 0.55,
    alzaFlecha: 0.08,
    alzaImpacto: 0.14,
};

export const panal = {
    lado: 22,
    escala: 0.0026,
    clases: 5,
    opacidadBorde: 0.06,
    opacidadClase: 0.02,
    opacidadCalor: 0.26,
    deriva: 0.015,
};

export const viento = {
    separacion: 26,
    pasos: 10,
    paso: 4,
    escala: 0.0022,
    opacidad: 0.2,
    grosor: 0.7,
    giro: 1.6,
    opacidadCalor: 0.6,
    deriva: 0.02,
};

export const calles = {
    opacidadMayor: 0.22,
    opacidadMenor: 0.11,
    grosorMayor: 1.1,
    grosorMenor: 0.55,
    opacidadCalor: 0.5,
};

export const reticula = {
    centro: [20.6736, -103.3446] as const,
    metrosPorPixel: 3,
    intervalo: 0.005,
    marcaCada: 2,
    opacidad: 0.14,
    opacidadMarca: 0.3,
    grosor: 0.6,
    lente: 0.22,
    opacidadCalor: 0.55,
    deriva: 0.6,
};
