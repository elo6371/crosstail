use windows::core::w;
use windows::Win32::Foundation::*;
use windows::Win32::Graphics::Gdi::*;
use windows::Win32::System::Com::*;
use windows::Win32::UI::WindowsAndMessaging::*;
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use crate::commands::overlay::CrosshairConfig;
use base64::Engine;
use image::{Rgba, RgbaImage};

pub struct OverlayWindow {
    hwnd: HWND,
    window_width: i32,
    window_height: i32,
    current_config: CrosshairConfig,
}

struct VectorDrawSpec<'a> {
    shape: &'a str,
    color: COLORREF,
    size: f32,
    gap: f32,
    thickness: f32,
    t_shape: bool,
}

// HWND is safe to use across threads on Windows (message posting is thread-safe)
unsafe impl Send for OverlayWindow {}
unsafe impl Sync for OverlayWindow {}

impl OverlayWindow {
    pub fn create() -> Result<Self, Box<dyn std::error::Error>> {
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);

            let hinstance = GetModuleHandleW(None)?;
            let class_name = w!("CrosstailOverlayWnd");

            let wc = WNDCLASSW {
                style: CS_HREDRAW | CS_VREDRAW,
                lpfnWndProc: Some(Self::wndproc),
                hInstance: hinstance.into(),
                lpszClassName: class_name,
                hbrBackground: HBRUSH::default(),
                ..Default::default()
            };
            let _ = RegisterClassW(&wc);

            let monitor = get_primary_monitor_rect();
            let width = monitor.2 - monitor.0;
            let height = monitor.3 - monitor.1;

            let hwnd = CreateWindowExW(
                WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOPMOST
                    | WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW,
                class_name,
                w!("CrosstailOverlay"),
                WS_POPUP,
                0, 0, width, height,
                None, None, hinstance, None,
            )?;

            SetLayeredWindowAttributes(hwnd, COLORREF(0x000001), 255, LWA_ALPHA | LWA_COLORKEY)?;

            Ok(Self {
                hwnd,
                window_width: width,
                window_height: height,
                current_config: CrosshairConfig::default(),
            })
        }
    }

    pub fn show(&self) {
        unsafe {
            let _ = ShowWindow(self.hwnd, SW_SHOWNOACTIVATE);
            self.render();
        }
    }
    pub fn hide(&self) { unsafe { let _ = ShowWindow(self.hwnd, SW_HIDE); } }

    pub fn update_crosshair(&mut self, config: &CrosshairConfig) {
        self.current_config = config.clone();
        self.render();
    }

    fn render(&self) {
        unsafe {
            let hdc = GetDC(self.hwnd);
            if hdc.is_invalid() { return; }
            let black = CreateSolidBrush(COLORREF(0x000001));
            let clear_brush = SelectObject(hdc, black);
            let _ = PatBlt(hdc, 0, 0, self.window_width, self.window_height, PATCOPY);

            let cx = self.window_width as f32 / 2.0;
            let cy = self.window_height as f32 / 2.0;
            let cfg = &self.current_config;

            // Color
            let (r,g,b) = hex_to_rgb(&cfg.color);
            let alpha = (cfg.opacity.clamp(0.0, 1.0) * 255.0) as u8;
            let _ = SetLayeredWindowAttributes(self.hwnd, COLORREF(0x000001), alpha, LWA_ALPHA | LWA_COLORKEY);
            let color = COLORREF((r as u32) | ((g as u32) << 8) | ((b as u32) << 16));
            let old_pen = SelectObject(hdc, GetStockObject(NULL_PEN));
            let old_brush = SelectObject(hdc, GetStockObject(NULL_BRUSH));

            match cfg.shape.as_str() {
                "image" => {
                    if !draw_image_crosshair(hdc, cx, cy, cfg) {
                        if cfg.outline {
                            let (or, og, ob) = hex_to_rgb(&cfg.outline_color);
                            let outline_color = COLORREF((or as u32) | ((og as u32) << 8) | ((ob as u32) << 16));
                            draw_vector_crosshair(
                                hdc,
                                cx,
                                cy,
                                VectorDrawSpec {
                                    shape: "dot",
                                    color: outline_color,
                                    size: cfg.size + cfg.outline_thickness,
                                    gap: cfg.gap + cfg.outline_thickness,
                                    thickness: cfg.thickness + cfg.outline_thickness * 2.0,
                                    t_shape: cfg.t_shape,
                                },
                            );
                        }
                        draw_vector_crosshair(
                            hdc,
                            cx,
                            cy,
                            VectorDrawSpec {
                                shape: "dot",
                                color,
                                size: cfg.size,
                                gap: cfg.gap,
                                thickness: cfg.thickness,
                                t_shape: cfg.t_shape,
                            },
                        );
                    }
                }
                _ => {
                    if cfg.outline {
                        let (or, og, ob) = hex_to_rgb(&cfg.outline_color);
                        let outline_color = COLORREF((or as u32) | ((og as u32) << 8) | ((ob as u32) << 16));
                        draw_vector_crosshair(
                            hdc,
                            cx,
                            cy,
                            VectorDrawSpec {
                                shape: &cfg.shape,
                                color: outline_color,
                                size: cfg.size + cfg.outline_thickness,
                                gap: cfg.gap + cfg.outline_thickness,
                                thickness: cfg.thickness + cfg.outline_thickness * 2.0,
                                t_shape: cfg.t_shape,
                            },
                        );
                    }
                    draw_vector_crosshair(
                        hdc,
                        cx,
                        cy,
                        VectorDrawSpec {
                            shape: &cfg.shape,
                            color,
                            size: cfg.size,
                            gap: cfg.gap,
                            thickness: cfg.thickness,
                            t_shape: cfg.t_shape,
                        },
                    );
                }
            }

            // Center dot
            if cfg.center_dot {
                let (dr,dg,db) = hex_to_rgb(&cfg.center_dot_color);
                let dot_color = COLORREF((dr as u32) | ((dg as u32) << 8) | ((db as u32) << 16));
                let dot_brush = CreateSolidBrush(dot_color);
                SelectObject(hdc, dot_brush);
                let ds = cfg.center_dot_size as i32;
                let _ = Ellipse(hdc, (cx-ds as f32) as i32, (cy-ds as f32) as i32,
                        (cx+ds as f32) as i32, (cy+ds as f32) as i32);
                let _ = DeleteObject(dot_brush);
            }

            // Cleanup
            SelectObject(hdc, old_pen);
            SelectObject(hdc, old_brush);
            SelectObject(hdc, clear_brush);
            let _ = DeleteObject(black);
            ReleaseDC(self.hwnd, hdc);
        }
    }

    unsafe extern "system" fn wndproc(
        hwnd: HWND, msg: u32, wparam: WPARAM, lparam: LPARAM,
    ) -> LRESULT {
        match msg {
            WM_DESTROY => { PostQuitMessage(0); LRESULT(0) }
            WM_PAINT => { let _ = ValidateRect(hwnd, None); LRESULT(0) }
            WM_ERASEBKGND => LRESULT(1),
            WM_DISPLAYCHANGE => { let _ = InvalidateRect(hwnd, None, true); LRESULT(0) }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }
}

fn get_primary_monitor_rect() -> (i32, i32, i32, i32) {
    unsafe {
        let hmonitor = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTOPRIMARY);
        let mut info = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        let _ = GetMonitorInfoW(hmonitor, &mut info);
        let rc = info.rcMonitor;
        (rc.left, rc.top, rc.right, rc.bottom)
    }
}

fn draw_segment(hdc: HDC, x1: f32, y1: f32, x2: f32, y2: f32) {
    unsafe {
        let _ = MoveToEx(hdc, x1 as i32, y1 as i32, None);
        let _ = LineTo(hdc, x2 as i32, y2 as i32);
    }
}

fn draw_polyline(hdc: HDC, points: &[(i32, i32)]) {
    if points.len() < 2 { return; }
    unsafe {
        let _ = MoveToEx(hdc, points[0].0, points[0].1, None);
        for point in &points[1..] {
            let _ = LineTo(hdc, point.0, point.1);
        }
    }
}

fn draw_vector_crosshair(
    hdc: HDC,
    cx: f32,
    cy: f32,
    spec: VectorDrawSpec<'_>,
) {
    unsafe {
        let VectorDrawSpec { shape, color, size, gap, thickness, t_shape } = spec;
        let line_width = thickness.round().max(1.0) as i32;
        let pen = CreatePen(PS_SOLID, line_width, color);
        let brush = CreateSolidBrush(color);
        let old_pen = SelectObject(hdc, pen);
        let old_brush = SelectObject(hdc, brush);

        let s = size.round() as i32;
        let g = gap.round() as i32;
        let ht = (thickness / 2.0).round().max(1.0) as i32;

        match shape {
            "dot" => {
                SelectObject(hdc, brush);
                let _ = Ellipse(hdc, (cx - size) as i32, (cy - size) as i32, (cx + size) as i32, (cy + size) as i32);
            }
            "circle" => {
                SelectObject(hdc, pen);
                SelectObject(hdc, GetStockObject(NULL_BRUSH));
                let r = s + g;
                let _ = Ellipse(hdc, cx as i32 - r, cy as i32 - r, cx as i32 + r, cy as i32 + r);
            }
            "square" => {
                SelectObject(hdc, pen);
                SelectObject(hdc, GetStockObject(NULL_BRUSH));
                let r = s + g;
                let _ = Rectangle(hdc, cx as i32 - r, cy as i32 - r, cx as i32 + r, cy as i32 + r);
            }
            "diamond" => {
                SelectObject(hdc, pen);
                let r = s + g;
                draw_polyline(hdc, &[
                    (cx as i32, cy as i32 - r),
                    (cx as i32 + r, cy as i32),
                    (cx as i32, cy as i32 + r),
                    (cx as i32 - r, cy as i32),
                    (cx as i32, cy as i32 - r),
                ]);
            }
            "chevron" => {
                SelectObject(hdc, pen);
                draw_polyline(hdc, &[
                    ((cx - size - gap) as i32, (cy + size / 2.0) as i32),
                    (cx as i32, (cy - size) as i32),
                    ((cx + size + gap) as i32, (cy + size / 2.0) as i32),
                ]);
            }
            "x_cross" => {
                SelectObject(hdc, pen);
                draw_segment(hdc, cx - size - gap, cy - size - gap, cx - gap, cy - gap);
                draw_segment(hdc, cx + gap, cy + gap, cx + size + gap, cy + size + gap);
                draw_segment(hdc, cx + size + gap, cy - size - gap, cx + gap, cy - gap);
                draw_segment(hdc, cx - gap, cy + gap, cx - size - gap, cy + size + gap);
            }
            "brackets" => {
                SelectObject(hdc, pen);
                let left = cx - size - gap;
                let right = cx + size + gap;
                draw_segment(hdc, left, cy - size, cx - gap, cy - size);
                draw_segment(hdc, left, cy + size, cx - gap, cy + size);
                draw_segment(hdc, left, cy - size, left, cy + size);
                draw_segment(hdc, cx + gap, cy - size, right, cy - size);
                draw_segment(hdc, cx + gap, cy + size, right, cy + size);
                draw_segment(hdc, right, cy - size, right, cy + size);
            }
            "tri_dot" => {
                SelectObject(hdc, brush);
                let ds = line_width.max(1);
                for ox in [0, -(s + g), s + g] {
                    let _ = Ellipse(hdc, cx as i32 + ox - ds, cy as i32 - ds, cx as i32 + ox + ds, cy as i32 + ds);
                }
            }
            "double_cross" => {
                SelectObject(hdc, brush);
                draw_cross_bars(hdc, cx, cy, s, g, ht, t_shape || shape == "t_shape");
                let tick = (thickness * 2.0).round().max(2.0) as i32;
                let offset = tick * 2;
                let _ = Rectangle(hdc, cx as i32 - ht, cy as i32 - s - g - offset, cx as i32 + ht, cy as i32 - s - g - offset + tick);
                let _ = Rectangle(hdc, cx as i32 - ht, cy as i32 + s + g + offset - tick, cx as i32 + ht, cy as i32 + s + g + offset);
                if !t_shape {
                    let _ = Rectangle(hdc, cx as i32 - s - g - offset, cy as i32 - ht, cx as i32 - s - g - offset + tick, cy as i32 + ht);
                }
                let _ = Rectangle(hdc, cx as i32 + s + g + offset - tick, cy as i32 - ht, cx as i32 + s + g + offset, cy as i32 + ht);
            }
            "ring_dot" => {
                SelectObject(hdc, pen);
                SelectObject(hdc, GetStockObject(NULL_BRUSH));
                let r = s + g;
                let _ = Ellipse(hdc, cx as i32 - r, cy as i32 - r, cx as i32 + r, cy as i32 + r);
                SelectObject(hdc, brush);
                let ds = line_width.max(1);
                let _ = Ellipse(hdc, cx as i32 - ds, cy as i32 - ds, cx as i32 + ds, cy as i32 + ds);
            }
            _ => {
                SelectObject(hdc, brush);
                draw_cross_bars(hdc, cx, cy, s, g, ht, t_shape || shape == "t_shape");

                if shape == "crosshair_circle" {
                    SelectObject(hdc, pen);
                    SelectObject(hdc, GetStockObject(NULL_BRUSH));
                    let r = s + g + 2;
                    let _ = Ellipse(hdc, cx as i32 - r, cy as i32 - r, cx as i32 + r, cy as i32 + r);
                }
            }
        }

        SelectObject(hdc, old_pen);
        SelectObject(hdc, old_brush);
        let _ = DeleteObject(pen);
        let _ = DeleteObject(brush);
    }
}

fn draw_cross_bars(hdc: HDC, cx: f32, cy: f32, size: i32, gap: i32, half_thickness: i32, t_shape: bool) {
    unsafe {
        let x = cx as i32;
        let y = cy as i32;
        let _ = Rectangle(hdc, x - half_thickness, y - size - gap, x + half_thickness, y - gap);
        let _ = Rectangle(hdc, x - half_thickness, y + gap, x + half_thickness, y + size + gap);
        if !t_shape {
            let _ = Rectangle(hdc, x - size - gap, y - half_thickness, x - gap, y + half_thickness);
        }
        let _ = Rectangle(hdc, x + gap, y - half_thickness, x + size + gap, y + half_thickness);
    }
}

fn draw_image_crosshair(hdc: HDC, cx: f32, cy: f32, cfg: &CrosshairConfig) -> bool {
    let Some(data_url) = &cfg.image_data_url else {
        return false;
    };

    let Some(raw_image) = decode_data_url_image(data_url) else {
        return false;
    };

    let mut image = match image::load_from_memory(&raw_image) {
        Ok(image) => image.to_rgba8(),
        Err(_) => return false,
    };

    let rotation = cfg.image_rotation.unwrap_or(0.0).rem_euclid(360.0);
    if rotation.abs() > f32::EPSILON {
        image = rotate_image_nearest(&image, rotation);
    }

    let (src_width, src_height) = image.dimensions();
    if src_width == 0 || src_height == 0 {
        return false;
    }

    let scale = cfg.image_scale.unwrap_or(1.0).clamp(0.1, 5.0);
    let base = (cfg.size * 2.0).max(12.0) * scale;
    let ratio = src_height as f32 / src_width as f32;
    let dest_width = base.round().max(1.0) as i32;
    let dest_height = (base * ratio).round().max(1.0) as i32;
    let offset_x = cfg.image_offset_x.unwrap_or(0.0);
    let offset_y = cfg.image_offset_y.unwrap_or(0.0);
    let x = (cx + offset_x - dest_width as f32 / 2.0).round() as i32;
    let y = (cy + offset_y - dest_height as f32 / 2.0).round() as i32;

    let bitmap_width = src_width as i32;
    let bitmap_height = src_height as i32;
    let mut bgra = Vec::with_capacity((src_width * src_height * 4) as usize);

    // DIB sections with a negative height are top-down BGRA. AlphaBlend expects premultiplied alpha.
    for pixel in image.pixels() {
        let [r, g, b, a] = pixel.0;
        let alpha = a as u16;
        bgra.push(((b as u16 * alpha) / 255) as u8);
        bgra.push(((g as u16 * alpha) / 255) as u8);
        bgra.push(((r as u16 * alpha) / 255) as u8);
        bgra.push(a);
    }

    unsafe {
        let mem_dc = CreateCompatibleDC(hdc);
        if mem_dc.is_invalid() {
            return false;
        }

        let bitmap_info = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: bitmap_width,
                biHeight: -bitmap_height,
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };

        let mut bits = std::ptr::null_mut();
        let bitmap = match CreateDIBSection(hdc, &bitmap_info, DIB_RGB_COLORS, &mut bits, None, 0) {
            Ok(bitmap) if !bitmap.is_invalid() && !bits.is_null() => bitmap,
            _ => {
                let _ = DeleteDC(mem_dc);
                return false;
            }
        };

        std::ptr::copy_nonoverlapping(bgra.as_ptr(), bits.cast::<u8>(), bgra.len());
        let old_bitmap = SelectObject(mem_dc, bitmap);
        let blend = BLENDFUNCTION {
            BlendOp: AC_SRC_OVER as u8,
            BlendFlags: 0,
            SourceConstantAlpha: (cfg.opacity.clamp(0.0, 1.0) * 255.0).round() as u8,
            AlphaFormat: AC_SRC_ALPHA as u8,
        };

        let ok = AlphaBlend(
            hdc,
            x,
            y,
            dest_width,
            dest_height,
            mem_dc,
            0,
            0,
            bitmap_width,
            bitmap_height,
            blend,
        )
        .as_bool();

        SelectObject(mem_dc, old_bitmap);
        let _ = DeleteObject(bitmap);
        let _ = DeleteDC(mem_dc);
        ok
    }
}

fn rotate_image_nearest(source: &RgbaImage, degrees: f32) -> RgbaImage {
    let (width, height) = source.dimensions();
    let radians = degrees.to_radians();
    let sin = radians.sin().abs();
    let cos = radians.cos().abs();
    let dest_width = ((width as f32 * cos) + (height as f32 * sin)).ceil().max(1.0) as u32;
    let dest_height = ((width as f32 * sin) + (height as f32 * cos)).ceil().max(1.0) as u32;
    let mut dest = RgbaImage::from_pixel(dest_width, dest_height, Rgba([0, 0, 0, 0]));

    let src_cx = (width as f32 - 1.0) / 2.0;
    let src_cy = (height as f32 - 1.0) / 2.0;
    let dst_cx = (dest_width as f32 - 1.0) / 2.0;
    let dst_cy = (dest_height as f32 - 1.0) / 2.0;
    let inverse = -radians;
    let inv_sin = inverse.sin();
    let inv_cos = inverse.cos();

    for y in 0..dest_height {
        for x in 0..dest_width {
            let dx = x as f32 - dst_cx;
            let dy = y as f32 - dst_cy;
            let sx = dx * inv_cos - dy * inv_sin + src_cx;
            let sy = dx * inv_sin + dy * inv_cos + src_cy;

            if sx >= 0.0 && sy >= 0.0 && sx < width as f32 && sy < height as f32 {
                let pixel = source.get_pixel(sx.round() as u32, sy.round() as u32);
                dest.put_pixel(x, y, *pixel);
            }
        }
    }

    dest
}

fn decode_data_url_image(data_url: &str) -> Option<Vec<u8>> {
    let encoded = data_url
        .strip_prefix("data:")
        .and_then(|rest| rest.split_once(',').map(|(_, payload)| payload))
        .unwrap_or(data_url);

    base64::engine::general_purpose::STANDARD.decode(encoded).ok()
}

fn hex_to_rgb(hex: &str) -> (u8, u8, u8) {
    let hex = hex.trim_start_matches('#');
    if hex.len() < 6 { return (255, 255, 255); }
    (u8::from_str_radix(&hex[0..2], 16).unwrap_or(255),
     u8::from_str_radix(&hex[2..4], 16).unwrap_or(255),
     u8::from_str_radix(&hex[4..6], 16).unwrap_or(255))
}
