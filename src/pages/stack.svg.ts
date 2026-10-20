import { sprite } from '../data/stack';

export const GET = () =>
    new Response(sprite, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
