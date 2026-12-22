(() => {
  const portfolio=document.querySelector('#portfolio');
  if(!portfolio)return;
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const section=document.createElement('section');section.className='portfolio-gestao';section.hidden=true;
  const heading=document.createElement('h3');heading.textContent='Tatuagens selecionadas';
  const subtitle=document.createElement('p');subtitle.textContent='Trabalhos do estúdio, selecionados para o portfólio.';
  const filter=document.createElement('select');filter.setAttribute('aria-label','Filtrar por estilo');
  const grid=document.createElement('div');grid.className='portfolio-gestao-grid';
  const dialog=document.createElement('dialog');dialog.className='portfolio-gestao-dialog';
  const close=document.createElement('button');close.type='button';close.textContent='Fechar';close.onclick=()=>dialog.close();
  const large=document.createElement('img');large.alt='';
  const caption=document.createElement('p');
  const instagram=document.createElement('a');instagram.target='_blank';instagram.rel='noopener noreferrer';instagram.textContent='Ver no Instagram';
  dialog.append(close,large,caption,instagram);section.append(heading,subtitle,filter,grid,dialog);portfolio.append(section);
  let items=[],signature='';
  function valid(p){
    if(!p||!/^\w{8}-[\w-]{27}$/.test(p.id)||p.image!==api+'/portfolio-image/'+p.id)return false;
    if(p.instagram){try{const u=new URL(p.instagram);if(u.protocol!=='https:'||!['instagram.com','www.instagram.com'].includes(u.hostname)||!/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))return false;}catch{return false;}}
    return typeof p.title==='string';
  }
  function render(){
    const selected=filter.value;grid.replaceChildren();
    for(const p of items.filter(p=>!selected||p.style===selected)){
      const card=document.createElement('article');card.className='portfolio-gestao-card';
      const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Ampliar '+p.title);
      const img=document.createElement('img');img.src=p.image;img.alt=p.title;img.loading='lazy';button.append(img);
      button.onclick=()=>{large.src=p.image;large.alt=p.title;caption.textContent=[p.title,p.style,p.bodyArea,p.description].filter(Boolean).join(' · ');
        instagram.hidden=!p.instagram;if(p.instagram)instagram.href=p.instagram;else instagram.removeAttribute('href');dialog.showModal();};
      const title=document.createElement('strong');title.textContent=p.title;
      const detail=document.createElement('small');detail.textContent=[p.style,p.bodyArea].filter(Boolean).join(' · ');
      card.append(button,title,detail);grid.append(card);
    }
  }
  filter.onchange=render;
  async function refresh(){
    try{
      const r=await fetch(api+'/api/public-portfolio',{cache:'no-store'});if(!r.ok)throw Error();
      const data=await r.json(),next=(Array.isArray(data.items)?data.items:[]).filter(valid);
      const nextSignature=JSON.stringify(next);if(nextSignature===signature)return;signature=nextSignature;items=next;
      const selected=filter.value;filter.replaceChildren(new Option('Todos os estilos',''));
      for(const style of [...new Set(items.map(p=>p.style).filter(Boolean))].sort())filter.add(new Option(style,style));
      if([...filter.options].some(o=>o.value===selected))filter.value=selected;
      filter.hidden=filter.options.length<3;section.hidden=!items.length;render();
      if(dialog.open)dialog.close();
    }catch{section.hidden=true;if(dialog.open)dialog.close();signature='';}
  }
  refresh();setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
