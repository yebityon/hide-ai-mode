import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SIDEBAR_TARGET, isSidebarHidden, parseHtml } from '../helpers/page.ts';
import { type SidebarLoader } from '../helpers/sidebar.ts';
import { NO_SNAPSHOTS, SNAPSHOTS, ariaLabel, labelsFor, readSnapshot } from '../helpers/snapshots.ts';

const labelled = (doc: Document, text: string) => [...doc.querySelectorAll('[aria-label]')].filter(el => ariaLabel(el) === text);
const shown = (els: Element[]) => els.filter(el => !isSidebarHidden(el));

export function sidebarSnapshotTests(load: SidebarLoader): void {
  describe('saved Google pages (test/snapshots)', { skip: NO_SNAPSHOTS }, () => {
    for (const file of SNAPSHOTS) {
      describe(file, async () => {
        const html = readSnapshot(file);
        const before = parseHtml(html);
        const { document } = await load(html);
        const L = labelsFor(before);
        const tops = [...document.querySelectorAll(`.${SIDEBAR_TARGET}`)].filter(el => !el.parentElement?.closest(`.${SIDEBAR_TARGET}`));

        it('hides the strip, the history buttons and the sidebar logo', () => {
          assert.deepEqual(L.hidden.filter(text => shown(labelled(document, text)).length > 0), []);
        });

        it('targets nothing labelled except sidebar parts', () => {
          assert.ok(tops.length > 0);
          const inside = tops.flatMap(top => [top, ...top.querySelectorAll('[aria-label]')]).filter(el => el.hasAttribute('aria-label')).map(ariaLabel);
          assert.deepEqual(inside.filter(text => !L.allowed.includes(text)), []);
        });

        it('removes no element', () => {
          assert.equal(document.querySelectorAll('*').length, before.querySelectorAll('*').length);
        });

        if (before.getElementById('rso')) {
          it('targets only body children that hold the strip or the sidebar logo', () => {
            const holdsSidebar = (el: Element) => [L.hidden[0], L.hidden.at(-1)].some(text =>
              [...el.querySelectorAll('a[aria-label], button[aria-label]')].some(c => ariaLabel(c) === text));
            const sidebarTops = [...document.body.children].filter(holdsSidebar);
            const targetedTops = [...document.body.children].filter(el => el.classList.contains(SIDEBAR_TARGET));
            assert.deepEqual(targetedTops, sidebarTops);
          });

          it('keeps the search box logo, the form and every result link', () => {
            const formLogos = (doc: Document) => [...doc.querySelectorAll('form [aria-label]')].filter(el => ariaLabel(el) === L.home);
            assert.ok(formLogos(before).length > 0);
            assert.equal(shown(formLogos(document)).length, formLogos(before).length);
            assert.equal(shown([...document.querySelectorAll('form')]).length, document.querySelectorAll('form').length);
            const links = [...document.querySelectorAll('#rso a[href]')];
            assert.ok(links.length > 0);
            assert.equal(shown(links).length, links.length);
          });
        } else {
          it('keeps the big logo, the search box, the header links and the footer', () => {
            const keep = ['svg[role="img"][aria-label="Google"]', 'form[role="search"]', 'textarea[name="q"]', 'a[aria-label^="Gmail"]', '[role="contentinfo"]'];
            assert.deepEqual(keep.filter(s => { const el = document.querySelector(s); return !el || isSidebarHidden(el); }), []);
          });
        }
      });
    }
  });
}
