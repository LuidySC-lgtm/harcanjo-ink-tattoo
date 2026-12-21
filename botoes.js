(() => {
  const instagram = '<svg class="instagram-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
  const direct = '<svg class="instagram-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 9.5 14.5M22 2l-7 20-5.5-7.5L2 9z"/></svg>';
  document.querySelectorAll('a[href*="instagram.com"], a[href*="ig.me/"]').forEach(a => {
    if (a.closest('nav,footer,#stories-instagram') || a.classList.contains('stories-flutuante') || a.classList.contains('redes-link')) return;
    a.classList.add('instagram');
    if (!a.matches('.botao-contorno,.etapas article a')) a.classList.add('contato-link');
    a.insertAdjacentHTML('afterbegin', a.classList.contains('direct-instagram') ? direct : instagram);
  });
})();
