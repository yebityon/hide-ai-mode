import { normalizeText } from './text';

export const TAB_ON = 'hide-ai-tab-on';
const TAB_TARGET = 'hide-ai-tab-target';

const AI_MODE_LABELS = ['AI Mode', 'AI モード', 'AI 모드'];

// querySelector でhref=/search?から始まるリンクを探索し、文字でマッチングさせて目印を付ける
export function markAiTab(): void {
  document.querySelectorAll('a[href^="/search?"]').forEach(el => {
    if (AI_MODE_LABELS.includes(normalizeText(el.textContent))) {
      el.classList.add(TAB_TARGET);
    }
  });
}
