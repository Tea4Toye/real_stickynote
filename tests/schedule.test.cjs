const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../src/shared/domain.cjs');

const now = new Date(2026, 11, 4, 20, 0, 0);
test('a note dated tomorrow is snoozed until tomorrow starts, then wakes onto the screen', () => {
  const note = domain.scheduleNote(domain.createNote({ text: 'Plan the launch', board: 'Focus', dueDate: '2026-12-05' }, now), now);
  assert.equal(note.snoozedUntil, new Date(2026, 11, 5, 0, 0, 0).toISOString());
  assert.equal(domain.isSnoozed(note, now), true);
  assert.equal(domain.isScheduled(note, now), true);
  assert.equal(domain.isSnoozed(note, new Date(2026, 11, 5, 0, 0, 1)), false);
  assert.equal(note.floating, true);
});
test('notes due today, in the past or undated are not scheduled', () => {
  for (const dueDate of ['2026-12-04', '2026-12-01', null]) {
    const note = domain.scheduleNote(domain.createNote({ text: 'Now', dueDate }, now), now);
    assert.equal(note.snoozedUntil, null);
  }
});
test('a repeating note’s next copy waits for its day', () => {
  const done = domain.completeNote(domain.createNote({ text: 'Stretch', repeat: 'daily' }, now), now);
  const next = domain.scheduleNote(domain.nextOccurrence(done, now), now);
  assert.equal(next.dueDate, '2026-12-05');
  assert.equal(domain.isScheduled(next, now), true);
});
test('a manual snooze is not mistaken for a schedule', () => {
  const note = domain.snoozeNote(domain.createNote({ text: 'Later', dueDate: '2026-12-09' }, now), 60, now);
  assert.equal(domain.isScheduled(note, now), false);
});
