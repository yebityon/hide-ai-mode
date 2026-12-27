import { SETTING_KEYS, loadSettings, saveSetting } from './settings';

loadSettings().then(settings => {
  for (const key of SETTING_KEYS) {
    const input = document.getElementById(key) as HTMLInputElement;
    input.checked = settings[key];
    input.addEventListener('change', () => {
      saveSetting(key, input.checked);
    });
  }
});
