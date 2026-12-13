import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {transformSync} from 'esbuild';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: '1XBET - منصة الألعاب',
          short_name: '1XBET',
          description: 'منصة 1XBET للألعاب السريعة مع نظام إيداع وسحب آمن',
          theme_color: '#09203f',
          background_color: '#09203f',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          dir: 'rtl',
          lang: 'ar',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          globPatterns: ['**/*.{js,css,ico,png,svg,woff,woff2,jpg}'],
          globIgnores: ['dashboard/**', 'dashboard.html', 'index.html', 'assets/aistudio/**'],
          navigateFallback: null,
          navigateFallbackDenylist: [/^\/dashboard/, /^\/api/],
          runtimeCaching: [
            {
              urlPattern: ({url}: {url: URL}) =>
                url.pathname.startsWith('/api') ||
                url.pathname.startsWith('/dashboard'),
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
      // Copies src/assets and builds a minified, self-contained dashboard into dist/
      // (both dist/dashboard/index.html and dist/dashboard.html) so design & controls
      // work on every static host, subpath, or trailing-slash configuration.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        enforce: 'post',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const srcDash = path.resolve(__dirname, 'dashboard');
          const distDash = path.resolve(distDir, 'dashboard');
          if (fs.existsSync(distDir) && fs.existsSync(srcDash)) {
            fs.cpSync(srcDash, distDash, {recursive: true, force: true});

            const htmlPath = path.join(srcDash, 'index.html');
            const cssPath = path.join(srcDash, 'dashboard.css');
            const jsPath = path.join(srcDash, 'dashboard.js');
            if (fs.existsSync(htmlPath) && fs.existsSync(cssPath) && fs.existsSync(jsPath)) {
              let html = fs.readFileSync(htmlPath, 'utf8');
              const rawCss = fs.readFileSync(cssPath, 'utf8');
              const rawJs = fs.readFileSync(jsPath, 'utf8');
              const minCss = transformSync(rawCss, {
                loader: 'css',
                minify: true,
                legalComments: 'none',
              }).code;
              const minJs = transformSync(rawJs, {
                loader: 'js',
                minify: true,
                drop: ['console', 'debugger'],
                legalComments: 'none',
              }).code;
              const safeJs = minJs.replace(/<\/script/gi, '<\\/script');

              fs.writeFileSync(path.join(distDash, 'dashboard.css'), minCss, 'utf8');
              fs.writeFileSync(path.join(distDash, 'dashboard.js'), minJs, 'utf8');

              html = html.replace(
                /<link\s+rel=["']stylesheet["']\s+href=["'](?:\.\/|\/dashboard\/)?dashboard\.css["']\s*\/?>/i,
                () => `<style>${minCss}</style>`
              );
              html = html.replace(
                /<script(?:\s+type=["']module["'])?\s+src=["'](?:\.\/|\/dashboard\/)?dashboard\.js["']\s*><\/script>/i,
                () => `<script>${safeJs}</script>`
              );

              fs.writeFileSync(path.join(distDash, 'index.html'), html, 'utf8');
              fs.writeFileSync(path.join(distDir, 'dashboard.html'), html, 'utf8');
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    esbuild:
      mode === 'production'
        ? {
            drop: ['console', 'debugger'],
            legalComments: 'none',
          }
        : undefined,
    build: {
      sourcemap: false,
      minify: 'esbuild' as const,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
