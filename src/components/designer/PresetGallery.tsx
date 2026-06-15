import { useState, useRef, useEffect } from 'react';
import { Check, FileDown, FileUp, Plus, Search, Trash2 } from 'lucide-react';
import type { Profile, CrosshairConfig } from '../../lib/types';
import { drawCrosshairAsync } from '../../lib/crosshair-utils';
import Button from '../ui/Button';
import Panel from '../ui/Panel';
import StatusBadge from '../ui/StatusBadge';

interface Props {
  profiles: Profile[];
  activeId?: number;
  onSelect: (p: Profile) => void;
  onSave: (name: string) => Promise<unknown> | unknown;
  onDelete: (id: number) => Promise<unknown> | unknown;
  onImport: (file?: File) => Promise<unknown> | unknown;
  onExport: () => void;
  t: (key: string) => string;
}

function MiniPreview({ config }: { config: CrosshairConfig }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) drawCrosshairAsync(ctx, config, 92).catch(console.error);
  }, [config]);
  return <canvas ref={ref} width={92} height={92} className="h-[92px] w-[92px] rounded-md bg-surface-950" />;
}

export default function PresetGallery({ profiles, activeId, onSelect, onSave, onDelete, onImport, onExport, t }: Props) {
  const [query, setQuery] = useState('');
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const filtered = profiles.filter(profile => profile.name.toLowerCase().includes(query.trim().toLowerCase()));

  const handleSave = async () => {
    const name = saveName.trim();
    if (!name || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      await onSave(name);
      setSaveName('');
      setMessage({ tone: 'success', text: t('presetSaved') });
    } catch {
      setMessage({ tone: 'danger', text: t('presetSaveFailed') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (profile: Profile) => {
    if (!profile.id || !window.confirm(t('deletePresetConfirm'))) return;
    setMessage(null);
    try {
      await onDelete(profile.id);
      setMessage({ tone: 'success', text: t('presetDeleted') });
    } catch {
      setMessage({ tone: 'danger', text: t('presetDeleteFailed') });
    }
  };

  const handleImport = async (file?: File) => {
    if (!file) return;
    setMessage(null);
    try {
      await onImport(file);
      setMessage({ tone: 'success', text: t('configImported') });
    } catch {
      setMessage({ tone: 'danger', text: t('configImportFailed') });
    }
  };

  return (
    <Panel
      heading={t('savedPresets')}
      action={message ? <StatusBadge tone={message.tone}>{message.text}</StatusBadge> : <StatusBadge>{profiles.length}</StatusBadge>}
      className="h-full overflow-hidden"
    >
      <div className="flex h-full flex-col">
        <div className="space-y-3 border-b border-surface-800 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" size={15} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={t('searchPresets')}
              className="h-10 w-full rounded-md border border-surface-700 bg-surface-950 pl-9 pr-3 text-sm text-surface-100 outline-none"
            />
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <input
              value={saveName}
              onChange={event => setSaveName(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter') handleSave(); }}
              placeholder={t('presetName')}
              disabled={saving}
              className="h-10 min-w-0 rounded-md border border-surface-700 bg-surface-950 px-3 text-sm text-surface-100 outline-none"
            />
            <Button variant="primary" icon={<Plus size={15} />} disabled={saving || !saveName.trim()} onClick={handleSave}>
              {saving ? t('saving') : t('save')}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-surface-700 bg-surface-850 text-xs font-semibold text-surface-200 transition-colors hover:border-primary-400">
              <FileUp size={14} />
              {t('importConfig')}
              <input className="hidden" type="file" accept="application/json,.json" onChange={event => handleImport(event.target.files?.[0])} />
            </label>
            <Button variant="secondary" size="sm" icon={<FileDown size={14} />} onClick={onExport}>
              {t('exportConfig')}
            </Button>
          </div>
        </div>

        <div className="grid flex-1 auto-rows-min grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-3 overflow-auto p-4">
          {filtered.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-surface-700 bg-surface-950/50 p-6 text-center text-sm text-surface-500">
              {t('emptyPresets')}
            </div>
          )}
          {filtered.map(profile => {
            const active = profile.id === activeId;
            return (
              <button
                key={profile.id ?? profile.name}
                onClick={() => onSelect(profile)}
                className={`group relative overflow-hidden rounded-lg border p-3 text-left transition-all ${
                  active
                    ? 'border-primary-400 bg-primary-400/10 shadow-[0_16px_40px_rgba(14,165,233,0.16)]'
                    : 'border-surface-700 bg-surface-850 hover:border-surface-500 hover:bg-surface-800'
                }`}
              >
                <div className="flex justify-center">
                  <MiniPreview config={profile.config} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-xs font-semibold text-surface-200">{profile.name}</span>
                  {active && <Check size={14} className="shrink-0 text-primary-300" />}
                </div>
                <div className="mt-1 truncate text-[10px] uppercase tracking-[0.12em] text-surface-500">{profile.config.shape}</div>
                <button
                  onClick={event => { event.stopPropagation(); handleDelete(profile); }}
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-surface-950/80 text-surface-500 opacity-0 transition-all hover:text-red-300 group-hover:opacity-100"
                  title={t('deletePresetConfirm')}
                >
                  <Trash2 size={13} />
                </button>
              </button>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
