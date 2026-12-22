(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const gallery=document.querySelector('#gallery-published');
  const section=document.querySelector('#portfolio-publicados');
  if(!gallery||!section)return;
  const validId=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  let busy=false,signature='';
  async function sync(){
    if(busy||typeof window.htOpenPortfolioWork!=='function')return;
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
      if(next!==signature){
        gallery.replaceChildren();
        items.forEach(work=>{
          const card=document.createElement('button');card.type='button';card.className='work-card';
          const image=document.createElement('img');image.src=work.image;image.alt=work.title;image.loading='lazy';
          const caption=document.createElement('div');caption.className='card-caption';
          const label=document.createElement('div'),title=document.createElement('strong'),style=document.createElement('small');
          title.textContent=work.title;style.textContent=work.style;label.append(title,style);
          const arrow=document.createElement('b');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
          caption.append(label,arrow);card.append(image,caption);card.onclick=()=>window.htOpenPortfolioWork(work);gallery.append(card);
        });
        section.hidden=!items.length;signature=next;
      }
    }catch{
      // A seleção do estúdio continua disponível se a sincronização falhar.
    }finally{busy=false;}
  }
  sync();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
  setInterval(()=>{if(!document.hidden)sync();},60000);
})();
