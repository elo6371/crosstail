import { useRef, useEffect } from 'react';
import type { CrosshairConfig } from '../../lib/types';
import { drawCrosshairAsync } from '../../lib/crosshair-utils';

interface Props { config: CrosshairConfig }

export default function CrosshairCanvas({ config }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = 280;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCrosshairAsync(ctx, config, size).catch(console.error);
  }, [config]);

  return (
    <div className="flex flex-col items-center">
      <div className="rounded-xl overflow-hidden border border-surface-700 bg-surface-900 shadow-xl">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="block"
        />
      </div>
      <p className="text-surface-500 text-xs mt-2">Live Preview - {size}x{size}</p>
    </div>
  );
}
