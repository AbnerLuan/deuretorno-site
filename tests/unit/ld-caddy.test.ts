import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const caddy = readFileSync('deploy/deuretorno.caddy', 'utf8').replace(/\r\n/g, '\n');

describe('Caddy do site (CALD.28)', () => {
  it('a rota do lead vai para o app, com corpo de no máximo 4 KB, antes do file_server', () => {
    const bloco = /@lead path \/api\/site\/lead\n\thandle @lead \{\n\t\trequest_body \{\n\t\t\tmax_size 4KB\n\t\t\}\n\t\treverse_proxy atendimento:8000\n\t\}/;
    expect(caddy).toMatch(bloco);
    expect(caddy.indexOf('@lead path')).toBeLessThan(caddy.indexOf('\tfile_server\n'));
  });

  it('só essa rota é repassada ao app', () => {
    expect(caddy.match(/reverse_proxy/g)).toHaveLength(1);
    expect(caddy.match(/path \/api\//g)).toHaveLength(1);
  });

  it('a CSP não mudou (connect-src continua com \'self\' e sem o domínio do app)', () => {
    const csp = /Content-Security-Policy "([^"]+)"/.exec(caddy)![1];
    expect(csp).toBe(
      "default-src 'self'; script-src 'self' https://metricas.deuretorno.com.br https://connect.facebook.net; connect-src 'self' https://metricas.deuretorno.com.br https://www.facebook.com https://connect.facebook.net; img-src 'self' data: https://www.facebook.com; style-src 'self' 'unsafe-inline'; font-src 'self'; media-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
    );
    expect(csp).not.toContain('app.deuretorno.com.br');
  });
});
