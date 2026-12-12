(() => {
  const { branches } = window.FC_LION;
  const year = document.querySelector('#year-filter');
  const views = document.querySelectorAll('#timetable [data-view]');
  const places = document.querySelector('#places');
  const week = document.querySelector('#week');
  const filter = document.querySelector('#venue-filter');
  const grid = week.querySelector('.week-days');
  const status = document.querySelector('#filter-status');
  const days = { mon: 'Понедельник', tue: 'Вторник', wed: 'Среда', thu: 'Четверг', fri: 'Пятница' };
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
  const years = [...new Set(branches.flatMap(b => b.years))].sort((a, b) => a - b);
  years.forEach(value => year.add(new Option(`${value} г.р.`, value)));

  function card(b) {
    return `
      <article class="place" data-place="${b.id}">
        <div class="place-photo">
          <img src="${b.photo}" loading="lazy" alt="">
          <span class="age">${b.ageLabel}</span>
        </div>
        <div class="place-body">
          <h3>${b.shortName}</h3>
          <button class="address" data-map="${b.id}" aria-haspopup="dialog"
                  aria-label="${b.address} на карте">${icon('pin')}${b.address}</button>
          <p class="surface">${b.surface}</p>
          <dl class="times">
            ${b.scheduleLines.map(line => `<div><dt>${line.days}</dt><dd>${line.time}</dd></div>`).join('')}
          </dl>
          <div class="place-bottom">
            <div class="price"><strong>${b.priceFormatted}</strong> <small>/ мес.</small></div>
            <button class="btn navy" data-pick="${b.id}" aria-haspopup="dialog"
                    aria-label="Записаться на тренировку, ${b.shortName}">Записаться ${icon('out')}</button>
          </div>
        </div>
      </article>`;
  }

  let matches = branches;
  let venue = 'all';

  function renderWeek() {
    const shown = matches.filter(b => venue === 'all' || venue === b.id);
    for (const button of filter.children) {
      button.setAttribute('aria-pressed', button.dataset.filter === venue);
    }
    grid.innerHTML = Object.entries(days).map(([day, name]) => {
      const slots = shown.filter(b => b.slots[day])
        .sort((a, b) => a.slots[day].localeCompare(b.slots[day]))
        .map(b => `
          <button class="slot" data-pick="${b.id}" data-day="${day}" aria-haspopup="dialog"
                  aria-label="${name}, ${b.slots[day]}, ${b.shortName}, ${b.ageLabel} Записаться">
            <strong>${b.slots[day]}</strong>
            <span>${b.shortName}</span>
            <small>${b.ageLabel}</small>
          </button>`).join('');
      return `<div class="weekday"><h3>${name}</h3>${slots || '<p class="no-slots">Нет занятий</p>'}</div>`;
    }).join('');
    const names = (week.hidden ? matches : shown).map(b => b.shortName).join(', ');
    status.textContent = week.hidden
      ? `Места тренировок — ${names}`
      : `${names}. Тренировок в неделю — ${grid.querySelectorAll('.slot').length}`;
  }

  function filterYear() {
    matches = branches.filter(b => !year.value || b.years.includes(Number(year.value)));
    places.innerHTML = matches.map(card).join('');
    if (matches.length === 1 || !matches.some(b => b.id === venue)) venue = 'all';
    filter.hidden = matches.length < 2;
    filter.innerHTML = [{ id: 'all', shortName: 'Все площадки' }, ...matches]
      .map(b => `<button data-filter="${b.id}">${b.shortName}</button>`).join('');
    renderWeek();
  }

  year.addEventListener('change', filterYear);
  filter.addEventListener('click', event => {
    if (!event.target.dataset.filter) return;
    venue = event.target.dataset.filter;
    renderWeek();
  });
  views.forEach(button => button.addEventListener('click', () => {
    views.forEach(item => item.setAttribute('aria-pressed', item === button));
    week.hidden = button.dataset.view !== 'week';
    places.hidden = !week.hidden;
    renderWeek();
  }));
  filterYear();
})();
