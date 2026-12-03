import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { slugDe } from './medios';
import type { Proyecto } from './proyectos';

const medios = import.meta.glob<{ default: ImageMetadata }>('../assets/medios/*', { eager: true });
const verticales = import.meta.glob<{ default: ImageMetadata }>('../assets/medios-movil/*', { eager: true });
const videos = import.meta.glob<string>('../assets/videos/*.webm', { query: '?url', import: 'default', eager: true });

const deCarpeta = <T,>(archivos: Record<string, T>, nombre: string, slug = slugDe(nombre)) =>
    Object.entries(archivos).find(([ruta]) => ruta.split('/').pop()?.replace(/\.[^.]+$/, '') === slug)?.[1];

type ConVideo = Pick<Proyecto, 'nombre' | 'video'>;

const favicons = import.meta.glob<string>('../assets/favicons/*', { query: '?url', import: 'default', eager: true });

export const faviconDe = (nombre: string) => deCarpeta(favicons, nombre);

export const videoDe = (p: ConVideo) => deCarpeta(videos, p.nombre, p.video);

export const tieneCaptura = (nombre: string) => Boolean(deCarpeta(medios, nombre));

const optimizar = async (src: ImageMetadata | undefined, width: number) => (src ? await getImage({ src, width, format: 'webp' }) : null);

export const capturasDe = async (p: ConVideo, ancho = 640) => ({
    img: await optimizar(deCarpeta(medios, p.nombre)?.default, ancho),
    vertical: await optimizar(deCarpeta(verticales, p.nombre)?.default, Math.round(ancho * 0.6)),
    video: videoDe(p),
    animada: Boolean(Object.keys(medios).find((ruta) => ruta.endsWith(`/${slugDe(p.nombre)}.gif`))),
});
