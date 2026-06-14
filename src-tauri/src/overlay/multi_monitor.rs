use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MonitorInfo {
    pub id: usize,
    pub name: String,
    pub width: i32,
    pub height: i32,
    pub is_primary: bool,
    pub dpi_scale: f32,
}

#[cfg(target_os = "windows")]
pub fn get_monitors() -> Vec<MonitorInfo> {
    use windows::Win32::UI::WindowsAndMessaging::*;
    let mut monitors = Vec::new();
    unsafe {
        let width = GetSystemMetrics(SM_CXSCREEN);
        let height = GetSystemMetrics(SM_CYSCREEN);
        monitors.push(MonitorInfo {
            id: 0, name: "Primary".into(), width, height, is_primary: true, dpi_scale: 1.0,
        });
    }
    monitors
}

#[cfg(not(target_os = "windows"))]
pub fn get_monitors() -> Vec<MonitorInfo> {
    vec![MonitorInfo {
        id: 0, name: "Primary".into(), width: 1920, height: 1080, is_primary: true, dpi_scale: 1.0,
    }]
}
