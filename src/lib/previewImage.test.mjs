import test from 'node:test';
import assert from 'node:assert/strict';
import { storyPreview, visualOrder, wrapTitle } from './previewImage.mjs';

test('Hebrew is reversed for drawing but numbers keep their order', () => {
  assert.equal(visualOrder('כלא'), 'אלכ');
  assert.equal(visualOrder('גדוד 890'), '890 דודג');
  assert.equal(visualOrder('Un piano'), 'Un piano');
});

test('long titles wrap to at most three lines', () => {
  assert.ok(wrapTitle('אני מעריץ אנשים עד הרגע שבו הם פותחים את הפה').lines.length <= 3);
  assert.deepEqual(wrapTitle('כלא').lines, ['כלא']);
});

test('previews are PNG files', async () => {
  const png = await storyPreview({ title: 'Un piano', language: 'spanish' });
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
});
