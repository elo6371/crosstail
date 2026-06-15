use serde::{Deserialize, Serialize};
use tauri::State;
use std::sync::Mutex;
use crate::overlay::OverlayEngine;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CrosshairConfig {
    pub shape: String,
    pub color: String,
    pub size: f32,
    pub thickness: f32,
    pub gap: f32,
    pub opacity: f32,
    pub outline: bool,
    pub outline_thickness: f32,
    pub outline_color: String,
    pub center_dot: bool,
    pub center_dot_size: f32,
    pub center_dot_color: String,
    pub rotation: f32,
    pub t_shape: bool,
    #[serde(default)]
    pub image_data_url: Option<String>,
    #[serde(default)]
    pub image_scale: Option<f32>,
    #[serde(default)]
    pub image_rotation: Option<f32>,
    #[serde(default)]
    pub image_offset_x: Option<f32>,
    #[serde(default)]
    pub image_offset_y: Option<f32>,
    #[serde(default)]
    pub ads_behavior: Option<String>,
}

impl Default for CrosshairConfig {
    fn default() -> Self {
        Self {
            shape: "cross".to_string(),
            color: "#00FF00".to_string(),
            size: 20.0,
            thickness: 2.0,
            gap: 4.0,
            opacity: 0.9,
            outline: true,
            outline_thickness: 1.0,
            outline_color: "#000000".to_string(),
            center_dot: false,
            center_dot_size: 2.0,
            center_dot_color: "#00FF00".to_string(),
            rotation: 0.0,
            t_shape: false,
            image_data_url: None,
            image_scale: Some(1.0),
            image_rotation: Some(0.0),
            image_offset_x: Some(0.0),
            image_offset_y: Some(0.0),
            ads_behavior: Some("none".to_string()),
        }
    }
}

#[derive(Debug, Serialize)]
pub struct OverlayStatus {
    pub visible: bool,
    pub on_primary: bool,
}

#[tauri::command]
pub fn show_overlay(engine: State<'_, Mutex<OverlayEngine>>) -> Result<(), String> {
    engine.lock().map_err(|e| e.to_string())?.show().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn hide_overlay(engine: State<'_, Mutex<OverlayEngine>>) -> Result<(), String> {
    engine.lock().map_err(|e| e.to_string())?.hide().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_crosshair(
    config: CrosshairConfig,
    engine: State<'_, Mutex<OverlayEngine>>,
) -> Result<(), String> {
    engine.lock().map_err(|e| e.to_string())?.update_crosshair(config).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_overlay_status(engine: State<'_, Mutex<OverlayEngine>>) -> Result<OverlayStatus, String> {
    let engine = engine.lock().map_err(|e| e.to_string())?;
    Ok(OverlayStatus { visible: engine.is_visible(), on_primary: engine.on_primary() })
}
