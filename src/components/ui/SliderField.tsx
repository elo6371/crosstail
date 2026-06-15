interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
}

export default function SliderField({ label, value, min, max, step, suffix = '', onChange }: Props) {
  const precision = step < 1 ? 1 : 0;
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-surface-300">{label}</span>
        <span className="rounded bg-surface-800 px-2 py-0.5 font-mono text-[11px] text-surface-300">
          {value.toFixed(precision)}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={event => onChange(parseFloat(event.target.value))}
        className="w-full"
      />
    </label>
  );
}
