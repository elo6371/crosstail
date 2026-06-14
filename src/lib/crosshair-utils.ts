import type { CrosshairConfig } from './types';

export function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  config: CrosshairConfig,
  canvasSize: number
): void {
  const cx = canvasSize / 2 + (config.image_offset_x ?? 0);
  const cy = canvasSize / 2 + (config.image_offset_y ?? 0);
  const { shape, color, size, thickness, gap, opacity, outline, outline_thickness, outline_color, center_dot, center_dot_size, center_dot_color } = config;

  ctx.clearRect(0, 0, canvasSize, canvasSize);

  // Draw checkerboard for transparency preview
  const cs = 8;
  for (let y = 0; y < canvasSize; y += cs) {
    for (let x = 0; x < canvasSize; x += cs) {
      ctx.fillStyle = ((x / cs + y / cs) % 2 === 0) ? '#1e293b' : '#334155';
      ctx.fillRect(x, y, cs, cs);
    }
  }

  ctx.save();
  ctx.globalAlpha = opacity;

  const drawLines = (col: string, s: number, g: number, t: number) => {
    ctx.fillStyle = col;
    const ht = t / 2;
    ctx.strokeStyle = col;
    ctx.lineWidth = t;

    switch (shape) {
      case 'image':
        break;
      case 'dot':
        ctx.beginPath();
        ctx.arc(cx, cy, s, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'circle':
        ctx.beginPath();
        ctx.arc(cx, cy, s + g, 0, Math.PI * 2);
        ctx.lineWidth = t;
        ctx.strokeStyle = col;
        ctx.stroke();
        break;
      case 't_shape':
        ctx.fillRect(cx - ht, cy - s - g, t, s);
        ctx.fillRect(cx + g, cy - ht, s, t);
        ctx.fillRect(cx - ht, cy + g, t, s);
        break;
      case 'chevron':
        ctx.beginPath();
        ctx.moveTo(cx - s - g, cy + s / 2);
        ctx.lineTo(cx, cy - s);
        ctx.lineTo(cx + s + g, cy + s / 2);
        ctx.stroke();
        break;
      case 'x_cross':
        ctx.beginPath();
        ctx.moveTo(cx - s - g, cy - s - g);
        ctx.lineTo(cx - g, cy - g);
        ctx.moveTo(cx + g, cy + g);
        ctx.lineTo(cx + s + g, cy + s + g);
        ctx.moveTo(cx + s + g, cy - s - g);
        ctx.lineTo(cx + g, cy - g);
        ctx.moveTo(cx - g, cy + g);
        ctx.lineTo(cx - s - g, cy + s + g);
        ctx.stroke();
        break;
      case 'square':
        ctx.strokeRect(cx - s - g, cy - s - g, (s + g) * 2, (s + g) * 2);
        break;
      case 'diamond':
        ctx.beginPath();
        ctx.moveTo(cx, cy - s - g);
        ctx.lineTo(cx + s + g, cy);
        ctx.lineTo(cx, cy + s + g);
        ctx.lineTo(cx - s - g, cy);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'brackets':
        ctx.beginPath();
        ctx.moveTo(cx - s - g, cy - s);
        ctx.lineTo(cx - g, cy - s);
        ctx.moveTo(cx - s - g, cy + s);
        ctx.lineTo(cx - g, cy + s);
        ctx.moveTo(cx - s - g, cy - s);
        ctx.lineTo(cx - s - g, cy + s);
        ctx.moveTo(cx + g, cy - s);
        ctx.lineTo(cx + s + g, cy - s);
        ctx.moveTo(cx + g, cy + s);
        ctx.lineTo(cx + s + g, cy + s);
        ctx.moveTo(cx + s + g, cy - s);
        ctx.lineTo(cx + s + g, cy + s);
        ctx.stroke();
        break;
      case 'tri_dot':
        [0, -1, 1].forEach((offset, i) => {
          ctx.beginPath();
          ctx.arc(cx + offset * (s + g), cy + (i === 0 ? 0 : g / 2), Math.max(1, t), 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      case 'double_cross':
        ctx.fillRect(cx - ht, cy - s - g, t, s);
        ctx.fillRect(cx - ht, cy + g, t, s);
        ctx.fillRect(cx - s - g, cy - ht, s, t);
        ctx.fillRect(cx + g, cy - ht, s, t);
        ctx.fillRect(cx - ht, cy - s - g - t * 4, t, t * 2);
        ctx.fillRect(cx - ht, cy + s + g + t * 2, t, t * 2);
        ctx.fillRect(cx - s - g - t * 4, cy - ht, t * 2, t);
        ctx.fillRect(cx + s + g + t * 2, cy - ht, t * 2, t);
        break;
      case 'ring_dot':
        ctx.beginPath();
        ctx.arc(cx, cy, s + g, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, t), 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'crosshair_circle':
        ctx.fillRect(cx - ht, cy - s - g, t, s); // top
        ctx.fillRect(cx - ht, cy + g, t, s);     // bottom
        ctx.fillRect(cx - s - g, cy - ht, s, t);  // left
        ctx.fillRect(cx + g, cy - ht, s, t);      // right
        // Circle
        ctx.beginPath();
        ctx.arc(cx, cy, s + g + 2, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = col;
        ctx.stroke();
        break;
      case 'cross':
      default:
        ctx.fillRect(cx - ht, cy - s - g, t, s); // top
        ctx.fillRect(cx - ht, cy + g, t, s);     // bottom
        ctx.fillRect(cx - s - g, cy - ht, s, t);  // left
        ctx.fillRect(cx + g, cy - ht, s, t);      // right
        break;
    }
  };

  // Draw outline
  if (outline) {
    drawLines(outline_color, size + outline_thickness, gap + outline_thickness, thickness + outline_thickness * 2);
  }

  // Draw main crosshair
  drawLines(color, size, gap, thickness);

  // Draw center dot
  if (center_dot) {
    ctx.fillStyle = center_dot_color;
    ctx.beginPath();
    ctx.arc(cx, cy, center_dot_size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Draw center marker line
  ctx.strokeStyle = '#64748b33';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, canvasSize);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(canvasSize, cy);
  ctx.stroke();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export async function drawCrosshairAsync(
  ctx: CanvasRenderingContext2D,
  config: CrosshairConfig,
  canvasSize: number
): Promise<void> {
  drawCrosshair(ctx, config, canvasSize);
  if (config.shape !== 'image' || !config.image_data_url) return;

  const image = await loadImage(config.image_data_url);
  const cx = canvasSize / 2;
  const cy = canvasSize / 2;
  const scale = config.image_scale ?? 1;
  const base = Math.max(12, config.size * 2) * scale;
  const ratio = image.width > 0 ? image.height / image.width : 1;
  const width = base;
  const height = base * ratio;

  ctx.save();
  ctx.globalAlpha = config.opacity;
  ctx.translate(cx, cy);
  ctx.rotate(((config.image_rotation ?? 0) * Math.PI) / 180);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}
