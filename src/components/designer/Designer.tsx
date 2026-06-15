import { AlertTriangle, Gamepad2 } from 'lucide-react';
import { useCrosshair } from '../../hooks/useCrosshair';
import CrosshairCanvas from './Canvas';
import PropertyPanel from './PropertyPanel';
import PresetGallery from './PresetGallery';
import StatusBadge from '../ui/StatusBadge';
import { downloadCrosshairConfig, parseCrosshairConfig, readFileAsText } from '../../lib/import-export';

interface Props {
  crosshair: ReturnType<typeof useCrosshair>;
  t: (key: string) => string;
}

export default function Designer({ crosshair, t }: Props) {
  const {
    config, setConfig, profiles, overlayStatus, activeProfileId,
    applyToGame, hideFromGame, saveCurrentAsProfile, loadProfileById, deleteProfileById,
  } = crosshair;

  return (
    <div className="grid h-full grid-cols-1 gap-4 overflow-auto p-4 xl:grid-cols-[minmax(420px,1fr)_360px] 2xl:grid-cols-[minmax(300px,380px)_minmax(420px,1fr)_360px] 2xl:overflow-hidden">
      <aside className="min-h-[320px] xl:col-span-2 2xl:col-span-1 2xl:min-h-0">
        <PresetGallery
          profiles={profiles}
          activeId={activeProfileId}
          onSelect={profile => { setConfig(profile.config); if (profile.id) loadProfileById(profile.id); }}
          onSave={name => saveCurrentAsProfile(name)}
          onDelete={deleteProfileById}
          onImport={async file => {
            if (!file) return;
            const text = await readFileAsText(file);
            setConfig({ ...config, ...parseCrosshairConfig(text) });
          }}
          onExport={() => downloadCrosshairConfig(config)}
          t={t}
        />
      </aside>

      <main className="flex min-h-[560px] flex-col gap-4 2xl:min-h-0">
        <header className="rounded-lg border border-surface-700/80 bg-surface-900/82 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-primary-300">{t('workspace')}</div>
              <h1 className="text-2xl font-bold tracking-tight text-white">{t('designer')}</h1>
            </div>
            <StatusBadge tone={overlayStatus.visible ? 'success' : 'neutral'}>
              {overlayStatus.visible ? t('crosshairOn') : t('crosshairOff')}
            </StatusBadge>
          </div>
        </header>

        <CrosshairCanvas config={config} onChange={setConfig} t={t} />

        <div className="grid grid-cols-[auto_1fr] gap-3 rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
          <AlertTriangle size={18} className="mt-0.5" />
          <div>
            <div className="mb-1 flex items-center gap-2 font-semibold"><Gamepad2 size={15} /> {t('game')}</div>
            <p className="text-xs leading-5 text-amber-100/80">{t('gameModeTip')}</p>
          </div>
        </div>
      </main>

      <aside className="min-h-[560px] 2xl:min-h-0">
        <PropertyPanel
          config={config}
          onChange={setConfig}
          onApply={() => applyToGame(config)}
          onClose={hideFromGame}
          overlayVisible={overlayStatus.visible}
          t={t}
        />
      </aside>
    </div>
  );
}
