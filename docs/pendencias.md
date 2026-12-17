# Pendências e decisões — site Deu Retorno

Atualizado em 23/11/2026. O dono autorizou seguir sem perguntar ("decida e documente"); tudo o que foi decidido está aqui para revisão. Itens marcados **[dono]** precisam de resposta antes do lançamento.

## 1. Contradições encontradas (página × plano × produto)

| # | O que a página diz | O que os documentos dizem | O que fiz | Recomendação |
|---|---|---|---|---|
| C1 **[dono]** | "O horário entra na agenda da clínica. O seu sistema continua o mesmo." e, nas perguntas, "Sua agenda continua a mesma." | Plano §2 (Agenda): "Google Agenda primeiro. Clínica que já usa agenda de sistema: **só pré-agendamento com aviso**." | Mantive o texto aprovado. | Para quem usa sistema próprio, a avaliação não entra sozinha na agenda. Sugestão: "Com Google Agenda, o horário entra direto. Se a clínica usa outro sistema, a avaliação chega pré-marcada para a recepção confirmar." |
| C2 **[dono]** | Cartão do plano mostra o anual (12x de R$ 237 ou R$ 2.673). | Playbook §3: "Empurrar o anual: oferecer **só no dia 20 do teste**, junto com o relatório." | Mantive (os valores batem com o playbook: R$ 2.844 em 12x = R$ 237; R$ 2.673 à vista). | Decidir se o anual fica na página. Se ficar, o playbook deve mudar. |
| C3 **[dono]** | Só cartão: "Pede cartão, mas só cobra no dia 31." | Plano §2 e playbook §1: alternativa de **Pix de R$ 97** abatido da 1ª mensalidade. Ferramenta §4.3: "Pix e boleto só no anual". | Página segue a ferramenta (só cartão). | Alinhar plano/playbook com a ferramenta, ou incluir o Pix de ativação na página e no cadastro. |
| C4 **[dono]** | Passo 1: cadastro + cartão; passo 2: formulário. | Ferramenta §4.2: cadastro → **formulário** → cartão → aguardando ativação. | Mantive a ordem da página. | Alinhar a ordem com o que o cadastro fizer. E definir **quando começam os 30 dias**: se for no cadastro do cartão e a ativação esperar até uma semana ("5 por semana"), a cliente perde dias de teste. Recomendo contar a partir da ativação. |
| C5 **[dono]** | "A IA não registra histórico de saúde." | Ferramenta: as conversas ficam guardadas; se a cliente contar algo de saúde, fica no histórico da conversa. | Mantive. | Confirmar com o produto. Se não houver filtro, trocar por "A IA não pede nem orienta sobre saúde". |
| C6 | Subtítulo: "Até às 21h de sábado." | — | Mantive. | Pode ser lido como "só até as 21h", contra o "24 horas" da faixa de fatos. Sugestão: "Mesmo às 21h de um sábado." |
| C7 | "Até 3.000 respostas da IA por mês." | Playbook: franquia de 3.000 e **excedente em pacotes**. | Página igual à referência; o excedente está no rascunho dos termos. | Ok assim, se os termos finais mantiverem o excedente. |

## 2. Diferenças da referência (decididas por regra da marca)

| # | Diferença | Por quê |
|---|---|---|
| R1 | Texto "Conversa de exemplo" abaixo da conversa do topo. | Manual §5: conversa com nome ("Marina") vai marcada como exemplo. |
| R2 | Relatório: "Sua clínica" no lugar de "[Logo e nome da sua clínica]"; quadrado do logo sem tracejado. | Nunca publicar colchetes; tracejado é marca de espaço reservado. Selo "Exemplo ilustrativo" mantido. |
| R3 | Logo é o arquivo SVG do kit (`<img>`), não texto digitado em Sora. | Manual §2: o nome no logo é desenho; não se redigita. Visual igual. |
| R4 | Botões apontam para o cadastro (na referência, `#teste`). | Pedido: uma ação só, levando ao cadastro. |
| R5 | Link "Ver funcionando no WhatsApp" só aparece com número de demonstração. | Sem número, o link levaria a lugar nenhum. |
| R6 | Barra do celular é `position: fixed`, com espaço no fim da página. | Na referência ela é `sticky` no fim do documento; `fixed` garante que apareça sempre e não cubra o rodapé. |
| R7 | Sanfonas: espaçamento dentro do `<summary>`. | O cartão inteiro vira área de toque (≥ 44 px) e a altura fica igual à referência. |
| R8 | Rodapé: sem razão social, mostra "© ano Deu Retorno"; links com 44 px de altura. | Configuração vazia some; alvo de toque. |
| R9 | Cartão "Quem atende você" sozinho ocupa a largura toda enquanto não houver depoimento. | Consequência de esconder o depoimento. |
| R10 | Cartão do depoimento foi desenhado por mim (citação em Sora 600, nome, clínica, nº do relatório). | A referência só tinha o espaço reservado. **[dono]** aprovar quando houver depoimento. |
| R11 | Página 404 com a marca. | Não existia; o Caddy precisa de uma. |

## 3. Decisões técnicas

| # | Decisão | Alternativa descartada |
|---|---|---|
| T1 | **Astro 7** (estático). Componentes reaproveitados entre nichos; texto de cada nicho em `src/conteudo/<nicho>.ts`. | HTML puro: copiaria cabeçalho/rodapé/seções em cada página ou exigiria gerador próprio. |
| T2 | Fontes: subconjunto latino dos woff2 do kit (857 KB → 111 KB), gerado por `scripts/subset-fontes.py`. | Usar os woff2 inteiros (Inter tem 140 KB por peso). |
| T3 | Medição: **Umami** na própria VPS, em `metricas.deuretorno.com.br` (sem cookies, sem aviso de consentimento, dados ficam conosco). Já previsto no CSP do Caddy. | Plausible Cloud (pago, simples, também sem cookies) é a alternativa se não quiser manter o Umami. Google Analytics: cookies e consentimento. |
| T4 | Pixel da Meta pronto e desligado; ligado, só carrega após "Aceitar". | — |
| T5 | Vídeo hospedado no próprio site (MP4 + legenda `.vtt` + capa AVIF/WebP), criado só no clique. | YouTube: cookies de terceiros e ~500 KB de JS. |
| T6 | QR gerado no build a partir do número (biblioteca `qrcode` só no build; nada no navegador). | Imagem de QR enviada à mão: duas fontes de verdade. |
| T7 | Deploy: pasta `/opt/caddy-sites/deuretorno/` + `/opt/caddy-sites/deuretorno.caddy`, no padrão de sites de outros projetos do Caddy do `assistente-java`; troca de pasta atômica, uma versão anterior guardada. | Novo container: desnecessário para arquivos estáticos. |
| T8 | `/` redireciona (302) para `/estetica/` até existir a página inicial. | — |
| T9 | Imagem de compartilhamento: a do kit (`og-image-1200x630.png`, "Atendimento que dá retorno."). | **[dono]** opcional: uma versão específica de estética. |

## 4. O que falta para ir ao ar (de `pagina-de-venda-estetica.md` §5)

Ver `deploy/checklist-publicacao.md`. `npm run build:lancamento` recusa publicar enquanto faltar o obrigatório.

## 5. Git

Repositório local, sem remoto. A entrega está na branch `feat/01-lp-estetica`; a `main` só tem o commit inicial. **[dono]** criar o repositório no GitHub (sugestão: `AbnerLuan/deuretorno-site`, privado) para abrir o PR.

## 6. Revisão (agente revisor, 23/11)

Corrigido: caminho do compose no `publicar.sh` (é `deploy/vps/docker-compose.yml` com `--project-directory`); `</dev/null` nos comandos do docker dentro do script remoto; script do consentimento saía embutido no HTML e seria bloqueado pela CSP (agora nenhum script é embutido e o `verificar-dist` reprova se houver); `sitemap.xml` só é gerado com `indexar` ligado; link "Saiba mais" com 44 px; `--voltar` restaura também o `.caddy`; Lighthouse reprova abaixo de 90 ou LCP ≥ 2,5 s. Testes novos: QR gerado do mesmo número e o ramo com indexação ligada.

## 7. Prévia no ar antes do lançamento (decisão do dono, 23/11)

O dono decidiu publicar já em deuretorno.com.br e deuretorno.com: **fora do Google** (noindex + robots), **botões mantidos no endereço do cadastro** (que ainda não existe: quem clicar verá erro até o lançamento), termos e privacidade em RASCUNHO, sem razão social e CNPJ. Publicação com `./deploy/publicar.sh --previa`. Risco registrado: oferta com preço sem identificação da empresa (Decreto 7.962/2013) enquanto não houver CNPJ.

**Atualização 23/11, ~22h:** no ar em https://deuretorno.com (Cloudflare, nuvem cinza; certificado Let's Encrypt). Enquanto o Registro.br não libera o DNS do .com.br, está ativo o `deploy/deuretorno-temporario-com.caddy` (página servida no .com e no .com.br; os www levam ao .com com 302). **Resolvido em 07/12:** o `.com.br` resolve para a VPS e a publicação do Lote 5 levou o `deploy/deuretorno.caddy` definitivo (`.com.br` principal; `.com` e `www` com 301 para ele); o arquivo temporário saiu do repo. Texto original: **Quando `deuretorno.com.br` resolver para 76.13.237.79:** criar os registros A (raiz e www) no Registro.br, voltar o `/opt/caddy-sites/deuretorno.caddy` para `deploy/deuretorno.caddy` (validate + reload, combinando a janela com a sessão do assistente-java) e apagar o arquivo temporário. Cópia do definitivo na VPS: `/tmp/deuretorno-final.caddy`.

## 8. Mudança de texto pedida pelo dono (23/11)

"Quem atende você": atendimento para todo o Brasil (foco em Ponta Grossa) e sem o nome da Ju. Título "Gente de verdade, não uma central."; cartão "Você fala com a nossa equipe — A gente configura a sua clínica, acompanha a primeira semana e responde no WhatsApp quando você precisar. Somos de Ponta Grossa (PR) e atendemos clínicas de todo o Brasil, tudo a distância." Cartão do vídeo: "Uma conversa completa, do começo ao fim." Campo da foto virou `equipe.foto`. O cofre (pagina-de-venda-estetica.md e a referência v3) ainda tem o texto antigo.
Também a pedido do dono: retirada a pergunta "O WhatsApp já não tem uma IA de graça?" e "Meu número pode ser bloqueado?" (ficam 5 perguntas). Atenção: a voz da marca pede falar dos riscos da conexão antes de perguntarem; o risco segue nos termos (seção 5) e deve constar no aceite do cadastro.
Também a pedido do dono: o topo não mostra mais "Pede cartão, mas só cobra no dia 31." (fica "Cancela com uma mensagem, sem multa."). O cartão continua dito no plano, no fechamento, na barra do celular e na 1ª pergunta.

## 9. Termos da LP = versão 1 do app (decisão do dono, 28/11)

Os 6 documentos jurídicos da LP são os mesmos textos aprovados que o app usa no cadastro (versão 1); o rascunho escrito à mão saiu.
- Fonte: `assistente-java/src/main/resources/termos/<codigo>/1.md` + `manifesto.json` (branch `spec-x-sem-admin-password` na cópia usada). Cópia em `src/termos/`, origem em `src/termos/origem.json`.
- Sincronização: `npm run termos -- <caminho do assistente-java>` (ou `TERMOS_ORIGEM`). Quando o app mudar o texto, rodar o script, `npm test` e `npm run build`. Nunca editar `src/termos/*.md` à mão.
- Páginas: `/termos/` (Termos de uso + lista dos outros), `/privacidade/`, `/termos/<codigo>/` para contrato, tratamento de dados, termo do teste e termo de risco. A faixa RASCUNHO e o noindex continuam por `site.juridico.rascunho` (valor não mudou).
- Render no build, sem JS: a nota interna sai; `[[Nome]]` vira link; `[A CONFIRMAR: ...]` sai da página pública e é listado em `docs/termos-marcadores-removidos.md` (gerado pelo script, conferido por teste). `verificar-dist` reprova se algum chegar ao `dist/`.
- Dados da empresa que o texto do app deixa entre colchetes (`[RAZÃO SOCIAL]`, `[CNPJ]`, `[E-MAIL]`...) saem de `site.empresa`; o que a configuração não tem (endereço e nome do encarregado) e os campos vazios aparecem como "(a informar)". Desde o Lote 5 (§10), e-mail, e-mail do encarregado e telefone (WhatsApp de suporte) vêm de `emailContato` e `whatsappSuporte`. **[dono]** preencher razão social, CNPJ, endereço e nome do encarregado antes de tirar o RASCUNHO.
- **[dono]** os `[A CONFIRMAR]` precisam de resposta no app (não aqui); o caso mais visível é o prazo de apagar conversas (Acordo de tratamento de dados 9.1), que sem o marcador ficou "(a informar)".

## 10. Lote 5 da vistoria (X17, X18, X19) — 07/12

Spec: `docs/spec-02-vistoria-lote5.md`. Decisões do dono nesta entrega: e-mail `contato@deuretorno.com.br` (também do encarregado), WhatsApp de suporte `42999332773` (gravado como `5542999332773`: o `wa.me` exige o DDI), medição Umami + pixel da Meta (instalada e desligada), repositório no GitHub criado para o PR, eventos do app depois.

Decisões tomadas por recomendação (registrar objeção, se houver):
- Cabeçalho fixo com "Testar 30 dias grátis" só a partir de 721 px; no celular a barra de baixo já cumpre o papel e o botão do cabeçalho continua "Testar grátis" para caber ao lado do logo.
- Além da letra do X17, o cartão "Marca a avaliação", o rodapé de "Com a Deu Retorno" e a resposta "Meu sistema já tem agenda" passaram a falar da agenda do Deu Retorno: diziam que o horário entrava na agenda da clínica, o que não existe.
- "Resposta em 1 minuto: meta de resposta; depende do WhatsApp e da conexão." fica em nota no cartão "O que está incluído", logo acima da tarifa da Meta.
- O link "Falar no WhatsApp" entra ao lado de cada "Cancela com uma mensagem" (topo, plano, 1ª pergunta e fechamento) sem mudar o texto da frase.
- Com o pixel ligado, "Cookies" no rodapé reabre o aviso; recusar depois de aceitar apaga `_fbp`/`_fbc` e recarrega a página.

Pendente:
- ~~**[dono]** "Gente de verdade": confirmar quem aparece e mandar a foto (X18).~~ Fechado em 12/12: o dono decidiu manter a seção como está. Sem seção de depoimento (decisão 7).
- **[assistente-java]** eventos "criou conta" e "confirmou e-mail" (X19) no cadastro do app, com a origem que o site repassa: `utm_*`, `fbclid`, `gclid`, `origem` (botão clicado) e `ref` (domínio de onde a pessoa veio). Sugestão de nomes no Umami: `cadastro_criado` e `email_confirmado`; no pixel, `CompleteRegistration`.
- **[dono]** para ligar a medição: subir o Umami (a CSP do Caddy já libera `metricas.deuretorno.com.br`), preencher `site.medicao.umami` e `provedor: 'umami'`; criar o pixel e preencher `metaPixel.id` com `ligado: true`. A Política de privacidade ainda tem o marcador "[A CONFIRMAR: quais ferramentas de análise e de cookies o site usa]" (texto do app, mudar lá).
- ~~Razão social, CNPJ, sede, nome do encarregado e a retirada do RASCUNHO seguem para o CNPJ.~~ Feito na spec CN (§11).

## 11. Spec CN: dados da empresa (CNPJ) — 14/12

Spec: `assistente-java/docs/pedidos/2026-12-14-cnpj/spec-cn-dados-da-empresa.md`, Parte B (CN5 a CN7).

- **CN5:** `site.empresa` com `Deu Retorno Ltda`, CNPJ `70.626.908/0001-90`, sede `Av. Sete de Setembro, 5388, cj. 903, Batel, Curitiba/PR` (campo novo `endereco`), CEP `80240-000` (campo novo `cep`) e `cidade: 'Curitiba, PR'`. O rodapé mostra razão social, CNPJ, sede, e-mail (link `mailto:`), Instagram, WhatsApp de suporte, Privacidade e Termos. Os dados estruturados (schema.org) ganham rua e CEP.
- **CN6 (decisão por recomendação):** o site **mantém a cópia** dos textos, sincronizada com a versão vigente do app (v3; Política v4) por `npm run termos`, em vez de só linkar `app.deuretorno.com.br/termos/...`. Motivo: no app essas páginas são montadas pelo Angular (JavaScript), e a verificação da Meta e o Decreto 7.962/2013 pedem o texto legível sem JS. A spec permite a cópia desde que seja igual à v3. `site.juridico.rascunho = false` (sem faixa RASCUNHO), `site.juridico.versao = '14/12/2026'`. A linha "Versão de ..." do layout saiu: cada documento já traz "Versão N · vigente desde".
- Os textos do app ligam os documentos por `/termos/<codigo>` (caminho do app); `caminhoNoSite` em `src/lib/termos.ts` troca pelas páginas do site (`/termos/`, `/privacidade/`, `/termos/<codigo>/`), e código desconhecido derruba o build.
- **CN7:** texto de cartão e 12x não mudou (aguarda P5 e a conta PJ do Asaas).
- **[dono]** "Quem atende você" diz "Somos de Ponta Grossa (PR) e atendemos clínicas de todo o Brasil". Não mudei: em 12/12 o dono decidiu manter a seção, e o texto fala de onde a equipe atende, não da sede. Se a equipe passar a se apresentar por Curitiba, trocar em `src/conteudo/estetica.ts`.
- Ao publicar uma nova versão dos termos no app: `npm run termos -- <assistente-java na main>`, `npm test`, build e publicar o site.

## 12. Spec LD: leads do site (Parte B) — 16/12

Spec: `docs/spec-ld-leads-do-site.md` (cópia da spec do cofre), Parte B (LD6 a LD10). Desenvolvido contra mock (`page.route`): a rota `POST /api/site/lead` do app (Parte A, outro PR) ainda não estava no ar.

Decisões do dono: P1 `site.empresa.whatsappVendas = '5542999332773'` (o mesmo do suporte); P2 o cadastro de 30 dias continua o botão principal (coral), o bloco entra logo depois do Plano e há um link no Fechamento; Fase 2 (IA respondendo o lead) fora.

Decisões tomadas por recomendação (registrar objeção, se houver):
- **Fechamento:** o texto do botão direto é "Conversar antes no WhatsApp", e não "Falar no WhatsApp" como na spec: o Fechamento já tem o link de suporte "Falar no WhatsApp" (sem mensagem pronta), e dois links com o mesmo texto e destinos diferentes confundem leitor de tela e teste. No bloco de contato o texto é "Falar no WhatsApp", como na spec. Os dois mantêm o evento `lead_whatsapp_direto`.
- **Mensagem P3:** `{tipo de negócio}` vira a frase minúscula do tipo (`estética/clínica`, `marcenaria/planejados`, `imobiliária`; `Outro` vira `outro tipo de negócio`), para a frase ficar natural: "tenho estética/clínica". A faixa entra como "Recebo até 20 / 20 a 50 / mais de 50 mensagens por dia."
- **`politica_versao`:** número da versão da Política de privacidade no manifesto copiado (hoje `4`; `5` depois da cópia), e não a data de `site.juridico.versao`. É a "versão da Política mostrada".
- **Textos novos (não vieram da spec):** rótulo "Fale com a gente" e linha de apoio "Deixe seu nome e seu WhatsApp. A gente abre a conversa com você e tira as dúvidas, sem compromisso." (`src/conteudo/estetica.ts`, `contato`); sem promessa de prazo. **[dono]** aprovar o texto.
- **Link da LGPD:** o link cobre "Veja a Política de privacidade." (a frase da P7 é a mesma), em linha própria, para ter 44 px de área de toque no celular.
- **Medição:** `lead_formulario` e `lead_whatsapp_direto` passam por `medir()`, que só age com Umami carregado; o pixel só existe depois do "Aceitar". `lead_formulario` mapeia para `Lead` e `lead_whatsapp_direto` para `Contact` no pixel. O evento do formulário leva `nicho`, `fonte`, `meio` e `campanha` (utm), nunca nome ou número.
- **Validação do WhatsApp:** mesma regra do app (55 + DDD da lista fixa + 8 ou 9 dígitos); o app é quem decide de fato (o site só evita envio óbvio errado). Um número com erro nunca bloqueia o WhatsApp depois de aceito pelo formulário.
- **Botão direto abre em nova aba** (`target="_blank"`, como o link de suporte); o formulário usa a mesma aba (`location.assign`, D6).
- **Trava do build (LD10):** `scripts/verificar-dist.ts` e `pendenciasDeLancamento` recusam `contato.ligado = true` com `whatsappVendas` vazio ou fora do formato `55 + DDD + número`. Com o número vazio a página, sozinha, apenas não monta o bloco.
- **Teste existente ajustado:** `tests/unit/suporte-vazio.test.ts` também esvazia `whatsappVendas` (o teste afirma que não há link `wa.me` na página sem números de WhatsApp).
- **Caddy:** `caddy validate` passou com `caddy:2` por Docker (sem binário no PC). Só `/api/site/lead` vai para `atendimento:8000`, com `request_body max_size 4KB`; CSP igual. Falta confirmar na VPS, no deploy, que o app recebe o IP real por `X-Forwarded-For` (`server.forward-headers-strategy=native`) e que o container `caddy` alcança `atendimento` pela rede interna.

Pendente:
- **[depois do merge do PR do app (Parte A, LD5)]** rodar `npm run termos -- <assistente-java na main>` para copiar a Política v5 (retenção de 12 meses e §2.1 novo), depois `npm test`, build e e-mail ao dono. **Não foi feito agora** (a v5 ainda não está na `main` do app).
- **[publicação]** o bloco `@lead` do Caddy só vai para a VPS junto com a página (`deploy/checklist-publicacao.md`); a LP segue sem indexar.
- **[dono]** ao testar na VPS, conferir que `POST /api/site/lead` volta `202` e o lead aparece em `/admin/equipe/leads`.

Atualização de 16/12 (decisões do dono, depois da revisão):
- **Textos aprovados:** o dono aprovou "Conversar antes no WhatsApp" (Fechamento), o bloco "Fale com a gente" com a linha de apoio e a mensagem P3 ("Oi! Sou Maria, tenho estética/clínica. Deixei meu contato no site..."). A LP pode ter o termo "clínica"; só o sistema (painel) evita, por servir a vários nichos.
- **Validação do WhatsApp endurecida (casa com o app):** depois do DDD, 9 dígitos exigem começar em 9 (celular) e 8 dígitos começam em 2 a 5 (fixo). "+1 415 555 2671" dá erro na linha. Substitui a decisão anterior "sem exigir o 9 inicial".
- **Formulário sem JS:** o botão nasce `disabled` e o form é `method="post"`, para nunca pôr nome e número na URL se o script não carregar.
