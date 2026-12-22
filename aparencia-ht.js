(() => {
  const root=document.documentElement;
  const modes={light:'claro',dark:'escuro',system:'sistema'};
  const palettes={emerald:'esmeralda',gold:'dourado',jade:'jade'};
  const reverse=Object.fromEntries(Object.entries(palettes).map(([a,b])=>[b,a]));
  const reset=document.querySelector('#usar-aparencia-estudio');
  const status=document.querySelector('#estado-aparencia-estudio');
  const localKey='ht-site-aparencia-local';
  function hasLocalPreference(){try{return localStorage.getItem(localKey)==='1';}catch{return false;}}
  let studio=null,signature='',applying=false;
  function updateEmbed() {
    root.dataset.paleta=root.dataset.theme||'jade';
    root.dataset.aparencia=root.dataset.mode||'escuro';
    const palette=reverse[root.dataset.paleta]||'jade',mode=root.dataset.aparencia==='claro'?'light':'dark';
    document.querySelectorAll('button[data-theme] i').forEach(i=>{
      const key=reverse[i.parentElement.dataset.theme];
      if(key){i.dataset.logo=key;i.style.backgroundImage='url("assets/temas-ht/'+key+'-'+mode+'.png")';}
    });
    if(!applying&&studio)status.textContent=hasLocalPreference()
      ?'Seleção local aplicada. Você pode voltar ao padrão do estúdio.'
      :'Padrão do estúdio aplicado.';
  }
  function applyStudio() {
    if(!studio)return;
    applying=true;
    // A preferência do visitante permanece salva para uso local.
    let saved;
    try{saved=['ht-previa-tema','ht-previa-modo'].map(k=>[k,localStorage.getItem(k)]);}catch{}
    try{
      setTheme(palettes[studio.palette]);setMode(modes[studio.mode]);
      if(saved)for(const [key,value] of saved){
        if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
      }
      updateEmbed();
      status.textContent='Aparência do estúdio aplicada.';
    }finally{applying=false;}
  }
  addEventListener('harcanjo-aparencia',event=>{
    const data=event.detail;
    if(!data||!Object.hasOwn(modes,data.mode)||!Object.hasOwn(palettes,data.palette))return;
    const next=data.mode+':'+data.palette;
    if(next===signature)return;
    signature=next;studio={mode:data.mode,palette:data.palette};reset.hidden=false;
    if(hasLocalPreference())updateEmbed();else applyStudio();
  });
  reset.addEventListener('click',()=>{
    try{localStorage.removeItem(localKey);}catch{}
    applyStudio();
  });
  new MutationObserver(updateEmbed).observe(root,{attributes:true,attributeFilter:['data-theme','data-mode']});
  document.querySelectorAll('button[data-theme],button[data-mode]').forEach(b=>b.addEventListener('click',()=>{
    try{localStorage.setItem(localKey,'1');}catch{}
    if(studio)status.textContent='Seleção local aplicada. Você pode voltar ao padrão do estúdio.';
  }));
  updateEmbed();
})();
