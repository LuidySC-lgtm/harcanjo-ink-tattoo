(() => {
  const api='https://studio-verde-tatuagens-18dez.roanbramble2048.chatgpt.site';
  const dialog=document.createElement('dialog');
  dialog.className='orcamento-guiado';
  dialog.innerHTML=`<form>
    <button type="button" class="orc-fechar" aria-label="Fechar">×</button>
    <h2 id="orcamento-guiado-titulo">Solicitar orçamento</h2>
    <p>Conte sua ideia ao estúdio. Você pode enviar pelo sistema ou continuar no WhatsApp.</p>
    <label>Nome<input name="nome" autocomplete="name" minlength="3" required maxlength="120"></label>
    <label>WhatsApp com DDD<input name="whatsapp" type="tel" autocomplete="tel" required maxlength="25"></label>
    <label>Estilo<input name="estilo" maxlength="80" placeholder="Ex.: Fine Line"></label>
    <label>Local do corpo<input name="local" maxlength="100" required></label>
    <label>Tamanho aproximado<input name="tamanho" maxlength="80" placeholder="Ex.: 12 cm"></label>
    <label>Sua ideia<textarea name="ideia" minlength="5" required maxlength="2000" rows="3"></textarea></label>
    <label class="orc-consent"><input type="checkbox" name="consent" required> Autorizo o estúdio a usar estes dados para responder ao orçamento.</label>
    <div class="orc-acoes"><button type="submit">Enviar ao estúdio</button><button type="button" class="orc-whatsapp">Continuar no WhatsApp</button></div>
    <p class="orc-status" role="status" aria-live="polite"></p>
  </form>`;
  dialog.setAttribute('aria-labelledby','orcamento-guiado-titulo');
  document.body.append(dialog);
  const form=dialog.querySelector('form'), status=dialog.querySelector('.orc-status');
  const submit=form.querySelector('[type=submit]');
  let reference=null, referenceTitle='', key='', lastPayload='', trigger=null;
  function requestId(){
    if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
    const bytes=new Uint8Array(16);
    if(!globalThis.crypto?.getRandomValues)throw Error('Identificador seguro indisponível');
    crypto.getRandomValues(bytes);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
    const hex=[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  const field=name=>form.elements.namedItem(name);
  function open(project, source) {
    trigger=source||document.activeElement;
    form.reset(); reference=project?.id||null; referenceTitle=project?.title||''; key='';lastPayload='';status.textContent='';
    field('estilo').value=project?.style||'';
    field('local').value=project?.bodyArea||'';
    if(project?.title)field('ideia').value='Gostaria de conversar sobre uma tatuagem inspirada em '+project.title+'.';
    dialog.showModal();
  }
  document.querySelectorAll('[data-hero-quote],[data-quote-request],[data-quote]').forEach(button=>
    button.addEventListener('click',event=>open(null,event.currentTarget)));
  let sending=false;
  dialog.querySelector('.orc-fechar').onclick=()=>{if(!sending)dialog.close();};
  dialog.addEventListener('cancel',event=>{if(sending)event.preventDefault();});
  dialog.addEventListener('close',()=>trigger?.focus());
  function payload(){
    return {nome:field('nome').value.trim(),whatsapp:field('whatsapp').value.trim(),
      estilo:field('estilo').value.trim(),local:field('local').value.trim(),
      tamanho:field('tamanho').value.trim(),ideia:field('ideia').value.trim(),
      referenceId:reference,consent:field('consent').checked};
  }
  function valid(){
    if(!form.reportValidity())return false;
    const phone=field('whatsapp').value.replace(/\D/g,'');
    if(!/^(55)?\d{10,11}$/.test(phone)){
      status.textContent='Informe um WhatsApp com DDD.';field('whatsapp').focus();return false;
    }
    return true;
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(!valid()||submit.disabled)return;
    const data=payload(), signature=JSON.stringify(data);
    sending=true;const controls=[...form.querySelectorAll('input,textarea,.orc-whatsapp')];
    controls.forEach(control=>control.disabled=true);submit.disabled=true;status.textContent='Enviando…';
    try{
      if(signature!==lastPayload){key=requestId();lastPayload=signature;}
      const response=await fetch(api+'/api/public-requests',{method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,idempotencyKey:key}),signal:AbortSignal.timeout(15000)});
      const result=await response.json();
      if(!response.ok||!result.ok)throw Error();
      status.textContent='Solicitação enviada ao estúdio. Aguarde o contato. O WhatsApp só será aberto se você escolher essa opção.';
      key='';lastPayload='';submit.dataset.sent='true';
    }catch{status.textContent='Não foi possível confirmar o envio. Tente novamente ou continue pelo WhatsApp.';}
    finally{sending=false;controls.forEach(control=>control.disabled=false);submit.disabled=submit.dataset.sent==='true';}
  });
  form.addEventListener('input',()=>{if(submit.dataset.sent){delete submit.dataset.sent;submit.disabled=false;status.textContent='';}});
  form.querySelector('.orc-whatsapp').onclick=()=>{
    const d=payload();
    const message=['Olá, Harcanjo Ink Tattoo! Gostaria de solicitar um orçamento.',
      d.nome&&'Nome: '+d.nome,d.estilo&&'Estilo: '+d.estilo,d.local&&'Local: '+d.local,
      d.tamanho&&'Tamanho: '+d.tamanho,referenceTitle&&'Referência do portfólio: '+referenceTitle,
      d.ideia&&'Ideia: '+d.ideia].filter(Boolean).join('\n');
    window.open('https://wa.me/554792325940?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  };
  window.harcanjoOrcamentoProjeto=(project,source)=>open(project,source);
  dialog.addEventListener('close',()=>{delete submit.dataset.sent;submit.disabled=false;});
})();
