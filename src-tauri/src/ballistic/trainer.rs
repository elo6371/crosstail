use std::collections::HashMap;
use std::time::Instant;
use crate::commands::ballistic::{PatternInfo, TrainingState};
use super::pattern::{RecoilPattern, PatternPoint};
use super::interpolator::PatternInterpolator;

fn pt(t: u32, x: i32, y: i32) -> PatternPoint { PatternPoint { t_ms: t, x: x as f32, y: y as f32 } }

fn pattern_key(game: &str, weapon: &str) -> String {
    let game_key = match game.trim().to_lowercase().as_str() {
        "counter-strike 2" | "counter strike 2" | "cs2" => "cs2".to_string(),
        other => other
            .chars()
            .filter(|c| c.is_ascii_alphanumeric())
            .collect(),
    };
    let weapon_key: String = weapon
        .trim()
        .to_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .collect();
    format!("{}_{}", game_key, weapon_key)
}

pub struct BallisticTrainer {
    patterns: HashMap<String, RecoilPattern>,
    active_key: Option<String>,
    interpolator: Option<PatternInterpolator>,
    start_time: Option<Instant>,
    running: bool,
}

impl BallisticTrainer {
    pub fn new() -> Self {
        let mut patterns = HashMap::new();

        let ak47 = RecoilPattern {
            game: "Counter-Strike 2".into(), weapon: "AK-47".into(),
            fire_rate_ms: 100, total_duration_ms: 3000,
            pattern: vec![
                pt(0,0,0), pt(100,0,5), pt(200,0,12), pt(300,-2,18),
                pt(400,-5,21), pt(500,-8,22), pt(600,-10,21), pt(700,-12,19),
                pt(800,-14,17), pt(900,-17,16), pt(1000,-20,15), pt(1100,-23,14),
                pt(1200,-25,13), pt(1300,-27,12), pt(1400,-28,11), pt(1500,-29,10),
                pt(1600,-30,9), pt(1700,-31,8), pt(1800,-32,7), pt(1900,-33,6),
                pt(2000,-34,5), pt(2200,-36,3), pt(2400,-38,1), pt(2600,-40,-1),
                pt(2800,-42,-3), pt(3000,-44,-5),
            ],
            contributor: "Crosstail Community".into(), verified: true,
        };

        let m4a4 = RecoilPattern {
            game: "Counter-Strike 2".into(), weapon: "M4A4".into(),
            fire_rate_ms: 89, total_duration_ms: 2700,
            pattern: vec![
                pt(0,0,0), pt(89,0,4), pt(178,0,10), pt(267,-1,15),
                pt(356,-3,18), pt(445,-5,19), pt(534,-7,18), pt(623,-10,17),
                pt(712,-13,16), pt(801,-16,15), pt(890,-19,14), pt(979,-22,13),
                pt(1068,-25,12), pt(1157,-27,11), pt(1246,-29,10), pt(1335,-31,9),
                pt(1424,-33,8), pt(1513,-35,7), pt(1602,-37,6), pt(1691,-39,5),
                pt(1780,-41,4), pt(1869,-43,3), pt(1958,-45,2), pt(2047,-47,1),
                pt(2136,-48,0), pt(2225,-49,-1), pt(2314,-50,-2),
                pt(2403,-51,-3), pt(2492,-52,-4), pt(2581,-53,-5), pt(2670,-54,-6),
            ],
            contributor: "Crosstail Community".into(), verified: true,
        };

        patterns.insert("cs2_ak47".into(), ak47);
        patterns.insert("cs2_m4a4".into(), m4a4);

        Self { patterns, active_key: None, interpolator: None, start_time: None, running: false }
    }

    pub fn list_patterns(&self) -> Vec<PatternInfo> {
        self.patterns.values().map(|p| PatternInfo {
            game: p.game.clone(), weapon: p.weapon.clone(),
            fire_rate_ms: p.fire_rate_ms, total_duration_ms: p.total_duration_ms,
        }).collect()
    }

    pub fn load_pattern(&mut self, game: &str, weapon: &str) -> Result<PatternInfo, String> {
        let key = pattern_key(game, weapon);
        if let Some(p) = self.patterns.get(&key) {
            self.active_key = Some(key);
            Ok(PatternInfo { game: p.game.clone(), weapon: p.weapon.clone(),
                fire_rate_ms: p.fire_rate_ms, total_duration_ms: p.total_duration_ms })
        } else {
            Err(format!("Pattern not found: {}/{}", game, weapon))
        }
    }

    pub fn start(&mut self) -> Result<(), String> {
        let key = self.active_key.clone().ok_or("No pattern loaded")?;
        let pattern = self.patterns.get(&key).ok_or("Pattern not found")?;
        self.interpolator = Some(PatternInterpolator::new(pattern.clone()));
        self.start_time = Some(Instant::now());
        self.running = true;
        Ok(())
    }

    pub fn stop(&mut self) -> Result<(), String> {
        self.running = false; self.start_time = None; Ok(())
    }

    pub fn get_state(&self) -> TrainingState {
        TrainingState {
            active: self.running,
            pattern: self.active_key.as_ref().and_then(|k| self.patterns.get(k).map(|p| PatternInfo {
                game: p.game.clone(), weapon: p.weapon.clone(),
                fire_rate_ms: p.fire_rate_ms, total_duration_ms: p.total_duration_ms,
            })),
            elapsed_ms: self.start_time.map(|t| t.elapsed().as_millis() as f32).unwrap_or(0.0),
            phase: if self.running { "firing".into() } else { "idle".into() },
        }
    }

    pub fn sample_current(&self) -> Option<(f32, f32)> {
        if !self.running { return None; }
        let interp = self.interpolator.as_ref()?;
        let elapsed = self.start_time?.elapsed().as_millis() as f32;
        Some(interp.sample(elapsed))
    }
}

impl Default for BallisticTrainer {
    fn default() -> Self { Self::new() }
}

#[cfg(test)]
mod tests {
    use super::BallisticTrainer;

    #[test]
    fn load_pattern_accepts_listed_game_and_weapon_names() {
        let mut trainer = BallisticTrainer::new();

        let pattern = trainer
            .load_pattern("Counter-Strike 2", "AK-47")
            .expect("listed pattern should load");

        assert_eq!(pattern.game, "Counter-Strike 2");
        assert_eq!(pattern.weapon, "AK-47");
    }
}
