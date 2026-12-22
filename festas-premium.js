const festive = {
  natal: ['Natal no Harcanjo Ink Tattoo','Uma celebração de fim de ano com a identidade do estúdio.','papai-noel-tatuado.png'],
  'ano-novo': ['Feliz Ano Novo','Um novo ano para criar novas histórias na pele.','ano-novo-tattoo.png'],
  pascoa: ['Páscoa no Harcanjo Ink Tattoo','Uma edição especial com arte inspirada na Páscoa.','coelho-tatuado.png'],
  carnaval: ['Carnaval','Cor, expressão e identidade em edição especial.','carnaval-tattoo.svg'],
  maes: ['Dia das Mães','Uma homenagem às histórias que carregamos conosco.','maes-tattoo.svg'],
  tatuador: ['Dia do Tatuador e da Amizade','Uma homenagem a quem transforma histórias em arte e às amizades que a tatuagem aproxima.','tatuador-tattoo.svg'],
  pais: ['Dia dos Pais','Uma homenagem às conexões que ficam na pele.','pais-tattoo.svg'],
  namorados: ['Dia dos Namorados','Uma edição dedicada às histórias a dois.','namorados-tattoo.svg'],
  'sao-joao': ['São João','Uma celebração da cultura e da arte popular.','sao-joao-tattoo.svg'],
  halloween: ['Halloween','Uma edição especial de arte e mistério.','halloween-tattoo.svg']
};
const season = document.querySelector('#season');
const seasonSelect = document.querySelector('#season-select');
function showSeason() {
  const choice = seasonSelect?.value || 'auto';
  const id = choice === 'auto' ? globalThis.HarcanjoFestas.atual()?.id : choice;
  const info = festive[id];
  season.hidden = !info;
  const badge = document.querySelector('#season-badge');
  badge.hidden = !info;
  if (info) {
    document.documentElement.dataset.season = id;
    document.querySelector('#season-badge-text').textContent = 'Edição especial · ' + info[0];
  } else {
    delete document.documentElement.dataset.season;
  }
  if (!info) return;
  document.querySelector('#season-title').textContent = info[0];
  document.querySelector('#season-description').textContent = info[1];
  document.querySelector('#season-art').src = 'assets/' + info[2];
}
seasonSelect?.addEventListener('change', () => {
  showSeason();
  if (!season.hidden) season.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'center'});
});
showSeason();
setInterval(() => { if (!seasonSelect || seasonSelect.value === 'auto') showSeason(); }, 60000);
