(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const menu=document.querySelector('#menu-sorteio'),banner=document.querySelector('#destaque-sorteio');
  const art=document.querySelector('#arte-sorteio');
  const gift=document.querySelector('#vale-presente-site');
  const giftMenu=document.querySelector('#menu-vale-presente');
  function hide(){menu.hidden=true;banner.hidden=true;art.hidden=true;}
  async function refresh(){
    try{
      const r=await fetch(api+'/api/public-draw',{cache:'no-store'});
      if(!r.ok)throw Error();
      const c=await r.json();
      if(c.appearance)dispatchEvent(new CustomEvent('harcanjo-aparencia',{detail:c.appearance}));
      gift.hidden=giftMenu.hidden=!c.giftPublished;
      if(!c.active){hide();return;}
      document.querySelector('#titulo-sorteio').textContent=c.title;
      document.querySelector('#premio-sorteio').textContent=c.prize+(c.value?' · '+(c.value/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'');
      art.hidden=!c.art;
      if(c.art)art.src=api+'/sorteio-arte?t='+Date.now();
      menu.hidden=false;banner.hidden=false;
    }catch{hide();gift.hidden=giftMenu.hidden=true;}
  }
  refresh();setInterval(refresh,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
