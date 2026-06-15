import { invoke } from '@tauri-apps/api/core';
import type { CrosshairConfig, Profile, Recommendation, GameInfo, PatternInfo, TrainingState, OverlayStatus, ForegroundProcessInfo } from './types';

// Overlay commands
export async function showOverlay(): Promise<void> { return invoke('show_overlay'); }
export async function hideOverlay(): Promise<void> { return invoke('hide_overlay'); }
export async function updateCrosshair(config: CrosshairConfig): Promise<void> { return invoke('update_crosshair', { config }); }
export async function getOverlayStatus(): Promise<OverlayStatus> { return invoke('get_overlay_status'); }

// Profile commands
export async function listProfiles(): Promise<Profile[]> { return invoke('list_profiles'); }
export async function saveProfile(profile: Profile): Promise<Profile> { return invoke('save_profile', { profile }); }
export async function deleteProfile(id: number): Promise<void> { return invoke('delete_profile', { id }); }
export async function loadProfile(id: number): Promise<Profile> { return invoke('load_profile', { id }); }
export async function exportProfile(id: number, path: string): Promise<void> { return invoke('export_profile', { id, path }); }
export async function importProfile(path: string): Promise<Profile> { return invoke('import_profile', { path }); }

// AI commands
export async function getRecommendations(game: string, playstyle: string, resolution: string, preferences: string[]): Promise<Recommendation[]> {
  return invoke('get_recommendations', { game, playstyle, resolution, preferences });
}
export async function getGames(): Promise<GameInfo[]> { return invoke('get_games'); }
export async function chatRecommend(query: string): Promise<Recommendation[]> { return invoke('chat_recommend', { query }); }

// Ballistic commands
export async function listPatterns(): Promise<PatternInfo[]> { return invoke('list_patterns'); }
export async function loadPattern(game: string, weapon: string): Promise<PatternInfo> { return invoke('load_pattern', { game, weapon }); }
export async function startTraining(): Promise<void> { return invoke('start_training'); }
export async function stopTraining(): Promise<void> { return invoke('stop_training'); }
export async function getTrainingState(): Promise<TrainingState> { return invoke('get_training_state'); }

// System commands
export async function getForegroundProcess(): Promise<ForegroundProcessInfo> { return invoke('get_foreground_process'); }
