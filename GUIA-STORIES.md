# Conectar os Stories do Instagram

A área do site usa a API oficial do Instagram com login do Instagram. O GitHub Actions consulta os Stories e publica o resultado no GitHub Pages a cada 30 minutos, sujeito aos atrasos do agendador. O token fica em um segredo do repositório. Os links de mídia retornados pela Meta ficam públicos no site enquanto disponíveis. O site oculta resultados antigos após 90 minutos sem atualização e Stories com mais de 24 horas.

## 1. Preparar a conta e o aplicativo

1. No Instagram, confira em Configurações se @harcanjoink_tattoo é uma conta profissional, de empresa ou criador.
2. Entre em https://developers.facebook.com/ com sua conta e conclua o cadastro de desenvolvedor.
3. Abra https://developers.facebook.com/apps/ e crie um aplicativo do tipo Business (Empresa). Adicione o produto Instagram e escolha a configuração de API com login do Instagram. Essa modalidade dispensa uma Página do Facebook vinculada.
4. No painel Instagram, procure “API setup with Instagram business login” e conecte a conta profissional. Se solicitado, adicione a conta como testadora do aplicativo e aceite o convite no Instagram. Use a opção “Generate token” ao lado da conta.
5. A permissão de leitura necessária é instagram_business_basic. Para uso com sua própria conta em função de administrador/testador, comece com acesso padrão. Contas de terceiros podem exigir acesso avançado e revisão da Meta. O token gerado no painel costuma valer 60 dias. Guarde-o em local seguro.

## 2. Configurar o GitHub

1. No repositório LuidySC-lgtm/harcanjo-ink-tattoo, abra Settings → Pages → Build and deployment → Source e selecione GitHub Actions.
2. Abra Settings → Secrets and variables → Actions → New repository secret. Nomeie INSTAGRAM_ACCESS_TOKEN e cole o token gerado pela Meta no campo Secret. Salve. Nunca coloque o token no código, em um arquivo público ou no chat.
3. Em Actions, abra “Publicar site com Stories” e clique em Run workflow na branch main. Aguarde as etapas build e deploy. O site continua no mesmo endereço.
4. Abra o site e confira as bolhas acima da galeria. Publique um Story na conta profissional para testar. Se não houver Stories ativos, aparece o acesso ao perfil.
5. Se a consulta falhar, confira a conta, a permissão, a versão da API e a validade do token no painel Meta. Uma versão diferente pode ser definida em Settings → Secrets and variables → Actions → Variables, com o nome INSTAGRAM_API_VERSION e valor no formato v27.0.

## Manutenção

O token pode expirar ou ser revogado. Renove-o antes de vencer e atualize o segredo do GitHub. A Meta documenta a renovação de tokens de longa duração no guia Business Login. O fluxo atual usa um segredo estático e não grava automaticamente um token renovado. Se o fluxo falhar, consulte Actions sem compartilhar o token. Uma mídia com áudio licenciado pode não ter media_url disponível. Ela será omitida. A atualização não é instantânea e o GitHub pode atrasar tarefas agendadas. O histórico de Stories não é arquivado pelo site.

## Documentação da Meta

- https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app
- https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started
- https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login
- https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/stories

## Segurança e próximos passos

O site mostra uma bolha por Story disponível. Sem conexão ou sem Stories ativos, a bolha abre o perfil do Instagram. O texto de atualização aparece quando a consulta retorna Stories ativos.

Faça a geração do token na Meta e o cadastro do segredo diretamente no GitHub. Não envie o token, senha, código de autenticação ou capturas que mostrem esses dados pelo chat. Depois de salvar o segredo e executar o workflow, você pode compartilhar apenas o resultado ou o link da execução para conferirmos a conexão.