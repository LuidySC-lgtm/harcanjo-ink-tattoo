(() => {
  const root=document.documentElement;
  const reset=document.querySelector('#restaurar-aparencia-site');
  const status=document.querySelector('#estado-aparencia-site');
  const palettes={esmeralda:'emerald',dourado:'gold',jade:'jade'};
  function update(){
    // Os formulários incorporados acompanham a escolha feita neste site.
    root.dataset.paleta=root.dataset.theme||'jade';
    root.dataset.aparencia=root.dataset.mode||'escuro';
    const mode=root.dataset.aparencia==='claro'?'light':'dark';
    document.querySelectorAll('button[data-theme] i').forEach(i=>{
      const key=palettes[i.parentElement.dataset.theme];
      if(key){i.dataset.logo=key;i.style.backgroundImage='url("assets/temas-ht/'+key+'-'+mode+'.png")';}
    });
    status.textContent='A aparência do site é independente do HT Gestão.';
  }
  reset.addEventListener('click',()=>{
    setTheme('jade');setMode('escuro');
  });
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['data-theme','data-mode']});
  update();
})();
