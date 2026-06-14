use serde::{Deserialize, Serialize};
use tauri::State;
use std::sync::Mutex;
use crate::ballistic::trainer::BallisticTrainer;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct PatternInfo {
    pub game: String,
    pub weapon: String,
    pub fire_rate_ms: u32,
    pub total_duration_ms: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TrainingState {
    pub active: bool,
    pub pattern: Option<PatternInfo>,
    pub elapsed_ms: f32,
    pub phase: String,
}

#[tauri::command]
pub fn list_patterns(trainer: State<'_, Mutex<BallisticTrainer>>) -> Result<Vec<PatternInfo>, String> {
    Ok(trainer.lock().map_err(|e| e.to_string())?.list_patterns())
}

#[tauri::command]
pub fn load_pattern(game: String, weapon: String, trainer: State<'_, Mutex<BallisticTrainer>>) -> Result<PatternInfo, String> {
    trainer.lock().map_err(|e| e.to_string())?.load_pattern(&game, &weapon).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn start_training(trainer: State<'_, Mutex<BallisticTrainer>>) -> Result<(), String> {
    trainer.lock().map_err(|e| e.to_string())?.start().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn stop_training(trainer: State<'_, Mutex<BallisticTrainer>>) -> Result<(), String> {
    trainer.lock().map_err(|e| e.to_string())?.stop().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_training_state(trainer: State<'_, Mutex<BallisticTrainer>>) -> Result<TrainingState, String> {
    Ok(trainer.lock().map_err(|e| e.to_string())?.get_state())
}
