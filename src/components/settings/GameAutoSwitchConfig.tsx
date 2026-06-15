import { Plus, Trash2, Wand2 } from 'lucide-react';
import type { useCrosshair } from '../../hooks/useCrosshair';
import type { AutoSwitchSettings, ForegroundProcessInfo, GameBinding } from '../../lib/types';
import { createGameBinding } from '../../lib/auto-switch';
import Button from '../ui/Button';
import StatusBadge from '../ui/StatusBadge';

interface Props {
  crosshair: ReturnType<typeof useCrosshair>;
  settings: AutoSwitchSettings;
  onChange: (settings: AutoSwitchSettings) => void;
  foreground: ForegroundProcessInfo;
  lastMatchedGame: string;
  t: (key: string) => string;
}

export default function GameAutoSwitchConfig({ crosshair, settings, onChange, foreground, lastMatchedGame, t }: Props) {
  const updateBinding = (id: string, patch: Partial<GameBinding>) => {
    onChange({
      ...settings,
      bindings: settings.bindings.map(binding => binding.id === id ? { ...binding, ...patch } : binding),
    });
  };

  const removeBinding = (id: string) => {
    onChange({ ...settings, bindings: settings.bindings.filter(binding => binding.id !== id) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-surface-800 bg-surface-950/40 p-3">
        <div>
          <div className="text-xs font-semibold text-surface-200">{t('autoSwitchEnable')}</div>
          <p className="mt-1 text-[10px] leading-4 text-surface-500">{t('autoSwitchDescription')}</p>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-surface-300">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={event => onChange({ ...settings, enabled: event.target.checked })}
          />
          {settings.enabled ? t('enabled') : t('disabled')}
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-surface-800 bg-surface-950/40 p-3">
          <div className="mb-2 text-[10px] uppercase tracking-[0.14em] text-surface-500">{t('currentForeground')}</div>
          <div className="text-xs font-semibold text-surface-200">{foreground.process_name || t('notDetected')}</div>
          {foreground.window_title && <div className="mt-1 truncate text-[10px] text-surface-500">{foreground.window_title}</div>}
        </div>
        <div className="rounded-lg border border-surface-800 bg-surface-950/40 p-3">
          <div className="mb-2 text-[10px] uppercase tracking-[0.14em] text-surface-500">{t('matchedGame')}</div>
          <div className="flex items-center gap-2">
            <StatusBadge tone={lastMatchedGame ? 'success' : 'neutral'}>{lastMatchedGame || t('noMatch')}</StatusBadge>
          </div>
        </div>
      </div>

      <label className="flex items-center justify-between rounded-lg border border-surface-800 bg-surface-950/40 px-3 py-2 text-xs text-surface-300">
        <span>{t('hideWhenUnmatched')}</span>
        <input
          type="checkbox"
          checked={settings.hide_when_unmatched}
          onChange={event => onChange({ ...settings, hide_when_unmatched: event.target.checked })}
        />
      </label>

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-surface-200">{t('gameBindings')}</div>
          <p className="mt-1 text-[10px] text-surface-500">{t('gameBindingsHint')}</p>
        </div>
        <Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => onChange({ ...settings, bindings: [...settings.bindings, createGameBinding()] })}>
          {t('addBinding')}
        </Button>
      </div>

      <div className="space-y-3">
        {settings.bindings.length === 0 && (
          <div className="rounded-lg border border-dashed border-surface-700 bg-surface-950/40 p-5 text-center text-xs text-surface-500">
            {t('noBindings')}
          </div>
        )}
        {settings.bindings.map(binding => (
          <div key={binding.id} className="rounded-lg border border-surface-800 bg-surface-950/40 p-3">
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.2fr_auto]">
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-surface-500">{t('gameName')}</span>
                <input
                  value={binding.game_name}
                  onChange={event => updateBinding(binding.id, { game_name: event.target.value })}
                  placeholder="CS2"
                  className="h-9 w-full rounded-md border border-surface-700 bg-surface-950 px-3 text-xs text-surface-100 outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-surface-500">{t('processName')}</span>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={binding.process_name}
                    onChange={event => updateBinding(binding.id, { process_name: event.target.value })}
                    placeholder="cs2.exe"
                    className="h-9 min-w-0 rounded-md border border-surface-700 bg-surface-950 px-3 text-xs text-surface-100 outline-none"
                  />
                  <button
                    className="grid h-9 w-9 place-items-center rounded-md border border-surface-700 bg-surface-850 text-surface-300 hover:border-primary-400 hover:text-white"
                    title={t('useCurrentProcess')}
                    onClick={() => updateBinding(binding.id, { process_name: foreground.process_name || binding.process_name })}
                  >
                    <Wand2 size={14} />
                  </button>
                </div>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-surface-500">{t('boundPreset')}</span>
                <select
                  value={binding.profile_id ?? ''}
                  onChange={event => updateBinding(binding.id, { profile_id: event.target.value ? Number(event.target.value) : undefined })}
                  className="h-9 w-full"
                >
                  <option value="">{t('selectPreset')}</option>
                  {crosshair.profiles.map(profile => (
                    <option key={profile.id ?? profile.name} value={profile.id}>{profile.name}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end gap-2">
                <label className="flex h-9 items-center gap-2 rounded-md border border-surface-700 bg-surface-850 px-3 text-xs text-surface-300">
                  <input
                    type="checkbox"
                    checked={binding.auto_apply}
                    onChange={event => updateBinding(binding.id, { auto_apply: event.target.checked })}
                  />
                  {t('autoApply')}
                </label>
                <button
                  className="grid h-9 w-9 place-items-center rounded-md border border-red-400/20 bg-red-400/10 text-red-300 hover:bg-red-400/20"
                  title={t('deletePresetConfirm')}
                  onClick={() => removeBinding(binding.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
