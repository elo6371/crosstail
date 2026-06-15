import { useRef, useEffect, useState } from 'react';
import { Move, ScanLine } from 'lucide-react';
import type { CrosshairConfig } from '../../lib/types';
import { drawCrosshairAsync } from '../../lib/crosshair-utils';
import Panel from '../ui/Panel';
import StatusBadge from '../ui/StatusBadge';

interface Props {
  config: CrosshairConfig;
  onChange: (config: CrosshairConfig) => void;
  t: (key: string) => string;
}

export default function CrosshairCanvas({ config, onChange, t }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const size = 360;
  const canDragImage = config.shape === 'image' && Boolean(config.image_data_url);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCrosshairAsync(ctx, config, size).catch(console.error);
  }, [config]);

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = size / rect.width;
    return {
      x: (event.clientX - rect.left) * scale,
      y: (event.clientY - rect.top) * scale,
    };
  };

  const startDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDragImage) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getPoint(event);
    dragRef.current = {
      x: point.x,
      y: point.y,
      ox: config.image_offset_x ?? 0,
      oy: config.image_offset_y ?? 0,
    };
    setDragging(true);
  };

  const moveDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !canDragImage) return;
    const point = getPoint(event);
    onChange({
      ...config,
      image_offset_x: Math.round(dragRef.current.ox + point.x - dragRef.current.x),
      image_offset_y: Math.round(dragRef.current.oy + point.y - dragRef.current.y),
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    setDragging(false);
  };

  return (
    <Panel
      heading={t('livePreview')}
      action={<StatusBadge tone={canDragImage ? 'info' : 'neutral'}>{t('calibrationMode')}</StatusBadge>}
      className="overflow-hidden"
    >
      <div className="p-5">
        <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden rounded-lg border border-surface-700 bg-surface-950 shadow-inner">
          <canvas
            ref={canvasRef}
            width={size}
            height={size}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={`h-full w-full ${canDragImage ? 'cursor-move touch-none' : ''}`}
          />
          <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-sky-300/25" />
          <div className="pointer-events-none absolute left-0 top-1/2 h-px w-full bg-sky-300/25" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/55" />
          {dragging && (
            <div className="pointer-events-none absolute left-4 top-4 rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-200">
              X {config.image_offset_x ?? 0} / Y {config.image_offset_y ?? 0}
            </div>
          )}
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-surface-800 bg-surface-950/60 p-3 text-xs text-surface-400">
          {canDragImage ? <Move size={16} className="mt-0.5 text-sky-300" /> : <ScanLine size={16} className="mt-0.5 text-surface-500" />}
          <span>{canDragImage ? t('dragImageHint') : t('gameModeTip')}</span>
        </div>
      </div>
    </Panel>
  );
}
