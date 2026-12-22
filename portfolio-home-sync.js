(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const gallery=document.querySelector('#gallery');
  if(!gallery)return;
  const status=document.createElement('p');
  status.className='portfolio-sync-status';status.setAttribute('role','status');
  gallery.before(status);
  const validId=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  let busy=false,signature='';
  async function sync(){
    if(busy||typeof window.htSetPortfolioWorks!=='function')return;
    busy=true;
    try{
      const response=await fetch(api+'/api/public-portfolio',{cache:'no-store',signal:AbortSignal.timeout(12000)});
      if(!response.ok)throw Error('API indisponível');
      const data=await response.json();
      if(!Array.isArray(data.items))throw Error('Resposta inválida');
      const items=data.items.filter(p=>p&&validId.test(p.id)&&p.image===api+'/portfolio-image/'+p.id&&typeof p.title==='string')
        .map(p=>({id:p.id,title:p.title,style:p.style||'Outros',collection:p.collection,bodyArea:p.bodyArea,
          description:p.description,image:p.image,instagram:p.instagram||''}));
      const next=JSON.stringify(items);
      if(next!==signature){window.htSetPortfolioWorks(items);signature=next;}
      status.textContent=items.length?'':'Nenhum trabalho publicado no momento.';
    }catch{
      status.textContent='Não foi possível atualizar o portfólio agora.';
    }finally{busy=false;}
  }
  sync();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
})();
