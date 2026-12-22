# Galeria automática do Instagram

O fluxo consulta as 24 publicações recentes de @harcanjoink_tattoo pela API oficial da Meta. Fotos usam a mídia principal e vídeos usam a capa disponível. Cada cartão abre a publicação original. A galeria manual permanece disponível.

## Conexão

Siga a configuração de [Stories](GUIA-STORIES.md) para criar o segredo `INSTAGRAM_ACCESS_TOKEN` no GitHub. A conta deve ser profissional e o token deve ter `instagram_business_basic`. Não compartilhe o token no código, no chat ou em arquivos publicados.

Em Settings → Pages, use GitHub Actions como origem. Em Actions, execute Atualizar Instagram e publicar site. A tarefa é agendada a cada 15 minutos, sujeita aos atrasos do GitHub. Se a Meta revogar o token, renove-o e atualize o segredo.

As capas são copiadas para o artefato publicado, evitando links temporários de mídia. A sincronização exige uma execução bem-sucedida e não é instantânea. Carrosséis mostram a capa da publicação. Se não houver conexão, a galeria manual continua disponível.

O site consulta a aparência e o estado do sorteio no HT Gestão. O modo Sistema acompanha a preferência do dispositivo de cada visitante. Vouchers de aniversário permanecem no sistema e são enviados manualmente pelo estúdio.
