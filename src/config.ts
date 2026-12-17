/**
 * CONFIGURAÇÃO ÚNICA DO SITE.
 *
 * Tudo o que ainda não existe fica vazio ("" ou null) e o bloco correspondente
 * NÃO aparece na página. Nunca escreva texto de espaço reservado aqui
 * (ex.: "[NÚMERO]"): o build falha se encontrar.
 *
 * Antes de publicar: `npm run build:lancamento` lista o que falta.
 */
import type { ConfigNicho, ConfigSite } from './lib/tipos';

export const site: ConfigSite = {
  dominio: 'https://deuretorno.com.br',
  nome: 'Deu Retorno',
  // Liga a indexação no lançamento.
  indexar: false,
  empresa: {
    razaoSocial: 'Deu Retorno Ltda',
    cnpj: '70.626.908/0001-90',
    endereco: 'Av. Sete de Setembro, 5388, cj. 903, Batel, Curitiba/PR',
    cep: '80240-000',
    cidade: 'Curitiba, PR',
    instagram: 'deuretorno',
    emailContato: 'contato@deuretorno.com.br',
    whatsappSuporte: '5542999332773',
    whatsappVendas: '5542999332773',
  },
  medicao: {
    provedor: 'nenhum',
    umami: { scriptUrl: '', websiteId: '' },
    metaPixel: { ligado: false, id: '' },
  },
  juridico: {
    rascunho: false,
    versao: '14/12/2026',
  },
};

export const estetica: ConfigNicho = {
  slug: 'estetica',
  cadastroUrl: 'https://app.deuretorno.com.br/admin/cadastro?nicho=estetica',
  seo: {
    titulo: 'Deu Retorno · Atendimento com IA no WhatsApp para clínicas de estética',
    descricao:
      'Quem chama no WhatsApp da sua clínica recebe resposta em 1 minuto, a qualquer hora. A IA marca a avaliação e volta a falar com quem sumiu. Teste 30 dias grátis.',
    imagem: '/marca/og-deu-retorno-1200x630.png',
  },
  preco: {
    mensal: 297,
    anualParcelaCartao: 237,
    anualVista: 2673,
  },
  demonstracao: {
    whatsapp: '',
    mensagemInicial: 'Oi! Vi o anúncio de vocês. Qual o valor da avaliação?',
  },
  video: {
    arquivo: '',
    legenda: '',
    capa: '',
    capaAlt: 'Uma conversa da Deu Retorno do começo ao fim',
  },
  equipe: {
    foto: '',
    fotoAlt: 'Equipe da Deu Retorno',
  },
  depoimento: null,
  relatorio: {
    ilustrativo: true,
  },
  contato: {
    ligado: true,
  },
};

export const nichos = { estetica } as const;
