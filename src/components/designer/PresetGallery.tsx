import { useState, useRef, useEffect } from 'react';
import { Save, Trash2 } from 'lucide-react';
import type { Profile, CrosshairConfig } from '../../lib/types';
import { drawCrosshairAsync } from '../../lib/crosshair-utils';

interface Props {
  profiles: Profile[];
  activeId?: number;
  onSelect: (p: Profile) => void;
  onSave: (name: string) => Promise<unknown> | unknown;
  onDelete: (id: number) => void;
}

function MiniPreview({ config }: { config: CrosshairConfig }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) drawCrosshairAsync(ctx, config, 64).catch(console.error);
  }, [config]);
  return <canvas ref={ref} width={64} height={64} className="rounded-lg bg-surface-950" />;
}

export default function PresetGallery({ profiles, activeId, onSelect, onSave, onDelete }: Props) {
  const [saveName, setSaveName] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const name = saveName.trim();
    if (!name || saving) return;
    setSaving(true);
    try {
      await onSave(name);
      setSaveName('');
      setShowInput(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-surface-900 rounded-xl border border-surface-700 p-4">
      <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">Saved Presets</h3>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {/* Save button */}
        {showInput ? (
          <div className="flex-shrink-0 w-24 h-28 bg-surface-800 rounded-lg border border-primary-600 p-2 flex flex-col gap-1">
            <input
              autoFocus
              value={saveName}
              onChange={e => setSaveName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape' && !saving) setShowInput(false); }}
              placeholder="Name..."
              disabled={saving}
              className="w-full bg-surface-700 text-surface-100 text-xs rounded px-2 py-1 border-none outline-none"
            />
            <button disabled={saving} onClick={handleSave} className="text-xs bg-primary-600 hover:bg-primary-500 text-white rounded py-0.5 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button disabled={saving} onClick={() => setShowInput(false)} className="text-xs text-surface-400 hover:text-surface-200 disabled:opacity-50">Cancel</button>
          </div>
        ) : (
          <button
            onClick={() => setShowInput(true)}
            className="flex-shrink-0 w-24 h-28 bg-surface-800 hover:bg-surface-700 rounded-lg border-2 border-dashed border-surface-600 flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Save size={18} className="text-surface-400" />
            <span className="text-xs text-surface-400">Save New</span>
          </button>
        )}

        {/* Profile cards */}
        {profiles.map(p => (
          <div
            key={p.id}
            onClick={() => onSelect(p)}
            className={`flex-shrink-0 w-24 h-28 rounded-lg border cursor-pointer transition-all flex flex-col items-center justify-between p-2 ${
              p.id === activeId ? 'border-primary-500 bg-primary-600/10' : 'border-surface-700 bg-surface-800 hover:border-surface-500'
            }`}
          >
            <MiniPreview config={p.config} />
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] text-surface-300 truncate max-w-[48px]">{p.name}</span>
              <button
                onClick={e => { e.stopPropagation(); if (p.id) onDelete(p.id); }}
                className="text-surface-500 hover:text-red-400 transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
