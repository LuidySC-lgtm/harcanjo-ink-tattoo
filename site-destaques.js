(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const section=document.querySelector('#destaques-gestao');
  if(!section)return;
  const grid=section.querySelector('.destaques-grade'),dialog=section.querySelector('dialog');
  const image=dialog.querySelector('img'),caption=dialog.querySelector('p');
  dialog.querySelector('button').onclick=()=>dialog.close();
  document.querySelector('[data-hero-quote]')?.addEventListener('click',()=>{
    document.querySelector('[data-servico="cadastro"]')?.click();
  });
  let signature='';
  async function refresh(){
    try{
      const response=await fetch(api+'/api/public-portfolio',{cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      const items=(Array.isArray(data.items)?data.items:[]).filter(p=>
        p.featured===true && typeof p.title==='string' && /^[0-9a-f-]{36}$/i.test(p.id) &&
        p.image===api+'/portfolio-image/'+p.id).slice(0,6);
      const next=JSON.stringify(items);
      if(next===signature)return;
      signature=next;grid.replaceChildren();section.hidden=!items.length;
      for(const p of items){
        const card=document.createElement('button');card.type='button';card.className='destaque-card';
        card.setAttribute('aria-label','Ampliar '+p.title);
        const img=document.createElement('img');img.src=p.image;img.alt='';img.loading='lazy';img.decoding='async';
        const label=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small');
        title.textContent=p.title;detail.textContent=[p.style,p.bodyArea].filter(Boolean).join(' · ');
        label.append(title,detail);card.append(img,label);
        card.onclick=()=>{image.src=p.image;image.alt=p.title;caption.textContent=[p.title,p.style,p.bodyArea].filter(Boolean).join(' · ');dialog.showModal();};
        grid.append(card);
      }
    }catch{section.hidden=true;signature='';}
  }
  refresh();setInterval(refresh,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
