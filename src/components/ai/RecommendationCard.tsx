import { useRef, useEffect } from 'react';
import type { CrosshairConfig, Recommendation } from '../../lib/types';
import { drawCrosshairAsync } from '../../lib/crosshair-utils';

interface Props {
  rec: Recommendation;
  onApply: (c: CrosshairConfig) => void;
  applyLabel?: string;
}

export default function RecommendationCard({ rec, onApply, applyLabel = 'Apply' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) drawCrosshairAsync(ctx, rec.config, 80).catch(console.error);
  }, [rec.config]);

  return (
    <div className="bg-surface-800 rounded-xl border border-surface-700 p-4 flex gap-4 items-start animate-fade-in">
      <canvas ref={ref} width={80} height={80} className="rounded-lg bg-surface-950 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-surface-200">
            {rec.config.shape} - {rec.config.color}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-600/20 text-primary-400">
            {(rec.score * 100).toFixed(0)}% match
          </span>
        </div>
        <p className="text-xs text-surface-400 mb-2">{rec.reason}</p>
        <div className="flex flex-wrap gap-1 mb-2">
          {rec.tags.map(t => (
            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-surface-700 text-surface-300">{t}</span>
          ))}
        </div>
        <button
          onClick={() => onApply(rec.config)}
          className="text-xs px-3 py-1 rounded-lg bg-primary-600 hover:bg-primary-500 text-white transition-colors"
        >
          {applyLabel}
        </button>
      </div>
    </div>
  );
}
