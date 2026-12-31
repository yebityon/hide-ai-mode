import { ariaLabelOf, normalizeText } from './text';

export const SIDEBAR_ON = 'hide-ai-sidebar-on';
const SIDEBAR_TARGET = 'hide-ai-sidebar-target';

type SidebarTarget = {
  roles: string;
  labels: readonly string[];
  // roles と labels に一致した要素から parentElement をたどる。中のボタンやリンクの aria-label が
  // すべてここにある間はたどり続け、最も外側の要素に SIDEBAR_TARGET を付ける。
  // ないと一致した要素だけに付き、「新しいスレッド」「設定」のボタンと、それらを並べた外枠の背景が残る。
  group?: readonly string[];
  // SIDEBAR_TARGET を付ける要素が、この aria-label を持つ要素を含まなければ付けない。
  // 「Google ホームへ」は検索ボックスのロゴにもあるので、labels に入れずここで確かめる。
  requires?: string;
};

const SIDEBAR_TARGETS: readonly SidebarTarget[] = [
  {
    roles: '[role="navigation"], button, [role="button"]',
    labels: ['AI Mode history', 'AI モードの履歴', 'AI モードの検索履歴'],
  },
  {
    roles: 'button, [role="button"]',
    labels: ['Open sidebar'],
    group: ['Open sidebar', 'New thread', 'Settings'],
  },
  {
    roles: 'button, [role="button"]',
    labels: ['サイドバーを開く'],
    group: ['サイドバーを開く', '新しいスレッド', '設定'],
  },
  {
    roles: 'a',
    labels: ['Google Search'],
    group: ['Google Search', 'Go to Google Home'],
    requires: 'Go to Google Home',
  },
  {
    roles: 'a',
    labels: ['Google 検索'],
    group: ['Google 検索', 'Google ホームへ'],
    requires: 'Google ホームへ',
  },
];

/**
 * body
 ├─ div                          ★ strip の外枠（ここまでたどる）
 │  └─ …
 │     ├─ div（strip）
 │     │  ├─ button「サイドバーを開く」   起点
 │     │  ├─ button「新しいスレッド」
 │     │  └─ [role=button]「設定」 ─ aria-controls で開くメニュー
 │     └─ [role=navigation]「AI モードの履歴」   ★ 先に SIDEBAR_TARGET を付ける（1 行目の定義）
 ├─ div                          ★ ロゴの外枠（ここまでたどる）
 │  └─ …
 │     ├─ a「Google ホームへ」（G アイコン）
 │     └─ a「Google 検索」（ワードマーク）   起点
 ├─ … a[role=button]「AI モードの検索履歴」   ★ 要素そのもの
 └─ … form（検索ボックス）       範囲に入れない
 */
const CONTENT = 'a, button, input, select, textarea, img, iframe, video, ' +
  '[role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';

function isSafeToHide(el: Element): boolean {
  return !el.matches('html, body, form') && !el.closest('#rso') &&
    !el.querySelector('#rso, form');
}

function isMarked(el: Element): boolean {
  return el.closest(`.${SIDEBAR_TARGET}`) !== null;
}

function groupAround(match: Element, labels: readonly string[]): Element {
  let group = match;
  for (let p = group.parentElement; p && isGroupPart(p, labels); p = p.parentElement) {
    group = p;
  }
  return group;
}

function isGroupPart(el: Element, labels: readonly string[]): boolean {
  if (!isSafeToHide(el)) return false;
  const menus = menusOf(el, labels);
  const isOwned = (node: Element) => isMarked(node) || menus.some(menu => menu.contains(node));
  return !hasUnownedText(el, labels, isOwned) &&
    [...el.querySelectorAll(CONTENT)].every(c =>
      isOwned(c) || c.closest('[aria-hidden="true"]') !== null || labels.includes(ariaLabelOf(c)));
}

function menusOf(el: Element, labels: readonly string[]): Element[] {
  return [...el.querySelectorAll('[aria-controls]')]
    .filter(c => labels.includes(ariaLabelOf(c)))
    .flatMap(c => (c.getAttribute('aria-controls') ?? '').split(/\s+/))
    .map(id => document.getElementById(id))
    .filter(menu => menu !== null);
}


function hasUnownedText(el: Element, labels: readonly string[], isOwned: (node: Element) => boolean): boolean {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    const text = normalizeText(node.textContent);
    if (parent && !parent.matches('style, script') && !isOwned(parent) && text !== '' && !labels.includes(text)) {
      return true;
    }
  }
  return false;
}

function holdsLabel(el: Element, label: string): boolean {
  return [...el.querySelectorAll('[aria-label]')].some(c => ariaLabelOf(c) === label);
}

export function markAiSidebar(): void {
  for (const { roles, labels, group, requires } of SIDEBAR_TARGETS) {
    document.querySelectorAll(roles).forEach(match => {
      if (!labels.includes(ariaLabelOf(match)) || !isSafeToHide(match)) return;
      const target = group ? groupAround(match, group) : match;
      if (!requires || holdsLabel(target, requires)) target.classList.add(SIDEBAR_TARGET);
    });
  }
}
