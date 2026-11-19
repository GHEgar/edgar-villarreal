export const ICONOS: Record<string, string> = {
    punto: '<circle r="4.6" class="relleno"/>',
    ia: '<path d="M0 -6Q0.9 -0.9 6 0Q0.9 0.9 0 6Q-0.9 0.9 -6 0Q-0.9 -0.9 0 -6Z" class="relleno"/>',
    usuario: '<circle cy="-2.4" r="2.6"/><path d="M-5 5.2Q-5 0.6 0 0.6Q5 0.6 5 5.2"/>',
    dato: '<ellipse cy="-3.6" rx="4.8" ry="1.8"/><path d="M-4.8 -3.6V3.6Q-4.8 5.4 0 5.4Q4.8 5.4 4.8 3.6V-3.6M-4.8 0Q-4.8 1.8 0 1.8Q4.8 1.8 4.8 0"/>',
    latido: '<path d="M-6 0.4H-2.6L-1.2 -3.6L1 4.4L2.6 0.4H6"/>',
    llave: '<circle cx="-2.6" r="2.8"/><path d="M0.2 0H6.2M4 0V2.6M6 0V2"/>',
    paquete: '<path d="M-5 -2.8L0 -5.4L5 -2.8V2.8L0 5.4L-5 2.8ZM-5 -2.8L0 -0.2L5 -2.8M0 -0.2V5.4"/>',
    espadas: '<path d="M-5.2 -5.2L3.6 3.6M5.2 -5.2L-3.6 3.6M1.6 5.4L5.4 1.6M-1.6 5.4L-5.4 1.6"/>',
    avion: '<path d="M-6 0.6L6 -5.4L2.6 6L0.4 1.4ZM0.4 1.4L6 -5.4"/>',
    falla: '<path d="M-3.8 -3.8L3.8 3.8M3.8 -3.8L-3.8 3.8"/>',
};

export const PELIGRO = new Set(['espadas', 'falla']);
