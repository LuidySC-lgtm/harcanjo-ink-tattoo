(() => {
  const galeria = document.querySelector('#portfolio');
  if (!galeria) return;
  const palco = galeria.querySelector('.palco');
  const foto = palco.querySelector('img');
  const miniaturas = [...galeria.querySelectorAll('.mini button')];
  const acao = document.createElement('a');
  acao.className = 'galeria-instagram-link redes-link instagram';
  acao.target = '_blank';
  acao.rel = 'noopener noreferrer';
  acao.hidden = true;
  acao.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg><span>Abrir no Instagram</span>';
  galeria.querySelector('.mini').before(acao);
  let links = {};
  function caminho(src) {
    const url = new URL(src, location.href);
    if (url.origin !== location.origin) return '';
    return decodeURIComponent(url.pathname).split('/').slice(-2).join('/');
  }
  function valido(valor) {
    try {
      const url = new URL(valor);
      return url.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(url.hostname) &&
        /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    } catch { return false; }
  }
  function atualizar() {
    const src = caminho(foto.src);
    const link = links[src];
    if (valido(link)) {
      acao.href = link;
      acao.hidden = false;
      palco.classList.add('tem-instagram');
      acao.setAttribute('aria-label', 'Abrir no Instagram: ' + foto.alt);
    } else {
      acao.hidden = true;
      palco.classList.remove('tem-instagram');
      acao.removeAttribute('href');
      acao.removeAttribute('aria-label');
    }
  }
  let inicioX = null, arrastou = false;
  palco.addEventListener('pointerdown', e => { inicioX = e.clientX; arrastou = false; });
  palco.addEventListener('pointerup', e => {
    arrastou = inicioX !== null && Math.abs(e.clientX - inicioX) > 40;
    inicioX = null;
  });
  palco.addEventListener('click', e => {
    if (e.target.closest('button') || arrastou || acao.hidden) return;
    acao.click();
  });
  new MutationObserver(atualizar).observe(foto, {attributes:true, attributeFilter:['src','alt']});
  foto.addEventListener('load', atualizar);
  Promise.all(['instagram-fotos.json','instagram-fotos-manuais.json'].map(nome =>
    fetch(new URL(nome, document.baseURI), {cache:'no-cache'})
      .then(r => r.ok ? r.json() : {}).catch(() => ({}))))
    .then(([automaticos, manuais]) => { links = {...automaticos, ...manuais}; atualizar(); });
  atualizar();
})();
