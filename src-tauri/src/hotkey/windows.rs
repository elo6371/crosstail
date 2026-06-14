use std::collections::HashMap;
use windows::Win32::UI::Input::KeyboardAndMouse::*;
use windows::Win32::UI::WindowsAndMessaging::*;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum HotkeyAction {
    ToggleOverlay, NextPreset, PreviousPreset, StartTraining, StopTraining,
}

pub struct HotkeyManager {
    registered: HashMap<i32, HotkeyAction>,
    next_id: i32,
}

impl HotkeyManager {
    pub fn new() -> Self { Self { registered: HashMap::new(), next_id: 1 } }

    pub fn register(&mut self, action: HotkeyAction, modifiers: u32, vk: u32) -> Result<i32, String> {
        let id = self.next_id; self.next_id += 1;
        unsafe {
            RegisterHotKey(None, id, HOT_KEY_MODIFIERS(modifiers), vk)
                .map_err(|e| format!("Failed to register hotkey: {:?}", e))?;
            self.registered.insert(id, action);
        }
        Ok(id)
    }

    pub fn unregister_all(&mut self) {
        for &id in self.registered.keys() {
            unsafe { let _ = UnregisterHotKey(None, id); }
        }
        self.registered.clear();
    }

    pub fn handle_message(&self, msg: u32, wparam: u32) -> Option<HotkeyAction> {
        if msg == WM_HOTKEY { self.registered.get(&(wparam as i32)).copied() } else { None }
    }
}

impl Default for HotkeyManager {
    fn default() -> Self { Self::new() }
}

impl Drop for HotkeyManager {
    fn drop(&mut self) { self.unregister_all(); }
}
