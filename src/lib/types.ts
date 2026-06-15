export interface CrosshairConfig {
  shape: string;
  color: string;       // "#00FF00"
  size: number;        // default: 20
  thickness: number;   // default: 2
  gap: number;         // default: 4
  opacity: number;     // 0.1 - 1.0
  outline: boolean;
  outline_thickness: number;
  outline_color: string;
  center_dot: boolean;
  center_dot_size: number;
  center_dot_color: string;
  rotation: number;
  t_shape: boolean;
  image_data_url?: string;
  image_scale?: number;
  image_rotation?: number;
  image_offset_x?: number;
  image_offset_y?: number;
  ads_behavior?: 'none' | 'hide';
}

export interface Profile {
  id?: number;
  name: string;
  game?: string;
  config: CrosshairConfig;
  created_at?: string;
  updated_at?: string;
}

export interface Recommendation {
  config: CrosshairConfig;
  score: number;
  reason: string;
  tags: string[];
}

export interface GameInfo {
  id: string;
  name: string;
  category: string;
}

export interface PatternInfo {
  game: string;
  weapon: string;
  fire_rate_ms: number;
  total_duration_ms: number;
}

export interface TrainingState {
  active: boolean;
  pattern?: PatternInfo;
  elapsed_ms: number;
  phase: string;
}

export interface OverlayStatus {
  visible: boolean;
  on_primary: boolean;
}

export interface GameBinding {
  id: string;
  game_name: string;
  process_name: string;
  profile_id?: number;
  auto_apply: boolean;
}

export interface AutoSwitchSettings {
  enabled: boolean;
  hide_when_unmatched: boolean;
  bindings: GameBinding[];
}

export interface ForegroundProcessInfo {
  process_name?: string;
  window_title?: string;
}

export const DEFAULT_CONFIG: CrosshairConfig = {
  shape: 'cross',
  color: '#00FF00',
  size: 20,
  thickness: 2,
  gap: 4,
  opacity: 0.9,
  outline: true,
  outline_thickness: 1,
  outline_color: '#000000',
  center_dot: false,
  center_dot_size: 2,
  center_dot_color: '#00FF00',
  rotation: 0,
  t_shape: false,
  image_data_url: undefined,
  image_scale: 1,
  image_rotation: 0,
  image_offset_x: 0,
  image_offset_y: 0,
  ads_behavior: 'none',
};

export const SHAPE_OPTIONS = [
  { value: 'cross', label: 'Cross' },
  { value: 'dot', label: 'Dot' },
  { value: 'circle', label: 'Circle' },
  { value: 'crosshair_circle', label: 'Cross + Circle' },
  { value: 't_shape', label: 'T-Shape' },
  { value: 'chevron', label: 'Chevron' },
  { value: 'x_cross', label: 'X Cross' },
  { value: 'square', label: 'Square' },
  { value: 'diamond', label: 'Diamond' },
  { value: 'brackets', label: 'Brackets' },
  { value: 'tri_dot', label: 'Triple Dot' },
  { value: 'double_cross', label: 'Double Cross' },
  { value: 'ring_dot', label: 'Ring + Dot' },
  { value: 'image', label: 'Custom Image' },
];

export const PLAYSTYLE_OPTIONS = [
  { value: 'aggressive', label: 'Aggressive (Rush / Entry)' },
  { value: 'precision', label: 'Precision (Headshots)' },
  { value: 'balanced', label: 'Balanced (All-round)' },
  { value: 'sniper', label: 'Sniper (AWP / OP)' },
  { value: 'tracking', label: 'Tracking (SMG / LMG)' },
];

export const PREFERENCE_OPTIONS = [
  { value: 'small', label: 'Small crosshair' },
  { value: 'large', label: 'Large crosshair' },
  { value: 'visible', label: 'High visibility' },
  { value: 'minimal', label: 'Minimal / Clean' },
];
