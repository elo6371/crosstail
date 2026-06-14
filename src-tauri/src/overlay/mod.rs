pub mod window;
pub mod renderer;
pub mod crosshair;
pub mod animation;
pub mod multi_monitor;

use std::sync::Mutex as StdMutex;
use crate::commands::overlay::CrosshairConfig;

/// Main overlay engine managing the transparent crosshair window
pub struct OverlayEngine {
    visible: bool,
    on_primary: bool,
    current_config: Option<CrosshairConfig>,
    #[cfg(target_os = "windows")]
    overlay_window: Option<StdMutex<window::OverlayWindow>>,
}

impl OverlayEngine {
    pub fn new() -> Self {
        Self {
            visible: false,
            on_primary: true,
            current_config: None,
            #[cfg(target_os = "windows")]
            overlay_window: None,
        }
    }

    pub fn show(&mut self) -> Result<(), Box<dyn std::error::Error>> {
        self.visible = true;
        #[cfg(target_os = "windows")]
        {
            if self.overlay_window.is_none() {
                let mut overlay_window = window::OverlayWindow::create()?;
                if let Some(ref config) = self.current_config {
                    overlay_window.update_crosshair(config);
                }
                self.overlay_window = Some(StdMutex::new(overlay_window));
            }
            if let Some(ref w) = self.overlay_window {
                w.lock().map_err(|e| e.to_string())?.show();
            }
        }
        Ok(())
    }

    pub fn hide(&mut self) -> Result<(), Box<dyn std::error::Error>> {
        self.visible = false;
        #[cfg(target_os = "windows")]
        {
            if let Some(ref w) = self.overlay_window {
                w.lock().map_err(|e| e.to_string())?.hide();
            }
        }
        Ok(())
    }

    pub fn update_crosshair(&mut self, config: CrosshairConfig) -> Result<(), Box<dyn std::error::Error>> {
        self.current_config = Some(config.clone());
        #[cfg(target_os = "windows")]
        {
            if let Some(ref w) = self.overlay_window {
                w.lock().map_err(|e| e.to_string())?.update_crosshair(&config);
            }
        }
        Ok(())
    }

    pub fn is_visible(&self) -> bool { self.visible }
    pub fn on_primary(&self) -> bool { self.on_primary }
}

impl Default for OverlayEngine {
    fn default() -> Self { Self::new() }
}
