# Foto e Stories do Instagram

O atalho flutuante mostra a foto do perfil profissional e a quantidade de Stories ativos quando a integração está conectada. Ao tocar, abre o link do Story mais recente no Instagram. A abertura no aplicativo depende do iPhone, do navegador e do Instagram.

## Configurar uma vez

1. Entre em https://developers.facebook.com/apps/ e crie um aplicativo Business. Adicione Instagram e configure a API com login do Instagram para a conta profissional @harcanjoink_tattoo.
2. No painel de configuração do Instagram, conecte a conta e use Generate token com a permissão instagram_business_basic. Se solicitado, aceite o convite de testador no Instagram. O guia oficial está em https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started .
3. No GitHub, abra https://github.com/LuidySC-lgtm/harcanjo-ink-tattoo/settings/pages e selecione GitHub Actions em Build and deployment → Source.
4. Em Settings → Secrets and variables → Actions → New repository secret, crie INSTAGRAM_ACCESS_TOKEN com o token da Meta. Guarde o token em segredo e nunca o envie pelo chat ou o coloque no código.
5. Em Actions, abra Atualizar Instagram e publicar site e execute Run workflow na branch main. Confira se a publicação terminou com sucesso.

## Atualização e manutenção

O GitHub Actions consulta a Meta a cada 15 minutos, sujeito a atrasos do agendador. A foto e os IDs e horários dos Stories ficam públicos no site. O token permanece no segredo do GitHub.

O token pode expirar ou ser revogado. Renove antes do vencimento e atualize o segredo. Se a consulta falhar, verifique a execução em Actions e as permissões da conta. A versão da API pode ser alterada pela variável de repositório INSTAGRAM_API_VERSION, por exemplo v27.0.

Sem conexão ou com dados antigos por mais de 90 minutos, o site usa o ícone do Instagram e o link geral dos Stories, sem contador. O Instagram pode abrir o perfil nesse caso. Stories expiram normalmente após 24 horas.

O link específico do Story usa o ID retornado pela API. A abertura direta no iPhone precisa ser confirmada no aparelho após a conexão.