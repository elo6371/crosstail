import type { CrosshairConfig } from './types';

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export function parseCrosshairConfig(json: string): CrosshairConfig {
  const parsed = JSON.parse(json);
  const config = parsed.config ?? parsed;
  if (!config || typeof config !== 'object') throw new Error('Invalid crosshair config');
  if (typeof config.shape !== 'string') throw new Error('Missing shape');
  return config as CrosshairConfig;
}

export function downloadCrosshairConfig(config: CrosshairConfig): void {
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `crosstail-${config.shape}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
