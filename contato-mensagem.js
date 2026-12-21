(() => {
  const mensagem='Oi, tudo bem? Vim pelo site da Harcanjo Ink Tattoo e curti muito o teu trabalho! Tô pensando em fazer uma tattoo e queria te contar minha ideia pra pedir um orçamento.';
  const link=document.getElementById('abrir-direct');
  const status=document.getElementById('direct-status');
  const campo=document.getElementById('direct-mensagem');
  if(!link||!status||!campo)return;
  campo.value=mensagem;
  function copiaAlternativa(){
    campo.hidden=false;campo.focus();campo.select();
    let copiou=false;
    try{copiou=document.execCommand('copy')}catch{}
    if(copiou)campo.hidden=true;
    return copiou;
  }
  link.addEventListener('click',()=>{
    status.textContent='';
    const sucesso=()=>{campo.hidden=true;status.textContent='Mensagem copiada. Cole no Direct.'};
    const falha=()=>{
      if(copiaAlternativa())sucesso();
      else status.textContent='Copie o texto abaixo e cole no Direct.';
    };
    if(navigator.clipboard?.writeText){
      navigator.clipboard.writeText(mensagem).then(sucesso,falha);
    }else falha();
  });
})();