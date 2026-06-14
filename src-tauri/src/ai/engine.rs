use crate::commands::ai::{GameInfo, Recommendation};
use crate::commands::overlay::CrosshairConfig;

#[derive(Debug, Clone)]
struct GameMeta {
    id: String,
    name: String,
    category: String,
    color_tips: Vec<String>,
    recs: Vec<GameRec>,
}

#[derive(Debug, Clone)]
struct GameRec {
    gap_typical: Vec<f32>,
    size_typical: Vec<f32>,
    thickness_typical: Vec<f32>,
    shapes: Vec<String>,
    reason: String,
    tags: Vec<String>,
}

#[derive(Debug, Clone)]
struct PlaystyleRule {
    playstyle: String,
    shape_prefs: Vec<String>,
    color_prefs: Vec<String>,
    size_mod: f32,
    gap_mod: f32,
    dot_likely: bool,
}

pub struct AIEngine {
    games: Vec<GameMeta>,
    rules: Vec<PlaystyleRule>,
}

impl AIEngine {
    pub fn new() -> Self {
        let games = vec![
            GameMeta {
                id: "cs2".into(),
                name: "Counter-Strike 2".into(),
                category: "tactical_shooter".into(),
                color_tips: vec!["#00FF00".into(), "#00FFFF".into(), "#FFFF00".into()],
                recs: vec![
                    GameRec {
                        gap_typical: vec![-3.0, -2.0],
                        size_typical: vec![2.0, 4.0],
                        thickness_typical: vec![0.5, 2.0],
                        shapes: vec!["cross".into()],
                        reason: "Small low-gap crosshair for precise head placement.".into(),
                        tags: vec!["competitive".into(), "headshot".into()],
                    },
                    GameRec {
                        gap_typical: vec![0.0],
                        size_typical: vec![2.0, 4.0],
                        thickness_typical: vec![1.0],
                        shapes: vec!["dot".into(), "cross".into()],
                        reason: "Compact dot keeps the target visible for scoped precision.".into(),
                        tags: vec!["sniper".into(), "precision".into()],
                    },
                ],
            },
            GameMeta {
                id: "valorant".into(),
                name: "Valorant".into(),
                category: "tactical_shooter".into(),
                color_tips: vec!["#00FF00".into(), "#FF0000".into(), "#00FFFF".into()],
                recs: vec![GameRec {
                    gap_typical: vec![-2.0, 1.0],
                    size_typical: vec![3.0, 6.0],
                    thickness_typical: vec![1.0, 2.0],
                    shapes: vec!["cross".into(), "crosshair_circle".into()],
                    reason: "Balanced tactical crosshair that stays readable during peeks.".into(),
                    tags: vec!["competitive".into(), "movement".into()],
                }],
            },
            GameMeta {
                id: "apex".into(),
                name: "Apex Legends".into(),
                category: "battle_royale".into(),
                color_tips: vec!["#FF00FF".into(), "#00FF00".into(), "#00FFFF".into()],
                recs: vec![GameRec {
                    gap_typical: vec![0.0, 3.0],
                    size_typical: vec![8.0, 15.0],
                    thickness_typical: vec![1.0, 3.0],
                    shapes: vec!["cross".into(), "crosshair_circle".into()],
                    reason: "Larger tracking reference for fast-moving targets.".into(),
                    tags: vec!["tracking".into(), "fast_paced".into()],
                }],
            },
            GameMeta {
                id: "rainbow6".into(),
                name: "Rainbow Six Siege".into(),
                category: "tactical_shooter".into(),
                color_tips: vec!["#00FF00".into(), "#00FFFF".into(), "#FF0000".into()],
                recs: vec![GameRec {
                    gap_typical: vec![-3.0, -2.0],
                    size_typical: vec![2.0, 3.0],
                    thickness_typical: vec![1.0, 2.0],
                    shapes: vec!["cross".into(), "dot".into()],
                    reason: "Small precise crosshair for close-angle headshots.".into(),
                    tags: vec!["tactical".into(), "cqb".into(), "headshot".into()],
                }],
            },
            GameMeta {
                id: "overwatch".into(),
                name: "Overwatch 2".into(),
                category: "hero_shooter".into(),
                color_tips: vec!["#00FF00".into(), "#FF00FF".into(), "#00FFFF".into()],
                recs: vec![GameRec {
                    gap_typical: vec![0.0, 2.0],
                    size_typical: vec![5.0, 10.0],
                    thickness_typical: vec![1.0, 2.0],
                    shapes: vec!["cross".into(), "circle".into()],
                    reason: "Readable center reference for hitscan and tracking heroes.".into(),
                    tags: vec!["hitscan".into(), "tracking".into()],
                }],
            },
            GameMeta {
                id: "cod".into(),
                name: "Call of Duty".into(),
                category: "arcade_shooter".into(),
                color_tips: vec!["#00FF00".into(), "#FFFF00".into()],
                recs: vec![GameRec {
                    gap_typical: vec![0.0],
                    size_typical: vec![3.0, 6.0],
                    thickness_typical: vec![1.0],
                    shapes: vec!["dot".into()],
                    reason: "Minimal dot for fast target transitions.".into(),
                    tags: vec!["fast_paced".into(), "minimal".into()],
                }],
            },
        ];

        let rules = vec![
            PlaystyleRule {
                playstyle: "aggressive".into(),
                shape_prefs: vec!["cross".into(), "crosshair_circle".into()],
                color_prefs: vec!["#FF0000".into(), "#FF4500".into()],
                size_mod: 1.2,
                gap_mod: 1.1,
                dot_likely: false,
            },
            PlaystyleRule {
                playstyle: "precision".into(),
                shape_prefs: vec!["cross".into(), "dot".into()],
                color_prefs: vec!["#00FF00".into(), "#00FFFF".into()],
                size_mod: 0.8,
                gap_mod: 0.7,
                dot_likely: true,
            },
            PlaystyleRule {
                playstyle: "balanced".into(),
                shape_prefs: vec!["cross".into()],
                color_prefs: vec!["#00FF00".into(), "#FFFF00".into()],
                size_mod: 1.0,
                gap_mod: 1.0,
                dot_likely: false,
            },
            PlaystyleRule {
                playstyle: "sniper".into(),
                shape_prefs: vec!["dot".into()],
                color_prefs: vec!["#00FF00".into(), "#FF0000".into()],
                size_mod: 0.5,
                gap_mod: 0.0,
                dot_likely: true,
            },
            PlaystyleRule {
                playstyle: "tracking".into(),
                shape_prefs: vec!["crosshair_circle".into(), "cross".into()],
                color_prefs: vec!["#FF00FF".into(), "#00FFFF".into()],
                size_mod: 1.4,
                gap_mod: 1.2,
                dot_likely: true,
            },
        ];

        Self { games, rules }
    }

    pub fn recommend(
        &self,
        game: &str,
        playstyle: &str,
        _res: &str,
        prefs: &[String],
    ) -> Result<Vec<Recommendation>, Box<dyn std::error::Error>> {
        let mut out = Vec::new();
        let gm = self.games.iter().find(|g| g.id == game);
        let rule = self
            .rules
            .iter()
            .find(|r| r.playstyle == playstyle)
            .unwrap_or(&self.rules[2]);

        if let Some(gm) = gm {
            for rec in &gm.recs {
                let mut shapes = rule.shape_prefs.clone();
                shapes.extend(rec.shapes.clone());
                shapes.extend(["brackets", "ring_dot", "diamond"].iter().map(|s| s.to_string()));
                shapes.sort();
                shapes.dedup();

                for (idx, shape) in shapes.into_iter().take(3).enumerate() {
                    let mut c = CrosshairConfig {
                        shape,
                        size: (rec.size_typical[0] * rule.size_mod) + idx as f32,
                        gap: rec.gap_typical[0] * rule.gap_mod,
                        thickness: rec.thickness_typical[0] + (idx as f32 * 0.25),
                        center_dot: rule.dot_likely || idx == 2,
                        ..Default::default()
                    };
                    if let Some(col) = rule.color_prefs.get(idx).or_else(|| gm.color_tips.get(idx)).or_else(|| gm.color_tips.first()) {
                        c.color = col.clone();
                        c.center_dot_color = col.clone();
                    }

                    for p in prefs {
                        match p.as_str() {
                            "small" => {
                                c.size *= 0.7;
                                c.gap *= 0.7;
                            }
                            "large" => {
                                c.size *= 1.4;
                                c.gap *= 1.4;
                            }
                            "visible" => {
                                c.thickness += 1.0;
                                c.opacity = 1.0;
                            }
                            "minimal" => {
                                c.thickness = 0.5;
                                c.opacity = 0.6;
                                c.outline = false;
                            }
                            _ => {}
                        }
                    }

                    out.push(Recommendation {
                        config: c,
                        score: 0.85 - (idx as f32 * 0.04),
                        reason: rec.reason.clone(),
                        tags: rec.tags.clone(),
                    });
                }
            }
        }
        Ok(out)
    }

    pub fn list_games(&self) -> Vec<GameInfo> {
        self.games
            .iter()
            .map(|g| GameInfo {
                id: g.id.clone(),
                name: g.name.clone(),
                category: g.category.clone(),
            })
            .collect()
    }

    pub fn chat_recommend(
        &self,
        query: &str,
    ) -> Result<Vec<Recommendation>, Box<dyn std::error::Error>> {
        let q = query.to_lowercase();
        let game = if q.contains("cs2") || q.contains("csgo") || q.contains("counter-strike") {
            "cs2"
        } else if q.contains("valorant") {
            "valorant"
        } else if q.contains("apex") {
            "apex"
        } else if q.contains("siege") || q.contains("rainbow") || q.contains("r6") {
            "rainbow6"
        } else if q.contains("overwatch") {
            "overwatch"
        } else if q.contains("cod") || q.contains("call of duty") {
            "cod"
        } else {
            "cs2"
        };

        let playstyle = if q.contains("sniper") || q.contains("awp") || q.contains("operator") {
            "sniper"
        } else if q.contains("aggressive") || q.contains("rush") || q.contains("entry") {
            "aggressive"
        } else if q.contains("precision") || q.contains("headshot") || q.contains("tap") {
            "precision"
        } else if q.contains("tracking") || q.contains("spray") {
            "tracking"
        } else {
            "balanced"
        };

        let mut prefs = Vec::new();
        if q.contains("small") || q.contains("tiny") {
            prefs.push("small".into());
        }
        if q.contains("large") || q.contains("big") {
            prefs.push("large".into());
        }
        if q.contains("visible") || q.contains("bright") {
            prefs.push("visible".into());
        }
        if q.contains("minimal") || q.contains("clean") {
            prefs.push("minimal".into());
        }

        self.recommend(game, playstyle, "1920x1080", &prefs)
    }
}

impl Default for AIEngine {
    fn default() -> Self { Self::new() }
}
