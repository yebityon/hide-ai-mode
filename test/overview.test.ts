import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OVERVIEW_TARGET, TAB_TARGET, loadPage, query } from './helpers/page.ts';

const RESULTS = '<div id="center_col"><div id="rso"><a href="/x" id="result">result</a></div></div>';

const OVERVIEW = (heading = 'AI による概要') => `
  <div id="rcnt"><div role="main" id="main">
    <div id="wrap"><div data-hveid="A" id="outer"><div data-hveid="B" id="inner"><div id="m-x-content">
      <div role="heading" id="h">${heading}</div></div></div></div><button id="more">もっと見る</button></div>
    ${RESULTS}</div></div>`;

function targeted(doc: Document): string[] {
  return [...doc.querySelectorAll(`.${OVERVIEW_TARGET}`)].map(el => el.id);
}

describe('AI Overview', () => {
  it('targets the outermost data-hveid block, not the inner one or #m-x-content', async () => {
    const { document } = await loadPage(OVERVIEW());
    assert.deepEqual(targeted(document), ['outer']);
  });

  it('matches the English and Korean headings, and headings with NBSP and extra spaces', async () => {
    for (const heading of ['AI Overview', 'AI 개요', 'AI&nbsp; による概要 ']) {
      const { document } = await loadPage(OVERVIEW(heading));
      assert.deepEqual(targeted(document), ['outer'], heading);
    }
  });

  it('ignores other headings and partial matches', async () => {
    const { document } = await loadPage(OVERVIEW('関連する質問') + '<h2 id="h2">AI による概要について</h2>');
    assert.deepEqual(targeted(document), []);
  });

  it('never targets a data-hveid ancestor holding the results, and falls back to #m-x-content', async () => {
    const { document } = await loadPage(`<div id="rcnt"><div role="main"><div data-hveid="A" id="above"><div id="m-x-content"><h2>AI Overview</h2></div>
      ${RESULTS}</div></div></div>`);
    assert.deepEqual(targeted(document), ['m-x-content']);
  });

  it('targets #m-x-content on a page without #rso', async () => {
    const { document } = await loadPage('<div data-hveid="A" id="no-rso"><div id="m-x-content"><h2>AI Overview</h2></div></div>');
    assert.deepEqual(targeted(document), ['m-x-content']);
  });

  it('stops at the child of #rcnt', async () => {
    const { document } = await loadPage(`<div id="rcnt"><div data-hveid="A" id="direct"><h2>AI Overview</h2></div></div>${RESULTS}`);
    assert.deepEqual(targeted(document), ['direct']);
  });

  it('does not use an "xxx" / "xxx-header" id pair', async () => {
    const { document } = await loadPage(`<div id="rcnt"><div role="main"><div id="ov"><div id="ov-header"><h2>AI Overview</h2></div></div>${RESULTS}</div></div>`);
    assert.deepEqual(targeted(document), []);
  });
});

describe('AI Mode tab', () => {
  it('targets a search link labelled AI Mode, and no other tab or link', async () => {
    const { document } = await loadPage(`<a href="/search?q=x&udm=50" id="tab">AI モード</a>
      <a href="/search?q=x&tbm=isch" id="img">画像</a><a href="https://example.com/" id="ext">AI モード</a>`);
    assert.equal(query(document, '#tab').classList.contains(TAB_TARGET), true);
    assert.equal(query(document, '#img').classList.contains(TAB_TARGET), false);
    assert.equal(query(document, '#ext').classList.contains(TAB_TARGET), false);
  });
});
