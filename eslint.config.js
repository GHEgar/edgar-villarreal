import base from '@npmegar/eslint-config';
import ts from '@npmegar/eslint-config/ts';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

export default [
    { ignores: ['dist/', '.astro/', '.wrangler/', 'node_modules/'] },
    ...base,
    ...ts,
    ...astro.configs.recommended,
    {
        files: ['src/**/*.{ts,astro}'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ['astro.config.mjs', 'scripts/**/*.mjs', 'eslint.config.js'],
        languageOptions: { globals: globals.node },
    },
    {
        files: ['worker/**/*.ts'],
        rules: { 'no-console': 'off' },
    },
];
