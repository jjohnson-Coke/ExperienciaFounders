import { defineConfig, type Plugin } from 'vite';

/**
 * Incrusta JS y CSS en index.html para que dist/ se pueda abrir con doble clic (file://):
 * los navegadores bloquean scripts módulo y hojas de estilo externas en ese protocolo.
 */
function inlineForFileProtocol(): Plugin {
  return {
    name: 'inline-for-file-protocol',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') return;
      let source = String(html.source);
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) {
          const tag = new RegExp(`<script type="module" crossorigin src="\\./${name}"></script>`);
          const code = item.code.replace(/<\/script/g, '<\\/script');
          source = source.replace(tag, () => `<script type="module">${code}</script>`);
          delete bundle[name];
        } else if (item.type === 'asset' && name.endsWith('.css')) {
          const tag = new RegExp(`<link rel="stylesheet" crossorigin href="\\./${name}">`);
          source = source.replace(tag, () => `<style>${String(item.source)}</style>`);
          delete bundle[name];
        }
      }
      html.source = source;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [inlineForFileProtocol()],
  build: {
    target: 'es2020',
    // Las fuentes van incrustadas (file:// también bloquea fuentes externas).
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? true : undefined),
  },
});
