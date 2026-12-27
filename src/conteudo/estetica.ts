/**
 * Texto da página de estética, copiado da referência aprovada (referencia-lp-estetica-v3.html).
 * Mudança de texto só com aprovação do dono. Preços vêm de src/config.ts.
 */
import { estetica as config } from '../config';
import { formatarNumero } from '../lib/calculadora';

const preco = config.preco;
const reais = (v: number) => `R$ ${formatarNumero(v)}`;

export const condicaoCartao = 'Pede cartão, mas só cobra no dia 31. Cancela com uma mensagem, sem multa.';

export const topo = {
  rotulo: 'Para clínicas de estética que anunciam',
  titulo: 'Quem chama no WhatsApp recebe resposta em',
  tituloDestaque: '1 minuto.',
  subtitulo:
    'Inclusive às 21h de sábado. A gente atende o WhatsApp da sua clínica com IA, marca a avaliação e volta a falar com quem sumiu. Você não configura nada.',
  // A pedido do dono (23/11), o topo não fala do cartão; o cartão segue no plano, no fechamento e nas perguntas.
  condicao: 'Cancela com uma mensagem, sem multa.',
  linkDemo: 'Ver funcionando no WhatsApp',
  situacao: 'Sábado, 20h12 · clínica fechada',
  conversa: [
    { de: 'cliente', texto: 'Oi! Vi o anúncio de vocês. Qual o valor da avaliação?', hora: '20:12' },
    { de: 'clinica', texto: 'Oi, Marina! A avaliação é gratuita e leva uns 30 minutos. Você já fez algum procedimento antes?', hora: '20:13' },
    { de: 'cliente', texto: 'Nunca fiz. Tem horário essa semana?', hora: '20:15' },
    { de: 'clinica', texto: 'Tem sim: quinta às 14h ou sexta às 10h. Qual fica melhor?', hora: '20:15' },
  ] as const,
  etiquetas: ['Respondido em 1 min', 'Avaliação marcada · quinta, 14h'],
};

export const fatos = [
  { numero: '1 minuto', texto: 'para a primeira resposta' },
  { numero: '24 horas', texto: 'noite, sábado e feriado' },
  { numero: '1, 3 e 7 dias', texto: 'nova mensagem para quem sumiu' },
  { numero: '30 dias', texto: 'de teste antes de pagar' },
];

export const problema = {
  rotulo: 'O problema',
  titulo: 'Quem pergunta o preço às 20h não espera até as 9h.',
  hoje: {
    titulo: 'Hoje',
    linhas: [
      { hora: '20:12', texto: 'Ela vê o anúncio e pergunta o preço.' },
      { hora: '20:40', texto: 'Sem resposta, chama outra clínica.' },
      { hora: '09:40', texto: 'Sua recepção responde. Ela não volta.', forte: true },
    ],
    rodape: 'Você pagou pelo clique e a avaliação ficou com quem respondeu primeiro.',
  },
  com: {
    titulo: 'Com a Deu Retorno',
    linhas: [
      { hora: '20:12', texto: 'Ela vê o anúncio e pergunta o preço.' },
      { hora: '20:13', texto: 'A IA responde e propõe a avaliação.' },
      { hora: '20:15', texto: 'Avaliação marcada para quinta, 14h.', forte: true },
    ],
    rodape: 'De manhã, a sua equipe já encontra o horário na agenda do Deu Retorno.',
  },
};

export const demonstracao = {
  rotulo: 'Veja antes de testar',
  titulo: 'Mande uma mensagem como se fosse sua cliente.',
  texto: 'É a mesma IA que atenderia a sua clínica. Pergunte o preço, peça um horário, tente confundir. Leva 2 minutos.',
  whatsapp: {
    titulo: 'Converse agora pelo WhatsApp',
    texto: 'No celular, o botão abre a conversa. No computador, aponte a câmera para o código.',
    botao: 'Abrir a conversa',
  },
  video: {
    titulo: 'Ou veja em 60 segundos',
    texto: 'Uma conversa completa, do começo ao fim. O vídeo só toca se você clicar.',
  },
};

export const recebe = {
  rotulo: 'O que você recebe',
  titulo: 'Atende, marca e não deixa ninguém para trás.',
  resposta: {
    numero: '1 min',
    titulo: 'Responde na hora, a qualquer hora',
    texto: 'Tira as dúvidas, segue a política de preço da clínica e propõe a avaliação. À noite e no fim de semana também.',
  },
  retomada: {
    dias: ['1 dia', '3 dias', '7 dias'],
    titulo: 'Retoma quem sumiu',
    texto: 'Quem perguntou o preço e parou de responder recebe uma nova mensagem.',
  },
  cartoes: [
    { etiqueta: 'Quinta, 14h · avaliação', tom: 'sucesso', titulo: 'Marca a avaliação', texto: 'O horário entra na agenda do Deu Retorno, que a sua equipe vê no painel. O seu sistema continua o mesmo.' },
    { etiqueta: 'Passou para a recepção', tom: 'info', titulo: 'Chama a sua equipe', texto: 'Quando não sabe responder, passa a conversa para uma pessoa. E não orienta sobre saúde.' },
    { etiqueta: 'Relatório do mês', tom: 'coral', titulo: 'Mostra o resultado', texto: 'Todo mês: tempo de resposta, conversas fora do horário, retomadas e avaliações marcadas.' },
  ] as const,
};

export const relatorio = {
  rotulo: 'O que você acompanha',
  titulo: 'Todo mês, o resultado em uma tela.',
  texto: 'Sem planilha e sem achismo: quantas conversas chegaram fora do horário, quantas viraram avaliação e quem voltou depois de sumir.',
  clinica: 'Sua clínica',
  subtitulo: 'Relatório do mês',
  selo: 'Exemplo ilustrativo',
  indicadores: [
    { nome: 'Primeira resposta', valor: '1 min', nota: 'mediana do mês' },
    { nome: 'Atendidas fora do horário', valor: '86', nota: 'noite, sábado e domingo' },
    { nome: 'Avaliações marcadas', valor: '23', nota: '14 delas fora do horário' },
    { nome: 'Voltaram depois de sumir', valor: '11', nota: 'com a nova mensagem' },
  ],
  grafico: {
    titulo: 'Quando as mensagens chegam',
    legenda: '(em coral: clínica fechada)',
    barras: [
      { hora: '8h', altura: 34, fechada: false },
      { hora: '10h', altura: 52, fechada: false },
      { hora: '12h', altura: 44, fechada: false },
      { hora: '14h', altura: 60, fechada: false },
      { hora: '16h', altura: 48, fechada: false },
      { hora: '18h', altura: 40, fechada: false },
      { hora: '20h', altura: 86, fechada: true },
      { hora: '22h', altura: 72, fechada: true },
    ],
  },
};

export const calculadora = {
  rotulo: 'Faça a conta',
  titulo: 'Quanto fica com a concorrência todo mês?',
  texto: 'Mexa nos números da sua clínica. A conta é sua, não uma promessa nossa.',
  campos: {
    m: 'Mensagens por semana fora do horário',
    t: 'De cada 10, quantas marcariam avaliação se fossem respondidas',
    f: 'De cada 10 avaliações, quantas viram procedimento',
    v: 'Valor médio do procedimento',
  },
  resultadoAntes: 'Por mês, sem resposta na hora, ficam para trás',
  plano: `O plano custa ${reais(preco.mensal)} por mês.`,
  aviso: 'Estimativa com os números que você informou. Não é promessa de resultado.',
};

export const comoFunciona = {
  rotulo: 'Como funciona',
  titulo: 'Do cadastro à primeira conversa em 4 passos.',
  texto: 'Sem surpresa: é isto que acontece depois que você clica.',
  passos: [
    { titulo: 'Cadastro em 2 minutos', texto: 'Com Google ou e-mail. O cartão você cadastra depois, no painel, e nada é cobrado nos primeiros 30 dias.' },
    { titulo: 'Formulário de 15 minutos', texto: 'Serviços, horários, política de preço e as perguntas que mais chegam.' },
    { titulo: 'Conversa de 15 minutos', texto: 'A gente configura e conecta o WhatsApp junto com você.' },
    { titulo: 'A IA começa a atender', texto: 'Na primeira semana ela pode só sugerir e você aprova. Depois, você recebe o relatório.' },
  ],
  limite: {
    numero: '5 por semana',
    texto: 'É o máximo de clínicas que ativamos, porque cada uma é configurada por uma pessoa. Se a semana estiver cheia, você entra na seguinte.',
  },
};

export const quemAtende = {
  rotulo: 'Quem atende você',
  titulo: 'Gente de verdade, não uma central.',
  equipe: {
    titulo: 'Você fala com a nossa equipe',
    texto: 'A gente configura a sua clínica, acompanha a primeira semana e responde no WhatsApp quando você precisar. Somos de Ponta Grossa (PR) e atendemos clínicas de todo o Brasil, tudo a distância.',
  },
};

export const plano = {
  rotulo: 'Plano para clínicas de estética',
  titulo: 'Um plano só. Tudo incluído.',
  selo: '30 dias grátis para testar',
  preco: reais(preco.mensal),
  precoNota: 'por mês, depois do teste',
  anual: `No plano anual: 12x de ${reais(preco.anualParcelaCartao)} no cartão, ou ${reais(preco.anualVista)} à vista.`,
  condicao: condicaoCartao,
  incluidoTitulo: 'O que está incluído',
  incluido: [
    'Resposta em 1 minuto, a qualquer hora, no WhatsApp da clínica',
    'Nova mensagem para quem sumiu, em 1, 3 e 7 dias',
    'Avaliação marcada na agenda do Deu Retorno, que a sua equipe vê no painel',
    'Passagem para a sua equipe quando precisar de uma pessoa',
    'Relatório do mês com os números da clínica',
    'Configuração feita por nós e primeira semana acompanhada',
    'Até 3.000 respostas da IA por mês',
  ],
  // X17: a resposta em 1 minuto é meta, como nos Termos.
  metaResposta: 'Resposta em 1 minuto: meta de resposta; depende do WhatsApp e da conexão.',
  tarifaMeta: 'Na conexão oficial da Meta, a tarifa de mensagens da Meta é paga por você, direto a ela.',
};

export const perguntas = {
  rotulo: 'Perguntas que as clínicas fazem',
  titulo: 'Antes de testar, você quer saber.',
  itens: [
    { p: 'Por que pede cartão se o teste é grátis?', r: 'Porque cada clínica é configurada por uma pessoa, e o cartão garante que o teste é para valer. Nada é cobrado nos 30 dias. Se não quiser continuar, você cancela com uma mensagem antes do dia 31.', suporte: true },
    { p: 'E se a IA atender mal?', r: 'Na primeira semana ela pode funcionar no modo acompanhado: só sugere a resposta e você aprova. E sempre passa para a sua equipe quando não sabe.' },
    { p: 'Meu sistema já tem agenda. Preciso trocar?', r: 'Não. A Deu Retorno entra antes do sistema: responde, tira as dúvidas e marca a avaliação na agenda do Deu Retorno, que a sua equipe vê no painel. O seu sistema continua o mesmo.' },
    { p: 'E os dados das minhas clientes?', r: 'São da sua clínica. A gente trata os dados em seu nome, com contrato, e apaga quando você pedir. A IA não registra histórico de saúde e não orienta sobre saúde.' },
    { p: 'Quanto tempo eu gasto?', r: 'Uns 15 minutos no formulário e 15 minutos na conversa de ativação. Depois, o tempo que você quiser para ler o relatório.' },
  ],
};

export const contato = {
  rotulo: 'Fale com a gente',
  titulo: 'Prefere conversar antes de testar?',
  apoio: 'Deixe seu nome e seu WhatsApp. A gente abre a conversa com você e tira as dúvidas, sem compromisso.',
};

export const fechamento = {
  titulo: 'Atendimento que dá retorno.',
  texto: 'Teste por 30 dias. Pede cartão, mas só cobra no dia 31. Se o primeiro mês não mostrar ganho, você cancela com uma mensagem, sem multa.',
};

export const barraFixa = { texto: '30 dias grátis · só cobra no dia 31', botao: 'Testar grátis' };
