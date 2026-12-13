(() => {
  const { branches, coaches, phones } = window.FC_LION;
  const dialog = document.querySelector('.signup');
  const form = dialog.querySelector('form');
  const venue = form.querySelector('#venue');
  const coach = form.querySelector('#coach');
  const call = form.querySelector('.call-instead');
  const details = form.querySelector('.venue-info');
  const days = { mon: 'понедельник', tue: 'вторник', wed: 'среда', thu: 'четверг', fri: 'пятница' };
  const years = [...new Set(branches.flatMap(branch => branch.years))].sort((a, b) => a - b);

  form.querySelector('.year-picker').innerHTML = years.map(year =>
    `<label><input type="radio" name="year" value="${year}" required><span>${year}</span></label>`
  ).join('');
  coaches.forEach(person => coach.add(new Option(person.fullName, person.id)));

  const radios = form.elements.namedItem('year');
  const selectedBranch = () => branches.find(branch => branch.id === venue.value);
  const selectedCoach = () => coaches.find(person => person.id === coach.value);
  let slot = '';

  function showDetails() {
    const branch = selectedBranch();
    details.textContent = `${branch.address} · ${slot || branch.scheduleSummary}`;
  }

  function updateVenues(preferred = venue.value) {
    const matches = branches.filter(branch => !radios.value || branch.years.includes(Number(radios.value)));
    venue.replaceChildren(...matches.map(branch =>
      new Option(`${branch.shortName} · ${branch.priceFormatted}/мес.`, branch.id)
    ));
    if (matches.some(branch => branch.id === preferred)) venue.value = preferred;
    else slot = '';
    showDetails();
  }

  function updatePhone() {
    const person = selectedCoach();
    call.href = person.phoneHref;
    call.textContent = `Позвонить · ${person.phoneDisplay}`;
  }

  function openSignup({ pick, day, coach: coachId } = {}) {
    const branch = branches.find(item => item.id === pick);
    const year = document.querySelector('#year-filter').value || radios.value;
    for (const radio of radios) {
      radio.checked = radio.value === year && (!branch || branch.years.includes(Number(year)));
    }
    slot = branch?.slots[day] ? `${days[day]}, ${branch.slots[day]}` : '';
    updateVenues(pick);
    if (coachId) coach.value = coachId;
    updatePhone();
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('a[href="#enroll"], [data-pick], [data-coach]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openSignup(trigger.dataset);
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  form.querySelector('.year-picker').addEventListener('change', () => updateVenues());
  venue.addEventListener('change', () => {
    slot = '';
    showDetails();
  });
  coach.addEventListener('change', updatePhone);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const branch = selectedBranch();
    const phone = phones.find(item => item.href === selectedCoach().phoneHref);
    const preferredTime = slot ? ` Удобное время — ${slot}.` : '';
    const text = `Здравствуйте! Хочу записать ребёнка ${radios.value} года рождения на первую тренировку в ФК «Лион». Площадка — ${branch.shortName} (${branch.address}).${preferredTime} Подскажите, когда можно прийти?`;
    window.open(`${phone.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });

  if (location.hash === '#enroll') openSignup();
})();
