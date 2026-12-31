import { readFileSync, readdirSync } from 'node:fs';
import { ROOT } from './page.ts';

const DIR = `${ROOT}test/snapshots`;

export const SNAPSHOTS = readdirSync(DIR).filter(f => f.endsWith('.html'));

export const NO_SNAPSHOTS = SNAPSHOTS.length === 0 && 'no snapshots in test/snapshots';

export const LABELS = {
  en: {
    hidden: ['Open sidebar', 'New thread', 'AI Mode history', 'Google Search'],
    allowed: ['Open sidebar', 'New thread', 'Settings', 'AI Mode history', 'Google Search', 'Go to Google Home', 'Close sidebar'],
    home: 'Go to Google Home',
    overview: 'AI Overview',
  },
  ja: {
    hidden: ['サイドバーを開く', '新しいスレッド', 'AI モードの履歴', 'AI モードの検索履歴', 'Google 検索'],
    allowed: ['サイドバーを開く', '新しいスレッド', '設定', 'AI モードの履歴', 'AI モードの検索履歴', 'Google 検索', 'Google ホームへ', '閉じる'],
    home: 'Google ホームへ',
    overview: 'AI による概要',
  },
};

export function readSnapshot(file: string): string {
  const raw = readFileSync(`${DIR}/${file}`, 'utf8');
  return raw.slice(raw.indexOf('<html'), raw.lastIndexOf('</html>') + 7).replace(/\s*hide-ai-[a-z]+-(on|target)/g, '');
}

export function labelsFor(doc: Document): (typeof LABELS)['en'] {
  const lang = doc.documentElement.lang.slice(0, 2);
  if (lang !== 'en' && lang !== 'ja') throw new Error(`unsupported lang ${lang}`);
  return LABELS[lang];
}

export function ariaLabel(el: Element): string {
  return (el.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim();
}
