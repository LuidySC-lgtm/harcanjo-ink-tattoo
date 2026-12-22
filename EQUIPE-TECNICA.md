# Equipe técnica do site Harcanjo

As responsabilidades abaixo organizam o trabalho dos agentes de programação. A coordenação revisa a integração de cada entrega.

| Responsabilidade | Responsável nesta entrega | Arquivos e diretórios |
| --- | --- | --- |
| Coordenação técnica | Agente Codex `coordenacao` | Revisão da estrutura, dependências e validação conjunta |
| Design | Codex principal | `aparencia-painel.css`, `interacoes-galeria.css` e estilos do site |
| Front-end | Codex principal | `index.html`, `aparencia.js`, `atalhos-sociais.js`, `instagram-status.js` |
| Integração e back-end | Codex principal | `ht-gestao-github/src/`, especialmente `portfolio-routes.js` e `worker.js` no projeto HT Gestão |
| QA | Codex principal | `scripts/testar-interface.cjs` e verificações do GitHub Pages |

O seletor e os links sociais funcionam no site estático. Esta entrega não exige alteração no servidor do HT Gestão.

## Testes da interface

Com Node.js 22 ou superior e Chrome ou Chromium instalado, execute `node scripts/testar-interface.cjs` a partir deste diretório.

Use `HT_BROWSER` para informar outro executável compatível. A variável `HT_CAPTURAS` pode indicar uma pasta para salvar capturas dos testes.

Os testes conferem o cabeçalho durante a rolagem, os limites do painel, as opções de aparência, o modo do sistema, o fechamento e os destinos de contato em três larguras.
