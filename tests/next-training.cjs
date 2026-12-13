const assert = require('node:assert/strict');
global.window = {};
require('../assets/club-data.js');
require('../assets/next-training.js');
const { nextTraining, FC_LION: { branches } } = window;
const [a, f, m] = branches;

function expect(instant, day, dateLabel, venues, input = branches) {
  const date = new Date(instant);
  const result = nextTraining(input, date);
  const sessions = venues.map(branch => ({ branch, time: branch.slots[day] }));
  assert.deepStrictEqual(result, { day, dateLabel, sessions }, instant);
  result.sessions.forEach((session, i) => assert.equal(session.branch, venues[i]));
  assert.equal(date.getTime(), Date.parse(instant));
}

// Start times, midnight, and two groups on the same evening.
expect('2026-12-11T14:59:59.999Z', 'fri', 'Сегодня, 11 декабря', [a, f]);
expect('2026-12-11T15:00:00Z', 'mon', 'Понедельник, 14 декабря', [a, m]);
expect('2026-12-12T20:59:59Z', 'mon', 'Понедельник, 14 декабря', [a, m]);
expect('2026-12-12T21:00:00Z', 'mon', 'Завтра, 14 декабря', [a, m]);
expect('2026-12-13T21:00:00Z', 'mon', 'Сегодня, 14 декабря', [a, m], [m, a]);
expect('2026-12-14T17:00:00+03:00', 'mon', 'Сегодня, 14 декабря', [m]);
expect('2026-12-14T19:59:59+03:00', 'mon', 'Сегодня, 14 декабря', [m]);
expect('2026-12-14T20:00:00+03:00', 'tue', 'Завтра, 15 декабря', [f]);
expect('2026-12-31T15:00:00Z', 'fri', 'Завтра, 1 января', [a, f]);
expect('2027-01-01T18:50:00+03:00', 'mon', 'Понедельник, 4 января', [a, m]);
expect('2024-02-28T20:30:00+03:00', 'thu', 'Завтра, 29 февраля', [f]);

// A single weekly slot can roll over to the same weekday next week.
const once = { slots: { mon: '9:00–10:00' } };
expect('2026-12-14T09:00:00+03:00', 'mon', 'Понедельник, 21 декабря', [once], [once]);
expect('2026-12-14T08:59:00+03:00', 'mon', 'Сегодня, 14 декабря', [once, a], [a, once]);
assert.equal(nextTraining([]), null);
assert.equal(nextTraining([{ slots: {} }]), null);
assert.ok(nextTraining(branches).sessions.length);
console.log('Pass: 16 schedule checks', process.env.TZ);
