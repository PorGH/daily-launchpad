// Self-check for the new-day logic. Run: node test.js
const assert = require('assert');
const { newDay, defaults, todayString } = require('./app.js');

const s = { ...defaults(), lastDate: '2026-12-18', ticks: ['coop@07:00'], dump: ['idea'] };

assert.strictEqual(newDay({ ...s, lastDate: '2026-12-19' }, '2026-12-19').ticks.length, 1, 'same day keeps ticks');

const unfinished = newDay({ ...s, oneThing: { text: 'Edit video', done: false } }, '2026-12-19');
assert.deepStrictEqual(unfinished.ticks, [], 'new day clears ticks');
assert.strictEqual(unfinished.oneThing.text, 'Edit video', 'unfinished One Thing stays');
assert.deepStrictEqual(unfinished.dump, ['idea'], 'brain dump is kept');
assert.strictEqual(unfinished.lastDate, '2026-12-19');

const finished = newDay({ ...s, oneThing: { text: 'Post on Threads', done: true } }, '2026-12-19');
assert.deepStrictEqual(finished.oneThing, { text: '', done: false }, 'finished One Thing clears');

assert.strictEqual(todayString(new Date(2026, 0, 5)), '2026-01-05');
console.log('All checks passed');
