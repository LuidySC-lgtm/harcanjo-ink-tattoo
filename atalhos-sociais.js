(() => {
  const whatsapp=document.querySelector('.wa-flutuante');
  const instagram=document.querySelector('.redes-link.instagram');
  if(!whatsapp||!instagram)return;
  const direct=document.createElement('a');
  direct.className='contato-direct-flutuante';
  direct.href='https://ig.me/m/harcanjoink_tattoo';
  direct.target='_blank';direct.rel='noopener noreferrer';
  direct.setAttribute('aria-label','Abrir conversa no Direct do Instagram');
  direct.title='Conversar no Direct';
  direct.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 9.5 14.5M22 2l-7 20-5.5-7.5L2 9z"/></svg>';
  document.body.append(direct);
})();
