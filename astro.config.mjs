// @ts-check
import { defineConfig } from 'astro/config';

// Site estático: `npm run build` gera dist/ para o Caddy servir.
export default defineConfig({
  site: 'https://deuretorno.com.br',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // CSS dentro do HTML: nenhuma requisição bloqueando a primeira pintura.
    inlineStylesheets: 'always',
    assets: '_astro',
  },
  // A página inicial ainda não existe: "/" leva à página de estética (o Caddy faz o mesmo com 302).
  redirects: { '/': '/estetica/' },
  compressHTML: true,
  // Nenhum script embutido no HTML: a CSP do Caddy não aceita 'unsafe-inline' (deploy/deuretorno.caddy).
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
  server: { port: 4321, host: '127.0.0.1' },
});
