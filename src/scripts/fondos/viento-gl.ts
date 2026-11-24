import type { Rejilla } from './tipos';

const VS = `#version 300 es
precision highp float;
precision highp int;
in vec2 semilla;
in vec2 vertice;
uniform highp usampler2D tabla;
uniform vec2 res;
uniform float t;
uniform float escala;
uniform float deriva;
uniform float largo;
uniform float grosor;
uniform float pasos;
uniform vec4 fuentes[6];
uniform int nf;
uniform highp sampler2D calores;
uniform vec3 rejilla;
out float avance;
out float calor;
int P(int i) { return int(texelFetch(tabla, ivec2(i & 511, 0), 0).r); }
float grad(int h, float x, float y) {
    float u = (h & 4) != 0 ? y : x;
    float v = (h & 4) != 0 ? x : y;
    return ((h & 1) != 0 ? -u : u) + ((h & 2) != 0 ? -2.0 * v : 2.0 * v);
}
float aten(float q) { return q * q * q * (q * (q * 6.0 - 15.0) + 10.0); }
float ruido(vec2 p) {
    vec2 f = floor(p);
    int X = int(f.x) & 255;
    int Y = int(f.y) & 255;
    vec2 r = p - f;
    float u = aten(r.x);
    float v = aten(r.y);
    int a = P(X) + Y;
    int b = P(X + 1) + Y;
    return mix(mix(grad(P(a), r.x, r.y), grad(P(b), r.x - 1.0, r.y), u), mix(grad(P(a + 1), r.x, r.y - 1.0), grad(P(b + 1), r.x - 1.0, r.y - 1.0), u), v);
}
vec2 dir(vec2 p) {
    float a = t * deriva;
    float ang = ruido(vec2(p.x * escala + a, p.y * escala - a * 0.4)) * 3.14159265 * 1.4 + 0.3;
    ang += sin(t * 1.4 + p.x * 0.011 + p.y * 0.006) * 0.22 + sin(t * 0.55 + p.y * 0.004) * 0.12;
    vec2 u = vec2(cos(ang), sin(ang));
    for (int i = 0; i < 6; i++) {
        if (i >= nf) break;
        vec4 f = fuentes[i];
        vec2 d = p - f.xy;
        float n = max(length(d), 1.0);
        float g = exp(-dot(d, d) / (f.z * f.z)) * abs(f.w) * 1.6;
        u += (f.w > 0.0 ? vec2(-d.y, d.x) : d) / n * g;
    }
    return normalize(u);
}
void main() {
    vec2 p = semilla;
    vec2 d = dir(p);
    for (int k = 0; k < 32; k++) {
        if (float(k) >= vertice.x) break;
        p += d * largo;
        d = dir(p);
    }
    avance = vertice.x / pasos;
    calor = 0.0;
    for (int i = 0; i < 6; i++) {
        if (i >= nf) break;
        vec4 f = fuentes[i];
        if (f.w >= 0.0) continue;
        vec2 d = p - f.xy;
        calor = max(calor, exp(-dot(d, d) / (f.z * f.z * 0.25)) * min(1.0, -f.w * 0.5));
    }
    if (rejilla.z > 0.0) {
        ivec2 c = clamp(ivec2(floor(p / rejilla.z + 0.5)), ivec2(0), ivec2(rejilla.xy) - 1);
        calor = max(calor, min(1.0, texelFetch(calores, c, 0).r * 1.3));
    }
    vec2 q = p + vec2(-d.y, d.x) * vertice.y * grosor * (0.4 + 0.45 * avance * avance) * (1.0 + calor * 0.8);
    gl_Position = vec4((q / res * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;

const FS = `#version 300 es
precision mediump float;
uniform vec4 color;
uniform vec3 acento;
in float avance;
in float calor;
out vec4 salida;
void main() {
    float a = mix(color.a, 0.85, calor) * (0.3 + 0.9 * avance * avance);
    salida = vec4(mix(color.rgb, acento, calor) * a, a);
}`;

export interface VientoGl {
    canvas: HTMLCanvasElement;
    semillas: (lista: Array<[number, number]>) => void;
    dibujar: (t: number, w: number, h: number, dpr: number, rgb: [number, number, number], alfa: number, fuentes: number[], acento: [number, number, number], calor: Rejilla | null) => void;
}

interface Opciones {
    tabla: Uint8Array;
    pasos: number;
    paso: number;
    escala: number;
    deriva: number;
    grosor: number;
}

const compilar = (gl: WebGL2RenderingContext, tipo: number, fuente: string) => {
    const s = gl.createShader(tipo);
    if (!s) return null;
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
};

export function crearVientoGl(o: Opciones): VientoGl | null {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const vs = compilar(gl, gl.VERTEX_SHADER, VS);
    const fs = compilar(gl, gl.FRAGMENT_SHADER, FS);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const tabla = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tabla);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, 512, 1, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, o.tabla);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const molde: number[] = [];
    for (let k = 0; k <= o.pasos; k++) molde.push(k, -1, k, 1);
    const indices: number[] = [];
    for (let k = 0; k < o.pasos; k++) {
        const a = k * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const bMolde = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bMolde);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(molde), gl.STATIC_DRAW);
    const aVertice = gl.getAttribLocation(prog, 'vertice');
    gl.enableVertexAttribArray(aVertice);
    gl.vertexAttribPointer(aVertice, 2, gl.FLOAT, false, 0, 0);
    const bIndices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIndices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    const bSemillas = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bSemillas);
    const aSemilla = gl.getAttribLocation(prog, 'semilla');
    gl.enableVertexAttribArray(aSemilla);
    gl.vertexAttribPointer(aSemilla, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(aSemilla, 1);

    const textura = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array(1));
    gl.activeTexture(gl.TEXTURE0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const [uRes, uT, uColor, uFuentes, uNf, uAcento] = [u('res'), u('t'), u('color'), u('fuentes'), u('nf'), u('acento')];
    gl.uniform1i(u('tabla'), 0);
    gl.uniform1i(u('calores'), 1);
    const uRejilla = u('rejilla');
    gl.uniform1f(u('escala'), o.escala);
    gl.uniform1f(u('deriva'), o.deriva);
    gl.uniform1f(u('largo'), o.paso);
    gl.uniform1f(u('grosor'), o.grosor);
    gl.uniform1f(u('pasos'), o.pasos);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let cuantas = 0;

    return {
        canvas,
        semillas: (lista) => {
            cuantas = lista.length;
            gl.bindBuffer(gl.ARRAY_BUFFER, bSemillas);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lista.flat()), gl.STATIC_DRAW);
        },
        dibujar: (t, w, h, dpr, rgb, alfa, fuentes, acento, calor) => {
            const cw = Math.round(w * dpr);
            const ch = Math.round(h * dpr);
            if (canvas.width !== cw || canvas.height !== ch) {
                canvas.width = cw;
                canvas.height = ch;
            }
            gl.viewport(0, 0, cw, ch);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(uRes, w, h);
            gl.uniform1f(uT, t);
            gl.uniform4f(uColor, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, alfa);
            gl.uniform3f(uAcento, acento[0] / 255, acento[1] / 255, acento[2] / 255);
            const lista = new Float32Array(24);
            lista.set(fuentes.slice(0, 24));
            gl.uniform4fv(uFuentes, lista);
            gl.uniform1i(uNf, Math.min(6, fuentes.length / 4));
            if (calor && calor.cols) {
                gl.activeTexture(gl.TEXTURE1);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, calor.cols, calor.filas, 0, gl.RED, gl.FLOAT, calor.celdas);
                gl.activeTexture(gl.TEXTURE0);
                gl.uniform3f(uRejilla, calor.cols, calor.filas, calor.celda);
            } else gl.uniform3f(uRejilla, 0, 0, 0);
            gl.bindVertexArray(vao);
            gl.drawElementsInstanced(gl.TRIANGLES, o.pasos * 6, gl.UNSIGNED_SHORT, 0, cuantas);
        },
    };
}
