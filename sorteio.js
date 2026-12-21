(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const menu=document.querySelector('#menu-sorteio'),banner=document.querySelector('#destaque-sorteio');
  const art=document.querySelector('#arte-sorteio');
  const gift=document.querySelector('#vale-presente-site');
  const giftMenu=document.querySelector('#menu-vale-presente');
  const root=document.documentElement;
  const forms=[...document.querySelectorAll('.formulario-integrado iframe')];
  function theme(){
    return {type:'harcanjo-embed-theme',appearance:root.dataset.aparencia||'escuro',palette:root.dataset.paleta||'esmeralda'};
  }
  function sync(){forms.forEach(frame=>frame.contentWindow?.postMessage(theme(),api));}
  function openForm(){
    const section=document.querySelector(location.hash==='#participar-sorteio'?'#participar-sorteio':
      location.hash==='#cadastro-cliente'?'#cadastro-cliente':':not(*)');
    if(!section||section.id==='participar-sorteio'&&menu.hidden)return;
    const frame=section.querySelector('iframe');
    section.hidden=false;
    if(!frame.src){
      const url=new URL(frame.dataset.form==='sorteio'?'/sorteio':'/htgestao/cadastro',api);
      const t=theme();
      url.search=new URLSearchParams({embed:'harcanjo',aparencia:t.appearance,paleta:t.palette});
      frame.src=url.href;
    }else sync();
    section.scrollIntoView({behavior:'smooth',block:'start'});
  }
  forms.forEach(frame=>frame.addEventListener('load',sync));
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-aparencia','data-paleta']});
  addEventListener('hashchange',openForm);
  addEventListener('message',event=>{
    if(event.origin!==api)return;
    const frame=forms.find(f=>f.contentWindow===event.source);
    if(!frame)return;
    if(event.data?.type==='harcanjo-embed-height'&&Number.isFinite(event.data.height)){
      frame.style.height=Math.max(180,Math.min(12000,event.data.height))+'px';
    }
    if(event.data?.type==='harcanjo-embed-focus'&&Number.isFinite(event.data.top)){
      const rect=frame.getBoundingClientRect(),top=rect.top+event.data.top;
      const viewport=window.visualViewport?.height||innerHeight;
      if(top<70||top+60>viewport)window.scrollBy({top:top-90,behavior:'smooth'});
    }
  });
  function hide(){menu.hidden=true;banner.hidden=true;art.hidden=true;document.querySelector('#participar-sorteio').hidden=true;}
  async function refresh(){
    try{
      const r=await fetch(api+'/api/public-draw',{cache:'no-store'});
      if(!r.ok)throw Error();
      const c=await r.json();
      gift.hidden=giftMenu.hidden=!c.giftPublished;
      if(!c.active){hide();return;}
      document.querySelector('#titulo-sorteio').textContent=c.title;
      document.querySelector('#premio-sorteio').textContent=c.prize+(c.value?' · '+(c.value/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'');
      art.hidden=!c.art;
      if(c.art)art.src=api+'/sorteio-arte?t='+Date.now();
      menu.hidden=false;banner.hidden=false;
      if(location.hash==='#participar-sorteio'&&document.querySelector('#participar-sorteio').hidden)openForm();
    }catch{hide();gift.hidden=giftMenu.hidden=true;}
  }
  openForm();refresh();setInterval(refresh,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
