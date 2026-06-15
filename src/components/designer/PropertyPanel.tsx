import { useState } from 'react';
import { Crosshair, Eye, EyeOff, FileDown, FileUp, ImagePlus, RotateCcw, X } from 'lucide-react';
import type { CrosshairConfig } from '../../lib/types';
import { SHAPE_OPTIONS } from '../../lib/types';
import { downloadCrosshairConfig, parseCrosshairConfig, readFileAsDataUrl, readFileAsText } from '../../lib/import-export';
import Button from '../ui/Button';
import Panel from '../ui/Panel';
import SegmentedControl from '../ui/SegmentedControl';
import SliderField from '../ui/SliderField';
import StatusBadge from '../ui/StatusBadge';

interface Props {
  config: CrosshairConfig;
  onChange: (c: CrosshairConfig) => void;
  onApply: () => void;
  onClose: () => void;
  overlayVisible: boolean;
  t: (key: string) => string;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3 border-t border-surface-800 pt-4 first:border-t-0 first:pt-0">
      <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-surface-400">{title}</h4>
      {children}
    </div>
  );
}

export default function PropertyPanel({ config, onChange, onApply, onClose, overlayVisible, t }: Props) {
  const [importError, setImportError] = useState<string | null>(null);
  const set = <K extends keyof CrosshairConfig>(key: K, value: CrosshairConfig[K]) => onChange({ ...config, [key]: value });
  const setShape = (shape: string) => onChange({ ...config, shape, t_shape: shape === 't_shape' });

  const importImage = async (file?: File) => {
    if (!file) return;
    setImportError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange({
        ...config,
        shape: 'image',
        image_data_url: dataUrl,
        image_scale: config.image_scale ?? 1,
        image_offset_x: config.image_offset_x ?? 0,
        image_offset_y: config.image_offset_y ?? 0,
      });
    } catch {
      setImportError(t('imageImportFailed'));
    }
  };

  const importConfig = async (file?: File) => {
    if (!file) return;
    setImportError(null);
    try {
      const text = await readFileAsText(file);
      onChange({ ...config, ...parseCrosshairConfig(text) });
    } catch {
      setImportError(t('configImportFailed'));
    }
  };

  return (
    <Panel
      heading={t('properties')}
      action={<StatusBadge tone={overlayVisible ? 'success' : 'neutral'}>{overlayVisible ? t('crosshairOn') : t('crosshairOff')}</StatusBadge>}
      className="h-full overflow-hidden"
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 space-y-5 overflow-auto p-4">
          <Section title={t('basic')}>
            <div className="space-y-2">
              <label className="text-xs font-medium text-surface-300">{t('shape')}</label>
              <select className="w-full" value={config.shape} onChange={event => setShape(event.target.value)}>
                {SHAPE_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
            <SliderField label={t('size')} value={config.size} min={2} max={80} step={0.5} onChange={value => set('size', value)} />
            <SliderField label={t('thickness')} value={config.thickness} min={0.5} max={12} step={0.5} onChange={value => set('thickness', value)} />
            <SliderField label={t('gap')} value={config.gap} min={-20} max={40} step={0.5} onChange={value => set('gap', value)} />
            <SliderField label={t('opacity')} value={config.opacity} min={0.1} max={1} step={0.05} onChange={value => set('opacity', value)} />
          </Section>

          <Section title={t('appearance')}>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-2">
                <span className="block text-xs font-medium text-surface-300">{t('color')}</span>
                <input type="color" value={config.color} onChange={event => set('color', event.target.value)} />
              </label>
              <label className="space-y-2">
                <span className="block text-xs font-medium text-surface-300">{t('outlineColor')}</span>
                <input type="color" value={config.outline_color} onChange={event => set('outline_color', event.target.value)} />
              </label>
            </div>
            <label className="flex items-center justify-between rounded-md border border-surface-800 bg-surface-950/50 px-3 py-2 text-xs text-surface-300">
              <span>{t('outline')}</span>
              <input type="checkbox" checked={config.outline} onChange={event => set('outline', event.target.checked)} />
            </label>
            {config.outline && (
              <SliderField label={t('outlineThickness')} value={config.outline_thickness} min={0.5} max={6} step={0.5} onChange={value => set('outline_thickness', value)} />
            )}
            <label className="flex items-center justify-between rounded-md border border-surface-800 bg-surface-950/50 px-3 py-2 text-xs text-surface-300">
              <span>{t('centerDot')}</span>
              <input type="checkbox" checked={config.center_dot} onChange={event => set('center_dot', event.target.checked)} />
            </label>
            {config.center_dot && (
              <>
                <SliderField label={t('dotSize')} value={config.center_dot_size} min={1} max={10} step={0.5} onChange={value => set('center_dot_size', value)} />
                <label className="space-y-2">
                  <span className="block text-xs font-medium text-surface-300">{t('dotColor')}</span>
                  <input type="color" value={config.center_dot_color} onChange={event => set('center_dot_color', event.target.value)} />
                </label>
              </>
            )}
            {config.shape === 'cross' && (
              <label className="flex items-center justify-between rounded-md border border-surface-800 bg-surface-950/50 px-3 py-2 text-xs text-surface-300">
                <span>{t('tShapeMode')}</span>
                <input type="checkbox" checked={config.t_shape} onChange={event => set('t_shape', event.target.checked)} />
              </label>
            )}
          </Section>

          <Section title={t('imageTuning')}>
            <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-surface-600 bg-surface-850 text-sm font-semibold text-surface-200 transition-colors hover:border-primary-400 hover:text-white">
              <ImagePlus size={16} />
              {t('importImage')}
              <input className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={event => importImage(event.target.files?.[0])} />
            </label>
            {config.image_data_url && (
              <>
                <SliderField label={t('imageScale')} value={config.image_scale ?? 1} min={0.2} max={4} step={0.1} onChange={value => set('image_scale', value)} />
                <SliderField label={t('imageRotation')} value={config.image_rotation ?? 0} min={0} max={360} step={1} suffix="deg" onChange={value => set('image_rotation', value)} />
                <SliderField label={t('imageOffsetX')} value={config.image_offset_x ?? 0} min={-180} max={180} step={1} onChange={value => set('image_offset_x', value)} />
                <SliderField label={t('imageOffsetY')} value={config.image_offset_y ?? 0} min={-180} max={180} step={1} onChange={value => set('image_offset_y', value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => onChange({ ...config, image_offset_x: 0, image_offset_y: 0 })}>
                    {t('resetImagePosition')}
                  </Button>
                  <Button variant="ghost" size="sm" icon={<X size={14} />} onClick={() => onChange({ ...config, image_data_url: undefined, shape: 'cross' })}>
                    {t('clearImage')}
                  </Button>
                </div>
              </>
            )}
          </Section>

          <Section title={t('behavior')}>
            <SegmentedControl
              value={config.ads_behavior ?? 'none'}
              options={[
                { value: 'none', label: t('adsNone') },
                { value: 'hide', label: t('adsHide') },
              ]}
              onChange={value => set('ads_behavior', value)}
            />
            <p className="rounded-md border border-amber-400/20 bg-amber-400/10 p-3 text-xs leading-5 text-amber-200">{t('adsComingSoon')}</p>
          </Section>

          <Section title={t('importExport')}>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-surface-700 bg-surface-850 text-xs font-semibold text-surface-200 transition-colors hover:border-primary-400">
                <FileUp size={14} />
                {t('importConfig')}
                <input className="hidden" type="file" accept="application/json,.json" onChange={event => importConfig(event.target.files?.[0])} />
              </label>
              <Button variant="secondary" size="sm" icon={<FileDown size={14} />} onClick={() => downloadCrosshairConfig(config)}>
                {t('exportConfig')}
              </Button>
            </div>
            {importError && (
              <div className="rounded-md border border-red-400/25 bg-red-400/10 p-3 text-xs leading-5 text-red-200">
                {importError}
              </div>
            )}
          </Section>
        </div>

        <div className="border-t border-surface-800 bg-surface-950/40 p-4">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="primary" size="lg" icon={overlayVisible ? <Crosshair size={16} /> : <Eye size={16} />} onClick={onApply}>
              {overlayVisible ? t('updateCrosshair') : t('applyCrosshair')}
            </Button>
            <Button variant="danger" size="lg" icon={<EyeOff size={16} />} onClick={onClose}>
              {t('closeCrosshair')}
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
