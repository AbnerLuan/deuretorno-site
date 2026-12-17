# Spec WF: botão flutuante do WhatsApp

> 2026-12-17. Pedido do dono: "bolinha" do WhatsApp no canto inferior direito, para o contato ficar à mão em qualquer
> ponto da página. Complementa a Spec LD (o bloco de contato fica só depois do Plano).

## Objetivo

Um botão redondo, fixo no canto inferior direito, que abre o WhatsApp de vendas com a mensagem do botão direto (P4 da
Spec LD), visível em toda a página do nicho.

## Decisões

| # | Decisão | Por quê |
|---|---|---|
| WF1 | Mesmo destino, mensagem e evento do botão direto: `site.empresa.whatsappVendas`, P4, `lead_whatsapp_direto` com `local="flutuante"`. | A equipe já reconhece a P4 como "sem ficha"; a medição separa pelo `local`. |
| WF2 | Círculo petróleo com ícone areia (o mesmo balão do botão direto), sem o verde do WhatsApp. | Manual da marca (Spec LD, CALD.27). |
| WF3 | No celular fica acima da barra fixa do cadastro (`--barra-fixa`); abaixo do aviso de cookies (z-index 20, entre a barra 10 e o aviso 30). | Não cobre o botão principal nem a escolha de cookies. |
| WF4 | Só nas páginas de nicho (hoje `/estetica/`); fora das páginas jurídicas. Sem número de vendas, não renderiza. | Página jurídica é leitura, não venda. |

## Fora do escopo

Balão de texto/convite automático, horário de atendimento, esconder ao rolar, número por nicho.

## Critérios de aceite

- CAWF.1 A página `/estetica/` tem um link fixo no canto inferior direito para `wa.me/<whatsappVendas>?text=<P4>`, com
  `data-evento="lead_whatsapp_direto"` e `data-local="flutuante"`, abrindo em nova aba e com nome acessível.
- CAWF.2 Sem o verde do WhatsApp; ícone em `currentColor`.
- CAWF.3 No celular (390 px) o botão fica inteiro acima da barra fixa do cadastro, sem sobrepor o botão dela.
- CAWF.4 Sem número de vendas, nada é renderizado; as páginas jurídicas não têm o botão.
- CAWF.5 O clique registra `lead_whatsapp_direto` com `local: flutuante`.

## Testes

`tests/unit/wf-flutuante.test.ts` (CAWF.1, 2, 4) e `tests/e2e/wf-flutuante.spec.ts` (CAWF.1, 3, 5).

## Verificação ponta a ponta

Prévia publicada: abrir `/estetica/` no celular e no computador, conferir a posição e o link (sem enviar mensagem).
