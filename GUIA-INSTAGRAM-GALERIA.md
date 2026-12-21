# Links do Instagram na galeria

O botão “Abrir no Instagram” aparece somente quando há um link associado à foto selecionada. Tocar na foto também abre a publicação.

A publicação do GitHub Pages tenta comparar as fotos com as imagens da conta profissional @harcanjoink_tattoo usando o segredo INSTAGRAM_ACCESS_TOKEN. A comparação visual é aproximada e pode deixar fotos sem associação. O token permanece nos segredos do GitHub.

Para informar ou corrigir um link, edite instagram-fotos-manuais.json. Use o caminho da foto e o link da publicação correspondente, por exemplo:

    {
      "fotos/flor-grande.jpg": "https://www.instagram.com/p/CODIGO_DA_PUBLICACAO/"
    }

Substitua o código pelo link real. Depois salve no GitHub. Os links manuais têm prioridade. Para ocultar um link automático específico, associe o caminho a null.

Sem token válido, a associação automática não funciona. Links manuais continuam disponíveis.