import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { JSDOM, VirtualConsole, type DOMWindow } from 'jsdom';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

// Not about:blank: a relative href has no pathname there, unlike on a Google page.
export const PAGE_URL = 'https://www.google.com/search?q=test';

export const SIDEBAR_ON = 'hide-ai-sidebar-on';
export const SIDEBAR_TARGET = 'hide-ai-sidebar-target';
export const OVERVIEW_ON = 'hide-ai-overview-on';
export const OVERVIEW_TARGET = 'hide-ai-overview-target';
export const TAB_ON = 'hide-ai-tab-on';
export const TAB_TARGET = 'hide-ai-tab-target';

type Settings = { hideAiTab: boolean; hideAiOverview: boolean; hideAiSidebar: boolean };
type StorageListener = (changes: object, area: string) => void;

export type Page = {
  window: DOMWindow;
  document: Document;
  sidebarOnBeforeStorage: boolean;
  markedBeforeStorage: string[];
  change(next: Partial<Settings>): Promise<void>;
};

let script: Promise<string> | undefined;

// Not every jsdom error: Google's style sheets use CSS that jsdom cannot parse.
export const virtualConsole = new VirtualConsole().forwardTo(console, { jsdomErrors: ['unhandled-exception', 'not-implemented'] });

// Not importing src directly: its imports have no .ts extension, which Node cannot resolve.
function contentScript(): Promise<string> {
  script ??= build({
    entryPoints: [`${ROOT}src/hide-ai-mode.ts`],
    bundle: true,
    format: 'iife',
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  }).then(result => result.outputFiles[0].text);
  return script;
}

export function tick(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 0));
}

export function pageHtml(body: string): string {
  return `<!DOCTYPE html><html><body>${body}</body></html>`;
}

export function parseHtml(html: string): Document {
  return new JSDOM(html, { virtualConsole }).window.document;
}

export function parsePage(body: string): Document {
  return parseHtml(pageHtml(body));
}

export function loadPage(body: string, stored: Partial<Settings> = {}): Promise<Page> {
  return loadHtml(pageHtml(body), stored);
}

export async function loadHtml(html: string, stored: Partial<Settings> = {}): Promise<Page> {
  const code = await contentScript();
  const dom = new JSDOM(html, { url: PAGE_URL, runScripts: 'outside-only', virtualConsole });
  const saved = { ...stored };
  const listeners: StorageListener[] = [];
  Object.assign(dom.window, {
    browser: {
      storage: {
        local: { get: (defaults: Settings) => Promise.resolve({ ...defaults, ...saved }) },
        onChanged: { addListener: (listener: StorageListener) => { listeners.push(listener); } },
      },
    },
  });
  dom.window.eval(code);
  const document = dom.window.document;
  const page: Page = {
    window: dom.window,
    document,
    sidebarOnBeforeStorage: document.documentElement.classList.contains(SIDEBAR_ON),
    markedBeforeStorage: [...document.querySelectorAll(`.${SIDEBAR_TARGET}`)].map(el => el.id),
    async change(next) {
      Object.assign(saved, next);
      for (const listener of listeners) listener({}, 'local');
      await tick();
    },
  };
  await tick();
  return page;
}

export function query(doc: Document, selector: string): Element {
  const el = doc.querySelector(selector);
  assert.ok(el, `fixture has no ${selector}`);
  return el;
}

export function isSidebarHidden(el: Element): boolean {
  return el.ownerDocument.documentElement.classList.contains(SIDEBAR_ON) &&
    el.closest(`.${SIDEBAR_TARGET}`) !== null;
}

export function assertHidden(doc: Document, ...selectors: string[]): void {
  assert.deepEqual(selectors.filter(s => !isSidebarHidden(query(doc, s))), [], 'these should be hidden');
}

export function assertVisible(doc: Document, ...selectors: string[]): void {
  assert.deepEqual(selectors.filter(s => isSidebarHidden(query(doc, s))), [], 'these should stay visible');
}

export function assertTargeted(doc: Document, ...selectors: string[]): void {
  assert.deepEqual(selectors.filter(s => !query(doc, s).classList.contains(SIDEBAR_TARGET)), [],
    `these should carry ${SIDEBAR_TARGET} themselves`);
}

export function assertNotTargeted(doc: Document, ...selectors: string[]): void {
  assert.deepEqual(selectors.filter(s => query(doc, s).classList.contains(SIDEBAR_TARGET)), [],
    `these should not carry ${SIDEBAR_TARGET} themselves`);
}
