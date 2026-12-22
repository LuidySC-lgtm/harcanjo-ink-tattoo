// Chave pública de navegador com restrição de domínio e APIs. Veja GUIA-AVALIACOES-GOOGLE.md.
const GOOGLE_BROWSER_KEY = '';

(() => {
  const section = document.querySelector('#avaliacoes');
  const results = document.querySelector('#google-reviews');
  const mapButton = document.querySelector('#google-map-toggle');
  const map = document.querySelector('#google-map');
  if (!section || !results || !mapButton || !map) return;
  mapButton.addEventListener('click', () => {
    const opening = map.hidden;
    map.hidden = !opening;
    mapButton.setAttribute('aria-expanded', String(opening));
    mapButton.textContent = opening ? 'Fechar ficha no mapa' : 'Ver ficha no mapa aqui';
    if (opening && !map.querySelector('iframe')) {
      const frame = document.createElement('iframe');
      frame.title = 'Ficha do Harcanjo Ink Tattoo no Google Maps';
      frame.src = 'https://maps.google.com/maps?q=place_id:ChIJnyHkeQ-03pQR6baogt0F6tA&output=embed&hl=pt-BR';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      map.append(frame);
    }
  });
  if (!GOOGLE_BROWSER_KEY) return;
  const load = () => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Google indisponível')), 15000);
    window.harcanjoGoogleReady = () => { clearTimeout(timer); resolve(); };
    const script = document.createElement('script');
    script.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(GOOGLE_BROWSER_KEY) + '&v=weekly&callback=harcanjoGoogleReady';
    script.onerror = () => { clearTimeout(timer); reject(Error('Falha no Google')); };
    document.head.append(script);
  });
  const observer = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    try {
      await load();
      const {Place} = await google.maps.importLibrary('places');
      const place = new Place({id:'ChIJnyHkeQ-03pQR6baogt0F6tA'});
      await place.fetchFields({fields:['rating','userRatingCount','reviews','googleMapsURI']});
      if (typeof place.rating !== 'number') return;
      const rating = document.createElement('p');
      rating.className = 'google-rating';
      rating.textContent = '★ ' + place.rating.toLocaleString('pt-BR') + ' / 5 · ' + (place.userRatingCount || 0).toLocaleString('pt-BR') + ' avaliações';
      const fragment = document.createDocumentFragment();
      fragment.append(rating);
      const list = document.createElement('div'); list.className = 'google-review-list';
      for (const review of place.reviews || []) {
        if (!review.text) continue;
        const card = document.createElement('article');
        const author = document.createElement('a');
        author.textContent = review.authorAttribution?.displayName || 'Autor no Google';
        author.href = review.authorAttribution?.uri || place.googleMapsURI;
        author.target = '_blank'; author.rel = 'noopener noreferrer';
        const quote = document.createElement('p'); quote.textContent = review.text;
        card.append(author, quote);
        if (review.googleMapsURI || place.googleMapsURI) {
          const source = document.createElement('a');
          source.href = review.googleMapsURI || place.googleMapsURI;
          source.textContent = 'Ver no Google Maps ↗'; source.target = '_blank'; source.rel = 'noopener noreferrer';
          card.append(source);
        }
        list.append(card);
      }
      fragment.append(list);
      const credit = document.createElement('a');
      credit.textContent = 'Google Maps'; credit.href = place.googleMapsURI;
      credit.target = '_blank'; credit.rel = 'noopener noreferrer';
      fragment.append(credit); results.replaceChildren(fragment); results.hidden = false;
    } catch { /* Os links oficiais permanecem disponíveis. */ }
  }, {rootMargin:'200px'});
  observer.observe(section);
})();
