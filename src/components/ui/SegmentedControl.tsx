interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

export default function SegmentedControl<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <div className="grid rounded-md border border-surface-700 bg-surface-950/70 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(option => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`h-8 rounded text-xs font-semibold transition-colors ${
            value === option.value
              ? 'bg-primary-500 text-white'
              : 'text-surface-400 hover:bg-surface-800 hover:text-surface-100'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
