use serde::{Deserialize, Serialize};
use tauri::State;
use std::sync::Mutex;
use crate::profiles::manager::ProfileManager;
use crate::commands::overlay::CrosshairConfig;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Profile {
    pub id: Option<i64>,
    pub name: String,
    pub game: Option<String>,
    pub config: CrosshairConfig,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

#[tauri::command]
pub fn list_profiles(mgr: State<'_, Mutex<ProfileManager>>) -> Result<Vec<Profile>, String> {
    mgr.lock().map_err(|e| e.to_string())?.list_all().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_profile(profile: Profile, mgr: State<'_, Mutex<ProfileManager>>) -> Result<Profile, String> {
    mgr.lock().map_err(|e| e.to_string())?.save(profile).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_profile(id: i64, mgr: State<'_, Mutex<ProfileManager>>) -> Result<(), String> {
    mgr.lock().map_err(|e| e.to_string())?.delete(id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn load_profile(id: i64, mgr: State<'_, Mutex<ProfileManager>>) -> Result<Profile, String> {
    mgr.lock().map_err(|e| e.to_string())?.load(id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn export_profile(id: i64, path: String, mgr: State<'_, Mutex<ProfileManager>>) -> Result<(), String> {
    mgr.lock().map_err(|e| e.to_string())?.export_to_file(id, &path).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn import_profile(path: String, mgr: State<'_, Mutex<ProfileManager>>) -> Result<Profile, String> {
    mgr.lock().map_err(|e| e.to_string())?.import_from_file(&path).map_err(|e| e.to_string())
}
