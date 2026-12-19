/* Cole aqui os links públicos dos posts ou Reels de cada categoria. */
const publicacoesProcesso = {
  projeto: [],
  sessao: [],
  cicatrizadas: []
};

(() => {
  const categorias = {
    projeto: { titulo:'Projetos e coberturas', foto:'fotos/obra0.jpg' },
    sessao: { titulo:'Sessões', foto:'fotos/flor.jpg' },
    cicatrizadas: { titulo:'Tatuagens cicatrizadas', foto:null }
  };
  const dialogo = document.querySelector('#processo-dialogo');
  const conteudo = document.querySelector('#processo-conteudo');
  let origem;
  let scriptInstagram;
  function carregarInstagram() {
    if (window.instgrm?.Embeds) { window.instgrm.Embeds.process(); return; }
    if (!scriptInstagram) {
      scriptInstagram = document.createElement('script');
      scriptInstagram.src = 'https://www.instagram.com/embed.js';
      scriptInstagram.async = true;
      document.body.append(scriptInstagram);
    }
  }
  function linkValido(valor) {
    try {
      const url = new URL(valor);
      return ['instagram.com','www.instagram.com'].includes(url.hostname) &&
        url.protocol === 'https:' && /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
        ? 'https://www.instagram.com' + url.pathname : null;
    } catch { return null; }
  }
  document.querySelectorAll('[data-processo]').forEach(botao => {
    botao.addEventListener('click', () => {
      origem = botao;
      const chave = botao.dataset.processo;
      const categoria = categorias[chave];
      document.querySelector('#processo-titulo').textContent = categoria.titulo;
      conteudo.replaceChildren();
      const links = publicacoesProcesso[chave].map(linkValido).filter(Boolean);
      if (links.length) {
        links.forEach(url => {
          const bloco = document.createElement('blockquote');
          bloco.className = 'instagram-media';
          bloco.dataset.instgrmPermalink = url;
          bloco.dataset.instgrmVersion = '14';
          const a = document.createElement('a');
          a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
          a.textContent = 'Abrir publicação no Instagram';
          bloco.append(a); conteudo.append(bloco);
        });
        carregarInstagram();
      } else if (categoria.foto) {
        const img = document.createElement('img');
        img.src = categoria.foto;
        img.alt = 'Foto de referência do estúdio';
        conteudo.append(img);
        const aviso = document.createElement('p');
        aviso.textContent = 'Foto de referência do estúdio.';
        conteudo.append(aviso);
      } else {
        const aviso = document.createElement('p');
        aviso.textContent = 'A galeria de cicatrizadas ainda está sendo preparada.';
        conteudo.append(aviso);
      }
      dialogo.showModal();
    });
  });
  document.querySelector('#processo-fechar').onclick = () => dialogo.close();
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('close', () => { conteudo.replaceChildren(); origem?.focus(); });
})();
