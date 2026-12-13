(() => {
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const names = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  const clock = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
  });
  const calendar = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'UTC', day: 'numeric', month: 'long'
  });

  function startMinutes(time) {
    const start = /^(\d{1,2}):(\d{2})/.exec(time);
    return start ? Number(start[1]) * 60 + Number(start[2]) : NaN;
  }

  window.nextTraining = (branches, date = new Date()) => {
    const local = Object.fromEntries(clock.formatToParts(date).map(p => [p.type, Number(p.value)]));
    const now = local.hour * 60 + local.minute;

    // Use UTC for calendar arithmetic on the club's local date. Include
    // next week's same weekday if it is the only one with training.
    for (let offset = 0; offset <= 7; offset++) {
      const target = new Date(Date.UTC(local.year, local.month - 1, local.day + offset));
      const weekday = target.getUTCDay();
      const day = days[weekday];
      const sessions = branches.map(branch => ({ branch, time: branch.slots[day] }))
        .filter(({ time }) => time && startMinutes(time) > (offset ? -1 : now))
        .sort((a, b) => startMinutes(a.time) - startMinutes(b.time));
      if (!sessions.length) continue;

      const when = ['Сегодня', 'Завтра'][offset] || names[weekday];
      return { day, dateLabel: when + ', ' + calendar.format(target), sessions };
    }
    return null;
  };
})();
