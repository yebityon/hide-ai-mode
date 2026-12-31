import { ariaLabelOf, normalizeText } from "./text";

export const SIDEBAR_ON = 'hide-ai-sidebar-on';
const SIDEBAR_TARGET = 'hide-ai-sidebar-target';
const SIDEBAR_HISTORY_PANEL = {
  selector: '[role="navigation"], button, [role="button"]',
  labels: ['AI Mode history', 'AI モードの履歴', 'AI モードの検索履歴'],
};

const SIDEBAR_STRIP = {
  selector: 'button, [role="button"]',
  labels: ['Open sidebar'],
  partLabels: ['Open sidebar', 'New thread', 'Settings'],
};

const MUST_BE_PARTS_CONTENT = 'a, button, input, select, textarea, img, iframe, video, ' +
  '[role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';


/**
 * el: 隠してよいかを調べている祖先（isGroupPart の node）。この配下から aria-controls を探す。
 * partLabels: 部品の aria-label の一覧。この例では ['Open sidebar', 'New thread', 'Settings']。
 *
 * aria-controls の値は、そのボタンが開く要素の id である。
 * 返すのは aria-controls を持つボタンではなく、その id を持つ要素（メニュー）。
 *
 * el
 ├─ div（strip）
 │  ├─ button「Open sidebar」
 │  └─ [role=button]「Settings」 aria-controls="menu missing"   partLabels にあるので id "menu" と "missing" を探す
 ├─ button「Search」 aria-controls="other"                        partLabels にないので id "other" は探さない
 ├─ div id="menu"    ← Settings の aria-controls にある id なので返す
 │  └─ a「ヘルプ」
 └─ div id="other"   ← Search の aria-controls にある id なので返さない
 *
 * id="missing" の要素はないので、getElementById は null を返す。最後の filter で捨てる。
 * 結果: [div#menu]
 */
function menusOf(el: Element, partLabels: readonly string[]): Element[] {
  return [...el.querySelectorAll('[aria-controls]')]
    .filter(c => partLabels.includes(ariaLabelOf(c)))
    .flatMap(c => (c.getAttribute('aria-controls') ?? '').split(/\s+/))
    .map(id => document.getElementById(id))
    .filter(menu => menu !== null);
}

function isInMarkedOrMenu(el: Element, menus: readonly Element[]): boolean {
  // el is already marked as hide targe.
  if (el.closest(`.${SIDEBAR_TARGET}`) !== null) {
    return true;
  }
  return menus.some(menu => menu.contains(el));
}

function textNodesOf(el: Element): Node[] {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
  return nodes;
}

function isPartText(node: Node, partLabels: readonly string[]): boolean {
  const text = normalizeText(node.textContent);
  if (text === '' || partLabels.includes(text)) return true;
  const parent = node.parentElement;
  return parent !== null && parent.matches('style, script');
}

function isPartElement(el: Element, partLabels: readonly string[]): boolean {
  if (partLabels.includes(ariaLabelOf(el))) return true;
  return el.closest('[aria-hidden="true"]') !== null;
}

// 複雑な部分のメインのロジック
function isGroupPart(node: Element, partLabels: readonly string[]): boolean {
  if (isUnSafeToHide(node)) return false;
  const menus = menusOf(node, partLabels);
  // nodeの子孫のテキストは、すべて空白か partLabels のどれかである。
  // style/script/labelの付いた要素/メニューの中のテキストはpartLabelsの検査の対象から除く。
  const texts = textNodesOf(node)
    .filter(text => text.parentElement === null || !isInMarkedOrMenu(text.parentElement, menus));
  if (!texts.every(text => isPartText(text, partLabels))) return false;

  const elements = [...node.querySelectorAll(MUST_BE_PARTS_CONTENT)]
    .filter(el => !isInMarkedOrMenu(el, menus));
  return elements.every(
    selector => isPartElement(selector, partLabels)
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
  partLabels: readonly string[],
  isGroupPart: (node: Element, partLabels: readonly string[]) => boolean, 
  ): Element {
  let targetNode = matchNode;
  for (let prt = matchNode.parentElement; prt != null && isGroupPart(prt, partLabels); prt = prt.parentElement) {
    targetNode = prt;
  }
  return targetNode;
}

function addHideClassToTargetAndParent(
  { selector, labels, partLabels }: { selector: string; labels: string[]; partLabels: string[] },
  isGroupPart: (node: Element, partLabels: readonly string[]) => boolean,
): void {
  document.querySelectorAll(selector).forEach(matchNode => {
    if (isUnSafeToHide(matchNode)) return;
    const ariaLabel = ariaLabelOf(matchNode);
    if (!labels.includes(ariaLabel)) return;
    const targetNode = findTargetParentNode(matchNode, partLabels, isGroupPart);
    targetNode.classList.add(SIDEBAR_TARGET);
  });
  return;
}

