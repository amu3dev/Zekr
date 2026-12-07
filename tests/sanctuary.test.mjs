import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getRingPoint, MISBAHA_SEPARATOR_SLOTS, TOTAL_BEADS } from '../src/beads.ts';
import { initialCounterState } from '../src/counter.ts';
import { DEFAULT_VISUAL_STYLE, isVisualStyle } from '../src/visualStyle.ts';
import { adapterFixture } from './support/async-storage-adapters.mjs';

const VIEWBOX = 360;
const CENTER = VIEWBOX / 2;
const BEAD_RADIUS = 139;
const BEAD_SIZE = 7.2;
const SEPARATOR_OUTER_SPAN = 5.0;
const VISUAL_STYLE_KEY = '@dhikr/visual-style/v1';

test('misbaha separators sit cleanly between beads 11↔12 and 22↔23 without overlap', () => {
  assert.deepEqual([...MISBAHA_SEPARATOR_SLOTS], [10.5, 21.5]);

  const beads = Array.from({ length: TOTAL_BEADS }, (_, id) =>
    getRingPoint(id, TOTAL_BEADS, CENTER, BEAD_RADIUS),
  );
  for (let i = 0; i < beads.length; i += 1) {
    for (let j = i + 1; j < beads.length; j += 1) {
      const dist = Math.hypot(beads[i].x - beads[j].x, beads[i].y - beads[j].y);
      assert.ok(dist > BEAD_SIZE * 2, `Beads ${i} and ${j} overlap (${dist})`);
    }
  }

  for (const slot of MISBAHA_SEPARATOR_SLOTS) {
    const sep = getRingPoint(slot, TOTAL_BEADS, CENTER, BEAD_RADIUS);
    for (let id = 0; id < beads.length; id += 1) {
      const dist = Math.hypot(sep.x - beads[id].x, sep.y - beads[id].y);
      assert.ok(
        dist > BEAD_SIZE + SEPARATOR_OUTER_SPAN,
        `Separator ${slot} overlaps bead ${id} (${dist} <= ${BEAD_SIZE + SEPARATOR_OUTER_SPAN})`,
      );
    }
  }

  // Finial anchor and top spire remain inside the 0..360 viewBox and above bead 0.
  const finialAnchorY = CENTER - BEAD_RADIUS - BEAD_SIZE - 8;
  const scale = 24 / 28;
  const crescentTopY = finialAnchorY - 27 * scale;
  const tasselBottomY = finialAnchorY + 6.2 * scale + 1.2 * scale;
  const beadZeroTopY = CENTER - BEAD_RADIUS - BEAD_SIZE;
  assert.ok(crescentTopY >= 0, `Finial spire clips top viewBox (${crescentTopY})`);
  assert.ok(tasselBottomY < beadZeroTopY, `Tassel overlaps bead 0 (${tasselBottomY} >= ${beadZeroTopY})`);
});

test('visual style validation accepts only registered sanctuary and classic styles', () => {
  assert.equal(DEFAULT_VISUAL_STYLE, 'sanctuary');
  assert.equal(isVisualStyle('sanctuary'), true);
  assert.equal(isVisualStyle('classic'), true);

  for (const invalid of ['', 'Sanctuary', 'CLASSIC', 'modern', null, undefined, 0, {}, []]) {
    assert.equal(isVisualStyle(invalid), false, `Should reject ${String(invalid)}`);
  }
});

for (const platform of ['native', 'web']) {
  test(`${platform}: missing visual style initializes sanctuary default without writing and isolates updates`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const counterJSON = JSON.stringify({ ...initialCounterState, count: 44, target: 33 });
    const { storage, disk, calls } = adapterFixture(platform, [
      ['@dhikr/counter-state/v1', counterJSON],
    ]);

    await storage.visualStylePersistence.initialize();
    assert.equal(storage.visualStylePersistence.getSnapshot().hydration, 'ready');
    assert.equal(storage.visualStylePersistence.getSnapshot().value, 'sanctuary');
    assert.equal(calls.writes.length, 0);

    const updated = storage.visualStylePersistence.update(() => 'classic');
    assert.equal(updated, 'classic');
    assert.equal(await storage.visualStylePersistence.flush(), true);
    assert.equal(disk.get(VISUAL_STYLE_KEY), 'classic');
    assert.equal(disk.get('@dhikr/counter-state/v1'), counterJSON);
  });

  test(`${platform}: corrupt or empty visual style payload fails closed and recovers on retry`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    for (const badValue of ['invalid', '']) {
      const { storage, disk, calls } = adapterFixture(platform, [[VISUAL_STYLE_KEY, badValue]]);
      await storage.visualStylePersistence.initialize();
      assert.equal(storage.visualStylePersistence.getSnapshot().hydration, 'error');

      // Updates while in error state must not modify or overwrite stored data.
      storage.visualStylePersistence.update(() => 'classic');
      assert.equal(await storage.visualStylePersistence.flush(), false);
      assert.equal(disk.get(VISUAL_STYLE_KEY), badValue);
      assert.equal(calls.writes.length, 0);

      // Once valid data is available, retry recovers cleanly.
      disk.set(VISUAL_STYLE_KEY, 'classic');
      await storage.visualStylePersistence.retry();
      assert.equal(storage.visualStylePersistence.getSnapshot().hydration, 'ready');
      assert.equal(storage.visualStylePersistence.getSnapshot().value, 'classic');
    }
  });
}
