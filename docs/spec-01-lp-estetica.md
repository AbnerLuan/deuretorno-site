# Spec 01 — Site Deu Retorno: base do site e página de estética

Data: 23/11/2026 · Status: em implementação · Branch: `feat/01-lp-estetica`

## Objetivo

Transformar a referência aprovada (`10-Marketing/marca/kit/web/referencia-lp-estetica-v3.html`, no cofre) em página de produção, **sem redesenhar**, numa base de site estático que serve também às próximas páginas de nicho (marcenaria, imobiliárias) e à página inicial. A página fica pronta agora e só vai ao ar no lançamento (cadastro e cobrança prontos no sistema).

## Decisões

| # | Tema | Decisão | Por quê |
|---|---|---|---|
| D1 | Tecnologia | **Astro** (saída estática), sem framework de interface. | Componentes `.astro` reaproveitam cabeçalho, rodapé e seções entre os nichos sem copiar código; gera HTML puro em `dist/`; zero JS por padrão; otimiza imagens (AVIF/WebP com largura e altura) no build. HTML puro obrigaria a copiar o cabeçalho e o rodapé em cada página ou a montar um gerador próprio. |
| D2 | Endereços | `/estetica/` (página), `/termos/`, `/privacidade/`. `/` redireciona para `/estetica/` (302) até existir a página inicial. | Uma página por nicho, como no plano. |
| D3 | Configuração | **Um arquivo só:** `src/config.ts`. Bloco geral (domínio, indexação, empresa, medição) e um bloco por nicho (cadastro, preço, demonstração, vídeo, foto, depoimento, relatório). | Pedido do dono. |
| D4 | Espaços reservados | Valor vazio = bloco **não renderizado**. O build falha se o HTML gerado tiver texto de espaço reservado (`[EM MAIÚSCULAS]`, `TODO`, `lorem`). | "Nunca publicar texto de espaço reservado." |
| D5 | Demonstração | Botão vira `https://wa.me/<número>?text=<mensagem inicial>`; o QR é gerado **no build** a partir do mesmo número (SVG, sem JS no navegador). Sem número: some o cartão do WhatsApp e o link "Ver funcionando no WhatsApp" do topo. Sem número e sem vídeo: some a seção inteira. | Uma fonte de verdade para número e QR. |
| D6 | Vídeo | Arquivo MP4 servido pelo próprio site, com legenda `.vtt` e capa (AVIF/WebP). A capa é um botão; o `<video>` só é criado no clique (`preload="none"`, nada antes). Nunca automático. | Leve, sem YouTube (cookies de terceiros), LGPD. |
| D7 | Fontes | Os woff2 do kit têm ~140 KB cada (Inter). Geramos **subconjuntos latinos** (português completo) a partir do kit com `scripts/subset-fontes.py`; `font-display: swap`; pré-carregamento só de Sora 800 (título) e Inter 400. | Meta de 2,5 s no celular. Mesmas fontes, mesmo desenho. |
| D8 | CSS e JS | Tokens do manual §8 como variáveis CSS; CSS embutido no HTML (sem requisição bloqueante). JS só para: calculadora, vídeo, medição e consentimento do pixel. Sem bibliotecas no navegador. | Velocidade. |
| D9 | Medição | **Umami** (código aberto, sem cookies, sem dado pessoal, pode rodar na própria VPS), ligado por configuração (`medicao.provedor`). Padrão: `nenhum`. Eventos: `cta_clique` (com `local`), `calculadora_uso` (uma vez por visita), `demo_whatsapp_clique`, `video_play`. Parâmetros `utm_*`, `fbclid` e `gclid` da visita são repassados ao endereço do cadastro. | Sem cookie não precisa de aviso de consentimento; o funil continua no cadastro. |
| D10 | Pixel da Meta | Preparado e **desligado** (`medicao.metaPixel.ligado = false`). Quando ligado, aparece um aviso de consentimento e o pixel só carrega depois do "Aceitar"; recusa fica guardada no aparelho. Eventos: `PageView`, `Lead` no clique do botão principal, `Contact` na demonstração. | O pixel usa cookies e envia dados à Meta: exige consentimento (LGPD). |
| D11 | Indexação | `indexar: false` → `<meta name="robots" content="noindex, nofollow">`, `robots.txt` com `Disallow: /` e sem `sitemap.xml`. `true` → indexa e gera o sitemap. Termos e privacidade em RASCUNHO são sempre `noindex`. | Pedido do dono. |
| D12 | Lançamento seguro | `npm run build:lancamento` (usado no deploy) falha se faltar: endereço do cadastro, razão social, CNPJ, termos e privacidade finais (`juridico.rascunho = false`) ou se `indexar` estiver desligado. | Ninguém publica a página incompleta por engano. |
| D13 | Dados estruturados | `Organization` + `Service` com `Offer` (R$ 297/mês) + `FAQPage` (as 5 perguntas). CNPJ e razão social entram só quando preenchidos. | SEO. |
| D14 | Barra fixa | `position: fixed` no rodapé só abaixo de 720 px, com área segura do iPhone; o corpo ganha espaço embaixo para a barra não cobrir o rodapé. | Mesmo comportamento da referência, sem cobrir conteúdo. |
| D15 | Botões | Todo "Testar 30 dias grátis" / "Testar grátis" leva ao cadastro (na referência apontavam para `#teste`). | Uma ação só, levando ao cadastro. |
| D16 | Ano do rodapé | Calculado no build. | A página vai ao ar no lançamento, possivelmente em 2027. |

Divergências da referência (mínimas, registradas em `docs/pendencias.md`): selo "Conversa de exemplo" no topo (manual §5) e "Sua clínica" no lugar de "[Logo e nome da sua clínica]" no relatório ilustrativo.

## Escopo

- Base do site (Astro), layout, cabeçalho, rodapé, barra fixa, botões, seções reutilizáveis.
- Página `/estetica/` com as 13 partes da referência, na mesma ordem e com o mesmo texto.
- `/termos/` e `/privacidade/` com texto marcado como RASCUNHO.
- Configuração única, ocultação de blocos vazios, verificação do HTML gerado.
- Medição (Umami) e pixel da Meta preparado e desligado.
- SEO: título, descrição, imagem de compartilhamento, dados estruturados, robots.
- CLAUDE.md do site, testes, Lighthouse, comparação visual com a referência.
- Deploy **preparado, não executado**: bloco do Caddyfile, comando de build, checklist de publicação.

## Fora do escopo

- Página inicial e páginas de marcenaria e imobiliárias (a base fica pronta para elas).
- Textos finais de termos e privacidade (advogado).
- Instalar o Umami na VPS, publicar o site, configurar DNS.
- Teste A/B (o §6 da página de venda diz: comparar períodos).

## Arquivos e interfaces

```
src/config.ts                 configuração única (tipos em src/lib/tipos.ts)
src/lib/calculadora.ts        conta da calculadora (função pura)
src/lib/links.ts              cadastro com UTM, link do WhatsApp
src/lib/reservados.ts         detecção de texto de espaço reservado
src/lib/lancamento.ts         pendências para o build de lançamento
src/scripts/*.ts              JS do navegador (calculadora, vídeo, medição, consentimento)
src/layouts/Base.astro        <head>, fontes, SEO, medição
src/components/*.astro        peças comuns (Cabecalho, Rodape, BarraFixa, BotaoCta, Secao, Rotulo, Etiqueta, Logo...)
src/components/secoes/*.astro seções da página de nicho, recebem props
src/pages/estetica/index.astro
src/pages/termos/index.astro, src/pages/privacidade/index.astro
public/fontes/                subconjuntos woff2 + licenças
scripts/subset-fontes.py      gera os subconjuntos a partir do kit
scripts/verificar-dist.mjs    falha se o HTML tiver espaço reservado ou JS/CSS externo
deploy/                       Caddyfile, checklist de publicação
```

## Critérios de aceite

- **CA01.1** A página `/estetica/` tem as 13 partes da referência, na ordem do §2 de `pagina-de-venda-estetica.md`, com o texto da referência.
- **CA01.2** Todo botão de ação leva ao endereço do cadastro definido em `src/config.ts`, repassando `utm_*`, `fbclid` e `gclid` da visita.
- **CA01.3** Com número de demonstração vazio, a página não tem cartão do WhatsApp nem link "Ver funcionando"; com número, tem botão `wa.me` e QR gerado do mesmo número.
- **CA01.4** Com vídeo vazio, o cartão do vídeo não aparece; sem número e sem vídeo, a seção de demonstração não aparece.
- **CA01.5** Com vídeo configurado, nenhum arquivo de vídeo é pedido antes do clique; no clique, o vídeo toca com legenda.
- **CA01.6** Sem foto da equipe, o cartão da equipe aparece sem o espaço da foto; sem depoimento autorizado, o cartão do depoimento não aparece.
- **CA01.7** Sem razão social ou CNPJ, o rodapé não mostra esses itens; o rodapé tem links para `/termos/` e `/privacidade/`.
- **CA01.8** O HTML gerado não contém texto de espaço reservado; o build falha se contiver.
- **CA01.9** O relatório mostra o selo "Exemplo ilustrativo" enquanto `relatorio.ilustrativo` for verdadeiro.
- **CA01.10** A calculadora usa a conta da referência (`aval = m·4,3·t/10`; `proc = aval·f/10`; `total = arred(proc·v/10)·10`), começa em 15/2/5/R$ 600 (R$ 3.870, 13 avaliações, 6 procedimentos), atualiza ao mexer e formata em pt-BR.
- **CA01.11** A barra fixa aparece só em telas de até 720 px; alvos de toque com 44 px ou mais; texto sobre coral é petróleo.
- **CA01.12** As perguntas usam `<details>`; foco visível em todo elemento interativo; a conversa do topo não anima com "reduzir movimento".
- **CA01.13** Nenhuma requisição a outro domínio na página com a configuração padrão (fontes, CSS e JS do próprio site).
- **CA01.14** `indexar: false` gera `noindex` e `robots.txt` bloqueando tudo; `true` libera e gera sitemap.
- **CA01.15** A página tem título, descrição, imagem de compartilhamento 1200×630 e dados estruturados válidos (JSON).
- **CA01.16** Eventos de medição: `cta_clique`, `calculadora_uso`, `demo_whatsapp_clique`, `video_play`; com provedor `nenhum`, nada é carregado.
- **CA01.17** Pixel desligado: nenhum código da Meta na página. Ligado: só carrega depois do consentimento.
- **CA01.18** `/termos/` e `/privacidade/` existem, mostram RASCUNHO e são `noindex`.
- **CA01.19** `build:lancamento` falha com a configuração atual e lista o que falta.
- **CA01.20** Lighthouse no celular: desempenho, acessibilidade, boas práticas e SEO (com `indexar` ligado) ≥ 90; LCP < 2,5 s.

## Testes exigidos

- Unidade (Vitest): calculadora, links e UTM, detecção de espaço reservado, pendências de lançamento, ativação do vídeo.
- Componentes (Astro Container): ocultação de blocos vazios, selo ilustrativo, rodapé.
- Ponta a ponta (Playwright, Chrome instalado, servidor local): ordem das seções, calculadora, sanfonas, barra fixa (390 e 1280 px), foco, sem requisição externa, sem espaço reservado, robots.
- Lighthouse no celular com o build de produção.

## Verificação ponta a ponta

`npm run verificar` (build + verificação do HTML + testes) e `npm run lighthouse`; screenshots da referência e da página em 1280 e 390 px, comparados seção por seção.
