const {test} = require('node:test');
const assert = require('node:assert/strict');
const M = require('../lesson-model.js');

test('a mote widens through the tunnel and reaches the line at the note time', () => {
  const note = M.timeline(M.original())[1];
  assert.equal(M.moteFrame(note, note.seconds - M.MOTE_LEAD - .01), null);
  const entrance = M.moteFrame(note, note.seconds - M.MOTE_LEAD);
  const midway = M.moteFrame(note, note.seconds - M.MOTE_LEAD / 2);
  assert.equal(entrance.y, 12);
  assert.equal(midway.y, 47);
  assert.deepEqual(M.moteFrame(note, note.seconds), {lane:3, progress:1, x:80, y:82});
  assert.equal(M.moteFrame(note, note.seconds + .17), null);
});

test('edited tempo changes arrival time without changing the lane', () => {
  const chart = M.original();
  const faster = {...chart, tempo: chart.tempo * 2};
  const before = M.timeline(chart)[2], after = M.timeline(faster)[2];
  assert.equal(before.seconds, after.seconds * 2);
  assert.deepEqual(M.moteFrame(before, before.seconds), M.moteFrame(after, after.seconds));
});
