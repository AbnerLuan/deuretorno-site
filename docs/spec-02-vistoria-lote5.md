# Spec 02 — Página de venda: Lote 5 da vistoria (X17, X18, X19)

Origem: `assistente-java/docs/pedidos/2026-12-07-vistoria/spec-x-correcoes-vistoria.md`, Lote 5. Branch `feat/x-lote5-pagina-de-venda`, um PR.

## Objetivo
A página de venda só promete o que roda hoje, mostra como falar com a equipe e fica com a medição pronta (desligada) para o dia do anúncio.

## Decisões
- D1. Texto de cartão, cobrança e plano anual não muda (decisões 2 e 5 da spec X).
- D2. "Gente de verdade" fica como está e não entra seção de depoimento (decisão 7; quem aparece e a foto dependem do dono).
- D3. Contato (dono, 07/12): e-mail `contato@deuretorno.com.br` (também do encarregado de dados) e WhatsApp de suporte `5542999332773` (o dono informou `42999332773`; o DDI 55 foi completado porque o `wa.me` o exige).
- D4. Termos e Privacidade: só e-mail, e-mail do encarregado e WhatsApp são preenchidos. Faixa RASCUNHO, razão social, CNPJ, endereço e nome do encarregado continuam como estão.
- D5. Medição (dono, 07/12): Umami (sem cookies) e pixel da Meta (só depois do "Aceitar" no aviso de cookies), os dois desligados em `src/config.ts`.
- D6. "Criou conta" e "confirmou e-mail" acontecem no app (`app.deuretorno.com.br`), não no site: ficam para um PR no assistente-java (dono, 07/12). O site entrega o clique com a origem e repassa a origem ao cadastro.
- D7. Cabeçalho fixo com "Testar 30 dias grátis" a partir de 721 px. No celular a barra fixa de baixo já leva ao cadastro; duas barras repetiriam o botão.
- D8. Além da letra do X17, as frases que diziam que o horário entra na agenda da clínica passam a falar da agenda do Deu Retorno (cartão "Marca a avaliação", rodapé de "Com a Deu Retorno", resposta "Meu sistema já tem agenda"): a integração com agenda de terceiros não existe.

## Escopo
X17, X18 (menos a seção "Gente de verdade") e X19, conforme os critérios abaixo.

## Fora do escopo
Texto de cartão/cobrança/anual; seção de depoimento; foto e nome de quem atende; razão social, CNPJ, sede e retirada do RASCUNHO; servidor do Umami e ID do pixel; eventos do app; ligar a medição.

## Arquivos e interfaces
- `src/conteudo/estetica.ts`: textos do X17; `perguntas.itens[].suporte` marca a resposta que ganha o link do WhatsApp.
- `src/lib/tipos.ts`, `src/config.ts`: `site.empresa.whatsappSuporte` (só dígitos, com DDI); vazio, os links somem.
- `src/components/LinkSuporte.astro`: link `wa.me` do suporte (`data-evento="suporte_whatsapp_clique"`, `data-local`).
- `src/components/Rodape.astro`, `Cabecalho.astro`, `secoes/Topo.astro`, `secoes/Plano.astro`, `secoes/Fechamento.astro`, `secoes/Perguntas.astro`.
- `src/lib/termos.ts`: `dadosDaEmpresa()` preenche `telefone` com o WhatsApp formatado.
- `src/lib/links.ts`: `origemDaVisita(busca, referenciador, hostAtual)`; `cadastroComCampanha` repassa `ref` (domínio de onde veio).
- `src/scripts/ctas.ts`, `src/scripts/medicao.ts`, `src/components/Consentimento.astro`, `src/scripts/consentimento.ts`: origem no evento; botão "Cookies" no rodapé reabre o aviso.

## Critérios de aceite
- CA02.1 A página não cita "Google Agenda"; a lista do plano diz "Avaliação marcada na agenda do Deu Retorno, que a sua equipe vê no painel".
- CA02.2 Perto do plano aparece "meta de resposta; depende do WhatsApp e da conexão".
- CA02.3 O topo diz "Inclusive às 21h de sábado." e não "Até às 21h".
- CA02.4 O passo 3 de "Como funciona" diz "A gente configura e conecta o WhatsApp junto com você".
- CA02.5 Os textos de cartão, cobrança e plano anual são idênticos aos de antes.
- CA02.6 Com `whatsappSuporte` preenchido, o rodapé e cada "Cancela com uma mensagem" (topo, plano, fechamento e 1ª pergunta) têm link para `https://wa.me/5542999332773`; vazio, nenhum link de suporte aparece.
- CA02.7 Acima de 720 px, o cabeçalho com "Testar 30 dias grátis" continua visível depois de rolar; no celular, segue a barra fixa de baixo.
- CA02.8 "Gente de verdade" não muda e não há seção de depoimento.
- CA02.9 Termos e Privacidade mostram `contato@deuretorno.com.br` e o WhatsApp no lugar de "(a informar)" desses campos; RASCUNHO, razão social, CNPJ e endereço seguem como antes.
- CA02.10 Com a medição desligada (padrão), o HTML não carrega script de medição nem mostra aviso de cookies.
- CA02.11 Com o pixel ligado, o aviso de cookies aparece e nada da Meta carrega antes do "Aceitar"; o rodapé tem "Cookies", que reabre o aviso.
- CA02.12 O clique em "Testar" gera `cta_clique` com `local` e a origem da visita (`fonte`, `meio`, `campanha`); o cadastro recebe os parâmetros de campanha e `ref` com o domínio de origem.

## Testes exigidos
Unitários (Vitest): textos (CA02.1–CA02.5, CA02.8), links de suporte com e sem número (CA02.6), termos com contato (CA02.9), origem da visita e repasse (CA02.12), consentimento e botão "Cookies" (CA02.11). Ponta a ponta (Playwright): cabeçalho fixo em 1440 px e barra no celular (CA02.7), sem script de medição no padrão (CA02.10), link do suporte (CA02.6).

## Verificação ponta a ponta
`npm run build && npm test && npm run test:e2e`; capturas de antes e depois em `docs/capturas/vistoria-lote5/` (computador 1440 px e 390 px).
