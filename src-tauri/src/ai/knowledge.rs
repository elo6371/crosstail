use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct ProSettings {
    pub player: String, pub team: String, pub game: String,
    pub crosshair: ProCrosshair,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProCrosshair {
    pub style: String, pub color: String,
    pub size: f32, pub thickness: f32, pub gap: f32,
    pub outline: bool, pub center_dot: bool,
}

/// Load pro settings for a given game
pub fn load_pro_settings(game: &str) -> Vec<ProSettings> {
    if game == "cs2" {
        vec![
            ProSettings {
                player: "s1mple".into(), team: "Navi".into(), game: "cs2".into(),
                crosshair: ProCrosshair {
                    style: "cross".into(), color: "#00FF00".into(),
                    size: 2.5, thickness: 0.5, gap: -3.0, outline: true, center_dot: false,
                },
            },
            ProSettings {
                player: "ZywOo".into(), team: "Vitality".into(), game: "cs2".into(),
                crosshair: ProCrosshair {
                    style: "cross".into(), color: "#00FFFF".into(),
                    size: 3.0, thickness: 0.5, gap: -2.0, outline: false, center_dot: false,
                },
            },
            ProSettings {
                player: "NiKo".into(), team: "Falcons".into(), game: "cs2".into(),
                crosshair: ProCrosshair {
                    style: "cross".into(), color: "#00FF00".into(),
                    size: 2.0, thickness: 1.0, gap: -3.0, outline: true, center_dot: true,
                },
            },
            ProSettings {
                player: "m0NESY".into(), team: "G2".into(), game: "cs2".into(),
                crosshair: ProCrosshair {
                    style: "cross".into(), color: "#00FF00".into(),
                    size: 3.0, thickness: 0.5, gap: -2.0, outline: true, center_dot: false,
                },
            },
            ProSettings {
                player: "donk".into(), team: "Spirit".into(), game: "cs2".into(),
                crosshair: ProCrosshair {
                    style: "cross".into(), color: "#00FFFF".into(),
                    size: 2.0, thickness: 1.0, gap: -3.0, outline: true, center_dot: false,
                },
            },
        ]
    } else {
        vec![]
    }
}
