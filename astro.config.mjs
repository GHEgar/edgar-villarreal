// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
    devToolbar: { enabled: false },
    site: 'https://eavp.win',
    trailingSlash: 'never',
    build: { inlineStylesheets: 'always' },
    integrations: [sitemap({ filter: (pagina) => pagina === 'https://eavp.win/' || pagina === 'https://eavp.win/es/' || pagina === 'https://eavp.win/es' })],
    vite: {
        plugins: [tailwindcss()],
    },
});
