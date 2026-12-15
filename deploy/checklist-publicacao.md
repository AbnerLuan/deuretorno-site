# Checklist de publicação — deuretorno.com.br

**Só no lançamento**, junto com cadastro e cobrança funcionando no sistema. Baseado no §5 de `10-Marketing/pagina-de-venda-estetica.md`. Cada item diz onde mexer.

## A. Conteúdo (dono indicado no §5)

- [ ] **Endereço do cadastro** (Abner): conferir `estetica.cadastroUrl` em `src/config.ts`. Testar no celular: o botão abre o cadastro com `?nicho=estetica&origem=...` e os `utm_*` do anúncio.
- [ ] **Número da demonstração** (Abner e Ju): `estetica.demonstracao.whatsapp` (só dígitos, com 55 e DDD). O QR é gerado sozinho. Testar o QR com a câmera de outro celular. *Opcional: sem número, o cartão some.*
- [ ] **Vídeo de 60 s** (Ju): MP4 (H.264, até ~8 MB, 720p) em `public/video/`, legenda `.vtt` em português e capa em `src/assets/demonstracao/`; preencher `estetica.video`. *Opcional.*
- [ ] **Foto da equipe** (Ju): JPG ou PNG quadrado (mín. 400×400) em `src/assets/pessoas/`; `estetica.equipe.foto`. *Opcional.*
- [ ] **Depoimento** (Ju): só com autorização por escrito arquivada e o número do relatório; `estetica.depoimento` com `autorizadoPorEscrito: true`. *Opcional.* Aprovar o desenho do cartão (pendências R10).
- [ ] **Tela real do relatório** (Abner): quando o painel existir, trocar a tela e pôr `estetica.relatorio.ilustrativo = false`. Até lá, o selo "Exemplo ilustrativo" fica.
- [x] **Razão social, CNPJ, sede e e-mail de contato**: `site.empresa` (spec CN, 14/12).
- [x] **Termos e privacidade em vigor**: cópia da versão vigente do app (`npm run termos`), `site.juridico.rascunho = false` e `site.juridico.versao` (spec CN, 14/12). A cada nova versão no app, rodar o script de novo.
- [ ] **Confirmar as promessas** (Abner), uma a uma: Google Agenda (pendências C1), modo acompanhado, 3.000 respostas, anual 12x de R$ 237 e R$ 2.673 à vista (C2), "5 por semana", tarifa da Meta, Pix de ativação (C3), início dos 30 dias (C4), histórico de saúde (C5).

## B. Medição

- [ ] Instalar o Umami na VPS (`metricas.deuretorno.com.br`, DNS A apontando para a VPS) e criar o site; preencher `site.medicao` com `provedor: 'umami'`, `scriptUrl` e `websiteId`.
- [ ] No Umami, conferir os eventos depois de clicar na página publicada: `cta_clique` (com `local`), `calculadora_uso`, `demo_whatsapp_clique`, `video_play`.
- [ ] Pixel da Meta: só se for anunciar com otimização de conversão. `site.medicao.metaPixel = { ligado: true, id: '<id numérico>' }`; conferir que o aviso aparece e que nada da Meta carrega antes do "Aceitar".
- [ ] Funil (§6): o cadastro no sistema deve gravar `nicho`, `origem` e os `utm_*` que a página repassa, para medir visita → clique → cadastro → teste ativado → pagante.

## C. Build e verificação

- [ ] `site.indexar = true` em `src/config.ts`.
- [ ] `npm ci && npm run build:lancamento` passa (ele recusa se faltar algo obrigatório e lista avisos do que está oculto).
- [ ] `npm test && npm run test:e2e` passam.
- [ ] `npm run preview` + `npm run lighthouse`: notas ≥ 90 nas quatro categorias e LCP < 2,5 s no celular.
- [ ] Olhar a página inteira no celular de verdade (Android e iPhone): barra fixa, calculadora, sanfonas, vídeo, botão da demonstração.

## D. Publicação (dono, na máquina dele)

1. DNS: registros A de `deuretorno.com.br` e `www.deuretorno.com.br` (e de `deuretorno.com` / `www.deuretorno.com`) para o IP da VPS. Esperar propagar.
2. `VPS=deploy@<ip> ./deploy/publicar.sh` — faz o build de lançamento, envia, valida o Caddy e troca a pasta.
3. Conferir: `https://deuretorno.com.br/` leva a `/estetica/`; `www` e `.com` redirecionam; certificado válido; `https://deuretorno.com.br/robots.txt` com `Allow: /`; `/sitemap.xml` com a página.
4. Google Search Console: adicionar a propriedade e enviar o sitemap. Testar os dados estruturados no Teste de pesquisa aprimorada do Google (Rich Results Test).
5. Compartilhar o link no WhatsApp para conferir a imagem de prévia.
6. Desfazer, se preciso: `VPS=deploy@<ip> ./deploy/publicar.sh --voltar`.

## E. Comandos (referência)

```bash
npm ci                     # instala
npm run dev                # desenvolvimento em http://127.0.0.1:4321/estetica/
npm run build              # gera dist/ e verifica o HTML
npm run build:lancamento   # idem, recusando se a configuração não estiver pronta
npm run preview            # serve dist/ em http://127.0.0.1:4321
npm test                   # testes de unidade e componentes
npm run test:e2e           # testes no Chrome (sobe o preview sozinho)
npm run lighthouse         # celular; --computador para computador
```
