const festive = {
  natal: ['Natal no Harcanjo Ink Tattoo','Uma celebração de fim de ano com a identidade do estúdio.'],
  'ano-novo': ['Feliz Ano Novo','Um novo ano para criar novas histórias na pele.'],
  pascoa: ['Páscoa no Harcanjo Ink Tattoo','Uma edição especial com arte inspirada na Páscoa.'],
  carnaval: ['Carnaval','Cor, expressão e identidade em edição especial.'],
  maes: ['Dia das Mães','Uma homenagem às histórias que carregamos conosco.'],
  tatuador: ['Dia do Tatuador','Uma homenagem aos artistas que transformam histórias em tatuagens.'],
  pais: ['Dia dos Pais','Uma homenagem às conexões que ficam na pele.'],
  namorados: ['Dia dos Namorados','Uma edição dedicada às histórias a dois.'],
  'sao-joao': ['São João','Uma celebração da cultura e da arte popular.'],
  halloween: ['Halloween','Uma abóbora tatuada para celebrar a arte e o mistério.']
};
const highlights = [
  ['obra1.jpg','Caveira e rosas','Blackwork'],
  ['flor-grande.jpg','Floral ornamental','Blackwork'],
  ['manga.jpg','Projeto de manga','Tatuagem autoral']
];
const season = document.querySelector('#season');
const art = document.querySelector('#season-art');
const controls = document.querySelector('#season-controls');
const badge = document.querySelector('#season-badge');
let highlightIndex = 0;
let displayed;
function showSeason() {
  const requested = new URLSearchParams(location.search).get('previa-festa');
  const id = requested === 'estudio' ? null :
    (requested && Object.hasOwn(festive,requested) ? requested : globalThis.HarcanjoFestas.atual()?.id);
  const key = id || 'estudio';
  if (key === displayed) return;
  displayed = key;
  season.hidden = false;
  season.classList.toggle('season--studio', !id);
  controls.hidden = !!id;
  badge.hidden = !id;
  if (id && festive[id]) {
    const [title, description] = festive[id];
    document.documentElement.dataset.season = id;
    document.querySelector('#season-badge-text').textContent = 'Edição especial · ' + title;
    document.querySelector('#season-kicker').textContent = 'DATA ESPECIAL';
    document.querySelector('#season-title').textContent = title;
    document.querySelector('#season-description').textContent = description;
    art.src = 'assets/seasonal-v2/' + id + '.webp';
  } else {
    delete document.documentElement.dataset.season;
    renderHighlight();
  }
}
function renderHighlight() {
  const [file,title,style] = highlights[highlightIndex];
  document.querySelector('#season-kicker').textContent = 'DESTAQUE DO ESTÚDIO';
  document.querySelector('#season-title').textContent = title;
  document.querySelector('#season-description').textContent = style + ' · Conheça mais trabalhos no portfólio.';
  document.querySelector('#season-count').textContent = (highlightIndex + 1) + ' / ' + highlights.length;
  art.src = 'assets/' + file;
}
document.querySelector('#season-prev').addEventListener('click', () => {
  highlightIndex = (highlightIndex + highlights.length - 1) % highlights.length;
  renderHighlight();
});
document.querySelector('#season-next').addEventListener('click', () => {
  highlightIndex = (highlightIndex + 1) % highlights.length;
  renderHighlight();
});
showSeason();
setInterval(showSeason, 60000);
