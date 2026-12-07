/** Liga os controles da calculadora à conta (src/lib/calculadora.ts). Sem bibliotecas. */
import { calcular, formatarNumero, PADRAO, type EntradaCalculadora } from '../lib/calculadora';
import { medir } from './medicao';

const CHAVES = ['m', 't', 'f', 'v'] as const;

function ler(form: HTMLFormElement): EntradaCalculadora {
  const valores = { ...PADRAO };
  for (const k of CHAVES) {
    const campo = form.elements.namedItem(k) as HTMLInputElement | null;
    const n = Number(campo?.value);
    if (Number.isFinite(n)) valores[k] = n;
  }
  return valores;
}

const mostrar = (k: string, v: number) => (k === 'v' ? `R$ ${formatarNumero(v)}` : formatarNumero(v));

export function atualizar(form: HTMLFormElement, anunciar = false): void {
  const entrada = ler(form);
  const r = calcular(entrada);
  for (const k of CHAVES) {
    const texto = mostrar(k, entrada[k]);
    const saida = form.querySelector(`[data-valor="${k}"]`);
    if (saida) saida.textContent = texto;
    (form.elements.namedItem(k) as HTMLInputElement | null)?.setAttribute('aria-valuetext', texto);
  }
  const definir = (sel: string, texto: string) => {
    const el = form.querySelector(sel);
    if (el) el.textContent = texto;
  };
  definir('[data-total]', `R$ ${formatarNumero(r.total)}`);
  definir('[data-aval]', formatarNumero(r.avaliacoes));
  definir('[data-proc]', formatarNumero(r.procedimentos));
  if (anunciar) {
    definir('[data-resumo]',
      `Ficam para trás cerca de R$ ${formatarNumero(r.total)} por mês: ${formatarNumero(r.avaliacoes)} avaliações e ${formatarNumero(r.procedimentos)} procedimentos.`);
  }
}

export function iniciarCalculadora(form: HTMLFormElement): void {
  let usada = false;
  form.addEventListener('input', () => {
    atualizar(form);
    if (!usada) {
      usada = true;
      medir('calculadora_uso');
    }
  });
  // Leitor de tela: anuncia só quando a pessoa solta o controle.
  form.addEventListener('change', () => atualizar(form, true));
  // O navegador pode restaurar valores ao voltar para a página.
  atualizar(form);
}
