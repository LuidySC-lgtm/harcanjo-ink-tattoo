(() => {
  const portfolio=document.querySelector('#portfolio');
  if(!portfolio)return;
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const section=document.createElement('section');section.className='portfolio-gestao';section.hidden=true;
  const heading=document.createElement('h3');heading.textContent='Coleções de tatuagens';
  const subtitle=document.createElement('p');subtitle.textContent='Escolha uma coleção para explorar os trabalhos do estúdio.';
  const folders=document.createElement('div');folders.className='portfolio-colecoes';
  const navigation=document.createElement('div');navigation.className='portfolio-colecao-nav';navigation.hidden=true;
  const back=document.createElement('button');back.type='button';back.textContent='Voltar às coleções';
  const current=document.createElement('strong');navigation.append(back,current);
  const filter=document.createElement('select');filter.setAttribute('aria-label','Filtrar por estilo');
  const area=document.createElement('select');area.setAttribute('aria-label','Filtrar por local do corpo');
  const grid=document.createElement('div');grid.className='portfolio-gestao-grid';
  const dialog=document.createElement('dialog');dialog.className='portfolio-gestao-dialog';
  const close=document.createElement('button');close.type='button';close.textContent='Fechar';close.onclick=()=>dialog.close();
  const zoom=document.createElement('button');zoom.type='button';zoom.textContent='Ampliar imagem';zoom.setAttribute('aria-pressed','false');
  const large=document.createElement('img');large.alt='';
  const caption=document.createElement('p');
  const instagram=document.createElement('a');instagram.target='_blank';instagram.rel='noopener noreferrer';instagram.textContent='Ver no Instagram';
  zoom.onclick=()=>{const active=dialog.classList.toggle('zoom-ativo');zoom.setAttribute('aria-pressed',String(active));zoom.textContent=active?'Reduzir imagem':'Ampliar imagem';};
  dialog.addEventListener('close',()=>{dialog.classList.remove('zoom-ativo');zoom.setAttribute('aria-pressed','false');zoom.textContent='Ampliar imagem';});
  dialog.append(close,zoom,large,caption,instagram);section.append(heading,subtitle,folders,navigation,filter,area,grid,dialog);portfolio.append(section);
  const quote=document.createElement('button');quote.type='button';quote.textContent='Solicitar orçamento deste estilo';
  dialog.append(quote);
  let selectedProject=null;
  quote.onclick=()=>{dialog.close();window.harcanjoOrcamentoProjeto?.(selectedProject,document.querySelector('[data-hero-quote]'));};
  let items=[],signature='',collection=null;
  const group=p=>String(p.collection||p.style||'Outros trabalhos').trim()||'Outros trabalhos';
  const key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function groups(){
    const result=new Map();
    for(const p of items){const name=group(p),id=key(name);if(!result.has(id))result.set(id,{id,name,items:[]});result.get(id).items.push(p);}
    return [...result.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  }
  function openCollection(id){collection=id;filter.value='';area.value='';render();navigation.querySelector('button').focus({preventScroll:true});}
  back.onclick=()=>{collection=null;filter.value='';area.value='';render();folders.querySelector('button')?.focus({preventScroll:true});};
  function valid(p){
    if(!p||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.id)||p.image!==api+'/portfolio-image/'+p.id)return false;
    if(p.instagram){try{const u=new URL(p.instagram);if(u.protocol!=='https:'||!['instagram.com','www.instagram.com'].includes(u.hostname)||!/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))return false;}catch{return false;}}
    return typeof p.title==='string';
  }
  function render(){
    const collections=groups();
    if(collection!==null&&!collections.some(c=>c.id===collection))collection=null;
    folders.replaceChildren();folders.hidden=collection!==null;navigation.hidden=collection===null;
    filter.hidden=collection===null;area.hidden=collection===null;grid.hidden=collection===null;
    if(collection===null){
      for(const c of collections){
        const b=document.createElement('button');b.type='button';b.className='portfolio-colecao';
        const img=document.createElement('img');img.src=c.items[0].image;img.alt='';img.loading='lazy';
        const label=document.createElement('span'),name=document.createElement('strong'),count=document.createElement('small');
        name.textContent=c.name;count.textContent=c.items.length+' '+(c.items.length===1?'trabalho':'trabalhos');
        label.append(name,count);b.append(img,label);b.onclick=()=>openCollection(c.id);folders.append(b);
      }
      grid.replaceChildren();return;
    }
    const active=collections.find(c=>c.id===collection);current.textContent=active.name;
    const previous=filter.value;
    filter.replaceChildren(new Option('Todos os estilos',''));
    for(const style of [...new Set(active.items.map(p=>p.style).filter(Boolean))].sort())filter.add(new Option(style,style));
    if([...filter.options].some(o=>o.value===previous))filter.value=previous;
    filter.hidden=filter.options.length<3;
    const previousArea=area.value;
    area.replaceChildren(new Option('Todos os locais',''));
    for(const location of [...new Set(active.items.map(p=>p.bodyArea).filter(Boolean))].sort())area.add(new Option(location,location));
    if([...area.options].some(o=>o.value===previousArea))area.value=previousArea;
    area.hidden=area.options.length<3;
    const selected=filter.value;grid.replaceChildren();
    for(const p of active.items.filter(p=>(!selected||p.style===selected)&&(!area.value||p.bodyArea===area.value))){
      const card=document.createElement('article');card.className='portfolio-gestao-card';
      const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Ampliar '+p.title);
      const img=document.createElement('img');img.src=p.image;img.alt=p.title;img.loading='lazy';button.append(img);
      button.onclick=()=>{selectedProject=p;large.src=p.image;large.alt=p.title;caption.textContent=[p.title,p.style,p.bodyArea,p.description].filter(Boolean).join(' · ');
        instagram.hidden=!p.instagram;if(p.instagram)instagram.href=p.instagram;else instagram.removeAttribute('href');dialog.showModal();};
      const title=document.createElement('strong');title.textContent=p.title;
      const detail=document.createElement('small');detail.textContent=[p.style,p.bodyArea].filter(Boolean).join(' · ');
      card.append(button,title,detail);grid.append(card);
    }
  }
  filter.onchange=render;area.onchange=render;
  async function refresh(){
    try{
      const r=await fetch(api+'/api/public-portfolio',{cache:'no-store'});if(!r.ok)throw Error();
      const data=await r.json(),next=(Array.isArray(data.items)?data.items:[]).filter(valid);
      const nextSignature=JSON.stringify(next);if(nextSignature===signature)return;signature=nextSignature;items=next;
      section.hidden=!items.length;render();
      if(dialog.open)dialog.close();
    }catch{section.hidden=true;if(dialog.open)dialog.close();signature='';}
  }
  refresh();setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
