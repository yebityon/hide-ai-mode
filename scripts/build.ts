import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';

type Manifest = {
  icons: Record<string, string>;
  browser_action: { default_icon: Record<string, string> };
};

const OUT = 'dist';

rmSync(OUT, { recursive: true, force: true });
cpSync('static', OUT, { recursive: true });

const manifest = JSON.parse(readFileSync('static/manifest.json', 'utf8')) as Manifest;

const icons = [manifest.icons, manifest.browser_action.default_icon].flatMap(set => Object.values(set));
for (const icon of icons) {
  mkdirSync(dirname(`${OUT}/${icon}`), { recursive: true });
  cpSync(icon, `${OUT}/${icon}`);
}

await build({
  entryPoints: { 'hide-ai-mode': 'src/hide-ai-mode.ts', popup: 'src/popup.ts' },
  outdir: OUT,
  bundle: true,
  format: 'iife',
  target: 'es2022',
  logLevel: 'info',
});
