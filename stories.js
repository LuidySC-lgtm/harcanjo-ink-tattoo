
(() => {
  const lista=document.getElementById('stories-lista'), player=document.getElementById('stories-player');
  if(!lista||!player) return;
  const perfil='https://www.instagram.com/harcanjoink_tattoo/';
  const midia=player.querySelector('.stories-midia'), barras=player.querySelector('.stories-progresso');
  const pausar=player.querySelector('[data-pausar]');
  let itens=[], atual=0, frame=0, inicio=0, decorrido=0, parado=false, duracao=6000, video=null, origem=null, toque=null;
  function bolha(item,indice){
    const b=document.createElement('button'); b.type='button'; b.className='stories-bolha';
    const anel=document.createElement('span'); anel.className='stories-anel';
    const img=document.createElement('img'); img.alt=''; img.src=item.thumbnail||item.url;
    if(item.tipo==='VIDEO'&&!item.thumbnail) img.src='icone-192.png';
    img.onerror=()=>{img.onerror=null;img.src='icone-192.png'};
    const selo=document.createElement('span'); selo.className='stories-selo-icone'; selo.setAttribute('aria-hidden','true');
    selo.append(document.getElementById('stories-icone').content.cloneNode(true));
    const nome=document.createElement('span'); nome.textContent='Story '+(indice+1);
    anel.append(img,selo); b.append(anel,nome);
    b.onclick=()=>{origem=b; mostrar(indice); if(!player.open)player.showModal()};
    return b;
  }
  function atualizar(){
    cancelAnimationFrame(frame);
    if(parado||!player.open) return;
    const tempo=video?video.currentTime*1000:decorrido+performance.now()-inicio;
    const total=video&&Number.isFinite(video.duration)?video.duration*1000:duracao;
    const barra=barras.children[atual]?.firstElementChild;
    if(barra) barra.style.width=Math.min(100,tempo/total*100)+'%';
    if(!video&&tempo>=total){mover(1);return}
    frame=requestAnimationFrame(atualizar);
  }
  function mostrar(i){
    cancelAnimationFrame(frame);
    if(video){video.pause();video=null}
    midia.replaceChildren(); atual=i; decorrido=0; parado=false; duracao=6000; inicio=performance.now();
    pausar.textContent='Ⅱ'; pausar.setAttribute('aria-label','Pausar');
    barras.replaceChildren(...itens.map((_,n)=>{
      const s=document.createElement('span'), b=document.createElement('i');
      b.style.width=n<i?'100%':'0';s.append(b);return s;
    }));
    const item=itens[i];
    if(item.tipo==='VIDEO'){
      video=document.createElement('video');video.src=item.url;video.playsInline=true;video.muted=true;video.autoplay=true;
      video.onended=()=>mover(1);
      video.onerror=()=>{pausarAtual(true);};
      midia.append(video); if(player.open) video.play().catch(()=>pausarAtual(true));
    }else{
      const img=document.createElement('img');img.alt='Publicação do Instagram';img.src=item.url;
      img.onerror=()=>pausarAtual(true);midia.append(img);
    }
    frame=requestAnimationFrame(atualizar);
  }
  function mover(delta){
    const proximo=atual+delta;
    if(proximo>=itens.length){player.close();return}
    if(proximo>=0) mostrar(proximo);
  }
  function pausarAtual(valor){
    parado=valor;pausar.textContent=parado?'▶':'Ⅱ';pausar.setAttribute('aria-label',parado?'Retomar':'Pausar');
    if(parado){decorrido+=performance.now()-inicio;video?.pause();cancelAnimationFrame(frame)}
    else{inicio=performance.now();video?.play().catch(()=>{});frame=requestAnimationFrame(atualizar)}
  }
  pausar.onclick=()=>pausarAtual(!parado);
  player.querySelector('[data-anterior]').onclick=()=>mover(-1);
  player.querySelector('[data-proximo]').onclick=()=>mover(1);
  player.querySelector('[data-fechar]').onclick=()=>player.close();
  player.addEventListener('close',()=>{cancelAnimationFrame(frame);video?.pause();video=null;midia.replaceChildren();origem?.focus()});
  player.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();mover(e.key==='ArrowRight'?1:-1)}
  });
  player.addEventListener('touchstart',e=>{toque=e.changedTouches[0].clientX},{passive:true});
  player.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-toque;if(Math.abs(d)>50)mover(d<0?1:-1)},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(player.open&&document.hidden&&!parado)pausarAtual(true)});
  fetch('stories.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
    const agora=Date.now(), verificado=Date.parse(d?.checkedAt);
    if(!Number.isFinite(verificado)||agora-verificado>90*60*1000||verificado>agora+60000)return;
    itens=(Array.isArray(d.stories)?d.stories:[]).filter(s=>
      /^https:\/\//.test(s.url||'')&&['IMAGE','VIDEO'].includes(s.tipo)&&
      Date.parse(s.timestamp)<=agora+60000&&Date.parse(s.timestamp)>agora-24*3600*1000);
    if(itens.length){
      lista.replaceChildren(...itens.map(bolha));
      document.getElementById('stories-status').textContent='Stories atualizados automaticamente a cada 30 minutos.';
    }
  }).catch(()=>{});
})();
