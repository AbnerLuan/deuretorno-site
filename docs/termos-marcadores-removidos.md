# Marcadores retirados dos termos da LP

Gerado por `npm run termos` (não editar à mão). Os textos em `src/termos/` vêm do app (versão 1); cada `[A CONFIRMAR: ...]`
abaixo é uma anotação para o dono e **não aparece** nas páginas públicas. Revise antes de tirar o RASCUNHO:
se a resposta mudar a cláusula, ela deve mudar primeiro no app e voltar para cá pelo script.

Total: 20 marcador(es).

## Termos de uso (`termos-de-uso`, 1)

1. Trecho: - Para suporte, nossa equipe pode acessar a sua conta em modo de leitura. Todo acesso fica registrado. ⟦aqui⟧
   Marcador: `A CONFIRMAR: se o cliente já consegue consultar esse registro no painel; se não, ele é enviado a pedido.`

## Política de privacidade (`privacidade`, 7)

1. Trecho: …ponder o contato; consentimento (art. 7º I) para cookies de medição não essenciais e para e-mail de marketing. ⟦aqui⟧
   Marcador: `A CONFIRMAR: quais ferramentas de análise e de cookies o site usa.`
2. Trecho: Hospedagem ( ⟦aqui⟧ ) Servidores onde o sistema, o banco de dados e a conexão co…
   Marcador: `A CONFIRMAR: nome do provedor`
3. Trecho: Google Login com a conta Google, se você escolher ⟦aqui⟧
   Marcador: `A CONFIRMAR: Estados Unidos/global`
4. Trecho: …ntratado. Pelos termos comerciais da Anthropic, os dados enviados pela API não são usados para treinar modelos ⟦aqui⟧ .
   Marcador: `A CONFIRMAR na conta e no contrato vigentes`
5. Trecho: - Mecanismo e garantias: ⟦aqui⟧
   Marcador: `A CONFIRMAR: cláusulas-padrão contratuais da ANPD (Res. 19/2024, Anexo II) assinadas com cada fornecedor. Enquanto isso não existir, a base é o art. 33 IX da LGPD (transferência necessária à execução do contrato), e o texto deve dizer isso, sem afirmar que há cláusulas-padrão.`
6. Trecho: …uspenso, para consulta e cópia, por 30 dias depois do cancelamento; depois é encerrada e os dados são apagados ⟦aqui⟧
   Marcador: `A CONFIRMAR: prazo e rotina da equipe para encerrar`
7. Trecho: …nto, cookies de medição de audiência. Você pode recusar os não essenciais no aviso de cookies ou no navegador. ⟦aqui⟧
   Marcador: `A CONFIRMAR: se há aviso de cookies no site.`

## Contrato de serviço (`contrato-de-servico`, 5)

1. Trecho: 2.2. O anual parcelado no cartão, quando oferecido, segue a proposta enviada ao Cliente. ⟦aqui⟧
   Marcador: `A CONFIRMAR: valor do anual em 12× no cartão; o playbook diz R$ 2.844 e a versão anterior deste contrato dizia R$ 2.851.`
2. Trecho: …ancelamento não reativa a assinatura: para voltar, o Cliente fala com a equipe e contrata uma assinatura nova. ⟦aqui⟧
   Marcador: `A CONFIRMAR: o que é devido no cancelamento por atraso. Recomendação: cobrar só os dias de serviço ativo do período em aberto (até a suspensão) e cancelar o restante da fatura.`
3. Trecho: … painel pelo menos 30 dias antes, com valor e data. O Cliente pode recusar a renovação até a data da cobrança. ⟦aqui⟧
   Marcador: `A CONFIRMAR: implementar o e-mail automático de renovação.`
4. Trecho: …o]] aceito em separado. Se e quando a API oficial for viável para o Cliente, a Deu Retorno oferece a migração. ⟦aqui⟧
   Marcador: `A CONFIRMAR: se a Deu Retorno solicita a API oficial desde a ativação e se a migração é sem custo.`
5. Trecho: …egridade (MP 2.200-2/2001, art. 10 §2º). Depois do aceite, o Cliente recebe uma cópia ou link do texto aceito. ⟦aqui⟧
   Marcador: `A CONFIRMAR: e-mail de confirmação com o link da versão aceita.`

## Acordo de tratamento de dados (`tratamento-de-dados`, 2)

1. Trecho: …a ("ver como o cliente"). Todo acesso fica registrado (quem, quando, o quê) e o Cliente pode ver esse registro ⟦aqui⟧ . Acesso com alteração só com pedido do Cliente registrado.
   Marcador: `A CONFIRMAR: no painel ou a pedido`
2. Trecho: 9.1. Conversas: apagadas automaticamente depois de ⟦aqui⟧ . O Cliente pode pedir prazo menor por escrito. O registro d…
   Marcador: `A CONFIRMAR: o padrão do sistema é 180 dias desde a mensagem; confirmar o valor em produção`

## Termo do teste (`termo-do-teste`, 4)

1. Trecho: …to do plano escolhido, contados a partir da data de início do teste que aparece no painel ("teste até dd/mm"). ⟦aqui⟧
   Marcador: `A CONFIRMAR: o início é a aprovação da conta ou a primeira resposta da IA no seu número.`
2. Trecho: …intermediador de pagamentos. Nós nunca vemos nem guardamos o número do cartão. Nada é cobrado durante o teste. ⟦aqui⟧
   Marcador: `A CONFIRMAR: o recurso do Asaas que guarda o cartão sem cobrar; se não existir, o cartão é cadastrado ao pagar a primeira fatura, no 31º dia.`
3. Trecho: …ção de R$ 97 , abatido da primeira mensalidade se você continuar e devolvido se você cancelar dentro do teste. ⟦aqui⟧
   Marcador: `A CONFIRMAR: se esta opção será oferecida.`
4. Trecho: - Avisamos você pelo menos 3 dias antes do fim do teste, com a data e o valor, no painel e por e-mail. ⟦aqui⟧
   Marcador: `A CONFIRMAR: implementar o e-mail automático ao cliente; hoje a spec prevê a faixa no painel e a fatura por e-mail do Asaas.`

## Termo de risco da conexão do WhatsApp (`termo-de-risco-da-conexao`, 1)

1. Trecho: - Quando a API oficial for viável para você, oferecemos a migração. ⟦aqui⟧
   Marcador: `A CONFIRMAR: se o pedido da API oficial é feito desde a ativação e se a migração é sem custo de implantação.`

## Dados da empresa que o texto do app deixa entre colchetes

Preenchidos a partir de `site.empresa` em `src/config.ts`; vazios, aparecem como `(a informar)`.

- Termos de uso: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), E-MAIL DO ENCARREGADO (1), E-MAIL (3), TELEFONE (1), NOME (1)
- Política de privacidade: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), E-MAIL DO ENCARREGADO (4), TELEFONE (1), NOME (1)
- Contrato de serviço: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), E-MAIL (2)
- Acordo de tratamento de dados: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), E-MAIL DO ENCARREGADO (1), NOME (1)
- Termo do teste: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), E-MAIL (2), TELEFONE (1)
- Termo de risco da conexão do WhatsApp: DATA (linha de versão) (1), RAZÃO SOCIAL (1), CNPJ (1), ENDEREÇO (1), NÚMERO (1)
