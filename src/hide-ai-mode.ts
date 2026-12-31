import { DEFAULTS, loadSettings, onSettingsChanged, type Settings } from './settings';
import { TAB_ON, markAiTab } from './content/ai-tab';
import { OVERVIEW_ON, markAiOverview } from './content/ai-overview';
import { SIDEBAR_ON, markAiSidebar } from './content/sidebar-v2';

function applyClasses(settings: Settings): void {
  const root = document.documentElement;
  root.classList.toggle(TAB_ON, settings.hideAiTab);
  root.classList.toggle(OVERVIEW_ON, settings.hideAiOverview);
  root.classList.toggle(SIDEBAR_ON, settings.hideAiSidebar);
}

function markHideTargets(): void {
  markAiSidebar();
  markAiTab();
  markAiOverview();
}

applyClasses(DEFAULTS);
markHideTargets();

new MutationObserver(markHideTargets).observe(document.body, { childList: true, subtree: true });

loadSettings().then(applyClasses);
onSettingsChanged(applyClasses);
