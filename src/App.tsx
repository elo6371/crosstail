import { useMemo, useState } from 'react';
import { Crosshair, Eye, EyeOff, Settings, Sparkles, Target } from 'lucide-react';
import Designer from './components/designer/Designer';
import AIRecommender from './components/ai/AIRecommender';
import BallisticTrainer from './components/ballistic/BallisticTrainer';
import SettingsPage from './components/settings/Settings';
import { useCrosshair } from './hooks/useCrosshair';
import { getStoredLanguage, storeLanguage, translate, type Language } from './lib/i18n';

type Tab = 'designer' | 'ai' | 'training' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('designer');
  const [language, setLanguageState] = useState<Language>(() => getStoredLanguage());
  const crosshair = useCrosshair();
  const t = useMemo(() => (key: string) => translate(language, key), [language]);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    storeLanguage(next);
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
    <div className="flex h-screen bg-surface-950 text-surface-100 select-none">
      <nav className="w-14 bg-surface-900 border-r border-surface-700 flex flex-col items-center py-3 gap-1">
        <div className="mb-3 text-primary-500 font-bold text-xs tracking-widest">CS</div>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`p-2.5 rounded-lg transition-all duration-150 ${
              activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800'
            }`}
            title={tab.label}
          >
            {tab.icon}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={toggleCrosshair}
          className={`p-2.5 rounded-lg transition-all duration-150 ${
            crosshair.overlayStatus.visible
              ? 'bg-green-600 text-white shadow-lg shadow-green-600/25'
              : 'bg-surface-800 text-surface-300 hover:bg-surface-700'
          }`}
          title={crosshair.overlayStatus.visible ? t('crosshairOn') : t('crosshairOff')}
        >
          {crosshair.overlayStatus.visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </nav>

      <main className="flex-1 overflow-hidden">
        {activeTab === 'designer' && <Designer crosshair={crosshair} t={t} />}
        {activeTab === 'ai' && <AIRecommender applyToGame={crosshair.applyToGame} t={t} />}
        {activeTab === 'training' && <BallisticTrainer />}
        {activeTab === 'settings' && (
          <SettingsPage
            crosshair={crosshair}
            language={language}
            setLanguage={setLanguage}
            t={t}
          />
        )}
      </main>
    </div>
  );
}
