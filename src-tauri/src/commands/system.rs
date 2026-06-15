use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct ForegroundProcessInfo {
    pub process_name: Option<String>,
    pub window_title: Option<String>,
}

#[tauri::command]
pub fn get_foreground_process() -> Result<ForegroundProcessInfo, String> {
    platform::get_foreground_process()
}

#[cfg(target_os = "windows")]
mod platform {
    use super::ForegroundProcessInfo;
    use windows::Win32::Foundation::{CloseHandle, HWND, MAX_PATH};
    use windows::Win32::System::ProcessStatus::K32GetModuleBaseNameW;
    use windows::Win32::System::Threading::{
        OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_VM_READ,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        GetForegroundWindow, GetWindowTextLengthW, GetWindowTextW, GetWindowThreadProcessId,
    };

    pub fn get_foreground_process() -> Result<ForegroundProcessInfo, String> {
        unsafe {
            let hwnd = GetForegroundWindow();
            if hwnd.0.is_null() {
                return Ok(ForegroundProcessInfo { process_name: None, window_title: None });
            }

            let mut pid = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut pid));
            if pid == 0 {
                return Ok(ForegroundProcessInfo { process_name: None, window_title: window_title(hwnd) });
            }

            let process = OpenProcess(
                PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_VM_READ,
                false,
                pid,
            ).map_err(|e| e.to_string())?;

            let mut buffer = [0u16; MAX_PATH as usize];
            let len = K32GetModuleBaseNameW(process, None, &mut buffer);
            let _ = CloseHandle(process);

            let process_name = if len == 0 {
                None
            } else {
                Some(String::from_utf16_lossy(&buffer[..len as usize]))
            };

            Ok(ForegroundProcessInfo { process_name, window_title: window_title(hwnd) })
        }
    }

    unsafe fn window_title(hwnd: HWND) -> Option<String> {
        let len = GetWindowTextLengthW(hwnd);
        if len <= 0 {
            return None;
        }
        let mut buffer = vec![0u16; len as usize + 1];
        let copied = GetWindowTextW(hwnd, &mut buffer);
        if copied <= 0 {
            return None;
        }
        Some(String::from_utf16_lossy(&buffer[..copied as usize]))
    }
}

#[cfg(not(target_os = "windows"))]
mod platform {
    use super::ForegroundProcessInfo;

    pub fn get_foreground_process() -> Result<ForegroundProcessInfo, String> {
        Ok(ForegroundProcessInfo { process_name: None, window_title: None })
    }
}
