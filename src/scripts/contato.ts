/**
 * Formulário "Prefere conversar antes de testar?" (Spec LD).
 * Grava o lead (POST /api/site/lead) e abre o WhatsApp na mesma aba, aconteça o que acontecer com a gravação:
 * erro, 429, falta de rede ou mais de 3 s de espera não prendem a pessoa (D5). Nunca usa window.open depois do await (D6).
 */
import { linkWhatsApp, origemDaVisita } from '../lib/links';
import { mascararWhatsApp, mensagemDoFormulario, montarCampanha, montarCorpo, validarContato, type Erros } from '../lib/contato';
import { medir } from './medicao';

export const ESPERA_MAXIMA_MS = 3000;
const ROTA = '/api/site/lead';

interface Dependencias {
  fetch?: typeof fetch;
  navegar?: (url: string) => void;
}

const CAMPOS = ['nome', 'whatsapp', 'nicho'] as const;

export function iniciarContato(doc: Document, deps: Dependencias = {}): void {
  const form = doc.querySelector<HTMLFormElement>('form[data-contato]');
  if (!form) return;
  const enviarPara = deps.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const navegar = deps.navegar ?? ((url: string) => doc.location.assign(url));
  const campo = (nome: string) => form.elements.namedItem(nome) as HTMLInputElement | HTMLSelectElement | null;
  const valor = (nome: string) => campo(nome)?.value ?? '';
  const botao = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const rotuloOriginal = botao?.textContent ?? '';
  let enviando = false;
  // O botão nasce desabilitado no HTML: sem este script, o envio padrão do navegador poria nome e número na URL.
  if (botao) botao.disabled = false;

  const mostrarErros = (erros: Erros) => {
    for (const nome of CAMPOS) {
      const el = campo(nome);
      const linha = form.querySelector<HTMLElement>(`[data-erro="${nome}"]`);
      const msg = erros[nome];
      if (linha) { linha.textContent = msg ?? ''; linha.hidden = !msg; }
      if (!el) continue;
      if (msg) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }
  };

  campo('whatsapp')?.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    const mascarado = mascararWhatsApp(el.value);
    if (mascarado !== el.value) el.value = mascarado;
  });

  doc.defaultView?.addEventListener('pageshow', () => {
    // Voltou do WhatsApp pelo "voltar" do navegador: libera o botão de novo.
    enviando = false;
    if (botao) { botao.disabled = false; botao.textContent = rotuloOriginal; }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando) return;
    const dados = { nome: valor('nome'), whatsapp: valor('whatsapp'), nicho: valor('nicho'), volume: valor('volume') };
    const erros = validarContato(dados);
    mostrarErros(erros);
    const primeiro = CAMPOS.find((n) => erros[n]);
    if (primeiro) { campo(primeiro)?.focus(); return; }

    enviando = true;
    if (botao) { botao.disabled = true; botao.textContent = 'Abrindo o WhatsApp…'; }

    const busca = doc.location?.search ?? '';
    const referenciador = doc.referrer ?? '';
    const host = doc.location?.hostname ?? '';
    const corpo = montarCorpo({
      ...dados,
      pagina: form.dataset.pagina || doc.location?.pathname || '',
      campanha: montarCampanha(busca, referenciador, host),
      politicaVersao: form.dataset.politica ?? '',
      isca: valor('site'),
    });

    // Até 3 s de espera; qualquer desfecho (inclusive erro) segue para o WhatsApp.
    const controle = new AbortController();
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const limite = new Promise<void>((resolver) => {
      temporizador = setTimeout(() => { controle.abort(); resolver(); }, ESPERA_MAXIMA_MS);
    });
    const envio = (async () => {
      try {
        await enviarPara(ROTA, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(corpo),
          signal: controle.signal,
        });
      } catch {
        /* sem rede ou abortado: o WhatsApp abre do mesmo jeito */
      }
    })();
    await Promise.race([envio, limite]);
    clearTimeout(temporizador);

    // Só tipo de negócio e origem: nunca nome nem número na medição.
    medir('lead_formulario', { nicho: dados.nicho, ...origemDaVisita(busca, referenciador, host) });
    navegar(linkWhatsApp(form.dataset.destino ?? '', mensagemDoFormulario(dados)));
  });
}
