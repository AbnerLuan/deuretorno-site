# Site Deu Retorno (deuretorno.com.br)

Site estático em **Astro 7**: uma página por nicho (hoje só `/estetica/`), termos e privacidade. Gera `dist/`, servido pelo Caddy da VPS. Sem framework de interface; nada de Angular.

## Onde fica cada coisa
- **Configuração única: `src/config.ts`.** Cadastro, preços, demonstração, vídeo, foto, depoimento, empresa, medição, indexação. Campo vazio = bloco some.
- Texto de cada nicho: `src/conteudo/<nicho>.ts` (copiado da referência aprovada; mudar só com aprovação do dono).
- Seções reutilizáveis: `src/components/secoes/`; peças comuns (cabeçalho, rodapé, barra fixa, botão): `src/components/`.
- Lógica pura e testada: `src/lib/` (calculadora, links, espaço reservado, lançamento). JS do navegador: `src/scripts/`.
- Spec: `docs/spec-01-lp-estetica.md`. Decisões e contradições: `docs/pendencias.md`. Publicação: `deploy/`.
- Referência visual aprovada (só leitura): cofre `10-Marketing/marca/kit/web/referencia-lp-estetica-v3.html`; marca: `10-Marketing/marca/manual-da-marca.md`.

## Regras da marca (manual §3, §4, §8)
- Tokens em `src/styles/global.css` (`--dr-*`). Não inventar cor fora deles.
- Texto sobre coral é **sempre petróleo**. Nunca branco sobre coral; coral sobre areia não é texto (use `--dr-coral-700`).
- Sora 800 nos títulos, Inter no texto. Uma palavra em coral por título, no máximo. Um botão coral por tela.
- Logo é o arquivo SVG do kit (`public/marca/`), nunca texto digitado. Sem emoji, degradê, robô, verde do WhatsApp.
- Fontes só do próprio site (`public/fontes/`, subconjunto gerado por `npm run fontes`). Nunca Google Fonts.

## O que nunca prometer nem publicar
- Texto de espaço reservado (`[ALGO]`, TODO, lorem): o build falha.
- Depoimento sem autorização por escrito; número de clientes ou resultado sem case real.
- Contador, "últimas vagas" ou urgência falsa (a única escassez real é "5 por semana").
- Orientação de saúde ou resultado de procedimento.
- A tela do relatório mantém o selo "Exemplo ilustrativo" até `relatorio.ilustrativo = false`.
- Vídeo nunca toca sozinho; só é criado no clique.

## Como rodar
```bash
npm ci
npm run dev                # http://127.0.0.1:4321/estetica/
npm run build              # dist/ + verificação do HTML (scripts/verificar-dist.ts)
npm test                   # Vitest: lógica, scripts do navegador, componentes (Astro Container)
npm run test:e2e           # Playwright com o Chrome instalado, contra o preview
npm run lighthouse         # perfil celular; relatório em relatorios/lighthouse/
npm run build:lancamento   # recusa se faltar algo obrigatório para publicar
```
Testes nunca falam com rede ou serviços reais. Nunca enviar mensagem de WhatsApp de verdade (o número da demonstração só vira link).

## Esteira
`.github/workflows/ci.yml` roda `npm ci`, build, `npm test` e `npm run test:e2e` em todo PR e na `main`. Tudo chega à `main` por PR com a esteira verde (o push direto na `main` é bloqueado). A esteira não publica.

## Publicação
Só no lançamento, pelo dono: `deploy/checklist-publicacao.md` e `deploy/publicar.sh`. O bloco do Caddy é `deploy/deuretorno.caddy` (vai para `/opt/caddy-sites/` da VPS). Nunca push forçado nem direto na `main`.

## Novo nicho
1. Bloco do nicho em `src/config.ts` (e em `nichos`). 2. Texto em `src/conteudo/<nicho>.ts`. 3. `src/pages/<nicho>/index.astro` compondo as mesmas seções. 4. Testes de ordem e de blocos ocultos para o nicho.

## Termos e privacidade
Os textos vêm do app (versão vigente do manifesto) e são copiados por `npm run termos -- <caminho do assistente-java>`; nunca editar `src/termos/*.md` à mão. Lógica em `src/lib/termos.ts`; marcadores retirados em `docs/termos-marcadores-removidos.md` (gerado).
