use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecoilPattern {
    pub game: String, pub weapon: String,
    pub fire_rate_ms: u32, pub total_duration_ms: u32,
    pub pattern: Vec<PatternPoint>,
    #[serde(default)] pub contributor: String,
    #[serde(default)] pub verified: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PatternPoint { pub t_ms: u32, pub x: f32, pub y: f32 }

impl RecoilPattern {
    pub fn load_from_json(json: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(json)
    }
    pub fn sample_count(&self) -> usize { self.pattern.len() }
    pub fn max_offset(&self) -> (f32, f32) {
        (self.pattern.iter().map(|p| p.x.abs()).fold(0.0f32, f32::max),
         self.pattern.iter().map(|p| p.y.abs()).fold(0.0f32, f32::max))
    }
}
