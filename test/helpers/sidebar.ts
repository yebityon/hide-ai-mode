import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import { PAGE_URL, ROOT, SIDEBAR_ON, loadHtml, pageHtml, tick, virtualConsole } from './page.ts';

export type SidebarPage = {
  document: Document;
  // Runs the sidebar marking again, as the content script does after a DOM change.
  update(): Promise<void>;
};

export type SidebarLoader = (html: string) => Promise<SidebarPage>;

export function openPage(load: SidebarLoader, body: string): Promise<SidebarPage> {
  return load(pageHtml(body));
}

export async function withContentScript(html: string): Promise<SidebarPage> {
  const { document } = await loadHtml(html);
  return { document, update: tick };
}

const GLOBAL = '__sidebarModule';

export function withModule(file: string): SidebarLoader {
  const code = build({
    entryPoints: [`${ROOT}${file}`],
    bundle: true,
    format: 'iife',
    globalName: GLOBAL,
    // Not the globalName var alone: the bundle starts with "use strict", so eval keeps that var local.
    footer: { js: `globalThis.${GLOBAL} = ${GLOBAL};` },
    target: 'es2022',
    write: false,
    logLevel: 'silent',
  }).then(result => result.outputFiles[0].text);

  return async html => {
    const dom = new JSDOM(html, { url: PAGE_URL, runScripts: 'outside-only', virtualConsole });
    dom.window.document.documentElement.classList.add(SIDEBAR_ON);
    dom.window.eval(await code);
    const mod: unknown = Reflect.get(dom.window, GLOBAL);
    assert.ok(typeof mod === 'object' && mod !== null && 'markAiSidebar' in mod && typeof mod.markAiSidebar === 'function',
      `${file} must export markAiSidebar()`);
    const mark = mod.markAiSidebar as () => void;
    mark();
    return { document: dom.window.document, update: async () => { mark(); } };
  };
}
