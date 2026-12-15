/** Spec CN (14/12/2026), Parte B: identificação da empresa no site e termos na versão vigente do app. */
import { describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { site } from '../../src/config';
import { caminhoDoDocumento, caminhoNoSite, carregarDocumentos, dadosDaEmpresa, markdownParaHtml } from '../../src/lib/termos';
import Rodape from '../../src/components/Rodape.astro';
import Juridico from '../../src/layouts/Juridico.astro';

const CNPJ = '70.626.908/0001-90';
const SEDE = 'Av. Sete de Setembro, 5388, cj. 903, Batel, Curitiba/PR';

describe('CN5: rodapé com identificação', () => {
  it('razão social, CNPJ, sede, e-mail, WhatsApp de suporte, Termos e Privacidade, nessa ordem', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(Rodape);
    const textos = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    const ano = new Date().getFullYear();
    expect(textos.slice(0, 4)).toEqual([`© ${ano} Deu Retorno Ltda`, `CNPJ ${CNPJ}`, SEDE, 'contato@deuretorno.com.br']);
    expect(textos.some((t) => t.startsWith('WhatsApp') && t.includes('99933-2773'))).toBe(true);
    expect(textos.slice(-2)).toEqual(['Privacidade', 'Termos']);
  });
  it('a configuração da empresa é a do cadastro (a Meta confere igual)', () => {
    expect(site.empresa).toMatchObject({ razaoSocial: 'Deu Retorno Ltda', cnpj: CNPJ, endereco: SEDE, cep: '80240-000', cidade: 'Curitiba, PR' });
  });
});

describe('CN6: termos e privacidade do site', () => {
  const docs = carregarDocumentos(dadosDaEmpresa());
  const todos = docs.map((d) => d.html).join('\n');
  it('textos da versão vigente: CNPJ e sede de Curitiba, nada pendente nem de Ponta Grossa', () => {
    expect(todos).toContain(`CNPJ ${CNPJ}`);
    expect(todos).toContain('Curitiba/PR');
    expect(todos).not.toMatch(/\(a informar\)|A CONFIRMAR|Travessa Debret|Ponta Grossa\/PR, sede|RASCUNHO/);
  });
  it('sem faixa RASCUNHO nem noindex próprio das páginas jurídicas', async () => {
    expect(site.juridico.rascunho).toBe(false);
    const c = await AstroContainer.create();
    const html = await c.renderToString(Juridico, { props: { titulo: 'Termos de uso', descricao: 'x' }, slots: { default: '<p>texto</p>' } });
    expect(html).not.toMatch(/RASCUNHO/);
    expect(html).not.toMatch(/Versão de /); // a linha de versão vem do próprio texto
  });
  it('links do app (/termos/<codigo>) viram as páginas do site', () => {
    expect(caminhoNoSite('/termos/termos-de-uso')).toBe('/termos/');
    expect(caminhoNoSite('/termos/privacidade')).toBe('/privacidade/');
    expect(caminhoNoSite('/termos/contrato-de-servico')).toBe('/termos/contrato-de-servico/');
    expect(caminhoNoSite('/estetica/')).toBe('/estetica/');
    expect(() => caminhoNoSite('/termos/nao-existe')).toThrow(/nenhum documento/);
    expect(markdownParaHtml('Ver [Privacidade](/termos/privacidade).')).toBe('<p>Ver <a href="/privacidade/">Privacidade</a>.</p>');
  });
  it('todo link interno dos documentos aponta para uma página que o site gera', () => {
    const paginas = new Set(docs.map((d) => caminhoDoDocumento(d.codigo)));
    const internos = [...todos.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(internos.length).toBeGreaterThan(0);
    for (const h of internos) expect(paginas, h).toContain(h);
  });
});
