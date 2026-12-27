import { describe } from 'node:test';
import { sidebarMarkingTests } from './cases/sidebar.ts';
import { sidebarSnapshotTests } from './cases/sidebar-snapshots.ts';
import { withModule } from './helpers/sidebar.ts';

describe('src/content/sidebar-v2.ts', () => {
  const load = withModule('src/content/sidebar-v2.ts');
  sidebarMarkingTests(load);
  sidebarSnapshotTests(load);
});
