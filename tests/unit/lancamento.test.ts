import { describe, expect, it } from 'vitest';
import { site, estetica } from '../../src/config';
import { avisosDeLancamento, pendenciasDeLancamento } from '../../src/lib/lancamento';
import type { ConfigNicho, ConfigSite } from '../../src/lib/tipos';

const completo = (): { s: ConfigSite; n: ConfigNicho } => ({
  s: {
    ...structuredClone(site),
    indexar: true,
    empresa: { ...site.empresa, razaoSocial: 'Empresa Exemplo Ltda', cnpj: '00.000.000/0001-00', emailContato: 'contato@exemplo.com' },
    juridico: { rascunho: false, versao: '01/01/2027' },
  },
  n: structuredClone(estetica),
});

describe('build de lançamento (CA01.19)', () => {
  it('a configuração atual não pode ser publicada e diz o que falta', () => {
    const falta = pendenciasDeLancamento(site, { estetica });
    // empresa e termos já estão completos (spec CN, 14/12); o que segura o lançamento é a indexação e o que é do nicho
    expect(falta.join('\n')).toMatch(/indexar/);
    expect(falta.join('\n')).not.toMatch(/razaoSocial|cnpj|rascunho|juridico\.versao/);
  });

  it('configuração completa passa', () => {
    const { s, n } = completo();
    expect(pendenciasDeLancamento(s, { estetica: n })).toEqual([]);
  });

  it('bloqueia cadastro vazio ou sem https', () => {
    const { s, n } = completo();
    expect(pendenciasDeLancamento(s, { estetica: { ...n, cadastroUrl: '' } })).toHaveLength(1);
    expect(pendenciasDeLancamento(s, { estetica: { ...n, cadastroUrl: 'http://x.com/c' } })[0]).toMatch(/https/);
  });

  it('bloqueia depoimento sem autorização por escrito', () => {
    const { s, n } = completo();
    n.depoimento = { texto: 'Ótimo', nome: 'A', clinica: 'B', cidade: 'C', numeroRelatorio: '', autorizadoPorEscrito: false };
    expect(pendenciasDeLancamento(s, { estetica: n })[0]).toMatch(/autorização/);
  });

  it('bloqueia espaço reservado em qualquer campo', () => {
    const { s, n } = completo();
    n.demonstracao.whatsapp = '[NÚMERO DA DEMONSTRAÇÃO]';
    expect(pendenciasDeLancamento(s, { estetica: n }).join()).toMatch(/demonstracao\.whatsapp/);
  });

  it('vídeo exige capa e legenda; pixel ligado exige id numérico', () => {
    const { s, n } = completo();
    n.video.arquivo = '/video/x.mp4';
    s.medicao.metaPixel = { ligado: true, id: 'abc' };
    const falta = pendenciasDeLancamento(s, { estetica: n }).join('\n');
    expect(falta).toMatch(/capa e legenda/);
    expect(falta).toMatch(/metaPixel/);
  });

  it('avisa (sem bloquear) o que está oculto', () => {
    expect(avisosDeLancamento({ estetica }).join('\n')).toMatch(/demonstração[\s\S]*vídeo[\s\S]*foto[\s\S]*depoimento[\s\S]*ilustrativo/);
  });
});
