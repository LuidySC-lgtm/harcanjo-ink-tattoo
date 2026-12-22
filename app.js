const works = [
  {file:'obra1.jpg', title:'Caveira e rosas', style:'Blackwork', position:'center 35%'},
  {file:'flor-grande.jpg', title:'Floral ornamental', style:'Blackwork', position:'center 43%'},
  {file:'manga.jpg', title:'Projeto de manga', style:'Outros', position:'center 35%'},
  {file:'rosa-cruz.jpg', title:'Rosa e cruz', style:'Outros', position:'center 36%'},
  {file:'ancora.jpg', title:'Âncora', style:'Outros'},
  {file:'escrita.jpg', title:'Lettering', style:'Fine Line'},
  {file:'caveira.jpg', title:'Caveira', style:'Blackwork'},
  {file:'obra2.jpg', title:'Estudo de detalhe', style:'Outros'}
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
let filter = 'Todos';
let currentWork = null;
const gallery = $('#gallery');
const artistPhotos = [
  ['artista.jpg','Retrato do artista','O artista'],
  ['sessao-artista.jpg','Artista durante uma sessão','Na sessão'],
  ['retrato.jpg','Retrato em detalhe','Olhar do artista'],
  ['detalhes.jpg','Detalhes do equipamento de tatuagem','Detalhes do processo'],
  ['criacao.jpg','Artista preparando um desenho','Da ideia ao desenho'],
  ['perfil.jpg','Retrato do artista ao ar livre','Além do estúdio']
];
let artistIndex = 0;
const storyThumbs = $('.story-thumbs');
artistPhotos.forEach(([file, alt, title], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', title);
  const image = document.createElement('img');
  image.src = 'assets/' + file;
  image.alt = '';
  image.loading = 'lazy';
  button.append(image);
  button.addEventListener('click', () => showArtistPhoto(index));
  storyThumbs.append(button);
});
function showArtistPhoto(index) {
  artistIndex = (index + artistPhotos.length) % artistPhotos.length;
  const [file, alt, title] = artistPhotos[artistIndex];
  const main = $('.story-main');
  main.src = 'assets/' + file;
  main.alt = alt;
  [...storyThumbs.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === artistIndex)));
  $('#story-caption').textContent = String(artistIndex + 1).padStart(2,'0') + ' / 06 · ' + title;
}
$('#story-prev').addEventListener('click', () => showArtistPhoto(artistIndex - 1));
$('#story-next').addEventListener('click', () => showArtistPhoto(artistIndex + 1));
showArtistPhoto(0);
function galleryStep() {
  const card = gallery.querySelector('.work-card');
  return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).columnGap || 15) : 1;
}
function updateGalleryControls() {
  const count = gallery.children.length;
  const current = Math.min(count,Math.max(1,Math.round(gallery.scrollLeft / galleryStep()) + 1));
  const label = String(current).padStart(2,'0') + ' / ' + String(count).padStart(2,'0');
  if ($('#gallery-position').textContent !== label) $('#gallery-position').textContent = label;
  $('#gallery-prev').disabled = gallery.scrollLeft < 2;
  $('#gallery-next').disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
}
function moveGallery(direction) {
  gallery.scrollBy({left:direction * galleryStep(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
$('#gallery-prev').addEventListener('click', () => moveGallery(-1));
$('#gallery-next').addEventListener('click', () => moveGallery(1));
gallery.addEventListener('scroll', updateGalleryControls, {passive:true});
addEventListener('resize',updateGalleryControls);
gallery.addEventListener('keydown', event => {
  if (event.target !== gallery) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    moveGallery(event.key === 'ArrowRight' ? 1 : -1);
  }
});
function renderGallery() {
  const gallery = $('#gallery');
  gallery.replaceChildren();
  works.filter(work => filter === 'Todos' || work.style === filter).forEach(work => {
    const card = document.createElement('button');
    card.className = 'work-card';
    card.type = 'button';
    const image = document.createElement('img');
    image.src = work.image || 'assets/' + work.file;
    image.alt = work.title;
    image.loading = 'lazy';
    const caption = document.createElement('div');
    caption.className = 'card-caption';
    const label = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = work.title;
    const style = document.createElement('small');
    style.textContent = work.style;
    const arrow = document.createElement('b');
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden','true');
    label.append(title,style);
    caption.append(label,arrow);
    card.append(image,caption);
    card.addEventListener('click', () => openWork(work));
    gallery.append(card);
  });
  gallery.scrollLeft = 0;
  updateGalleryControls();
}
all('[data-filter]').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  all('[data-filter]').forEach(item => {
    item.classList.toggle('selected',item === button);
    item.setAttribute('aria-pressed',String(item === button));
  });
  renderGallery();
}));
const workDialog = $('#work-dialog');
function openWork(work) {
  currentWork = work;
  $('#work-image').src = work.image || 'assets/' + work.file;
  $('#work-image').alt = work.title;
  $('#work-title').textContent = work.title;
  $('#work-style').textContent = 'Estilo de referência · ' + work.style;
  workDialog.showModal();
}
$('#work-quote').addEventListener('click', () => {
  workDialog.close();
  window.harcanjoOrcamentoProjeto?.(currentWork,document.querySelector('[data-quote]'));
});
window.htSetPortfolioWorks = items => {
  works.splice(0,works.length,...items);
  filter='Todos';
  all('[data-filter]').forEach(button=>{
    const selected=button.dataset.filter==='Todos';
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
  renderGallery();
};
all('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
all('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
}));
const appearance = $('#appearance');
const themes = $('#themes');
function closeThemes() {
  themes.hidden = true;
  appearance.setAttribute('aria-expanded','false');
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('#brand-logo').src = 'assets/logo-' + theme + '.png';
  all('[data-theme]').filter(el => el.tagName === 'BUTTON').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.theme === theme)));
  try { localStorage.setItem('ht-previa-tema',theme); } catch {}
}
appearance.addEventListener('click', () => {
  const opening = themes.hidden;
  themes.hidden = !opening;
  appearance.setAttribute('aria-expanded',String(opening));
});
all('button[data-theme]').forEach(button => button.addEventListener('click', () => {
  setTheme(button.dataset.theme);
  closeThemes();
  appearance.focus();
}));
const systemAppearance = matchMedia('(prefers-color-scheme: light)');
let mode = 'escuro';
function setMode(value) {
  mode = value;
  document.documentElement.dataset.mode = value === 'sistema' ? (systemAppearance.matches ? 'claro' : 'escuro') : value;
  all('button[data-mode]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode === value)));
  const sun = document.documentElement.dataset.mode === 'claro';
  appearance.querySelector('path').setAttribute('d',sun
    ? 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'
    : 'M20.5 15.5A9 9 0 0 1 8.5 3.5a9 9 0 1 0 12 12Z');
  try { localStorage.setItem('ht-previa-modo',value); } catch {}
}
all('button[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
systemAppearance.addEventListener('change', () => { if (mode === 'sistema') setMode(mode); });
document.addEventListener('click', event => {
  if (!themes.contains(event.target) && !appearance.contains(event.target)) closeThemes();
});
const menu = $('#nav');
const menuToggle = $('#menu-toggle');
function closeMenu() {
  menu.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
}
menuToggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded',String(open));
  closeThemes();
});
all('nav a').forEach(link => link.addEventListener('click', () => {
  all('nav a').forEach(item => item.classList.toggle('active',item === link));
  closeMenu();
}));
const navLinks = all('nav a');
let scrollFrame = 0;
function syncNavigation() {
  scrollFrame = 0;
  let active = navLinks[0];
  navLinks.forEach(link => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section && section.getBoundingClientRect().top <= 120) active = link;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active',link === active);
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(syncNavigation);
}, {passive:true});
syncNavigation();
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeThemes(); closeMenu(); }
});
try {
  const saved = localStorage.getItem('ht-previa-tema');
  if (['jade','esmeralda','dourado'].includes(saved)) setTheme(saved);
  const savedMode = localStorage.getItem('ht-previa-modo');
  setMode(['claro','escuro','sistema'].includes(savedMode) ? savedMode : 'escuro');
} catch {}
renderGallery();
