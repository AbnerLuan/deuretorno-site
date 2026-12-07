import { defineConfig } from '@playwright/test';

// Testes de ponta a ponta contra o build (dist/) servido localmente. Usa o Chrome instalado; nada sai para a rede.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4321',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx astro preview --port 4321 --host 127.0.0.1',
    url: 'http://127.0.0.1:4321/estetica/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
