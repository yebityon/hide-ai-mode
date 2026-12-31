import { ariaLabelOf } from "./text";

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


export function markAiSidebar(): void {
  markAiSidebarPanel();
}

function markAiSidebarPanel() {
  addHideClassToTargetNode(SIDEBAR_HISTORY_PANEL);
}

function isUnSafeToHide(el: Element): boolean {
  // rso, body, rso formが存在すると
  return (el.matches('body, form') || el.closest('#rso') !== null || el.querySelector('#rso,form') !== null);
}


function addHideClassToTargetNode({ selector, labels }: { selector: string; labels: string[] }): void {
  document.querySelectorAll(selector).forEach(matchNode => {
    if (isUnSafeToHide(matchNode)) return;
    const ariaLabel = ariaLabelOf(matchNode);
    if (!labels.includes(ariaLabel)) return;
    matchNode.classList.add(SIDEBAR_TARGET);
  })
}


