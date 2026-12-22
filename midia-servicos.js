(() => {
  const track = document.querySelector('#media-track');
  if (!track) return;
  const videos = window.HarcanjoVideos || [];
  const dialog = document.querySelector('#media-dialog');
  const player = document.querySelector('#media-player');
  const position = document.querySelector('#media-position');
  const cards = [];
  function current() {
    if (!cards.length) return 0;
    const left = track.getBoundingClientRect().left;
    return cards.reduce((best, card, i) =>
      Math.abs(card.getBoundingClientRect().left-left) < Math.abs(cards[best].getBoundingClientRect().left-left) ? i : best, 0);
  }
  function update() {
    position.textContent = videos.length ? 'Vídeo ' + (current()+1) + ' de ' + videos.length : 'Nenhum vídeo disponível.';
  }
  function move(step) {
    if (!cards.length) return;
    const index = Math.max(0, Math.min(cards.length-1, current()+step));
    track.scrollTo({left:cards[index].offsetLeft - cards[0].offsetLeft, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  videos.forEach(video => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'media-card';
    const image = document.createElement('img');
    image.src = video.capa; image.alt = ''; image.loading = 'lazy';
    const title = document.createElement('span');
    title.textContent = '▶  ' + video.titulo;
    button.append(image,title);
    button.addEventListener('click', () => {
      document.querySelector('#media-title').textContent = video.titulo;
      document.querySelector('#media-external').href = 'https://www.tiktok.com/@harcanjoink.tattoo/video/' + video.id;
      const frame = document.createElement('iframe');
      frame.src = 'https://www.tiktok.com/player/v1/' + video.id + '?autoplay=0';
      frame.title = video.titulo; frame.allow = 'fullscreen'; frame.allowFullscreen = true;
      player.replaceChildren(frame); dialog.showModal();
    });
    track.append(button); cards.push(button);
  });
  document.querySelector('#video-prev').addEventListener('click', () => move(-1));
  document.querySelector('#video-next').addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, {passive:true});
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.querySelector('#media-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => player.replaceChildren());
  update();
})();
