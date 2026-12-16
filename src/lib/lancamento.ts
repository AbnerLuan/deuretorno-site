/** O que falta para publicar. Usado por `npm run build:lancamento` (falha se a lista não estiver vazia). */
import type { ConfigNicho, ConfigSite } from './tipos';
import { valoresComReservado } from './reservados';
import { erroDeConfiguracaoDoContato } from './contato';

export function pendenciasDeLancamento(site: ConfigSite, nichos: Record<string, ConfigNicho>): string[] {
  const falta: string[] = [];
  if (!site.indexar) falta.push('site.indexar está desligado (a página ficaria fora do Google).');
  if (!site.empresa.razaoSocial.trim()) falta.push('site.empresa.razaoSocial vazio.');
  if (!/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(site.empresa.cnpj.trim())) falta.push('site.empresa.cnpj vazio ou fora do formato 00.000.000/0000-00.');
  if (!site.empresa.emailContato.trim()) falta.push('site.empresa.emailContato vazio (exigido na política de privacidade).');
  if (site.juridico.rascunho) falta.push('site.juridico.rascunho = true (termos e privacidade ainda são rascunho).');
  if (!site.juridico.versao.trim()) falta.push('site.juridico.versao vazio.');
  if (site.medicao.provedor === 'umami' && (!site.medicao.umami.scriptUrl || !site.medicao.umami.websiteId)) {
    falta.push('site.medicao.umami incompleto.');
  }
  if (site.medicao.metaPixel.ligado && !/^\d+$/.test(site.medicao.metaPixel.id)) falta.push('site.medicao.metaPixel.id inválido.');
  for (const [nome, n] of Object.entries(nichos)) {
    try {
      const u = new URL(n.cadastroUrl);
      if (u.protocol !== 'https:') falta.push(`${nome}.cadastroUrl precisa ser https.`);
    } catch {
      falta.push(`${nome}.cadastroUrl vazio ou inválido.`);
    }
    if (n.depoimento && !n.depoimento.autorizadoPorEscrito) falta.push(`${nome}.depoimento sem autorização por escrito.`);
    if (n.video.arquivo && (!n.video.capa || !n.video.legenda)) falta.push(`${nome}.video precisa de capa e legenda.`);
  }
  falta.push(...erroDeConfiguracaoDoContato(site, nichos));
  for (const caminho of valoresComReservado({ site, nichos })) falta.push(`${caminho} tem texto de espaço reservado.`);
  return falta;
}

/** Itens do §5 que não bloqueiam a publicação (o bloco some), mas convém lembrar. */
export function avisosDeLancamento(nichos: Record<string, ConfigNicho>): string[] {
  const avisos: string[] = [];
  for (const [nome, n] of Object.entries(nichos)) {
    if (!n.demonstracao.whatsapp) avisos.push(`${nome}: sem número de demonstração (cartão do WhatsApp e link do topo ficam ocultos).`);
    if (!n.video.arquivo) avisos.push(`${nome}: sem vídeo (cartão do vídeo fica oculto).`);
    if (!n.equipe.foto) avisos.push(`${nome}: sem foto da equipe (cartão aparece sem foto).`);
    if (!n.depoimento) avisos.push(`${nome}: sem depoimento autorizado (cartão fica oculto).`);
    if (n.relatorio.ilustrativo) avisos.push(`${nome}: relatório ainda é o exemplo ilustrativo (com selo).`);
  }
  return avisos;
}
