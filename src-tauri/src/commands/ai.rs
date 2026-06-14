use serde::{Deserialize, Serialize};
use tauri::State;
use std::sync::Mutex;
use crate::ai::engine::AIEngine;
use crate::commands::overlay::CrosshairConfig;

#[derive(Debug, Serialize, Deserialize)]
pub struct Recommendation {
    pub config: CrosshairConfig,
    pub score: f32,
    pub reason: String,
    pub tags: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GameInfo {
    pub id: String,
    pub name: String,
    pub category: String,
}

#[tauri::command]
pub fn get_recommendations(
    game: String, playstyle: String, resolution: String, preferences: Vec<String>,
    engine: State<'_, Mutex<AIEngine>>,
) -> Result<Vec<Recommendation>, String> {
    engine.lock().map_err(|e| e.to_string())?
        .recommend(&game, &playstyle, &resolution, &preferences).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_games(engine: State<'_, Mutex<AIEngine>>) -> Result<Vec<GameInfo>, String> {
    Ok(engine.lock().map_err(|e| e.to_string())?.list_games())
}

#[tauri::command]
pub fn chat_recommend(query: String, engine: State<'_, Mutex<AIEngine>>) -> Result<Vec<Recommendation>, String> {
    engine.lock().map_err(|e| e.to_string())?.chat_recommend(&query).map_err(|e| e.to_string())
}
