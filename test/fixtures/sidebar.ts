// Shapes taken from Google pages (trimmed). `v` changes every generated value
// (class, jsname, jscontroller, data-xid, data-lhsb, generated ids).

export const PANEL = (v = '') => `
  <div class="ho072b${v}" data-xid="BVEPif${v}" role="navigation" aria-label="AI Mode history" id="panel">
    <div class="lfsUlf${v}"><div data-xid="KciT0b${v}"><button aria-label="Close sidebar"></button></div>
      <div id="aim-lhs-panel-threads-view-container${v}">Thread title</div>
      <div role="button" aria-label="Settings" id="panel-settings"></div></div>
  </div>`;

export const HISTORY = (id: string, v = '') =>
  `<a jscontroller="zLjACb${v}" class="FyY3Xc${v}" aria-label="AI Mode history" role="button" id="${id}"><svg></svg></a>`;

export const OPEN_BTN = (v = '') =>
  `<button jsname="JIu0P${v}" class="ONx74b${v}" aria-label="Open sidebar" id="open"><svg></svg></button>`;

// English results page, sidebar closed.
export const RAIL = (v = '') => `
  <div data-below-delight id="rail-wrap"><div jscontroller="r8E4Ze${v}" class="X1pLC${v}" data-lhsr id="rail-outer">
    <div jsname="lz2xLb${v}" class="PnNbc${v}" data-lhss><div class="Y7RjWd${v}" data-lhsb="rail${v}" id="rail">
      <div class="V4YGke${v}">
        <button class="iXiiDe${v}" aria-label="Open sidebar" data-lhsb="open${v}" type="button" id="r-open"><span><svg aria-hidden="true" focusable="false"></svg></span></button>
        <button class="iXiiDe${v}" aria-label="New thread" data-lhsb="new${v}" type="button" id="r-new"><span><svg></svg></span></button></div>
      <div class="ldelsc${v}"><button class="iXiiDe${v}" aria-label="Settings" data-lhsb="settings${v}" type="button" id="r-settings"><span><svg></svg></span></button></div>
    </div></div>
    <div jsname="WV63Te${v}" data-jiis="up" data-async-type="folif" class="yp"></div></div></div>
  <div data-below-delight jsname="yeSxwc${v}" class="LZ2xrf${v}" id="logo-wrap"><a href="/" aria-label="Go to Google Home" id="logo-home"><svg></svg></a></div>`;

// The sidebar's logo group: "G" icon and "Google" wordmark.
export const LOGO = (v = '') => `
  <div data-below-delight jsname="yeSxwc${v}" class="LZ2xrf${v}" id="slogo-wrap"><div class="TZtsVb${v}">
    <div class="Xxaq7d${v} iZUKEe${v}" jsname="DPgPjf${v}"><a href="/webhp" aria-label="Go to Google Home" id="slogo-g"><svg viewBox="0 0 24 24"><foreignObject><div style="width:100%"></div></foreignObject></svg></a></div>
    <div class="ClyRp${v}"><span class="wRzEfb${v}"><div jscontroller="jywEkf${v}" class="y1yadf${v}" jsshadow style="z-index:1"><span jsname="bN97Pc${v}" jsslot><span class="zqy54c${v}">
      <a href="/webhp" aria-label="Google Search" id="slogo-word"><svg viewBox="0 0 92 30"></svg></a></span></span></div></span></div>
  </div></div>`;

// The search box logo has the same label as the sidebar's "G" icon.
export const FORM_LOGO = `<form id="tsf" role="search"><div><div class="logo"><a href="/" aria-label="Go to Google Home" id="form-logo"><svg></svg></a></div></div><textarea name="q"></textarea></form>`;

export const PAGE = (v = '') => `
  <form id="sf"><textarea name="q"></textarea></form>
  <div class="Q3DXx${v}" id="bar"><span style="display:contents">${HISTORY('h1', v)}</span>
    <div jscontroller="w4UyN" id="og-te" aria-label="Settings" role="button"></div></div>
  <div jsname="OrGtaf${v}" id="sticky">${HISTORY('h2', v)}<a href="/" aria-label="Go to Google Home" id="home"></a></div>
  <div data-below-delight id="hdr"><a id="logo">Google</a>${OPEN_BTN(v)}</div>
  <div id="host">${PANEL(v)}</div>
  <div id="rcnt"><div id="rso"><a href="/x" id="result">result</a></div></div>`;

const TIP = (label: string) =>
  `<div tabindex="-1" aria-hidden="false"><div aria-hidden="true"><div></div><div>${label}</div></div></div>`;

// Japanese results page: tooltips, an empty aria-hidden button and a settings menu.
export const JA_SIDEBAR = (v = '') => `
  <div id="ja-wrap"><div class="s${v}" tabindex="-1" aria-hidden="false" id="ja-side"><div class="e${v}"></div>
    <div aria-hidden="false" id="ja-rail"><button class="g${v}" aria-hidden="true" tabindex="-1"></button>
      <div><div><div><button jsname="JIu0P${v}" aria-label="サイドバーを開く" id="ja-open"><svg aria-hidden="true"></svg></button></div>${TIP('サイドバーを開く')}</div>
        <div><button aria-label="新しいスレッド" id="ja-new"><svg aria-hidden="true"></svg></button>${TIP('新しいスレッド')}</div></div>
      <div><div><div><div><div role="button" aria-label="設定" aria-controls="jacna_${v}_1" tabindex="0" aria-expanded="false" id="ja-settings"><svg aria-hidden="true"></svg></div>
        <div id="jacna_${v}_1" tabindex="-1"><div role="list">
          <div role="listitem"><button tabindex="-1"><span><svg aria-hidden="true"></svg></span><span>AI モードで共有した公開リンクを管理</span></button></div>
          <div role="listitem"><a tabindex="-1" href="https://myactivity.google.com/" id="ja-menu-link"><span>検索履歴</span></a></div></div></div></div></div>
        ${TIP('設定')}</div></div></div>
    <div role="navigation" tabindex="-1" aria-label="AI モードの履歴" id="ja-panel"><button aria-label="閉じる"></button>
      <button><span>新しいスレッド</span></button><div>スレッドを検索</div></div>
  </div><div class="o${v}"></div></div>`;

export const JA_LOGO = (v = '') => LOGO(v).replace('Go to Google Home', 'Google ホームへ').replace('Google Search', 'Google 検索');

export const JA_FORM_LOGO = FORM_LOGO.replace('Go to Google Home', 'Google ホームへ');

export const DOODLE_TITLE = '2026年の大晦日';

// The sidebar's logo group on a doodle day: both links carry the doodle's title, which changes with every doodle.
export const DOODLE_LOGO = (v = '') => `
  <div data-below-delight jsname="yeSxwc${v}" class="LZ2xrf${v}" id="dlogo-wrap"><div class="TZtsVb${v}">
    <div class="Xxaq7d${v} iZUKEe${v} TlvHke${v}" jsname="DPgPjf${v}"><a href="https://www.google.com/webhp?hl=ja&amp;sa=X" aria-label="${DOODLE_TITLE}" id="dlogo-g"><img alt="${DOODLE_TITLE}" data-doodle="1" src="/logos/doodles/2026/a.gif"></a></div>
    <div class="ClyRp${v} IZFsxc${v}"><a href="https://www.google.com/webhp?hl=ja&amp;sa=X" aria-label="${DOODLE_TITLE}" id="dlogo-word"><img height="33" width="92" loading="lazy" alt="${DOODLE_TITLE}" data-doodle="1" src="/logos/doodles/2026/b.png"></a></div>
  </div></div>`;

// The search box logo becomes the doodle too. Its link has no label and points to the same home page.
export const DOODLE_FORM_LOGO = `<form id="dsf" role="search"><div><div class="logo"><a href="https://www.google.com/webhp?hl=ja&amp;sa=X" id="dform-logo"><img alt="${DOODLE_TITLE}" data-doodle="1" src="/logos/doodles/2026/c.png"></a></div></div><textarea name="q"></textarea></form>`;

// Japanese homepage: the logo group and the strip share one rail, and the logo group carries style sheets.
export const JA_HOME = (v = '') => `
  <div id="home-wrap"><div jscontroller="r8E4Ze${v}" class="X1pLC${v}" id="home-rail"><div class="HxXCXc${v}"><header class="RHL8Vb${v}">
    <style>.RHL8Vb${v}{height:88px}</style>
    <div jsname="yeSxwc${v}" class="LZ2xrf${v}" id="home-logo"><style>.LZ2xrf${v}{position:fixed}</style><style>.TZtsVb${v}{top:0}</style>
      <div class="TZtsVb${v}"><div class="Xxaq7d${v}"><style>.iZUKEe${v}{top:37px}</style>
        <a href="/webhp" aria-label="Google ホームへ" id="home-g"><svg aria-hidden="true"></svg></a></div>
        <div class="ClyRp${v}"><style>.ClyRp${v}{top:32px}</style><span><div class="y1yadf${v}" jsshadow style="z-index:1"><style>.y1yadf${v}{display:inline-block}</style>
          <span jsslot><span><a href="/webhp" aria-label="Google 検索" id="home-word"><svg aria-hidden="true"></svg></a></span></span></div></span></div>
      </div></div></header></div>${JA_SIDEBAR(v)}</div></div>
  <div id="home-bar"><a aria-label="Gmail " href="https://mail.google.com/" id="gmail">Gmail</a></div>
  <div id="home-main"><svg role="img" aria-label="Google" id="big-logo"></svg><form role="search" id="hsf"><textarea name="q" aria-label="検索"></textarea></form></div>`;
