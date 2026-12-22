(() => {
  const portfolio = document.querySelector('#portfolio');
  if (!portfolio) return;
  const section = document.createElement('section');
  section.className = 'instagram-publicacoes';
  section.hidden = true;
  section.setAttribute('aria-labelledby', 'instagram-publicacoes-titulo');
  const title = document.createElement('h3');
  title.id = 'instagram-publicacoes-titulo';
  title.textContent = 'Do Instagram';
  const description = document.createElement('p');
  description.textContent = 'Publicações recentes do estúdio. Toque para ver no Instagram.';
  const grid = document.createElement('div');
  grid.className = 'instagram-publicacoes-grade';
  section.append(title, description, grid);
  portfolio.append(section);
  function valid(item) {
    if (!item || !/^\d+$/.test(String(item.id)) ||
        !new RegExp('^instagram-media/' + item.id + '\\.(jpg|png|webp)$').test(item.arquivo)) return false;
    try {
      const url = new URL(item.link);
      return url.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(url.hostname) &&
        /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    } catch { return false; }
  }
  fetch('instagram-publicacoes.json', {cache:'no-cache'}).then(r => r.ok ? r.json() : null).then(data => {
    const posts = (Array.isArray(data?.publicacoes) ? data.publicacoes : []).filter(valid).slice(0, 24);
    if (!posts.length) return;
    for (const [index, post] of posts.entries()) {
      const link = document.createElement('a');
      link.className = 'instagram-publicacao';
      link.href = post.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Ver publicação ' + (index + 1) + ' no Instagram');
      const image = document.createElement('img');
      image.src = post.arquivo;
      image.alt = post.legenda || 'Tatuagem do estúdio';
      image.loading = 'lazy';
      image.addEventListener('error', () => { link.remove(); if (!grid.children.length) section.hidden = true; });
      const label = document.createElement('span');
      label.textContent = post.tipo === 'VIDEO' ? 'Ver vídeo ↗' : 'Ver no Instagram ↗';
      link.append(image, label);
      grid.append(link);
    }
    section.hidden = false;
  }).catch(() => {});
})();
