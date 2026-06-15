import type { AutoSwitchSettings, GameBinding, Profile } from './types';

const STORAGE_KEY = 'crosstail.autoSwitchSettings';

export const DEFAULT_AUTO_SWITCH_SETTINGS: AutoSwitchSettings = {
  enabled: false,
  hide_when_unmatched: false,
  bindings: [],
};

export function normalizeProcessName(value: string): string {
  const trimmed = value.trim().toLowerCase();
  return trimmed.endsWith('.exe') ? trimmed : `${trimmed}.exe`;
}

export function createGameBinding(): GameBinding {
  return {
    id: crypto.randomUUID(),
    game_name: '',
    process_name: '',
    profile_id: undefined,
    auto_apply: true,
  };
}

export function getStoredAutoSwitchSettings(): AutoSwitchSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_AUTO_SWITCH_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AutoSwitchSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      hide_when_unmatched: Boolean(parsed.hide_when_unmatched),
      bindings: Array.isArray(parsed.bindings) ? parsed.bindings.map(binding => ({
        id: String(binding.id || crypto.randomUUID()),
        game_name: String(binding.game_name || ''),
        process_name: String(binding.process_name || ''),
        profile_id: typeof binding.profile_id === 'number' ? binding.profile_id : undefined,
        auto_apply: binding.auto_apply !== false,
      })) : [],
    };
  } catch {
    return DEFAULT_AUTO_SWITCH_SETTINGS;
  }
}

export function storeAutoSwitchSettings(settings: AutoSwitchSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function findBindingForProcess(settings: AutoSwitchSettings, processName?: string): GameBinding | undefined {
  if (!settings.enabled || !processName) return undefined;
  const normalized = normalizeProcessName(processName);
  return settings.bindings.find(binding => {
    if (!binding.process_name.trim() || !binding.profile_id) return false;
    return normalizeProcessName(binding.process_name) === normalized;
  });
}

export function findProfileForBinding(profiles: Profile[], binding?: GameBinding): Profile | undefined {
  if (!binding?.profile_id) return undefined;
  return profiles.find(profile => profile.id === binding.profile_id);
}
