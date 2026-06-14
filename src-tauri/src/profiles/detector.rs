use std::collections::HashMap;

pub struct GameDetector { game_map: HashMap<String, String> }

impl GameDetector {
    pub fn new() -> Self {
        let mut m = HashMap::new();
        m.insert("cs2.exe".into(), "cs2".into());
        m.insert("csgo.exe".into(), "csgo".into());
        m.insert("valorant.exe".into(), "valorant".into());
        m.insert("r5apex.exe".into(), "apex".into());
        m.insert("RainbowSix.exe".into(), "rainbow6".into());
        m.insert("RainbowSix_Vulkan.exe".into(), "rainbow6".into());
        m.insert("FortniteClient-Win64-Shipping.exe".into(), "fortnite".into());
        m.insert("TslGame.exe".into(), "pubg".into());
        m.insert("Overwatch.exe".into(), "overwatch".into());
        m.insert("ModernWarfare.exe".into(), "cod".into());
        m.insert("RustClient.exe".into(), "rust".into());
        m.insert("EscapeFromTarkov.exe".into(), "tarkov".into());
        Self { game_map: m }
    }

    pub fn detect(&self, exe: &str) -> Option<&str> {
        self.game_map.get(&exe.to_lowercase()).map(|s| s.as_str())
    }
}

impl Default for GameDetector {
    fn default() -> Self { Self::new() }
}
