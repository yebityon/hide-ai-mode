import { spawn, type ChildProcess } from 'node:child_process';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';

const WATCHED = ['src', 'static', 'test'];
const FILES = process.argv.length > 2 ? process.argv.slice(2) : ['test/*.test.ts'];
const REPORTER = fileURLToPath(new URL('./test-reporter.ts', import.meta.url));

let child: ChildProcess | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

function run(): void {
  child?.kill();
  console.clear();
  child = spawn(process.execPath, ['--test', `--test-reporter=${REPORTER}`, ...FILES], { stdio: 'inherit' });
}

// Not node --test --watch: it reruns only when an imported module changes,
// and the tests read src through esbuild.
for (const dir of WATCHED) {
  watch(dir, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(run, 100);
  });
}
run();
