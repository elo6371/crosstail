const DEFAULT_HOTKEYS = [
  { action: 'Toggle Overlay', keys: 'Ctrl + Shift + X' },
  { action: 'Next Preset', keys: 'Ctrl + Shift + →' },
  { action: 'Previous Preset', keys: 'Ctrl + Shift + ←' },
  { action: 'Start Training', keys: 'Ctrl + Shift + T' },
  { action: 'Stop Training', keys: 'Ctrl + Shift + Esc' },
];

export default function HotkeyConfig() {
  return (
    <div className="space-y-2">
      {DEFAULT_HOTKEYS.map((hk, i) => (
        <div key={i} className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-surface-800">
          <span className="text-xs text-surface-300">{hk.action}</span>
          <span className="text-xs font-mono bg-surface-700 text-surface-200 px-2 py-1 rounded">
            {hk.keys}
          </span>
        </div>
      ))}
      <p className="text-[10px] text-surface-500 mt-2">
        Custom hotkey configuration coming in a future update.
      </p>
    </div>
  );
}
