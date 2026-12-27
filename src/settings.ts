export type Settings = {
  hideAiTab: boolean;
  hideAiOverview: boolean;
  hideAiSidebar: boolean;
};

export type SettingKey = keyof Settings;

export const DEFAULTS: Readonly<Settings> = {
  hideAiTab: true,
  hideAiOverview: true,
  hideAiSidebar: true,
};

export const SETTING_KEYS = Object.keys(DEFAULTS) as SettingKey[];

export function loadSettings(): Promise<Settings> {
  return browser.storage.local.get({ ...DEFAULTS }) as Promise<Settings>;
}

export function saveSetting(key: SettingKey, value: boolean): Promise<void> {
  return browser.storage.local.set({ [key]: value });
}

export function onSettingsChanged(listener: (settings: Settings) => void): void {
  browser.storage.onChanged.addListener((_changes, area) => {
    if (area !== 'local') return;
    loadSettings().then(listener);
  });
}
