# Solicitações de orçamento

O visitante pode solicitar um orçamento sem criar cadastro. O formulário aceita nome, WhatsApp, estilo, local, tamanho e ideia. Quando aberto por um trabalho publicado, inclui a referência do portfólio.

**Enviar ao estúdio** grava uma solicitação pendente no HT Gestão depois que a API confirma o recebimento. A equipe revisa o pedido e pode vinculá-lo a um cliente existente. **Continuar no WhatsApp** abre a conversa com uma mensagem preenchida. O visitante precisa enviá-la no WhatsApp. Essa opção sozinha não registra o pedido no HT Gestão.

## Antes de publicar

1. Compile e teste o HT Gestão com `npm test` no diretório `ht-gestao-github`.
2. Publique primeiro o back-end e a interface do HT Gestão pelo processo de implantação do projeto.
3. Confirme a origem do site em `PUBLIC_REQUEST_ORIGINS`. A origem padrão é `https://luidysc-lgtm.github.io`, sem caminho. Separe origens adicionais por vírgula.
4. Confira se a URL da API em `orcamento-guiado.js` aponta para a implantação atual.
5. Publique o site e teste um pedido, um reenvio após falha de rede, uma referência do portfólio e a abertura do WhatsApp.

Para reverter, restaure as versões anteriores dos dois projetos. Mantenha os pedidos já recebidos no banco e exporte-os antes de qualquer migração destrutiva.
