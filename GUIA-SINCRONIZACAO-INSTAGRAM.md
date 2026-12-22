# Galeria automática do Instagram

## Portfólio selecionado no HT Gestão

O site também mostra **Tatuagens selecionadas** com fotos publicadas manualmente no menu **Portfólio** do HT Gestão. É possível filtrar por estilo, ampliar fotos e abrir o link opcional da publicação no Instagram. A lista atualiza a cada minuto. Desmarque **Publicar no site** no HT Gestão para retirar uma foto. A publicação exige confirmação de autorização.

O campo **Coleção no site** reúne trabalhos em cartões com capa e quantidade. Sem esse campo, o site usa o estilo informado. A capa é a primeira foto da coleção na lista publicada. Abra uma coleção para ver e ampliar suas fotos.

Essa área funciona sem token do Instagram. A sincronização automática das publicações abaixo exige a conexão com a Meta.

O fluxo consulta as 24 publicações recentes de @harcanjoink_tattoo pela API oficial da Meta. Fotos usam a mídia principal e vídeos usam a capa disponível. Cada cartão abre a publicação original. A galeria manual permanece disponível.

## Conexão

Siga a configuração de [Stories](GUIA-STORIES.md) para criar o segredo `INSTAGRAM_ACCESS_TOKEN` no GitHub. A conta deve ser profissional e o token deve ter `instagram_business_basic`. Não compartilhe o token no código, no chat ou em arquivos publicados.

Em Settings → Pages, use GitHub Actions como origem. Em Actions, execute Atualizar Instagram e publicar site. A tarefa é agendada a cada 15 minutos, sujeita aos atrasos do GitHub. Se a Meta revogar o token, renove-o e atualize o segredo.

No repositório, o caminho do segredo é **Settings → Secrets and variables → Actions → New repository secret**. Nomeie-o `INSTAGRAM_ACCESS_TOKEN` e cole o token somente no campo Secret. Não o envie pelo chat ou em commits.

As capas são copiadas para o artefato publicado, evitando links temporários de mídia. A sincronização exige uma execução bem-sucedida e não é instantânea. Carrosséis mostram a capa da publicação. Se não houver conexão, a galeria manual continua disponível.

O site consulta a aparência e o estado do sorteio no HT Gestão. O modo Sistema acompanha a preferência do dispositivo de cada visitante. Vouchers de aniversário permanecem no sistema e são enviados manualmente pelo estúdio.
