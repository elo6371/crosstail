import { Eye, EyeOff, FileDown, FileUp, ImagePlus, RotateCcw, X } from 'lucide-react';
import type { CrosshairConfig } from '../../lib/types';
import { SHAPE_OPTIONS } from '../../lib/types';
import { downloadCrosshairConfig, parseCrosshairConfig, readFileAsDataUrl, readFileAsText } from '../../lib/import-export';

interface Props {
  config: CrosshairConfig;
  onChange: (c: CrosshairConfig) => void;
  onApply: () => void;
  onClose: () => void;
  overlayVisible: boolean;
  t: (key: string) => string;
}

function Slider({ label, value, min, max, step, onChange }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs">
        <span className="text-surface-400">{label}</span>
        <span className="text-surface-300 font-mono">{value.toFixed(step < 1 ? 1 : 0)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))} className="w-full" />
    </div>
  );
}

export default function PropertyPanel({ config, onChange, onApply, onClose, overlayVisible, t }: Props) {
  const set = (k: keyof CrosshairConfig, v: any) => onChange({ ...config, [k]: v });
  const setShape = (shape: string) => onChange({ ...config, shape, t_shape: shape === 't_shape' });

  const importImage = async (file?: File) => {
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    onChange({
      ...config,
      shape: 'image',
      image_data_url: dataUrl,
      image_scale: config.image_scale ?? 1,
      image_offset_x: config.image_offset_x ?? 0,
      image_offset_y: config.image_offset_y ?? 0,
    });
  };

  const importConfig = async (file?: File) => {
    if (!file) return;
    const text = await readFileAsText(file);
    onChange({ ...config, ...parseCrosshairConfig(text) });
  };

  return (
    <div className="bg-surface-900 rounded-xl border border-surface-700 p-4 space-y-4 w-full max-w-xs">
      <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider">{t('properties')}</h3>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onApply}
          className="flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm bg-primary-600 hover:bg-primary-500 text-white transition-colors"
        >
          <Eye size={14} />
          {overlayVisible ? t('updateCrosshair') : t('applyCrosshair')}
        </button>
        <button
          onClick={onClose}
          className="flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm bg-red-600 hover:bg-red-500 text-white transition-colors"
        >
          <EyeOff size={14} />
          {t('closeCrosshair')}
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-surface-400">{t('shape')}</label>
        <select value={config.shape} onChange={e => setShape(e.target.value)}>
          {SHAPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-surface-400">{t('color')}</label>
          <input type="color" value={config.color} onChange={e => set('color', e.target.value)} />
        </div>
        <div className="flex-1" />
      </div>

      <Slider label={t('size')} value={config.size} min={2} max={60} step={0.5} onChange={v => set('size', v)} />
      <Slider label={t('thickness')} value={config.thickness} min={0.5} max={12} step={0.5} onChange={v => set('thickness', v)} />
      <Slider label={t('gap')} value={config.gap} min={-10} max={30} step={0.5} onChange={v => set('gap', v)} />
      <Slider label={t('opacity')} value={config.opacity} min={0.1} max={1.0} step={0.05} onChange={v => set('opacity', v)} />

      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer text-xs text-surface-400">
          <input type="checkbox" checked={config.outline} onChange={e => set('outline', e.target.checked)}
            className="w-4 h-4 rounded bg-surface-700 border-surface-600 text-primary-600 focus:ring-primary-600" />
          {t('outline')}
        </label>
        {config.outline && (
          <>
            <Slider label={t('outlineThickness')} value={config.outline_thickness} min={0.5} max={5} step={0.5}
              onChange={v => set('outline_thickness', v)} />
            <div className="flex items-center gap-2">
              <span className="text-xs text-surface-400">{t('outlineColor')}</span>
              <input type="color" value={config.outline_color} onChange={e => set('outline_color', e.target.value)} />
            </div>
          </>
        )}
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer text-xs text-surface-400">
          <input type="checkbox" checked={config.center_dot} onChange={e => set('center_dot', e.target.checked)}
            className="w-4 h-4 rounded bg-surface-700 border-surface-600 text-primary-600" />
          {t('centerDot')}
        </label>
        {config.center_dot && (
          <>
            <Slider label={t('dotSize')} value={config.center_dot_size} min={1} max={10} step={0.5}
              onChange={v => set('center_dot_size', v)} />
            <div className="flex items-center gap-2">
              <span className="text-xs text-surface-400">{t('dotColor')}</span>
              <input type="color" value={config.center_dot_color} onChange={e => set('center_dot_color', e.target.value)} />
            </div>
          </>
        )}
      </div>

      {config.shape === 'cross' && (
        <label className="flex items-center gap-2 cursor-pointer text-xs text-surface-400">
          <input type="checkbox" checked={config.t_shape} onChange={e => set('t_shape', e.target.checked)}
            className="w-4 h-4 rounded bg-surface-700 border-surface-600 text-primary-600" />
          {t('tShapeMode')}
        </label>
      )}

      <div className="space-y-2 border-t border-surface-700 pt-3">
        <h4 className="text-xs font-semibold text-surface-300 uppercase tracking-wider">{t('customImage')}</h4>
        <label className="flex items-center justify-center gap-2 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-surface-200 text-sm cursor-pointer">
          <ImagePlus size={14} />
          {t('importImage')}
          <input className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => importImage(e.target.files?.[0])} />
        </label>
        {config.image_data_url && (
          <>
            <Slider label={t('imageScale')} value={config.image_scale ?? 1} min={0.2} max={3} step={0.1}
              onChange={v => set('image_scale', v)} />
            <Slider label={t('imageRotation')} value={config.image_rotation ?? 0} min={0} max={360} step={1}
              onChange={v => set('image_rotation', v)} />
            <Slider label={t('imageOffsetX')} value={config.image_offset_x ?? 0} min={-140} max={140} step={1}
              onChange={v => set('image_offset_x', v)} />
            <Slider label={t('imageOffsetY')} value={config.image_offset_y ?? 0} min={-140} max={140} step={1}
              onChange={v => set('image_offset_y', v)} />
            <button
              onClick={() => onChange({ ...config, image_offset_x: 0, image_offset_y: 0 })}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-300 text-sm"
            >
              <RotateCcw size={14} />
              {t('resetImagePosition')}
            </button>
            <button
              onClick={() => onChange({ ...config, image_data_url: undefined, shape: 'cross' })}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-300 text-sm"
            >
              <X size={14} />
              {t('clearImage')}
            </button>
          </>
        )}
      </div>

      <div className="space-y-2 border-t border-surface-700 pt-3">
        <h4 className="text-xs font-semibold text-surface-300 uppercase tracking-wider">{t('importExport')}</h4>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center justify-center gap-2 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-surface-200 text-sm cursor-pointer">
            <FileUp size={14} />
            {t('importConfig')}
            <input className="hidden" type="file" accept="application/json,.json" onChange={e => importConfig(e.target.files?.[0])} />
          </label>
          <button
            onClick={() => downloadCrosshairConfig(config)}
            className="flex items-center justify-center gap-2 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-surface-200 text-sm"
          >
            <FileDown size={14} />
            {t('exportConfig')}
          </button>
        </div>
      </div>
    </div>
  );
}
