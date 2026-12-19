// Chave pública do Maps JavaScript API, restrita ao domínio do site.
// Sem chave, a ficha e as avaliações continuam disponíveis no Google Maps.
const GOOGLE_MAPS_API_KEY = '';
const GOOGLE_PLACE_ID = '';

function periodoFestivo(data = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(data);
  const ano = Number(partes.find(p => p.type === 'year').value);
  const mes = Number(partes.find(p => p.type === 'month').value);
  const dia = Number(partes.find(p => p.type === 'day').value);
  if (ano === 2026 && mes === 12 && dia <= 25) return 'natal';
  if ((ano === 2026 && mes === 12 && dia >= 26) ||
      (ano === 2027 && mes === 1 && dia <= 5)) return 'ano-novo';
  return '';
}

const arte = document.querySelector('.avaliacoes-arte');
const contagem = document.querySelector('.festival-contagem');
let festaAnterior;
function atualizarFestas(agora = new Date()) {
  const festa = periodoFestivo(agora);
  if (!arte || !contagem) return;
  if (festa !== festaAnterior) {
    arte.hidden = !festa;
    contagem.hidden = !festa;
    if (festa) {
      arte.querySelector('img').src = festa === 'natal' ? 'papai-noel-tattoo.png' : 'ano-novo-tattoo.png';
      arte.querySelector('.arte-ano').hidden = festa !== 'ano-novo';
    }
    festaAnterior = festa;
  }
  if (!festa) return;
  const titulo = contagem.querySelector('.festival-titulo');
  const tempo = contagem.querySelector('.festival-tempo');
  // Meia-noite no horário de Brasília.
  const destino = new Date(festa === 'natal' ?
    '2026-12-25T00:00:00-03:00' : '2027-01-01T00:00:00-03:00');
  const segundos = Math.max(0, Math.ceil((destino - agora) / 1000));
  tempo.hidden = segundos === 0;
  titulo.textContent = segundos === 0 ?
    (festa === 'natal' ? 'Feliz Natal!' : 'Feliz Ano Novo 2027!') :
    (festa === 'natal' ? 'Contagem para o Natal' : 'Contagem para o Ano Novo');
  const valores = {
    dias: Math.floor(segundos / 86400),
    horas: Math.floor(segundos / 3600) % 24,
    minutos: Math.floor(segundos / 60) % 60,
    segundos: segundos % 60
  };
  for (const [unidade, valor] of Object.entries(valores)) {
    contagem.querySelector('[data-tempo="' + unidade + '"]').textContent = String(valor).padStart(2, '0');
  }
}
atualizarFestas();
setInterval(atualizarFestas, 1000);

const mapa = document.querySelector('.google-mapa');
if (mapa) mapa.addEventListener('toggle', () => {
  const frame = mapa.querySelector('iframe');
  if (mapa.open && !frame.src) frame.src = frame.dataset.src;
});

async function carregarAvaliacoesGoogle() {
  if (!GOOGLE_MAPS_API_KEY) return;
  const resultado = document.querySelector('#google-resultados');
  try {
    await new Promise((resolve, reject) => {
      window.iniciarGoogleHarcanjo = resolve;
      const script = document.createElement('script');
      script.src = 'https://maps.googleapis.com/maps/api/js?key=' +
        encodeURIComponent(GOOGLE_MAPS_API_KEY) + '&v=weekly&callback=iniciarGoogleHarcanjo';
      script.onerror = reject;
      document.head.append(script);
    });
    const { Place } = await google.maps.importLibrary('places');
    let id = GOOGLE_PLACE_ID;
    if (!id) {
      const { places } = await Place.searchByText({
        textQuery: 'Harcanjo Ink Tattoo Joinville SC',
        fields: ['id', 'displayName', 'formattedAddress'],
        language: 'pt-BR', region: 'br', maxResultCount: 5
      });
      const nome = p => (p.displayName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const ficha = places.find(p => nome(p).includes('harcanjoinktattoo') &&
        /joinville/i.test(p.formattedAddress || ''));
      id = ficha && ficha.id;
    }
    if (!id) return;
    const place = new Place({ id });
    await place.fetchFields({ fields: [
      'displayName', 'rating', 'userRatingCount', 'reviews', 'googleMapsURI'
    ] });
    if (typeof place.rating !== 'number') return;
    resultado.replaceChildren();
    const nota = document.createElement('p');
    nota.className = 'google-nota';
    nota.textContent = '★ ' + place.rating.toLocaleString('pt-BR') + ' / 5 · ' +
      (place.userRatingCount || 0).toLocaleString('pt-BR') + ' avaliações';
    resultado.append(nota);
    for (const review of (place.reviews || []).slice(0, 3)) {
      const bloco = document.createElement('blockquote');
      const texto = document.createElement('p');
      texto.textContent = review.text || '';
      const autor = document.createElement('a');
      autor.textContent = review.authorAttribution?.displayName || 'Autor no Google';
      autor.href = review.authorAttribution?.uri || place.googleMapsURI;
      autor.target = '_blank';
      autor.rel = 'noopener noreferrer';
      bloco.append(texto, autor);
      resultado.append(bloco);
    }
    const fonte = document.createElement('small');
    fonte.textContent = 'Fonte: Google Maps';
    resultado.append(fonte);
    if (place.googleMapsURI) document.querySelector('.avaliacoes-link').href = place.googleMapsURI;
  } catch (erro) {
    console.warn('Não foi possível carregar as avaliações do Google.', erro);
  }
}
carregarAvaliacoesGoogle();
