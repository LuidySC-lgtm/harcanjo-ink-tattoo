(() => {
  const link = document.querySelector('.stories-flutuante');
  if (!link) return;
  const foto = link.querySelector('.stories-foto'), contador = link.querySelector('.stories-contador');
  const base = 'https://www.instagram.com/stories/harcanjoink_tattoo/';
  const fotoPublica = 'instagram-perfil-publico.jpg';
  function definirFoto(src) {
    if (foto.getAttribute('src') !== src) foto.src = src;
    foto.hidden = false;
  }
  foto.onload = () => link.classList.add('tem-foto');
  foto.onerror = () => {
    link.classList.remove('tem-foto');
    if (foto.getAttribute('src') !== fotoPublica) definirFoto(fotoPublica);
    else foto.hidden = true;
  };
  if (foto.complete && foto.naturalWidth) link.classList.add('tem-foto');
  function limpar() {
    link.href = base;
    link.classList.remove('tem-stories');
    contador.hidden = true;
    link.setAttribute('aria-label', 'Abrir Instagram');
    definirFoto(fotoPublica);
  }
  async function atualizar() {
    try {
      const resposta = await fetch('instagram-status.json?t=' + Date.now(), {cache:'no-store'});
      if (!resposta.ok) throw Error();
      const dados = await resposta.json(), agora = Date.now(), verificado = Date.parse(dados.checkedAt);
      if (!Number.isFinite(verificado) || agora - verificado > 90 * 60000 || verificado > agora + 60000) {
        limpar(); return;
      }
      const stories = (Array.isArray(dados.stories) ? dados.stories : [])
        .filter(s => /^\d+$/.test(String(s.id)) && Date.parse(s.timestamp) <= agora + 60000 &&
          Date.parse(s.timestamp) > agora - 24 * 3600000)
        .sort((a,b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
      link.href = stories.length ? base + stories[0].id + '/' : base;
      link.classList.toggle('tem-stories', stories.length > 0);
      if (/^instagram-perfil\.(jpg|png|webp)$/.test(dados.profilePicture || ''))
        definirFoto(dados.profilePicture + '?v=' + encodeURIComponent(dados.checkedAt));
      else definirFoto(fotoPublica);
      contador.textContent = String(stories.length); contador.hidden = !stories.length;
      link.setAttribute('aria-label', stories.length ? 'Abrir Stories no Instagram, ' + stories.length + ' ativos' : 'Abrir Instagram');
    } catch { limpar(); }
  }
  atualizar();
  setInterval(atualizar, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
})();
