use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RenderParams {
    pub screen_width: f32,
    pub screen_height: f32,
    pub dpi_scale: f32,
}

impl Default for RenderParams {
    fn default() -> Self {
        Self { screen_width: 1920.0, screen_height: 1080.0, dpi_scale: 1.0 }
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum CrosshairShape {
    Cross, Dot, Circle, CrosshairCircle, TShape,
}

impl CrosshairShape {
    pub fn from_shape_name(s: &str) -> Self {
        match s {
            "dot" => Self::Dot,
            "circle" => Self::Circle,
            "crosshair_circle" => Self::CrosshairCircle,
            "t_shape" => Self::TShape,
            _ => Self::Cross,
        }
    }
}
