import { useRef, useEffect } from 'react';
import type { PatternInfo } from '../../lib/types';

interface Props { pattern?: PatternInfo; active: boolean; elapsedMs: number }

// Embedded recoil data for visualization (simplified copy of Rust data)
const RECOIL_DATA: Record<string, Array<{t: number; x: number; y: number}>> = {
  'cs2_ak47': [
    {t:0,x:0,y:0},{t:100,x:0,y:5},{t:200,x:0,y:12},{t:300,x:-2,y:18},{t:400,x:-5,y:21},
    {t:500,x:-8,y:22},{t:600,x:-10,y:21},{t:700,x:-12,y:19},{t:800,x:-14,y:17},{t:900,x:-17,y:16},
    {t:1000,x:-20,y:15},{t:1200,x:-25,y:13},{t:1400,x:-28,y:11},{t:1600,x:-30,y:9},
    {t:1800,x:-32,y:7},{t:2000,x:-34,y:5},{t:2400,x:-38,y:1},{t:2800,x:-42,y:-3},{t:3000,x:-44,y:-5},
  ],
  'cs2_m4a4': [
    {t:0,x:0,y:0},{t:89,x:0,y:4},{t:178,x:0,y:10},{t:267,x:-1,y:15},{t:356,x:-3,y:18},
    {t:534,x:-7,y:18},{t:712,x:-13,y:16},{t:890,x:-19,y:14},{t:1068,x:-25,y:12},
    {t:1335,x:-31,y:9},{t:1602,x:-37,y:6},{t:1869,x:-43,y:3},{t:2136,x:-48,y:0},
    {t:2403,x:-51,y:-3},{t:2670,x:-54,y:-6},
  ],
};

function patternKey(pattern: PatternInfo): string {
  const game = pattern.game.toLowerCase().trim();
  const gameKey = game === 'counter-strike 2' || game === 'counter strike 2' || game === 'cs2'
    ? 'cs2'
    : game.replace(/[^a-z0-9]/g, '');
  const weaponKey = pattern.weapon.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  return `${gameKey}_${weaponKey}`;
}

export default function PatternVisualizer({ pattern, active, elapsedMs }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = 200, h = 280;

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < w; x += 20) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
    for (let y = 0; y < h; y += 20) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

    if (!pattern) {
      ctx.fillStyle = '#475569';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Select a pattern', w/2, h/2);
      return;
    }

    const data = RECOIL_DATA[patternKey(pattern)] || [];
    if (data.length === 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pattern data unavailable', w/2, h/2);
      return;
    }

    // Draw recoil path
    const cx = w / 2, cy = 60;
    const scale = 1.5;

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    data.forEach((pt, i) => {
      const px = cx + pt.x * scale;
      const py = cy + pt.y * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Draw dots along path
    data.forEach((pt, i) => {
      if (i % 3 !== 0) return;
      const px = cx + pt.x * scale;
      const py = cy + pt.y * scale;
      ctx.fillStyle = i === 0 ? '#22c55e' : '#60a5fa';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active position indicator
    if (active) {
      let idx = 0;
      for (let i = 0; i < data.length; i++) {
        if (elapsedMs >= data[i].t) idx = i;
      }
      const pt = data[Math.min(idx, data.length - 1)];
      const px = cx + pt.x * scale;
      const py = cy + pt.y * scale;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${pattern.weapon} - ${pattern.game}`, w/2, h - 10);
  }, [pattern, active, elapsedMs]);

  return (
    <div className="rounded-lg overflow-hidden border border-surface-700">
      <canvas ref={ref} width={w} height={h} className="block" />
    </div>
  );
}
