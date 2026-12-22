(() => {
  const whatsapp=document.querySelector('.wa-flutuante');
  const instagram=document.querySelector('.redes-link.instagram');
  const tiktok=document.querySelector('.redes-link.tiktok');
  if(!whatsapp||!instagram||!tiktok)return;
  const wrapper=document.createElement('div');wrapper.className='contato-rapido';
  const toggle=document.createElement('button');toggle.type='button';toggle.className='contato-rapido-abrir';
  toggle.setAttribute('aria-label','Abrir contatos e redes sociais');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','contato-rapido-painel');
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H8l-5 2 1.6-5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11.5h8m-8 3h5"/></svg>';
  const panel=document.createElement('section');panel.id='contato-rapido-painel';panel.className='contato-rapido-painel';panel.hidden=true;
  panel.setAttribute('aria-label','Contato com o estúdio');
  panel.innerHTML='<div class="contato-rapido-topo"><strong>Fale com o estúdio</strong><button type="button" aria-label="Fechar contatos">×</button></div>'+
    '<p>Conte sua ideia, o local e o tamanho aproximado da tatuagem. Prepare sua mensagem e escolha como conversar com a gente.</p>'+
    '<label>Mensagem para enviar<textarea rows="5"></textarea></label>'+
    '<div class="contato-rapido-acoes"></div><p class="contato-rapido-status" role="status"></p>'+
    '<nav class="contato-rapido-redes" aria-label="Redes sociais"></nav>';
  const message=panel.querySelector('textarea'),status=panel.querySelector('[role=status]');
  message.value='Olá! Conheci o trabalho de vocês pelo site da Harcanjo Ink Tattoo e gostaria de conversar sobre uma tatuagem. Minha ideia é: [descreva sua ideia]. O local do corpo é [local] e o tamanho aproximado é [medida]. Podemos falar sobre um orçamento?';
  const direct='https://ig.me/m/harcanjoink_tattoo';
  const link=(label,href)=>{const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
  const wa=link('WhatsApp',whatsapp.href),ig=link('Enviar no Direct',direct);
  wa.prepend(whatsapp.querySelector('svg').cloneNode(true));
  ig.prepend(instagram.querySelector('svg').cloneNode(true));
  const update=()=>{const u=new URL(whatsapp.href);u.searchParams.set('text',message.value);wa.href=u.href;};
  message.addEventListener('input',update);update();
  ig.addEventListener('click',()=>{
    if(navigator.clipboard?.writeText){
      navigator.clipboard.writeText(message.value).then(()=>{status.textContent='Mensagem copiada. Cole no Direct.';},fallback);
    }else fallback();
    function fallback(){message.focus();message.select();let copied=false;try{copied=document.execCommand('copy');}catch{}
      status.textContent=copied?'Mensagem copiada. Cole no Direct.':'Copie a mensagem selecionada e cole no Direct.';}
  });
  panel.querySelector('.contato-rapido-acoes').append(wa,ig);
  const social=panel.querySelector('nav');
  function socialLink(label,href,svg){
    const a=link(label,href);if(svg)a.prepend(svg.cloneNode(true));social.append(a);return a;
  }
  socialLink('Instagram',instagram.href,instagram.querySelector('svg'));
  socialLink('TikTok',tiktok.href,tiktok.querySelector('svg'));
  const threadsIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  threadsIcon.setAttribute('viewBox','0 0 24 24');threadsIcon.setAttribute('aria-hidden','true');
  threadsIcon.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.5C18.7 4.6 16.2 3 12 3 6.8 3 4 6.3 4 12s3 9 8 9c4.2 0 7.4-2.3 7.4-6 0-3.4-3-5.1-7.2-5.1-3 0-4.6 1.4-4.6 3.4 0 2 1.7 3.2 4.1 3.2 3.8 0 5.3-2.7 5-6.2-.3-3-2-4.5-4.6-4.5-1.6 0-2.8.5-3.8 1.6"/>';
  const threadUrl=new URL('https://www.threads.com/intent/post');
  threadUrl.searchParams.set('text','Conheça o estúdio Harcanjo Ink Tattoo, em Joinville.');
  threadUrl.searchParams.set('url','https://luidysc-lgtm.github.io/harcanjo-ink-tattoo/');
  socialLink('Compartilhar no Threads',threadUrl.href,threadsIcon);
  wrapper.append(toggle,panel);document.body.append(wrapper);
  function close(focus=false){panel.hidden=true;toggle.setAttribute('aria-expanded','false');if(focus)toggle.focus();}
  toggle.onclick=()=>{if(!panel.hidden){close();return;}panel.hidden=false;toggle.setAttribute('aria-expanded','true');};
  panel.querySelector('button').onclick=()=>close(true);
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!wrapper.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close(true);});
})();
