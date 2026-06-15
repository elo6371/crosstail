import { Gamepad2, Globe2, Info, Keyboard, Monitor } from 'lucide-react';
import type { useCrosshair } from '../../hooks/useCrosshair';
import { LANGUAGE_OPTIONS, type Language } from '../../lib/i18n';
import type { AutoSwitchSettings, ForegroundProcessInfo } from '../../lib/types';
import GameAutoSwitchConfig from './GameAutoSwitchConfig';
import HotkeyConfig from './HotkeyConfig';
import MonitorConfig from './MonitorConfig';

interface Props {
  crosshair: ReturnType<typeof useCrosshair>;
  language: Language;
  setLanguage: (language: Language) => void;
  autoSwitchSettings: AutoSwitchSettings;
  setAutoSwitchSettings: (settings: AutoSwitchSettings) => void;
  foreground: ForegroundProcessInfo;
  lastMatchedGame: string;
  t: (key: string) => string;
}

export default function SettingsPage({
  crosshair,
  language,
  setLanguage,
  autoSwitchSettings,
  setAutoSwitchSettings,
  foreground,
  lastMatchedGame,
  t,
}: Props) {
  return (
    <div className="flex flex-col h-full p-5 gap-4 overflow-auto">
      <h2 className="text-lg font-bold text-surface-200">{t('settings')}</h2>

      <section className="bg-surface-900 rounded-xl border border-surface-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Globe2 size={16} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-300">{t('language')}</h3>
        </div>
        <div className="flex flex-col gap-2 max-w-xs">
          <select value={language} onChange={e => setLanguage(e.target.value as Language)}>
            {LANGUAGE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <p className="text-[10px] text-surface-500">{t('languageDescription')}</p>
        </div>
      </section>

      <section className="bg-surface-900 rounded-xl border border-surface-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Gamepad2 size={16} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-300">{t('autoSwitch')}</h3>
        </div>
        <GameAutoSwitchConfig
          crosshair={crosshair}
          settings={autoSwitchSettings}
          onChange={setAutoSwitchSettings}
          foreground={foreground}
          lastMatchedGame={lastMatchedGame}
          t={t}
        />
      </section>

      <section className="bg-surface-900 rounded-xl border border-surface-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Keyboard size={16} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-300">{t('hotkeys')}</h3>
        </div>
        <HotkeyConfig />
      </section>

      <section className="bg-surface-900 rounded-xl border border-surface-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Monitor size={16} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-300">{t('monitorOverlay')}</h3>
        </div>
        <MonitorConfig crosshair={crosshair} />
      </section>

      <section className="bg-surface-900 rounded-xl border border-surface-700 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info size={16} className="text-surface-400" />
          <h3 className="text-sm font-semibold text-surface-300">{t('about')}</h3>
        </div>
        <div className="text-xs text-surface-400 space-y-1">
          <p>Crosstail v0.1.0 - Free & Open Source Custom Crosshair Overlay</p>
          <p>License: MIT - Built with Tauri + React + Rust</p>
          <p className="text-surface-500 mt-2">
            This software does NOT inject into game processes, does NOT read game memory,
            and does NOT modify game files. It renders a transparent overlay using OS-level APIs.
            Always check your game's Terms of Service regarding overlay tools.
          </p>
        </div>
      </section>
    </div>
  );
}
