# Datas festivas

## Página inicial atual

O calendário `calendario.js` seleciona a comemoração pelo horário de Brasília. As artes da página inicial ficam em `assets/seasonal-v2/`, em WebP com transparência. A página mostra somente a arte ativa. Sem comemoração, o destaque apresenta três trabalhos do portfólio, com navegação manual.

Para conferir uma edição, acrescente `?previa-festa=halloween#season` ao endereço da página inicial. Também estão disponíveis `natal`, `ano-novo`, `carnaval`, `pascoa`, `maes`, `namorados`, `sao-joao`, `tatuador`, `pais` e `estudio`. A prévia vale apenas para o endereço aberto.

Para trocar uma arte, mantenha o nome do arquivo WebP correspondente. Os textos ficam em `festas-premium.js`. As janelas de ativação estão em `calendario.js`. Rode `node scripts/testar-festas.cjs` e `node scripts/testar-orcamento-guiado.cjs` antes de publicar.

## Página antiga

O bloco de avaliações do Google mostra uma arte e uma contagem regressiva durante os períodos definidos em `festas.js`. As datas seguem o horário de Brasília e se repetem a cada ano. Na data da festa, a contagem dá lugar à mensagem comemorativa.

Estão preparados Carnaval, Páscoa, Dia das Mães, Dia dos Namorados, São João, Dia dos Pais, Halloween, Natal e Ano Novo. Natal e Ano Novo usam as artes existentes. As demais artes vetoriais podem ser regeneradas com `node scripts/gerar-artes-festivas.cjs`.

Para mudar o período, ajuste `antes` e `depois` em `festas.js`. Para trocar uma arte, atualize o campo `arte` e inclua o arquivo correspondente. Rode `node scripts/testar-festas.cjs` antes de publicar.

O painel de avaliações mantém o link do Google. A exibição de notas e comentários pela API exige uma chave do Google Maps configurada e restrita ao domínio.
