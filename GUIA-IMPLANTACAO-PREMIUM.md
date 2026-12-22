# Implantação do visual premium

## Preservação

O site público usa `index.html` como entrada e arquivos relativos à pasta do GitHub Pages. A prévia em `harcanjo-sites-publicacao` deve ser comparada com a versão pública antes da substituição. Manter os recursos existentes junto da nova entrada.

Na página inicial, **Portfólio selecionado** usa a seleção editorial em `app.js` e as imagens de `assets/`. A seção **Trabalhos publicados** é sincronizada com o HT Gestão e respeita a opção Publicar no site. Editar ou retirar uma foto da seleção editorial exige alterar a lista local do site.

## Conferência funcional

- Aparência e paletas em `aparencia.js`, `aparencia-painel.css` e folhas de cores. Preservar armazenamento local, modo Sistema e sincronização com HT Gestão.
- Galeria local, coleções publicadas, filtros e zoom em `portfolio-gestao.js`, `galeria-instagram.js` e `site-destaques.js`.
- Pré-consulta e sorteio em `servicos-integrados.js` e `orcamento-guiado.js`. Manter IDs usados pelos scripts, origem do iframe e validação de mensagens.
- Redes em `atalhos-sociais.js`, `instagram-status.js` e `redes.js`. Conferir Direct, perfil e WhatsApp.
- Avaliações, artes sazonais, localização e cuidados usam `avaliacoes.js`, `festas.js` e seções do HTML atual.
- Publicação de imagens depende das rotas públicas do HT Gestão. Manter consentimento e filtros de publicação.

## Validação

1. Conferir recursos relativos em `/harcanjo-ink-tattoo/` e evitar caminhos iniciados por barra.
2. Testar 390, 768 e 1440 pixels, rolagem com cabeçalho fixo e controles por teclado.
3. Testar cadastro existente e novo, falha de rede, links de contato, galeria e sorteio ativo/inativo.
4. Verificar o resultado do GitHub Actions e abrir a página publicada em janela privada.
5. Em caso de regressão, reverter o commit da implantação e republicar pelo fluxo existente.
