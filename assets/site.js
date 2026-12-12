(() => {
  const { coaches, gallery, reviews, faq } = window.FC_LION;
  const $ = (selector, root = document) => root.querySelector(selector);
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
  const pad = number => String(number).padStart(2, '0');

  const menu = $('.menu-toggle');
  const nav = $('#nav');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    $('use', menu).setAttribute('href', open ? '#cross' : '#menu');
  }
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 1001px)').addEventListener('change', () => setOpen(false));

  function bindCarousel(root, move) {
    $('.previous', root).addEventListener('click', () => move(-1));
    $('.forward', root).addEventListener('click', () => move(1));
    root.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
    });
    let start;
    root.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    root.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
      start = null;
    }, { passive: true });
  }

  const hero = $('.hero');
  const slides = hero.querySelectorAll('.slide');
  const pictures = $('.hero-picture').children;
  const video = $('video', hero);
  const playback = $('.playback');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const still = video.poster;
  let current = 0;
  let failed = false;

  function playbackState() {
    const [label, symbol] = !video.paused ? ['Приостановить анимацию', 'pause']
      : !video.ended && video.currentTime > 0 ? ['Продолжить анимацию', 'play']
      : ['Повторить анимацию', 'replay'];
    playback.hidden = current !== 0 || failed;
    playback.setAttribute('aria-label', label);
    playback.title = label;
    $('use', playback).setAttribute('href', '#' + symbol);
  }
  function showStill() {
    video.poster = still;
    video.preload = 'none';
    video.load();
    playbackState();
  }
  async function play() {
    video.muted = true;
    try {
      await video.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      failed = error.name !== 'NotAllowedError';
      showStill();
    }
  }
  function fallback() {
    if (failed) return;
    failed = true;
    showStill();
  }
  video.addEventListener('error', fallback);
  video.lastElementChild.addEventListener('error', fallback);
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, playbackState);
  playback.addEventListener('click', () => video.paused ? play() : video.pause());
  reduce.addEventListener('change', () => {
    if (reduce.matches) showStill();
  });
  if (reduce.matches || navigator.connection?.saveData) playbackState();
  else {
    video.poster = './assets/images/kickoff.webp';
    play();
  }
  bindCarousel(hero, delta => {
    current = (current + delta + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      pictures[i].classList.toggle('active', i === current);
    });
    $('.slide-index b').textContent = pad(current + 1);
    $('.progress').style.setProperty('--value', (current + 1) / slides.length);
    if (current !== 0) video.pause();
    else if (!reduce.matches && !navigator.connection?.saveData && !failed) {
      video.currentTime = 0;
      play();
    }
    playbackState();
  });

  // One selection drives the club story, thumbnails and full-screen view.
  const box = $('.lightbox');
  const feature = $('.feature');
  const steps = $('#steps');
  const thumbs = $('.thumbs');
  let photo = 0;
  steps.innerHTML = gallery.map((item, i) => `
    <div class="step">
      <button aria-controls="stage-${i}" aria-expanded="false">
        <span>${pad(i + 1)}</span>${item.title}${icon('plus')}
      </button>
      <p id="stage-${i}" hidden>${item.text}</p>
    </div>`).join('');
  thumbs.innerHTML = gallery.map(item => `
    <button aria-label="${item.title}"><img loading="lazy" src="${item.src}" alt=""></button>`).join('');
  function selectPhoto(i) {
    photo = (i + gallery.length) % gallery.length;
    const item = gallery[photo];
    for (const img of [$('img', feature), $('img', box)]) {
      img.src = item.src;
      img.alt = item.alt;
    }
    $('.viewer-controls span').textContent = `${photo + 1} / ${gallery.length} · ${item.title}`;
    gallery.forEach((_, j) => {
      $('button', steps.children[j]).setAttribute('aria-expanded', j === photo);
      $('p', steps.children[j]).hidden = j !== photo;
      thumbs.children[j].setAttribute('aria-pressed', j === photo);
    });
  }
  gallery.forEach((_, i) => {
    const button = $('button', steps.children[i]);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') {
        button.setAttribute('aria-expanded', 'false');
        $('p', steps.children[i]).hidden = true;
      } else selectPhoto(i);
    });
    thumbs.children[i].addEventListener('click', () => selectPhoto(i));
  });
  selectPhoto(0);
  feature.addEventListener('click', () => box.showModal());
  $('.close', box).addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  bindCarousel(box, delta => selectPhoto(photo + delta));

  $('#coach-list').innerHTML = coaches.map(person => `
    <article class="coach">
      <img src="${person.photo}" width="420" height="560" alt="${person.fullName}" loading="lazy">
      <div>
        <h3>${person.fullName}</h3>
        <p>${person.focus}</p>
        <a href="${person.phoneHref}">${icon('phone')}${person.phoneDisplay}</a>
        <button data-coach="${person.id}" aria-haspopup="dialog">Написать тренеру ${icon('out')}</button>
      </div>
    </article>`).join('');
  $('#review-list').innerHTML = reviews.map(item => `
    <figure>
      <blockquote>«${item.text}»</blockquote>
      <figcaption><strong>${item.author}</strong><span>${item.meta}</span></figcaption>
    </figure>`).join('');
  $('#faq-list').innerHTML = faq.map(item => `
    <details>
      <summary>${item.q}${icon('plus')}</summary>
      <p>${item.a}</p>
    </details>`).join('');
})();
