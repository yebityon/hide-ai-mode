import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DOODLE_FORM_LOGO, DOODLE_LOGO, DOODLE_TITLE, FORM_LOGO, HISTORY, JA_FORM_LOGO, JA_HOME, JA_LOGO, JA_SIDEBAR, LOGO,
  OPEN_BTN, PAGE, PANEL, RAIL,
} from '../fixtures/sidebar.ts';
import {
  SIDEBAR_TARGET, assertHidden, assertNotTargeted, assertTargeted, assertVisible, parsePage, query,
} from '../helpers/page.ts';
import { openPage, type SidebarLoader } from '../helpers/sidebar.ts';

export function sidebarMarkingTests(load: SidebarLoader): void {
  describe('history panel and header history buttons', () => {
    it('hides the panel, both history buttons and the open button', async () => {
      const { document } = await openPage(load, PAGE());
      assertHidden(document, '#panel', '#h1', '#h2', '#open');
    });

    it('keeps the wrappers, the logo, header settings, the home link, the form and the results', async () => {
      const { document } = await openPage(load, PAGE());
      assertVisible(document, '#bar', '#sticky', '#hdr', '#logo', '#og-te', '#home', '#host', '#sf', '#rso', '#result');
    });

    it('gives the same result when every generated value differs', async () => {
      const { document } = await openPage(load, PAGE('-changed'));
      assertHidden(document, '#panel', '#h1', '#h2', '#open');
      assertVisible(document, '#logo', '#og-te', '#home');
    });

    it('ignores the label on an element of another role', async () => {
      const { document } = await openPage(load, `<div id="h">
        <div aria-label="AI Mode history" id="no-role"></div>
        <a aria-label="AI Mode history" href="/x" id="plain-link"></a>
        <div role="navigation" aria-label="Open sidebar" id="nav-open"></div>
        <section role="region" aria-label="AI Mode history" id="region"></section></div>`);
      assertVisible(document, '#no-role', '#plain-link', '#nav-open', '#region');
    });

    it('ignores other labels and unlabelled elements', async () => {
      const { document } = await openPage(load, `<div id="h">
        <button aria-label="Close sidebar" id="close"></button>
        <div role="navigation" aria-label="Main menu" id="nav"></div>
        <button aria-label="AI Mode" id="aimode"></button>
        <button id="nolabel"></button></div>`);
      assertVisible(document, '#close', '#nav', '#aimode', '#nolabel');
    });

    it('matches labels with NBSP and extra spaces', async () => {
      const { document } = await openPage(load, `<div id="h">
        <a role="button" aria-label="AI Mode&nbsp; history " id="h-ws"></a>
        <button aria-label="&nbsp;Open sidebar" id="o-ws"></button></div>`);
      assertHidden(document, '#h-ws', '#o-ws');
    });

    it('ignores labels of unlisted languages', async () => {
      const { document } = await openPage(load, `<div id="h"><a role="button" aria-label="AI 모드 기록" id="ko"></a></div>`);
      assertVisible(document, '#ko');
    });

    it('never hides a labelled element that holds a form or sits inside the results', async () => {
      const { document } = await openPage(load, `<div role="navigation" aria-label="AI Mode history" id="p"><form id="sf"></form></div>
        <div id="rso"><button aria-label="Open sidebar" id="in-rso"></button></div>`);
      assertVisible(document, '#p', '#in-rso');
    });
  });

  describe('collapsed strip', () => {
    it('targets the outermost wrapper, so no background is left', async () => {
      const { document } = await openPage(load, PAGE() + RAIL());
      assertTargeted(document, '#rail-wrap');
      assertHidden(document, '#r-open', '#r-new', '#r-settings');
    });

    it('keeps the logo wrapper next to it, header settings and the rest', async () => {
      const { document } = await openPage(load, PAGE() + RAIL());
      assertVisible(document, '#logo-wrap', '#logo-home', '#og-te', '#hdr', '#logo', '#home', '#sf', '#rso', '#result');
    });

    it('gives the same result when every generated value differs', async () => {
      const { document } = await openPage(load, PAGE('-changed') + RAIL('-changed'));
      assertTargeted(document, '#rail-wrap');
      assertVisible(document, '#logo-home', '#og-te');
    });

    it('targets a wrapper holding both the panel and the open button', async () => {
      const { document } = await openPage(load, `<div id="both">${PANEL()}<button aria-label="Open sidebar" id="ob"></button></div><p id="t">text</p>`);
      assertTargeted(document, '#both');
      assertVisible(document, '#t');
    });

    it('stops below an ancestor with text, a link, an image or another button', async () => {
      const { document } = await openPage(load, `
        <div id="outer">Some text<div id="inner"><button aria-label="Open sidebar"></button><button aria-label="New thread"></button></div></div>
        <div id="outer2"><a href="/x" id="link"></a><div id="inner2"><button aria-label="Open sidebar"></button></div></div>
        <div id="outer3"><img id="pic"><div id="inner3"><button aria-label="Open sidebar"></button></div></div>
        <div id="outer4"><button aria-label="Search" id="search"></button><div id="inner4"><button aria-label="Open sidebar"></button></div></div>`);
      assertTargeted(document, '#inner', '#inner2', '#inner3', '#inner4');
      assertVisible(document, '#outer', '#outer2', '#link', '#outer3', '#pic', '#outer4', '#search');
    });

    it('never hides New thread or Settings without Open sidebar', async () => {
      const { document } = await openPage(load, `<div id="w"><button aria-label="New thread" id="nt"></button><button aria-label="Settings" id="st"></button>
        <div role="button" aria-label="Settings" id="st2"></div></div>`);
      assertVisible(document, '#nt', '#st', '#st2');
    });

    it('never targets body', async () => {
      const { document } = await openPage(load, `<button aria-label="Open sidebar" id="lone"></button>`);
      assertHidden(document, '#lone');
      assert.equal(document.body.classList.contains(SIDEBAR_TARGET), false);
    });

    it('stops below a form', async () => {
      const { document } = await openPage(load, `<form id="sf"><div id="in-form"><button aria-label="Open sidebar" id="o"></button></div></form>`);
      assertTargeted(document, '#in-form');
      assertVisible(document, '#sf');
    });
  });

  describe('sidebar logo group', () => {
    it('targets the outermost wrapper holding the "G" icon and the wordmark', async () => {
      const { document } = await openPage(load, LOGO() + FORM_LOGO + PAGE());
      assertTargeted(document, '#slogo-wrap');
      assertHidden(document, '#slogo-g', '#slogo-word');
    });

    it('keeps the search box logo, which has the same label as the "G" icon', async () => {
      const { document } = await openPage(load, LOGO() + FORM_LOGO + PAGE());
      assertVisible(document, '#tsf', '#form-logo', '#home', '#og-te', '#sf', '#rso', '#result');
    });

    it('gives the same result when every generated value differs', async () => {
      const { document } = await openPage(load, LOGO('-changed') + FORM_LOGO);
      assertTargeted(document, '#slogo-wrap');
      assertVisible(document, '#form-logo');
    });

    it('never hides the wordmark or the "G" icon alone, a group with text, or a non-link', async () => {
      const { document } = await openPage(load, `
        <div id="w1"><a href="/" aria-label="Google Search" id="lone-word"></a></div>
        <div id="w2"><a href="/" aria-label="Go to Google Home" id="lone-g"></a></div>
        <div id="mix">Text<a href="/" aria-label="Google Search" id="mix-word"></a><a href="/" aria-label="Go to Google Home" id="mix-g"></a></div>
        <div id="w3"><button aria-label="Google Search" id="btn-word"></button><a href="/" aria-label="Go to Google Home"></a></div>`);
      assertVisible(document, '#lone-word', '#lone-g', '#mix-word', '#mix-g', '#btn-word');
    });

    it('ignores style and script text, but still stops at other text', async () => {
      const { document } = await openPage(load, `<div id="o7"><div id="i7"><a href="/" aria-label="Google 検索"></a><a href="/" aria-label="Google ホームへ"></a></div>
        <script>var x = 1;</script><style>p{color:red}</style><p>本文</p></div>`);
      assertTargeted(document, '#i7');
      assertVisible(document, '#o7');
    });
  });

  describe('sidebar logo on a doodle day', () => {
    const links = `<a href="https://www.google.com/webhp" aria-label="${DOODLE_TITLE}"><img alt="${DOODLE_TITLE}"></a>` +
      `<a href="https://www.google.com/webhp" aria-label="${DOODLE_TITLE}"><img alt="${DOODLE_TITLE}"></a>`;

    it('targets the outermost wrapper when a doodle replaces both links', async () => {
      const { document } = await openPage(load, DOODLE_LOGO() + DOODLE_FORM_LOGO + PAGE());
      assertTargeted(document, '#dlogo-wrap');
      assertHidden(document, '#dlogo-g', '#dlogo-word');
    });

    it('keeps the search box doodle, which links to the same home page', async () => {
      const { document } = await openPage(load, DOODLE_LOGO() + DOODLE_FORM_LOGO + PAGE());
      assertVisible(document, '#dsf', '#dform-logo', '#home', '#og-te', '#sf', '#rso', '#result');
    });

    it('gives the same result whatever the title, the image and every generated value are', async () => {
      const other = (html: string) => html.replaceAll(DOODLE_TITLE, 'Another doodle').replace(/<img [^>]*>/g, '<svg aria-hidden="true"></svg>');
      const { document } = await openPage(load, other(DOODLE_LOGO('-changed')) + other(DOODLE_FORM_LOGO));
      assertTargeted(document, '#dlogo-wrap');
      assertVisible(document, '#dform-logo');
    });

    it('gives the same result on google.co.jp', async () => {
      const jp = (html: string) => html.replaceAll('https://www.google.com/', 'https://www.google.co.jp/');
      const { document } = await openPage(load, jp(DOODLE_LOGO()) + jp(DOODLE_FORM_LOGO));
      assertTargeted(document, '#dlogo-wrap');
      assertVisible(document, '#dform-logo');
    });

    it('stops below an ancestor with text or another link', async () => {
      const { document } = await openPage(load, `
        <div id="do1"><div id="di1">${links}</div><p>本文</p></div>
        <div id="do2"><div id="di2">${links}</div><a href="/x" id="x">x</a></div>`);
      assertTargeted(document, '#di1', '#di2');
      assertVisible(document, '#do1', '#do2', '#x');
    });

    it('never hides a home link with text, an image link to another page, or a home link in the results', async () => {
      const { document } = await openPage(load, `
        <div id="t1"><a href="https://www.google.com/webhp?hl=ja" id="text-home">Google</a></div>
        <div id="t2"><a href="https://www.google.com/search?q=x" aria-label="${DOODLE_TITLE}" id="other-page"><img alt="${DOODLE_TITLE}"></a></div>
        <div id="rso"><a href="https://www.google.com/webhp" id="in-rso"><img alt=""></a></div>`);
      assertVisible(document, '#text-home', '#other-page', '#in-rso');
    });
  });

  describe('Japanese pages', () => {
    it('targets the outermost wrapper of the strip and the panel', async () => {
      const { document } = await openPage(load, JA_SIDEBAR() + `<a role="button" aria-label="AI モードの検索履歴" id="ja-h"></a><p id="t">text</p>` + FORM_LOGO);
      assertTargeted(document, '#ja-wrap');
      assertHidden(document, '#ja-open', '#ja-new', '#ja-settings', '#ja-menu-link', '#ja-panel', '#ja-h');
      assertVisible(document, '#t', '#tsf');
    });

    it('gives the same result when every generated value differs', async () => {
      const { document } = await openPage(load, JA_SIDEBAR('-changed'));
      assertTargeted(document, '#ja-wrap');
    });

    it('targets the logo group and keeps the search box logo', async () => {
      const { document } = await openPage(load, JA_LOGO() + JA_FORM_LOGO);
      assertTargeted(document, '#slogo-wrap');
      assertHidden(document, '#slogo-word');
      assertVisible(document, '#form-logo');
    });

    it('stops at other text, a focusable div, a link outside a menu, and a label of another language', async () => {
      const { document } = await openPage(load, `
        <div id="o1"><div id="i1"><button aria-label="サイドバーを開く"></button></div><div aria-hidden="true">別の文</div></div>
        <div id="o2"><div id="i2"><button aria-label="サイドバーを開く"></button></div><div tabindex="0"></div></div>
        <div id="o3"><div id="i3"><button aria-label="サイドバーを開く"></button></div><div><a href="/x">リンク</a></div></div>
        <div id="o5"><div id="i5"><button aria-label="Open sidebar"></button></div><button aria-label="新しいスレッド"></button></div>`);
      assertTargeted(document, '#i1', '#i2', '#i3', '#i5');
      assertVisible(document, '#o1', '#o2', '#o3', '#o5');
    });

    it('passes a wrapper with tabindex="-1"', async () => {
      const { document } = await openPage(load, `<div id="o4"><div id="i4"><button aria-label="サイドバーを開く"></button></div><div tabindex="-1"></div></div>`);
      assertTargeted(document, '#o4');
    });

    it('counts a menu as part of the strip only when a strip button opens it', async () => {
      const { document } = await openPage(load, `
        <div id="o"><div id="i"><button aria-label="サイドバーを開く"></button></div>
          <div aria-hidden="true"><button aria-controls="m"></button></div><div id="m"><a href="/x">リンク</a></div></div>
        <div id="o6"><div id="i6"><div role="button" aria-label="設定" aria-controls="m6"></div></div><div id="m6"><a href="/x">リンク</a></div></div>`);
      assertTargeted(document, '#i');
      assertVisible(document, '#o', '#m', '#o6');
    });

    it('targets the homepage rail holding both the logo group and the strip', async () => {
      const { document } = await openPage(load, JA_HOME());
      assertTargeted(document, '#home-wrap');
      assertHidden(document, '#home-g', '#home-word', '#ja-open', '#ja-panel');
      assertVisible(document, '#home-bar', '#gmail', '#home-main', '#big-logo', '#hsf');
    });

    it('gives the same homepage result when every generated value differs', async () => {
      const { document } = await openPage(load, JA_HOME('-changed'));
      assertTargeted(document, '#home-wrap');
    });
  });

  describe('marking again after a DOM change', () => {
    it('targets a panel and an open button added later', async () => {
      const page = await openPage(load, `<div id="host"></div>`);
      query(page.document, '#host').innerHTML = '<p id="other">text</p>' + PANEL() + OPEN_BTN();
      await page.update();
      assertHidden(page.document, '#panel', '#open');
      assertVisible(page.document, '#host', '#other');
    });

    it('targets a strip added later', async () => {
      const page = await openPage(load, `<div id="host"></div>`);
      query(page.document, '#host').innerHTML = RAIL();
      await page.update();
      assertHidden(page.document, '#rail-wrap');
      assertVisible(page.document, '#logo-home');
    });

    it('targets a logo group added later', async () => {
      const page = await openPage(load, `<div id="host"></div>`);
      query(page.document, '#host').innerHTML = LOGO();
      await page.update();
      assertHidden(page.document, '#slogo-wrap');
    });

    it('targets history buttons added next to existing content', async () => {
      const page = await openPage(load, `<div id="bar"><a href="/x" id="x">x</a></div>`);
      query(page.document, '#bar').insertAdjacentHTML('beforeend', HISTORY('late'));
      await page.update();
      assertHidden(page.document, '#late');
      assertVisible(page.document, '#bar', '#x');
    });

    it('changes nothing when run again on the same DOM', async () => {
      const page = await openPage(load, PAGE() + RAIL() + LOGO() + FORM_LOGO + JA_HOME());
      const targeted = () => [...page.document.querySelectorAll(`.${SIDEBAR_TARGET}`)];
      const first = targeted();
      await page.update();
      assert.deepEqual(targeted(), first);
    });
  });

  describe('DOM', () => {
    it('removes no element', async () => {
      const body = PAGE() + RAIL() + LOGO() + FORM_LOGO + JA_HOME();
      const { document } = await openPage(load, body);
      assert.equal(document.querySelectorAll('*').length, parsePage(body).querySelectorAll('*').length);
    });

    it('never targets html, body or a form', async () => {
      const { document } = await openPage(load, PAGE() + RAIL() + LOGO() + FORM_LOGO + JA_HOME());
      assertNotTargeted(document, 'html', 'body', '#sf', '#tsf', '#hsf');
    });
  });
}
