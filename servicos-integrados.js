(() => {
  const base = 'https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const section = document.querySelector('#servicos');
  const panel = document.querySelector('#servicos-formulario');
  const frame = document.querySelector('#servicos-frame');
  const title = document.querySelector('#servicos-form-titulo');
  const close = document.querySelector('#servicos-fechar');
  const status = document.querySelector('#servicos-status');
  let active = null, previous = null, refreshing = false, lastArt = '';
  const routes = {
    cadastro: '/htgestao/cadastro',
    sorteio: '/sorteio'
  };
  const labels = {
    cadastro: 'Pré-consulta',
    sorteio: 'Participar do sorteio'
  };
  function open(kind, trigger) {
    if (!routes[kind]) return;
    const root = document.documentElement;
    const url = new URL(routes[kind], base);
    url.searchParams.set('embed', 'harcanjo');
    url.searchParams.set('paleta', root.dataset.paleta || 'esmeralda');
    url.searchParams.set('aparencia', root.dataset.aparencia || 'escuro');
    active = kind;
    previous = trigger;
    title.textContent = labels[kind];
    frame.title = labels[kind] + ' · HT Gestão';
    frame.style.height = '720px';
    frame.src = url.href;
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    panel.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    close.focus({preventScroll: true});
  }
  function dismiss() {
    if (previous) previous.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    frame.removeAttribute('src');
    active = null;
    if (previous) previous.focus();
    previous = null;
  }
  section.addEventListener('click', event => {
    const button = event.target.closest('[data-servico]');
    if (!button) return;
    if (previous) previous.setAttribute('aria-expanded', 'false');
    open(button.dataset.servico, button);
  });
  document.querySelector('#menu-sorteio').addEventListener('click', event => {
    const button = document.querySelector('#servico-sorteio');
    if (!button.hidden) { event.preventDefault(); button.click(); }
  });
  close.addEventListener('click', dismiss);
  addEventListener('message', event => {
    if (event.origin !== base || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'harcanjo-embed-height') {
      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 100) frame.style.height = Math.min(12000, Math.max(360, height + 8)) + 'px';
    }
    if (event.data?.type === 'harcanjo-embed-focus' && Number.isFinite(event.data.top)) {
      const top = frame.getBoundingClientRect().top + event.data.top;
      const viewport = window.visualViewport?.height || innerHeight;
      if (top < 90 || top + 60 > viewport) window.scrollBy({top: top - 100, behavior: 'smooth'});
    }
  });
  const draw = document.querySelector('#servico-sorteio');
  const drawTitle = document.querySelector('#servico-sorteio-titulo');
  const drawPrize = document.querySelector('#servico-sorteio-premio');
  const art = document.querySelector('#servico-sorteio-arte');
  const menuDraw = document.querySelector('#menu-sorteio');
  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    try {
      const response = await fetch(base + '/api/public-draw', {cache: 'no-store'});
      if (!response.ok) throw Error();
      const data = await response.json();
      if (data.appearance) dispatchEvent(new CustomEvent('harcanjo-aparencia', {detail:data.appearance}));
      draw.hidden = !data.active;
      menuDraw.hidden = !data.active;
      if (data.active) {
        drawTitle.textContent = data.title || 'Sorteio do estúdio';
        drawPrize.textContent = (data.prize || '') + (data.value ? ' · ' +
          (data.value / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'}) : '');
        art.hidden = !data.art;
        if (data.art && !lastArt) {
          lastArt = String(Date.now());
          art.src = base + '/sorteio-arte?t=' + lastArt;
        }
        if (!data.art) { lastArt = ''; art.removeAttribute('src'); }
      } else { lastArt = ''; art.removeAttribute('src'); }
      if (active === 'sorteio' && !data.active) dismiss();
      status.textContent = '';
    } catch {
      status.textContent = 'Não foi possível atualizar as campanhas agora. Tentaremos novamente.';
    } finally { refreshing = false; }
  }
  refresh();
  setInterval(refresh, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  function syncAppearance() {
    if (!active) return;
    const root = document.documentElement;
    frame.contentWindow?.postMessage({type:'harcanjo-embed-theme',
      palette:root.dataset.paleta || 'esmeralda',appearance:root.dataset.aparencia || 'escuro'}, base);
  }
  frame.addEventListener('load', syncAppearance);
  new MutationObserver(syncAppearance).observe(document.documentElement,
    {attributes:true,attributeFilter:['data-paleta','data-aparencia']});
})();
