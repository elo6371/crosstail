use std::time::Instant;

#[derive(Debug, Clone, PartialEq)]
pub enum AnimationType { Spread, Pulse, Flash }

#[derive(Debug)]
pub struct AnimationEngine {
    active_animation: Option<AnimationType>,
    start_time: Instant,
    duration_ms: u32,
    spread_amount: f32,
}

impl AnimationEngine {
    pub fn new() -> Self {
        Self { active_animation: None, start_time: Instant::now(), duration_ms: 200, spread_amount: 0.0 }
    }

    pub fn trigger_spread(&mut self, amount: f32) {
        self.active_animation = Some(AnimationType::Spread);
        self.start_time = Instant::now();
        self.spread_amount = amount;
        self.duration_ms = 200;
    }

    pub fn get_spread_offset(&self) -> f32 {
        if self.active_animation != Some(AnimationType::Spread) { return 0.0; }
        let elapsed = self.start_time.elapsed().as_millis() as u32;
        if elapsed > self.duration_ms { return 0.0; }
        let t = elapsed as f32 / self.duration_ms as f32;
        self.spread_amount * (1.0 - t * t)
    }

    pub fn update(&mut self) {
        if self.active_animation.is_some()
            && self.start_time.elapsed().as_millis() as u32 > self.duration_ms
        {
            self.active_animation = None;
            self.spread_amount = 0.0;
        }
    }
}

impl Default for AnimationEngine {
    fn default() -> Self { Self::new() }
}
