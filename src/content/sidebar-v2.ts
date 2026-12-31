import { ariaLabelOf, normalizeText } from "./text";

export const SIDEBAR_ON = 'hide-ai-sidebar-on';
const SIDEBAR_TARGET = 'hide-ai-sidebar-target';

// strategy: sidebarは複雑なので以下2つの方針で要素を検索する
// 1. aria-labelで要素を検索し、そのnodeに追加する
// 2. aria-labelで要素を検索し、親方向にたどりながら条件を満たすnodeに追加する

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

const SIDEBAR_HISTORY_PANEL = {
  selector: '[role="navigation"], button, [role="button"]',
  labels: ['AI Mode history', 'AI モードの履歴', 'AI モードの検索履歴'],
};

const SIDEBAR_STRIP = {
  selector: 'button, [role="button"]',
  labels: ['Open sidebar'],
  group: ['Open sidebar', 'New thread', 'Settings'],
};

const MUST_BE_PARTS_CONTENT = 'a, button, input, select, textarea, img, iframe, video, ' +
  '[role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';


function isMarked(el: Element): boolean {
  return el.closest(`.${SIDEBAR_TARGET}`) !== null;
}

function textNodesOf(el: Element): Node[] {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
  return nodes;
}

function isPartText(node: Node, labels: readonly string[], isOwned: (node: Element) => boolean): boolean {
  const text = normalizeText(node.textContent);
  if (text === '' || labels.includes(text)) return true;
  const parent = node.parentElement;
  return parent !== null && (parent.matches('style, script') || isOwned(parent));
}

function isGroupPart(node: Element, labels: readonly string[]): boolean {
  if (isUnSafeToHide(node)) return false;
  // nodeの子孫のテキストは、すべて空白か labels のどれかである。
  // ただし style/script の中と、印の付いた要素の中のテキストは数えない。
  if (!textNodesOf(node).every(text => isPartText(text, labels, isMarked))) return false;
  // nodeの子孫のうちMUST_BE_PARTS_CONTENTに一致する要素は
  // すべて起点となるaria-label を持つ。その値は labels のどれかである。
  return [
    ...node.querySelectorAll(MUST_BE_PARTS_CONTENT)
  ].every(
    selector => labels.includes(ariaLabelOf(selector))
  );
}

function isUnSafeToHide(el: Element): boolean {
  // rso, body, rso formが存在すると
  return (el.matches('body, form') || el.closest('#rso') !== null || el.querySelector('#rso,form') !== null);
}

export function markAiSidebar(): void {
  markAiSidebarPanel();
  markAiSidbarHistoryButton();
}

function markAiSidebarPanel() {
  addHideClassToTargetNode(SIDEBAR_HISTORY_PANEL);
}

function markAiSidbarHistoryButton() {
  addHideClassToTargetAndParent(SIDEBAR_STRIP, isGroupPart);
}

function addHideClassToTargetNode({ selector, labels }: { selector: string; labels: string[] }): void {
  document.querySelectorAll(selector).forEach(matchNode => {
    if (isUnSafeToHide(matchNode)) return;
    const ariaLabel = ariaLabelOf(matchNode);
    if (!labels.includes(ariaLabel)) return;
    matchNode.classList.add(SIDEBAR_TARGET);
  })
}

function findTargetParentNode(
  matchNode: Element,
  labels: readonly string[],
  isGroupPart: (node: Element, labels: readonly string[]) => boolean, 
  ): Element {
  let targetNode = matchNode;
  for (let prt = matchNode.parentElement; prt != null && isGroupPart(prt, labels); prt = prt.parentElement) {
    targetNode = prt;
  }
  return targetNode;
}

function addHideClassToTargetAndParent(
  { selector, labels, group }: { selector: string; labels: string[]; group: string[] },
  isGroupPart: (node: Element, labels: readonly string[]) => boolean,
): void {
  document.querySelectorAll(selector).forEach(matchNode => {
    if (isUnSafeToHide(matchNode)) return;
    const ariaLabel = ariaLabelOf(matchNode);
    if (!labels.includes(ariaLabel)) return;
    const targetNode = findTargetParentNode(matchNode, group, isGroupPart);
    targetNode.classList.add(SIDEBAR_TARGET);
  });
  return;
}

