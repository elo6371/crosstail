import { useMemo, useState } from 'react';
import { Crosshair, Eye, EyeOff, Settings, Sparkles, Target } from 'lucide-react';
import Designer from './components/designer/Designer';
import AIRecommender from './components/ai/AIRecommender';
import BallisticTrainer from './components/ballistic/BallisticTrainer';
import SettingsPage from './components/settings/Settings';
import IconButton from './components/ui/IconButton';
import StatusBadge from './components/ui/StatusBadge';
import { useAutoSwitch } from './hooks/useAutoSwitch';
import { useCrosshair } from './hooks/useCrosshair';
import { getStoredAutoSwitchSettings, storeAutoSwitchSettings } from './lib/auto-switch';
import { getStoredLanguage, storeLanguage, translate, type Language } from './lib/i18n';
import type { AutoSwitchSettings } from './lib/types';

type Tab = 'designer' | 'ai' | 'training' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('designer');
  const [language, setLanguageState] = useState<Language>(() => getStoredLanguage());
  const [autoSwitchSettings, setAutoSwitchSettingsState] = useState<AutoSwitchSettings>(() => getStoredAutoSwitchSettings());
  const crosshair = useCrosshair();
  const autoSwitch = useAutoSwitch(autoSwitchSettings, crosshair);
  const t = useMemo(() => (key: string) => translate(language, key), [language]);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    storeLanguage(next);
  };

  const setAutoSwitchSettings = (next: AutoSwitchSettings) => {
    setAutoSwitchSettingsState(next);
    storeAutoSwitchSettings(next);
  };

  const tabs: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: 'designer', icon: <Crosshair size={20} />, label: t('designer') },
    { id: 'ai', icon: <Sparkles size={20} />, label: t('ai') },
    { id: 'training', icon: <Target size={20} />, label: t('training') },
    { id: 'settings', icon: <Settings size={20} />, label: t('settings') },
  ];

  const toggleCrosshair = () => {
    if (crosshair.overlayStatus.visible) crosshair.hideFromGame();
    else crosshair.applyToGame(crosshair.config);
  };

  return (
    <div className="app-surface flex h-screen overflow-hidden text-surface-100 select-none">
      <nav className="flex w-[76px] shrink-0 flex-col items-center border-r border-surface-800/80 bg-surface-950/80 px-3 py-4">
        <div className="mb-6 grid h-10 w-10 place-items-center rounded-lg bg-primary-500 text-sm font-black text-white shadow-[0_14px_34px_rgba(14,165,233,0.24)]">
          CT
        </div>
        <div className="flex flex-col gap-2">
          {tabs.map(tab => (
            <IconButton
              key={tab.id}
              active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              icon={tab.icon}
              title={tab.label}
            />
          ))}
        </div>
        <div className="flex-1" />
        <div className="mb-3">
          <StatusBadge tone={crosshair.overlayStatus.visible ? 'success' : 'neutral'}>
            {crosshair.overlayStatus.visible ? 'ON' : 'OFF'}
          </StatusBadge>
        </div>
        <IconButton
          active={crosshair.overlayStatus.visible}
          onClick={toggleCrosshair}
          icon={crosshair.overlayStatus.visible ? <Eye size={20} /> : <EyeOff size={20} />}
          title={crosshair.overlayStatus.visible ? t('crosshairOn') : t('crosshairOff')}
          className={crosshair.overlayStatus.visible ? 'bg-emerald-500 text-white' : ''}
        />
      </nav>

      <main className="min-w-0 flex-1 overflow-hidden">
        {activeTab === 'designer' && <Designer crosshair={crosshair} t={t} />}
        {activeTab === 'ai' && <AIRecommender applyToGame={crosshair.applyToGame} t={t} />}
        {activeTab === 'training' && <BallisticTrainer />}
        {activeTab === 'settings' && (
          <SettingsPage
            crosshair={crosshair}
            language={language}
            setLanguage={setLanguage}
            autoSwitchSettings={autoSwitchSettings}
            setAutoSwitchSettings={setAutoSwitchSettings}
            foreground={autoSwitch.foreground}
            lastMatchedGame={autoSwitch.lastMatchedGame}
            t={t}
          />
        )}
      </main>
    </div>
  );
}
