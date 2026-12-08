import { defineConfig } from 'vite';
import type { Plugin, UserConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { setupVite } from './src/vite/setup';

// HTML exporters embed only index.js; fail if a build adds another resource.
function standaloneBundle(): Plugin {
    return {
        name: 'standalone-viewer-bundle',
        apply: 'build',
        generateBundle(_options, bundle) {
            const scripts = Object.values(bundle).filter(item => item.type === 'chunk');
            const entry = scripts[0];
            if (scripts.length !== 1 || !entry?.isEntry || entry.fileName !== 'assets/index.js' ||
                entry.imports.length || entry.dynamicImports.length) {
                throw new Error('The standalone viewer must produce one self-contained assets/index.js.');
            }
            for (const item of Object.values(bundle)) {
                if (item.type === 'asset' && item.fileName !== 'index.html') {
                    throw new Error(`Unexpected standalone viewer asset: ${item.fileName}`);
                }
            }
        },
    };
}

function createViewerConfig(): UserConfig {
    const viteSettings = setupVite();

    return {
        plugins: [
            react(),
            standaloneBundle(),
        ],
        resolve: {
            alias: [
                ...(viteSettings.aliases || []),
                {
                    find: /^~(.+)/,
                    replacement: '$1',
                },
                {
                    find: 'src',
                    replacement: '/src',
                },
            ],
            dedupe: [
                '@gravity-ui/uikit',
                '@gravity-ui/components',
                '@gravity-ui/icons',
                '@bem-react/classname',
                'react',
                'react-dom',
            ],
        },
        build: {
            outDir: 'dist/json',
            rolldownOptions: {
                output: {
                    entryFileNames: 'assets/index.js',
                    chunkFileNames: 'assets/[name].js',
                    assetFileNames: 'assets/[name].[ext]',
                    codeSplitting: false,
                    format: 'iife',
                },
            },
        },
    };
}

export default defineConfig(() => createViewerConfig());
