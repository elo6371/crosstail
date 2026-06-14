import { useCrosshair } from '../../hooks/useCrosshair';
import CrosshairCanvas from './Canvas';
import PropertyPanel from './PropertyPanel';
import PresetGallery from './PresetGallery';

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
    <div className="flex flex-col h-full p-5 gap-4 overflow-auto">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-surface-200">{t('designer')}</h2>
        <span className={`text-xs px-2 py-1 rounded-full ${
          overlayStatus.visible ? 'bg-green-600/20 text-green-400' : 'bg-surface-800 text-surface-400'
        }`}>
          {overlayStatus.visible ? t('crosshairOn') : t('crosshairOff')}
        </span>
      </div>
      <div className="flex gap-6 items-start flex-wrap">
        <CrosshairCanvas config={config} />
        <PropertyPanel
          config={config}
          onChange={setConfig}
          onApply={() => applyToGame(config)}
          onClose={hideFromGame}
          overlayVisible={overlayStatus.visible}
          t={t}
        />
      </div>
      <PresetGallery
        profiles={profiles}
        activeId={activeProfileId}
        onSelect={p => { setConfig(p.config); if (p.id) loadProfileById(p.id); }}
        onSave={name => saveCurrentAsProfile(name)}
        onDelete={deleteProfileById}
      />
    </div>
  );
}
