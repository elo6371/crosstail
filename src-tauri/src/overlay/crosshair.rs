use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CrosshairLayer {
    pub layer_type: LayerType,
    pub color: Color,
    pub offset_x: f32,
    pub offset_y: f32,
    pub enabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum LayerType {
    Cross { length: f32, thickness: f32, gap: f32 },
    Dot { radius: f32 },
    Circle { radius: f32, thickness: f32 },
    Outline { thickness: f32 },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Color {
    pub r: f32, pub g: f32, pub b: f32, pub a: f32,
}

impl Color {
    pub fn from_hex(hex: &str, alpha: f32) -> Self {
        let hex = hex.trim_start_matches('#');
        let r = u8::from_str_radix(&hex[0..2], 16).unwrap_or(255) as f32 / 255.0;
        let g = u8::from_str_radix(&hex[2..4], 16).unwrap_or(255) as f32 / 255.0;
        let b = u8::from_str_radix(&hex[4..6], 16).unwrap_or(255) as f32 / 255.0;
        Self { r, g, b, a: alpha }
    }

    pub fn to_hex(&self) -> String {
        format!("#{:02X}{:02X}{:02X}",
            (self.r * 255.0) as u8, (self.g * 255.0) as u8, (self.b * 255.0) as u8)
    }
}

impl Default for Color {
    fn default() -> Self { Self { r: 0.0, g: 1.0, b: 0.0, a: 0.9 } }
}
