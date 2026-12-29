import test from 'node:test';
import assert from 'node:assert/strict';
import { findNextStory, partTitle, seriesLabel } from './series.mjs';

const make = (title, extra = {}) => ({ data: { title, language: 'spanish', ...extra } });
const single = make('Un piano');
const two = make('Memorias - 2 - Dos', { series: 'Memorias', part: 2 });
const one = make('Memorias - 1 - Uno', { series: 'Memorias', part: 1 });
const other = make('Acorde F');
const english = make('Hello', { language: 'english' });
const stories = [single, two, one, other, english];

test('part titles drop the series prefix', () => {
  assert.equal(partTitle(two.data), 'Dos');
  assert.equal(partTitle(single.data), 'Un piano');
});

test('series labels count the parts', () => {
  assert.equal(seriesLabel(two, stories), 'Memorias, part 2 of 2');
  assert.equal(seriesLabel(single, stories), '');
});

test('next story follows the series, then the language', () => {
  assert.equal(findNextStory(one, stories), two);
  assert.equal(findNextStory(two, stories), other);
  assert.equal(findNextStory(other, stories), single);
  assert.equal(findNextStory(single, stories), one);
  assert.equal(findNextStory(english, stories), undefined);
});
