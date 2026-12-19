(() => {
  const dados = [
    { id:'7536737204677266693', titulo:'Trash Polka · uma história na pele', capa:'fotos/tiktok-trash-polka.jpg', views:'8.697' },
    { id:'7508605736151190840', titulo:'Flor de lótus na costela', capa:'fotos/tiktok-lotus.jpg', views:'4.408' },
    { id:'7512092150708899077', titulo:'Resumo dos trabalhos de maio', capa:'fotos/tiktok-maio.jpg', views:'1.174' }
  ];
  const grade=document.querySelector('.videos-grade');
  const dialogo=document.querySelector('#video-dialogo');
  const player=dialogo.querySelector('.video-player');
  const link=dialogo.querySelector('.video-link');
  const pagina=document.querySelector('.video-pagina');
  const url=id=>'https://www.tiktok.com/@harcanjoink.tattoo/video/'+id;
  let atual=0, origem=null, videoAtual=0;
  function abrir(item,botao) {
    if(botao) origem=botao;
    videoAtual=dados.findIndex(d=>d.id===item.id);
    dialogo.querySelector('#video-dialogo-titulo').textContent=item.titulo;
    link.href=url(item.id);
    const iframe=document.createElement('iframe');
    iframe.title=item.titulo+' no TikTok';
    iframe.src='https://www.tiktok.com/player/v1/'+item.id+'?autoplay=1&muted=0';
    iframe.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
    iframe.allowFullscreen=true;
    player.replaceChildren(iframe);
    if(!dialogo.open) dialogo.showModal();
  }
  function render(animar) {
    grade.replaceChildren();
    dados.forEach((_,i)=>{
      const item=dados[(atual+i)%dados.length];
      const cartao=document.createElement('article');
      cartao.className='video-cartao'+(animar?' entrando':'');
      const capa=document.createElement('a');
      capa.className='video-capa'; capa.href=url(item.id); capa.target='_blank'; capa.rel='noopener noreferrer';
      capa.setAttribute('aria-label','Abrir '+item.titulo+' no TikTok');
      const img=document.createElement('img'); img.src=item.capa; img.alt=''; img.loading='lazy'; img.width=540; img.height=960;
      const selo=document.createElement('span'); selo.className='video-selo'; selo.textContent='▶ TikTok';
      capa.append(img,selo);
      const info=document.createElement('div'); info.className='video-info';
      const titulo=document.createElement('h4'); titulo.textContent=item.titulo;
      const acoes=document.createElement('div'); acoes.className='video-acoes';
      const assistir=document.createElement('button'); assistir.type='button'; assistir.className='video-acao'; assistir.textContent='▶ Assistir aqui';
      assistir.onclick=()=>abrir(item,assistir);
      const externo=document.createElement('a'); externo.className='video-acao'; externo.href=url(item.id); externo.target='_blank'; externo.rel='noopener noreferrer'; externo.textContent='TikTok ↗';
      acoes.append(assistir,externo); info.append(titulo,acoes); cartao.append(capa,info); grade.append(cartao);
    });
    pagina.textContent=String(atual+1).padStart(2,'0')+' / '+String(dados.length).padStart(2,'0');
  }
  function mover(direcao) { atual=(atual+direcao+dados.length)%dados.length; render(true); }
  document.querySelector('#video-anterior').onclick=()=>mover(-1);
  document.querySelector('#video-proximo').onclick=()=>mover(1);
  dialogo.querySelector('#video-fechar').onclick=()=>dialogo.close();
  dialogo.querySelector('#player-anterior').onclick=()=>abrir(dados[(videoAtual+dados.length-1)%dados.length]);
  dialogo.querySelector('#player-proximo').onclick=()=>abrir(dados[(videoAtual+1)%dados.length]);
  dialogo.addEventListener('click',e=>{if(e.target===dialogo) dialogo.close()});
  dialogo.addEventListener('close',()=>{player.replaceChildren(); if(origem?.isConnected) origem.focus(); origem=null;});
  render(false);
})();
