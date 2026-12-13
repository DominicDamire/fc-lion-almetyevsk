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
  const video = $('video', hero);
  const playback = $('.playback');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const still = video.poster;
  let failed = false;

  function playbackState() {
    const [label, symbol] = !video.paused ? ['Приостановить анимацию', 'pause']
      : !video.ended && video.currentTime > 0 ? ['Продолжить анимацию', 'play']
      : ['Повторить анимацию', 'replay'];
    playback.hidden = failed;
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

  // Show only sessions still ahead on the first available club day.
  const fixture = $('.fixture');
  const sessions = $('#sessions');
  let lastUpdate = '';
  function updateTraining() {
    if (document.hidden || sessions.contains(document.activeElement)) return;
    const upcoming = window.nextTraining(window.FC_LION.branches);
    fixture.hidden = !upcoming;
    if (!upcoming) return;
    const { dateLabel, day, sessions: entries } = upcoming;
    const key = dateLabel + entries.map(item => item.branch.id).join();
    if (key === lastUpdate) return;
    lastUpdate = key;
    $('#date').textContent = dateLabel;
    sessions.innerHTML = entries.map(({ branch, time }) => `
      <button data-pick="${branch.id}" data-day="${day}" aria-haspopup="dialog">
        <strong>${time.split('–')[0]}</strong>
        <span>${branch.shortName}<small>${branch.ageLabel}</small></span>
        <span class="sr">Записаться</span>
      </button>`).join('');
  }
  updateTraining();
  setInterval(updateTraining, 60000);
  document.addEventListener('visibilitychange', updateTraining);
  sessions.addEventListener('focusout', () => requestAnimationFrame(updateTraining));

  const box = $('.lightbox');
  const feature = $('.feature');
  let photo = 0;
  function selectPhoto(delta) {
    photo = (photo + delta + gallery.length) % gallery.length;
    const item = gallery[photo];
    for (const img of [$('img', feature), $('img', box)]) {
      img.src = item.src;
      img.alt = item.alt;
    }
    const count = `${pad(photo + 1)} / ${pad(gallery.length)}`;
    $('.viewer-controls span').textContent = `${count} · ${item.title}`;
    $('.story .count').textContent = count;
    $('.print figcaption').textContent = item.caption;
    $('#caption').innerHTML = `<h3>${item.title}</h3><p>${item.text}</p>`;
  }
  selectPhoto(0);
  feature.addEventListener('click', () => box.showModal());
  $('.close', box).addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  bindCarousel(box, selectPhoto);
  bindCarousel($('.story'), selectPhoto);

  $('#coach-list').innerHTML = coaches.map(person => `
    <article class="coach">
      <img src="${person.photo}" width="420" height="560" alt="${person.fullName}" loading="lazy">
      <div>
        <h3>${person.shortName}</h3>
        <p>${person.focus}</p>
        <a href="${person.phoneHref}">${icon('phone')}${person.phoneDisplay}</a>
        <button data-coach="${person.id}" aria-haspopup="dialog">Написать тренеру ${icon('out')}</button>
      </div>
    </article>`).join('');

  let review = 0;
  function selectReview(delta) {
    review = (review + delta + reviews.length) % reviews.length;
    const item = reviews[review];
    $('.quotes .count').textContent = `${pad(review + 1)} / ${pad(reviews.length)}`;
    $('#review-list').innerHTML = `
      <figure>
        <blockquote>«${item.text}»</blockquote>
        <figcaption><strong>${item.author}</strong><span>${item.meta}</span></figcaption>
      </figure>`;
  }
  selectReview(0);
  bindCarousel($('.quotes'), selectReview);

  $('#faq-list').innerHTML = faq.map(item => `
    <details>
      <summary>${item.q}${icon('plus')}</summary>
      <p>${item.a}</p>
    </details>`).join('');
})();
