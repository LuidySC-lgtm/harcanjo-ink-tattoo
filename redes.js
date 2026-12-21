(() => {
  const dados = window.HarcanjoVideos || [];
  if (!dados.length) return;
  const grade=document.querySelector('.videos-grade');
  const indicadores=document.querySelector('.video-indicadores');
  const dialogo=document.querySelector('#video-dialogo');
  const player=dialogo.querySelector('.video-player');
  const link=dialogo.querySelector('.video-link');
  const marcaTikTok=()=>document.querySelector('.redes-link.tiktok svg').cloneNode(true);
  const url=id=>'https://www.tiktok.com/@harcanjoink.tattoo/video/'+id;
  const movimento=matchMedia('(prefers-reduced-motion: reduce)');
  let atual=0, origem=null, videoAtual=0, quadro=0, fimRolagem, inicioArrasto=null, arrastou=false;
  const slides=[];
  link.classList.add('social-tiktok');
  link.prepend(marcaTikTok());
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
  function criarSlide(item,indice,copia=false) {
    const cartao=document.createElement('article');
    cartao.className='video-cartao';
    cartao.dataset.indice=indice;
    if(copia) cartao.setAttribute('aria-hidden','true');
    const capa=document.createElement('button');
    capa.type='button'; capa.className='video-capa';
    capa.setAttribute('aria-label','Assistir '+item.titulo);
    const img=document.createElement('img'); img.src=item.capa; img.alt=''; img.loading='lazy'; img.width=540; img.height=960;
    const play=document.createElement('span'); play.className='video-play'; play.setAttribute('aria-hidden','true');
    play.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 4v16l13-8z"/></svg>';
    capa.append(img,play);
    if(item.destaque) {
      const selo=document.createElement('button');
      selo.type='button'; selo.className='video-destaque';
      selo.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7L2.3 9.1l6.7-1z"/></svg><span>Em destaque</span>';
      selo.setAttribute('aria-label','Selecionar vídeo em destaque: '+item.titulo);
      selo.setAttribute('aria-pressed','false');
      if(copia) selo.tabIndex=-1;
      selo.onclick=()=>irPara(indice,true);
      cartao.append(selo);
    }
    capa.onclick=()=>abrir(item,capa);
    const info=document.createElement('div'); info.className='video-info';
    const titulo=document.createElement('h4'); titulo.textContent=item.titulo;
    if(copia) capa.tabIndex=-1;
    info.append(titulo);
    if(Number.isFinite(item.views)) { const views=document.createElement("p"); views.className="video-views"; views.textContent=item.views.toLocaleString("pt-BR")+" visualizações"; info.append(views); }
    cartao.append(capa,info);
    grade.append(cartao); slides.push(cartao);
  }
  criarSlide(dados[dados.length-1],dados.length-1,true);
  dados.forEach((item,i)=>criarSlide(item,i));
  criarSlide(dados[0],0,true);
  const dots=dados.length>10 ? [] : dados.map((item,i)=>{
    const b=document.createElement('button'); b.type='button'; b.className='video-indicador';
    b.setAttribute('aria-label','Selecionar '+item.titulo);
    b.onclick=()=>irPara(i,true); indicadores.append(b); return b;
  });
  function centro(el) {
    const r=el.getBoundingClientRect(), g=grade.getBoundingClientRect();
    return r.left+r.width/2-(g.left+g.width/2);
  }
  function posicionar(el,suave) {
    grade.scrollTo({left:grade.scrollLeft+centro(el),behavior:suave&&!movimento.matches?'smooth':'instant'});
  }
  function irPara(i,suave) { posicionar(slides[i+1],suave); }
  function navegar(direcao) {
    if(atual===0 && direcao<0) { posicionar(slides[0],true); return; }
    if(atual===dados.length-1 && direcao>0) { posicionar(slides[slides.length-1],true); return; }
    irPara(atual+direcao,true);
  }
  function atualizar() {
    quadro=0;
    let menor=Infinity, proximo=slides[1];
    const largura=slides[1].offsetWidth||1;
    const distancias=slides.map(el=>Math.abs(centro(el)));
    slides.forEach((el,i)=>{
      const distancia=distancias[i];
      const perto=Math.max(0,1-distancia/(largura*.95));
      el.style.setProperty('--visibilidade',String(.48+.52*perto));
      el.style.setProperty('--escala',String(movimento.matches?1:.94+.06*perto));
      if(distancia<menor) { menor=distancia; proximo=el; }
    });
    atual=Number(proximo.dataset.indice);
    const posicao=document.querySelector(".video-posicao"); const texto=(atual+1)+" / "+dados.length;
    if(posicao.textContent!==texto) posicao.textContent=texto;
    slides.forEach(el=>{
      el.classList.toggle('is-active',el===proximo);
      el.querySelector('.video-destaque')?.setAttribute('aria-pressed',String(Number(el.dataset.indice)===atual));
    });
    dots.forEach((b,i)=>b.setAttribute('aria-current',String(i===atual)));
  }
  function aoRolar() {
    if(!quadro) quadro=requestAnimationFrame(atualizar);
    clearTimeout(fimRolagem);
    fimRolagem=setTimeout(()=>{
      const primeiro=slides[0], ultimo=slides[slides.length-1];
      if(Math.abs(centro(primeiro))<3) { posicionar(slides[dados.length],false); atualizar(); }
      else if(Math.abs(centro(ultimo))<3) { posicionar(slides[1],false); atualizar(); }
    },180);
  }
  document.querySelector('.video-voltar').onclick=()=>navegar(-1);
  document.querySelector('.video-avancar').onclick=()=>navegar(1);
  grade.addEventListener('scroll',aoRolar,{passive:true});
  grade.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault(); navegar(e.key==='ArrowRight'?1:-1);
    }
  });
  grade.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button===0) { inicioArrasto={x:e.clientX,scroll:grade.scrollLeft,id:e.pointerId}; arrastou=false; }
  });
  grade.addEventListener('pointermove',e=>{
    if(!inicioArrasto) return;
    const delta=e.clientX-inicioArrasto.x;
    if(Math.abs(delta)>6&&!arrastou) { arrastou=true; grade.style.scrollSnapType='none'; grade.setPointerCapture(e.pointerId); }
    if(arrastou) grade.scrollLeft=inicioArrasto.scroll-delta;
  });
  function terminarArrasto() {
    if(!inicioArrasto) return;
    inicioArrasto=null;
    if(arrastou) { grade.style.scrollSnapType=''; irPara(atual,true); }
  }
  grade.addEventListener('pointerup',terminarArrasto);
  grade.addEventListener('pointercancel',terminarArrasto);
  grade.addEventListener('pointerleave',terminarArrasto);
  grade.addEventListener('click',e=>{ if(arrastou) { e.preventDefault(); e.stopPropagation(); arrastou=false; } },true);
  dialogo.querySelector('#video-fechar').onclick=()=>dialogo.close();
  dialogo.querySelector('#player-anterior').onclick=()=>abrir(dados[(videoAtual+dados.length-1)%dados.length]);
  dialogo.querySelector('#player-proximo').onclick=()=>abrir(dados[(videoAtual+1)%dados.length]);
  dialogo.addEventListener('click',e=>{if(e.target===dialogo) dialogo.close();});
  dialogo.addEventListener('close',()=>{player.replaceChildren(); if(origem?.isConnected) origem.focus(); origem=null;});
  requestAnimationFrame(()=>{irPara(0,false); atualizar();});
  window.addEventListener('resize',()=>{irPara(atual,false); atualizar();});
})();
