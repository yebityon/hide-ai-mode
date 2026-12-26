import { normalizeText } from './text';

export const TAB_ON = 'hide-ai-tab-on';
const TAB_TARGET = 'hide-ai-tab-target';

const AI_MODE_LABELS = ['AI Mode', 'AI モード', 'AI 모드'];

// querySelector でhref=/serachfから始まるdomを探索し、文字でマッチングさせて消す
export function markAiTab(): void {
  document.querySelectorAll('a[href^="/search?"]').forEach(el => {
    if (AI_MODE_LABELS.includes(normalizeText(el.textContent))) {
      el.classList.add(TAB_TARGET);
    }
  });
}
