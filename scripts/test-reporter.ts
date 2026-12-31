import type { TestEvent } from 'node:test/reporters';
import { styleText } from 'node:util';

type Result = { name: string; nesting: number; details: { type?: 'suite' | 'test' }; todo?: string | boolean; skip?: string | boolean };
type Kind = 'suite' | 'pass' | 'fail' | 'skip' | 'todo';

function kindOf(result: Result, passed: boolean): Kind {
  if (result.details.type === 'suite') return 'suite';
  if (result.skip !== undefined && result.skip !== false) return 'skip';
  if (result.todo !== undefined && result.todo !== false) return 'todo';
  return passed ? 'pass' : 'fail';
}

function line(name: string, kind: Kind): string {
  switch (kind) {
    case 'suite': return `▶ ${name}`;
    case 'pass': return `${styleText('green', '✔')} ${name}`;
    case 'fail': return `${styleText('red', '✖')} ${name}`;
    case 'skip': return styleText('gray', `- ${name} # SKIP`);
    case 'todo': return styleText('gray', `- ${name} # TODO`);
  }
}

// Not the spec reporter: it adds durations, diffs and stack traces.
export default async function* resultsOnly(source: AsyncIterable<TestEvent>): AsyncGenerator<string> {
  const counts = { pass: 0, fail: 0, skip: 0, todo: 0 };
  // Not printed at once: a suite reports only after its tests.
  const waiting: string[][] = [];
  for await (const event of source) {
    if (event.type === 'test:pass' || event.type === 'test:fail') {
      const { name, nesting } = event.data;
      const kind = kindOf(event.data, event.type === 'test:pass');
      if (kind !== 'suite') counts[kind]++;
      const children = waiting[nesting + 1] ?? [];
      waiting[nesting + 1] = [];
      (waiting[nesting] ??= []).push('  '.repeat(nesting) + line(name, kind), ...children);
      if (nesting === 0) yield waiting[0].splice(0).join('\n') + '\n';
    } else if (event.type === 'test:stdout' || event.type === 'test:stderr') {
      yield event.data.message;
    }
  }
  const fail = `fail ${counts.fail}`;
  yield `\n${styleText('green', `pass ${counts.pass}`)} | ${counts.fail > 0 ? styleText('red', fail) : fail}` +
    (counts.skip > 0 ? ` | skip ${counts.skip}` : '') + (counts.todo > 0 ? ` | todo ${counts.todo}` : '') + '\n';
}
