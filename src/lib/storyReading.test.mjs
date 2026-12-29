import test from 'node:test';
import assert from 'node:assert/strict';
import { formatReadingTime, storyOpening } from './storyReading.mjs';

test('reading time rounds to minutes and never drops below one', () => {
  assert.equal(formatReadingTime('one two three'), '1 min read');
  assert.equal(formatReadingTime('word '.repeat(1000)), '5 min read');
});

test('short stories are returned whole', () => {
  assert.equal(storyOpening('A short\n\nstory.'), 'A short story.');
});

test('an opening ends on a whole sentence when one is long enough', () => {
  const first = `${'word '.repeat(19)}end.`;
  assert.equal(storyOpening(`${first} ${'more '.repeat(60)}`), first);
});

test('a long first sentence is cut with an ellipsis', () => {
  assert.equal(storyOpening('word '.repeat(60), 5), 'word word word word word…');
});
