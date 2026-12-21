(() => {
  const galeria = document.querySelector('#portfolio');
  if (!galeria) return;
  const palco = galeria.querySelector('.palco');
  const foto = palco.querySelector('img');
  const miniaturas = [...galeria.querySelectorAll('.mini button')];
  const icone = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
  const acao = document.createElement('a');
  acao.className = 'galeria-instagram-link redes-link instagram';
  acao.target = '_blank'; acao.rel = 'noopener noreferrer'; acao.hidden = true;
  acao.innerHTML = icone + '<span>Abrir no Instagram</span>';
  galeria.querySelector('.mini').before(acao);

  const dialogo = document.createElement('dialog');
  dialogo.id = 'foto-dialogo';
  dialogo.setAttribute('aria-labelledby', 'foto-dialogo-titulo');
  dialogo.innerHTML = `
    <div class="foto-dialogo-topo"><strong id="foto-dialogo-titulo"></strong>
      <button type="button" class="controle-tema" id="foto-fechar" aria-label="Fechar foto">×</button></div>
    <div class="foto-dialogo-area"><img id="foto-dialogo-imagem" alt=""></div>
    <div class="foto-dialogo-acoes">
      <button type="button" class="controle-tema" id="foto-anterior">‹ Anterior</button>
      <button type="button" class="controle-tema" id="foto-proxima">Próxima ›</button>
      <button type="button" class="controle-tema" id="foto-original" aria-pressed="false">Tamanho original</button>
      <a class="foto-instagram-link redes-link instagram" target="_blank" rel="noopener noreferrer" hidden>${icone}<span>Abrir no Instagram</span></a>
    </div>
    <p class="foto-dialogo-posicao" aria-live="polite"></p>`;
  document.body.append(dialogo);
  const imagem = dialogo.querySelector('#foto-dialogo-imagem');
  const area = dialogo.querySelector('.foto-dialogo-area');
  const titulo = dialogo.querySelector('#foto-dialogo-titulo');
  const original = dialogo.querySelector('#foto-original');
  const instagram = dialogo.querySelector('.foto-instagram-link');
  let links = {}, atual = 0, inicioX = null, arrastou = false;

  function caminho(src) {
    const url = new URL(src, location.href);
    return url.origin === location.origin ? decodeURIComponent(url.pathname).split('/').slice(-2).join('/') : '';
  }
  function valido(valor) {
    try {
      const url = new URL(valor);
      return url.protocol === 'https:' && ['instagram.com','www.instagram.com'].includes(url.hostname) &&
        /^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    } catch { return false; }
  }
  function atualizarLink() {
    const link = links[caminho(foto.src)];
    for (const botao of [acao, instagram]) {
      botao.hidden = !valido(link);
      if (!botao.hidden) {
        botao.href = link;
        botao.setAttribute('aria-label', 'Abrir no Instagram: ' + foto.alt);
      } else {
        botao.removeAttribute('href'); botao.removeAttribute('aria-label');
      }
    }
  }
  function mostrar(indice) {
    atual = (indice + miniaturas.length) % miniaturas.length;
    miniaturas[atual].click();
    const nome = miniaturas[atual].getAttribute('aria-label').replace(/^Ver /, '');
    titulo.textContent = nome;
    imagem.src = foto.src; imagem.alt = nome;
    area.classList.remove('original');
    original.setAttribute('aria-pressed', 'false'); original.textContent = 'Tamanho original';
    area.scrollTo(0, 0);
    dialogo.querySelector('.foto-dialogo-posicao').textContent = (atual + 1) + ' / ' + miniaturas.length;
    atualizarLink();
  }
  function abrir() {
    const selecionada = miniaturas.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    mostrar(selecionada < 0 ? 0 : selecionada);
    dialogo.showModal();
    dialogo.querySelector('#foto-fechar').focus();
  }
  palco.addEventListener('pointerdown', e => { inicioX = e.clientX; arrastou = false; });
  palco.addEventListener('pointerup', e => {
    arrastou = inicioX !== null && Math.abs(e.clientX - inicioX) > 40;
    inicioX = null;
  });
  palco.addEventListener('click', e => {
    if (!e.target.closest('button') && !arrastou) abrir();
    arrastou = false;
  });
  foto.tabIndex = 0;
  foto.setAttribute('role', 'button');
  foto.setAttribute('aria-label', 'Ampliar foto selecionada');
  foto.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); }
  });
  dialogo.querySelector('#foto-fechar').onclick = () => dialogo.close();
  dialogo.querySelector('#foto-anterior').onclick = () => mostrar(atual - 1);
  dialogo.querySelector('#foto-proxima').onclick = () => mostrar(atual + 1);
  original.onclick = () => {
    const ativo = area.classList.toggle('original');
    original.setAttribute('aria-pressed', String(ativo));
    original.textContent = ativo ? 'Ajustar à tela' : 'Tamanho original';
    area.scrollTo(0, 0);
  };
  dialogo.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); mostrar(atual + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('close', () => foto.focus({preventScroll:true}));
  new MutationObserver(atualizarLink).observe(foto, {attributes:true, attributeFilter:['src','alt']});
  Promise.all(['instagram-fotos.json','instagram-fotos-manuais.json'].map(nome =>
    fetch(new URL(nome, document.baseURI), {cache:'no-cache'})
      .then(r => r.ok ? r.json() : {}).catch(() => ({}))))
    .then(([automaticos, manuais]) => { links = {...automaticos, ...manuais}; atualizarLink(); });
  atualizarLink();
})();
