import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { sidebarMarkingTests } from './cases/sidebar.ts';
import { sidebarSnapshotTests } from './cases/sidebar-snapshots.ts';
import { JA_SIDEBAR, LOGO, PAGE, PANEL, RAIL } from './fixtures/sidebar.ts';
import {
  OVERVIEW_ON, ROOT, SIDEBAR_ON, SIDEBAR_TARGET, TAB_ON,
  assertHidden, assertVisible, loadPage, query, tick,
} from './helpers/page.ts';
import { withContentScript } from './helpers/sidebar.ts';

describe('content script with src/content/sidebar.ts', () => {
  describe('CSS contract', () => {
    it('hides elements with the target class only while <html> has the switch class', () => {
      const css = readFileSync(`${ROOT}static/hide-ai.css`, 'utf8');
      assert.match(css, new RegExp(`html\\.${SIDEBAR_ON}\\s+\\.${SIDEBAR_TARGET}\\s*\\{\\s*display:\\s*none\\s*!important;?\\s*\\}`));
    });
  });

  describe('settings', () => {
    it('hides with the default settings before the stored settings arrive', async () => {
      const page = await loadPage(PAGE());
      assert.equal(page.sidebarOnBeforeStorage, true);
      assert.deepEqual(['panel', 'h1', 'h2', 'open'].filter(id => !page.markedBeforeStorage.includes(id)), []);
    });

    it('hides nothing while the setting is off', async () => {
      const { document } = await loadPage(PAGE() + RAIL() + LOGO() + JA_SIDEBAR(), { hideAiSidebar: false });
      assertVisible(document, '#panel', '#h1', '#h2', '#open', '#rail-wrap', '#slogo-wrap', '#ja-open', '#ja-panel');
    });

    it('keeps the tab and overview switches when only the sidebar is off', async () => {
      const { document } = await loadPage(PAGE(), { hideAiSidebar: false });
      const cl = document.documentElement.classList;
      assert.equal(cl.contains(TAB_ON), true);
      assert.equal(cl.contains(OVERVIEW_ON), true);
    });

    it('applies each setting independently', async () => {
      const { document } = await loadPage(PAGE(), { hideAiTab: false, hideAiOverview: true, hideAiSidebar: true });
      const cl = document.documentElement.classList;
      assert.equal(cl.contains(TAB_ON), false);
      assert.equal(cl.contains(OVERVIEW_ON), true);
      assertHidden(document, '#panel');
    });

    it('shows everything again without a reload when turned off', async () => {
      const page = await loadPage(PAGE() + RAIL());
      assertHidden(page.document, '#panel', '#rail-wrap');
      await page.change({ hideAiSidebar: false });
      assertVisible(page.document, '#panel', '#h1', '#h2', '#open', '#rail-wrap', '#r-open');
    });

    it('keeps later insertions visible while off, and hides them at once when turned on', async () => {
      const page = await loadPage(`<div id="host"></div>`);
      await page.change({ hideAiSidebar: false });
      query(page.document, '#host').innerHTML = PANEL();
      await tick();
      assertVisible(page.document, '#panel');
      await page.change({ hideAiSidebar: true });
      assertHidden(page.document, '#panel');
    });
  });

  sidebarMarkingTests(withContentScript);
  sidebarSnapshotTests(withContentScript);
});
