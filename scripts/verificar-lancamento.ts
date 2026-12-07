// Lista o que falta para publicar; sai com erro se faltar algo obrigatório. Usado por `npm run build:lancamento`.
import { site, nichos } from '../src/config';
import { avisosDeLancamento, pendenciasDeLancamento } from '../src/lib/lancamento';

const avisos = avisosDeLancamento(nichos);
if (avisos.length) console.warn(`Avisos (não bloqueiam):\n- ${avisos.join('\n- ')}\n`);

const falta = pendenciasDeLancamento(site, nichos);
if (falta.length) {
  console.error(`Ainda não dá para publicar. Falta:\n- ${falta.join('\n- ')}\n\nAjuste src/config.ts (veja deploy/checklist-publicacao.md).\n`);
  process.exit(1);
}
console.log('verificar-lancamento: configuração pronta para publicar.');
