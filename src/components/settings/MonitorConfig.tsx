import { useEffect, useState } from 'react';
import type { useCrosshair } from '../../hooks/useCrosshair';

interface Props {
  crosshair: ReturnType<typeof useCrosshair>;
}

export default function MonitorConfig({ crosshair }: Props) {
  const { overlayStatus, toggleOverlay, refreshStatus } = crosshair;
  const [monitors, setMonitors] = useState<{ name: string; primary: boolean }[]>([]);

  useEffect(() => {
    refreshStatus();
    setMonitors([{
      name: `Primary (${window.screen.width}x${window.screen.height})`,
      primary: true,
    }]);
  }, [refreshStatus]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-surface-800">
        <span className="text-xs text-surface-300">Overlay Status</span>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${overlayStatus.visible ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-surface-400">{overlayStatus.visible ? 'Visible' : 'Hidden'}</span>
          <button
            onClick={toggleOverlay}
            className={`text-xs px-2 py-1 rounded ${
              overlayStatus.visible
                ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                : 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
            }`}
          >
            {overlayStatus.visible ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      {monitors.map((m, i) => (
        <div key={i} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-surface-800">
          <span className="text-xs text-surface-300">{m.name}</span>
          {m.primary && <span className="text-[10px] px-2 py-0.5 rounded bg-primary-600/20 text-primary-400">Primary</span>}
        </div>
      ))}

      <p className="text-[10px] text-surface-500">
        Crosshair is displayed on the primary monitor. Multi-monitor support coming soon.
      </p>
    </div>
  );
}
