# Datas festivas

O bloco de avaliações do Google mostra uma arte e uma contagem regressiva durante os períodos definidos em `festas.js`. As datas seguem o horário de Brasília e se repetem a cada ano. Na data da festa, a contagem dá lugar à mensagem comemorativa.

Estão preparados Carnaval, Páscoa, Dia das Mães, Dia dos Namorados, São João, Dia dos Pais, Halloween, Natal e Ano Novo. Natal e Ano Novo usam as artes existentes. As demais artes vetoriais podem ser regeneradas com `node scripts/gerar-artes-festivas.cjs`.

Para mudar o período, ajuste `antes` e `depois` em `festas.js`. Para trocar uma arte, atualize o campo `arte` e inclua o arquivo correspondente. Rode `node scripts/testar-festas.cjs` antes de publicar.

O painel de avaliações mantém o link do Google. A exibição de notas e comentários pela API exige uma chave do Google Maps configurada e restrita ao domínio.
