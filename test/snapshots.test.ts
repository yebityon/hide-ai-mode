import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OVERVIEW_TARGET, loadHtml, parseHtml } from './helpers/page.ts';
import { NO_SNAPSHOTS, SNAPSHOTS, labelsFor, readSnapshot } from './helpers/snapshots.ts';

describe('AI Overview on saved Google pages (test/snapshots)', { skip: NO_SNAPSHOTS }, () => {
  for (const file of SNAPSHOTS) {
    describe(file, async () => {
      const html = readSnapshot(file);
      const before = parseHtml(html);
      if (!before.getElementById('rso')) return;
      const { document } = await loadHtml(html);
      const L = labelsFor(before);

      it('targets every AI Overview heading', () => {
        const headings = [...document.querySelectorAll('[role="heading"], h1, h2, h3')].filter(el => el.textContent?.trim() === L.overview);
        assert.deepEqual(headings.filter(el => !el.closest(`.${OVERVIEW_TARGET}`)), []);
      });

      it('keeps result links outside the AI Overview', { todo: 'an AI Overview inside "People also ask" hides that whole block' }, () => {
        assert.deepEqual([...document.querySelectorAll('#rso a[href]')].filter(el => el.closest(`.${OVERVIEW_TARGET}`)).length, 0);
      });
    });
  }
});
