import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { slugDe } from './medios';

const medios = import.meta.glob<{ default: ImageMetadata }>('../assets/medios/*', { eager: true });
const verticales = import.meta.glob<{ default: ImageMetadata }>('../assets/medios-movil/*', { eager: true });
const videos = import.meta.glob<string>('../assets/videos/*.webm', { query: '?url', import: 'default', eager: true });

const deCarpeta = <T,>(archivos: Record<string, T>, nombre: string) =>
    Object.entries(archivos).find(([ruta]) => ruta.split('/').pop()?.replace(/\.[^.]+$/, '') === slugDe(nombre))?.[1];

const favicons = import.meta.glob<string>('../assets/favicons/*', { query: '?url', import: 'default', eager: true });

export const faviconDe = (nombre: string) => deCarpeta(favicons, nombre);

export const videoDe = (nombre: string) => deCarpeta(videos, nombre);

export const tieneCaptura = (nombre: string) => Boolean(deCarpeta(medios, nombre));

const optimizar = async (src: ImageMetadata | undefined, width: number) => (src ? await getImage({ src, width, format: 'webp' }) : null);

export const capturasDe = async (nombre: string, ancho = 640) => ({
    img: await optimizar(deCarpeta(medios, nombre)?.default, ancho),
    vertical: await optimizar(deCarpeta(verticales, nombre)?.default, Math.round(ancho * 0.6)),
    video: deCarpeta(videos, nombre),
    animada: Boolean(Object.keys(medios).find((ruta) => ruta.endsWith(`/${slugDe(nombre)}.gif`))),
});
