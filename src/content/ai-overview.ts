import { normalizeText } from './text';

export const OVERVIEW_ON = 'hide-ai-overview-on';
const OVERVIEW_TARGET = 'hide-ai-overview-target';

const AI_OVERVIEW_HEADINGS = ['AI による概要', 'AI Overview', 'AI 개요'];
const HEADINGS = '[role="heading"], h1, h2, h3';


/**
 * overview_targetを文字列マッチでで検索して親方向にたどる
 * #rcnt
 └─ [role=main]                  #rso を含むので、ここで止まる
    ├─ div
    │  └─ [data-hveid]           ★ 目印を付ける（最も外側の data-hveid）
    │     └─ …
    │        └─ #m-x-content     予備の候補
    │           └─ …
    │              └─ 見出し「AI による概要」   起点
    └─ #center_col
       └─ …
          └─ #rso                検索結果の一覧
 */
export function markAiOverview(): void {
  document.querySelectorAll(HEADINGS).forEach(heading => {
    if (AI_OVERVIEW_HEADINGS.includes(normalizeText(heading.textContent))) {
      findAiOverviewBlock(heading)?.classList.add(OVERVIEW_TARGET);
    }
  });
}

function findAiOverviewBlock(heading: Element): Element | null {
  return findOutermostBlock(heading) ?? heading.closest('#m-x-content');
}

function findOutermostBlock(heading: Element): Element | null {
  const rso = document.getElementById('rso');
  if (!rso) return null;
  let block: Element | null = null;
  for (let el: Element | null = heading; el && el !== document.body; el = el.parentElement) {
    // data-heveidが入ったらblockに入れる、rcntとrsoが門番
    if (el.contains(rso)) break;
    if (el.hasAttribute('data-hveid')) block = el;
    if (el.parentElement?.id === 'rcnt') break;
  }
  return block;
}
