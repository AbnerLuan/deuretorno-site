/** Tipos da configuração do site (src/config.ts). Campo vazio ("" ou null) = bloco some da página. */

export interface ConfigEmpresa {
  /** Razão social. Vazio: some do rodapé e dos dados estruturados. */
  razaoSocial: string;
  /** CNPJ no formato 00.000.000/0000-00. Vazio: some do rodapé. */
  cnpj: string;
  /** Sede em uma linha (rodapé e termos). Vazio: o rodapé mostra só a cidade. */
  endereco: string;
  /** CEP da sede (dados estruturados). */
  cep: string;
  /** "Cidade, UF" da sede. */
  cidade: string;
  /** Usuário do Instagram, sem @. */
  instagram: string;
  /** E-mail de contato e do encarregado de dados (privacidade). Vazio: some das páginas jurídicas. */
  emailContato: string;
  /** WhatsApp de suporte (o mesmo do painel), só dígitos com DDI e DDD: 5542999999999. Vazio: os links de suporte somem. */
  whatsappSuporte: string;
  /** WhatsApp que recebe o formulário e o botão direto de venda (Spec LD), só dígitos com DDI e DDD. Vazio: o bloco de contato e o botão somem. */
  whatsappVendas: string;
}

export interface ConfigMedicao {
  /** "nenhum" não carrega nada; "umami" carrega o script do Umami (sem cookies). */
  provedor: 'nenhum' | 'umami';
  umami: {
    /** Ex.: https://metricas.deuretorno.com.br/script.js */
    scriptUrl: string;
    websiteId: string;
  };
  metaPixel: {
    /** Desligado por padrão. Ligado: aviso de consentimento e pixel só depois do "Aceitar". */
    ligado: boolean;
    id: string;
  };
}

export interface ConfigSite {
  /** Endereço público, sem barra no fim. */
  dominio: string;
  nome: string;
  /** false até o lançamento: noindex + robots.txt bloqueando tudo. */
  indexar: boolean;
  empresa: ConfigEmpresa;
  medicao: ConfigMedicao;
  juridico: {
    /** true enquanto os textos de termos e privacidade não forem os definitivos (faixa RASCUNHO e noindex). */
    rascunho: boolean;
    /** Data da versão em vigor (dd/mm/aaaa). Exigida no lançamento; cada documento já traz a sua linha "Versão N · vigente desde". */
    versao: string;
  };
}

export interface Depoimento {
  texto: string;
  nome: string;
  clinica: string;
  cidade: string;
  /** Número do relatório que comprova o resultado citado (pode ficar vazio se não citar número). */
  numeroRelatorio: string;
  /** Só aparece com autorização por escrito arquivada. */
  autorizadoPorEscrito: boolean;
}

export interface ConfigNicho {
  slug: string;
  /** Endereço do cadastro (botão "Testar 30 dias grátis"). Vazio: o build de lançamento falha. */
  cadastroUrl: string;
  seo: { titulo: string; descricao: string; imagem: string };
  preco: {
    mensal: number;
    anualParcelaCartao: number;
    anualVista: number;
  };
  demonstracao: {
    /** Só dígitos, com DDI e DDD: 5542999999999. Vazio: some o cartão do WhatsApp e o link do topo. */
    whatsapp: string;
    /** Texto que já vem escrito na conversa ao abrir o WhatsApp. */
    mensagemInicial: string;
  };
  video: {
    /** Caminho em public/, ex.: /video/estetica-60s.mp4. Vazio: some o cartão do vídeo. */
    arquivo: string;
    /** Legenda WebVTT em public/, ex.: /video/estetica-60s.vtt. */
    legenda: string;
    /** Capa em src/assets/, ex.: demonstracao/capa-video-estetica.jpg. */
    capa: string;
    /** Texto alternativo da capa. */
    capaAlt: string;
  };
  equipe: {
    /** Foto da equipe em src/assets/, ex.: pessoas/equipe.jpg. Vazio: o cartão aparece sem foto. */
    foto: string;
    fotoAlt: string;
  };
  /** null enquanto não houver depoimento autorizado por escrito. */
  depoimento: Depoimento | null;
  relatorio: {
    /** true: tela de exemplo com o selo "Exemplo ilustrativo". */
    ilustrativo: boolean;
  };
  contato: {
    /** true: bloco "Prefere conversar antes de testar?" (formulário + WhatsApp). Exige site.empresa.whatsappVendas (o build falha sem ele). */
    ligado: boolean;
  };
}
