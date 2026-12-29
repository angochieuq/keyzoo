// KeyZoo: transparent always-on-top desktop pet that types along with the user.
// The Rust side owns the window, the tray/right-click menu, saved settings and the global
// keyboard hook. Key presses are forwarded to the page only as a key *position* code
// (e.g. "KeyA", "Enter"); nothing typed is stored or sent anywhere. The only network use is the update
// check against github.com (see updater.rs).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::{collections::HashMap, fs, path::PathBuf, sync::Mutex};
use tauri::{
    menu::{Menu, MenuBuilder, MenuItemBuilder},
    tray::TrayIconBuilder,
    AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, State, WebviewWindow, Wry,
};
use tauri_plugin_autostart::MacosLauncher;

mod updater;

const ANIMALS: &[(&str, &str)] = &[
    ("ty", "Tý – Chuột"),
    ("suu", "Sửu – Trâu"),
    ("dan", "Dần – Hổ"),
    ("mao", "Mão – Mèo"),
    ("thin", "Thìn – Rồng"),
    ("ty2", "Tỵ – Rắn"),
    ("ngo", "Ngọ – Ngựa"),
    ("mui", "Mùi – Dê"),
    ("than", "Thân – Khỉ"),
    ("dau", "Dậu – Gà"),
    ("tuat", "Tuất – Chó"),
    ("hoi", "Hợi – Lợn"),
    // not zodiac: the picker shows them in their own group
    ("panda", "Gấu trúc"),
    ("capy", "Capybara"),
    ("tho", "Thỏ"),
    ("cao", "Cáo"),
    ("canhcut", "Chim cánh cụt"),
    ("ech", "Ếch"),
    ("rua", "Rùa"),
    ("raica", "Rái cá"),
    ("hama", "Hà mã lùn"),
    ("gautrucdo", "Gấu trúc đỏ"),
    ("luoi", "Con lười"),
    ("voi", "Voi con"),
    ("tuanloc", "Tuần lộc"),
    ("gian", "Gián"),
    ("thanlan", "Thằn lằn"),
    ("vit", "Vịt vàng"),
    ("aq", "AQ"),
];
/// key sound packs: "kb" = recorded mechanical clicks, the others are generated in the page
const SOUNDS: [(&str, &str); 27] = [
    ("oo", "Ớ ớ"),
    ("meo", "Meo meo"),
    ("quack", "Cạp cạp"),
    ("pup", "Gâu gâu"),
    ("frog", "Ộp ộp"),
    ("chick", "Chíp chíp"),
    ("owl", "Cú mèo"),
    ("squeak", "Chít chít"),
    ("bot", "Rô-bốt"),
    ("alien", "Người sao Hỏa"),
    ("boo", "Ma nhí"),
    ("haha", "Hí hí"),
    ("kb", "Bàn phím cơ"),
    ("soft", "Phím êm"),
    ("wood", "Gõ gỗ"),
    ("type", "Máy đánh chữ"),
    ("marimba", "Mộc cầm"),
    ("kalimba", "Kalimba"),
    ("harp", "Đàn hạc"),
    ("glass", "Chuông pha lê"),
    ("pop", "Bong bóng"),
    ("whip", "Quất roi"),
    ("boing", "Lò xo"),
    ("arcade", "Điện tử 8-bit"),
    ("rain", "Giọt mưa"),
    ("coin", "Xu vàng"),
    ("off", "Tắt tiếng"),
];
const KEYBOARDS: [(&str, &str); 2] = [("65", "65% (gọn)"), ("108", "108 phím (đầy đủ)")];
const SIZES: [(&str, &str, f64); 3] = [("s", "Nhỏ", 0.7), ("m", "Vừa", 1.0), ("l", "Lớn", 1.35)];
const BASE_W: f64 = 300.0;
const BASE_H: f64 = 360.0; // 272 for the pet + room above it for the speech bubble
/// "Hiện cả thân": the keyboard sits lower so the whole animal shows; the page scene grows from 272 to 324
const FULL_EXTRA_H: f64 = 52.0;

/// one more self-written reminder (the "+" button in the settings window)
#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(default)]
struct Note {
    every: u32,
    text: String,
}

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
struct Remind {
    water: u32,
    stand: u32,
    eyes: u32,
    custom: u32,
    /// text of the custom reminder
    text: String,
    /// end of the working day "HH:MM" ("" = off): a heads-up 5 minutes before, then "time to go"
    work_end: String,
    /// further self-written reminders, each with its own interval
    more: Vec<Note>,
}
impl Default for Remind {
    fn default() -> Self {
        Self { water: 60, stand: 120, eyes: 30, custom: 0, text: String::new(), work_end: "18:00".into(), more: Vec::new() }
    }
}
impl Remind {
    /// the defaults of v1.7.0–1.7.6, i.e. reminders nobody has touched yet
    fn is_old_default(&self) -> bool {
        (self.water, self.stand, self.eyes, self.custom, self.text.as_str(), self.work_end.as_str()) == (60, 0, 0, 0, "", "17:30")
    }
}

#[derive(Serialize, Deserialize, Clone)]
#[serde(default)]
struct Settings {
    animal: String,
    size: String,
    on_top: bool,
    /// last window position (physical px); None = put it in the bottom-right corner
    pos: Option<(i32, i32)>,
    /// old on/off switch, kept only to read settings from v1.7.0 and earlier (false → sound_kind "off")
    sound: bool,
    /// key sound pack, see SOUNDS
    sound_kind: String,
    /// float each pressed key's label above the keyboard
    popups: bool,
    /// the user's name, how the pet calls them (anh / chị / sếp / 3by / anything typed) and itself ("" = automatic)
    name: String,
    call: String,
    selfcall: String,
    /// keyboard kind ("65" compact or "108" full size) and whether it is turned to face the animal
    kb_layout: String,
    flip: bool,
    /// show the whole sitting animal (keyboard lower, window taller), like Clack Clack
    full_body: bool,
    /// reminder intervals in minutes (0 = off)
    remind: Remind,
    /// keyboard accent and collar colours, "#rrggbb" or "" for the animal's own
    kb: String,
    collar: String,
    /// pet name per animal id, shown on the collar tag
    pets: HashMap<String, String>,
    /// coat colour chosen per animal ("#rrggbb")
    furs: HashMap<String, String>,
    /// Independent gender and personality preferences. Old role IDs are ignored.
    gender: String,
    persona: String,
    /// the pet's voice: "off", "call" (its own call) or "sass" (one very sassy line)
    voice: String,
    /// the "get to know you" card was shown once
    asked: bool,
    /// Set after the upgrade guide is actually displayed, or at first install.
    tour_v3: bool,
    /// the same for the guide to the pointer pet
    tour_pointer: bool,
    /// the pet is out fishing in its pond window instead of at the keyboard; kept across restarts
    fishing: bool,
    /// Saved under its original key for compatibility. Both styles use the new pond.
    que_3d: bool,
    /// the pond window's size (logical px) after the user resized it; None = the default size
    pond_size: Option<(f64, f64)>,
    /// the pet also walks with the mouse pointer (windows "cursor1", "cursor2"…)
    cursor_pet: bool,
    /// the pointer itself is a small dot instead of the arrow; the pet walks behind it all the same (Windows only)
    cursor_replace: bool,
    /// drawn as solid 3D instead of a flat sticker
    cursor_solid: bool,
    /// its size in percent
    cursor_scale: u32,
    /// MouseZoo has its own animal and sound switch. "" = never chosen: the keyboard's animal, kept when it is switched on
    cursor_animal: String,
    cursor_sound: bool,
}
impl Default for Settings {
    fn default() -> Self {
        Self {
            animal: "mao".into(),
            size: "m".into(),
            on_top: true,
            pos: None,
            sound: true,
            sound_kind: "kb".into(),
            popups: true,
            name: String::new(),
            call: "bạn".into(),
            selfcall: String::new(),
            kb_layout: "65".into(),
            flip: false,
            full_body: false,
            remind: Remind::default(),
            kb: String::new(),
            collar: String::new(),
            pets: HashMap::new(),
            furs: HashMap::new(),
            gender: String::new(),
            persona: String::new(),
            voice: "sass".into(),
            asked: false,
            tour_v3: false,
            tour_pointer: false,
            fishing: false,
            que_3d: false,
            pond_size: None,
            cursor_pet: false,
            cursor_replace: false,
            cursor_solid: false,
            cursor_scale: 100,
            cursor_animal: String::new(),
            cursor_sound: true,
        }
    }
}

struct AppState {
    path: PathBuf,
    settings: Mutex<Settings>,
    menu: Menu<Wry>,
}

impl AppState {
    fn save(&self) {
        let s = self.settings.lock().unwrap().clone();
        if let Ok(json) = serde_json::to_string_pretty(&s) {
            let _ = fs::write(&self.path, json);
        }
    }
}

#[tauri::command]
fn get_settings(state: State<AppState>) -> Settings {
    state.settings.lock().unwrap().clone()
}

/// save the settings card; values come from the page, so they are checked before use
#[tauri::command]
#[allow(clippy::too_many_arguments)]
fn save_profile(
    name: String,
    call: String,
    selfcall: String,
    kb: String,
    collar: String,
    animal: String,
    pet: String,
    fur: String,
    app: AppHandle,
    state: State<AppState>,
) {
    // "rainbow" = the seven-colour option of the colour pickers
    let colour = |c: &str| c.is_empty() || c == "rainbow" || (c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|h| h.is_ascii_hexdigit()));
    let clip = |t: &str, n: usize| t.trim().chars().take(n).collect::<String>();
    let mut s = state.settings.lock().unwrap();
    s.name = clip(&name, 20);
    let words = |t: &str, n: usize| Some(clip(t, n)).filter(|w| !w.chars().any(char::is_control));
    if let Some(c) = words(&call, 16).filter(|c| !c.is_empty()) {
        s.call = c;
    }
    if let Some(c) = words(&selfcall, 8) {
        s.selfcall = c;
    }
    if colour(&kb) {
        s.kb = kb;
    }
    if colour(&collar) {
        s.collar = collar;
    }
    if ANIMALS.iter().any(|a| a.0 == animal) {
        let pet = clip(&pet, 12);
        if pet.is_empty() {
            s.pets.remove(&animal);
        } else {
            s.pets.insert(animal.clone(), pet);
        }
        if fur.is_empty() {
            s.furs.remove(&animal);
        } else if colour(&fur) {
            s.furs.insert(animal, fur);
        }
    }
    s.asked = true;
    drop(s);
    push(&app);
}

/// the settings card is open (true) or closed (false): see key_hook::pause
/// Older page code asks to pause the key hook while a text box is in use. Raw Input needs no pause.
#[tauri::command]
fn pause_keys(pause: bool) {
    let _ = pause;
}

/// save the reminder card: minutes per reminder (capped at 8 hours) and the custom text
#[tauri::command]
#[allow(clippy::too_many_arguments)]
fn save_reminders(water: u32, stand: u32, eyes: u32, custom: u32, text: String, work_end: String, more: Option<Vec<Note>>, app: AppHandle, state: State<AppState>) {
    let m = |v: u32| v.min(480);
    let clean = |t: &str| -> String { t.trim().chars().filter(|c| !c.is_control()).take(60).collect() };
    let text = clean(&text);
    // "HH:MM" with a real hour and minute, anything else = off
    let ok = |t: &str| {
        let (h, mm) = t.split_once(':').unwrap_or(("x", "x"));
        h.len() == 2 && mm.len() == 2 && h.parse::<u8>().is_ok_and(|h| h < 24) && mm.parse::<u8>().is_ok_and(|m| m < 60)
    };
    let work_end = if ok(&work_end) { work_end } else { String::new() };
    let mut s = state.settings.lock().unwrap();
    // a caller that does not know about the extra reminders keeps them as they are
    let more = match more {
        Some(l) => l.iter().take(8).map(|n| Note { every: m(n.every), text: clean(&n.text) }).collect(),
        None => s.remind.more.clone(),
    };
    s.remind = Remind { water: m(water), stand: m(stand), eyes: m(eyes), custom: m(custom), text, work_end, more };
    drop(s);
    push(&app);
}

#[tauri::command]
fn show_menu(window: WebviewWindow, state: State<AppState>) {
    let _ = window.popup_menu(&state.menu);
}

/// save, then hand the page everything again: every change made in the settings window shows on the pet at once
fn push(app: &AppHandle) {
    let st = app.state::<AppState>();
    st.save();
    if let Some(w) = app.get_webview_window("main") {
        let s = st.settings.lock().unwrap().clone();
        let _ = w.emit("reload", s);
    }
}

/// One switch or choice from the settings window. Values come from a page, so each is checked against what exists.
#[tauri::command]
fn set_option(app: AppHandle, key: String, value: String) {
    let Some(win) = app.get_webview_window("main") else { return };
    let st = app.state::<AppState>();
    let on = value == "1";
    if matches!(key.as_str(), "tour_v3" | "tour_pointer") && on {
        let mut s = st.settings.lock().unwrap();
        if key == "tour_v3" { s.tour_v3 = true } else { s.tour_pointer = true }
        drop(s);
        st.save();
        return;
    }
    // resizing moves the window, and the Moved handler locks the settings too: resize only after this lock is gone
    let mut resize = false;
    {
        let mut s = st.settings.lock().unwrap();
        match key.as_str() {
            "animal" if ANIMALS.iter().any(|a| a.0 == value) => s.animal = value,
            "sound" if SOUNDS.iter().any(|a| a.0 == value) => s.sound_kind = value,
            "kb" if KEYBOARDS.iter().any(|a| a.0 == value) => s.kb_layout = value,
            "size" if SIZES.iter().any(|a| a.0 == value) => {
                s.size = value;
                resize = true;
            }
            // the page owns the id lists; an id it does not know simply shows nothing
            "gender" | "persona" if value.len() <= 16 && value.chars().all(|c| c.is_ascii_alphanumeric()) => match key.as_str() {
                "gender" => s.gender = value,
                _ => s.persona = value,
            },
            "voice" if matches!(value.as_str(), "off" | "call" | "sass") => s.voice = value,
            "cursor_mode" if matches!(value.as_str(), "off" | "follow") || (cfg!(windows) && value == "replace") => {
                s.cursor_pet = value != "off";
                s.cursor_replace = value == "replace";
                if s.cursor_pet && s.cursor_animal.is_empty() {
                    s.cursor_animal = s.animal.clone();
                }
            }
            "cursor_animal" if ANIMALS.iter().any(|a| a.0 == value) => s.cursor_animal = value,
            "cursor_sound" => s.cursor_sound = on,
            "cursor_solid" => s.cursor_solid = on,
            "cursor_scale" => match value.parse() {
                Ok(v @ 50..=200) => s.cursor_scale = v,
                _ => return,
            },
            "que_3d" => s.que_3d = on,
            "flip" => s.flip = on,
            "popups" => s.popups = on,
            "top" => {
                s.on_top = on;
                let _ = win.set_always_on_top(on);
                if let Some(pond) = app.get_webview_window("pond") {
                    let _ = pond.set_always_on_top(on);
                }
            }
            "auto" => autostart::set(&app, on),
            _ => return,
        }
    }
    if resize {
        let (size, full) = {
            let s = st.settings.lock().unwrap();
            (s.size.clone(), false)
        };
        resize_keep_bottom(&win, &size, full);
    }
    if key == "animal" {
        if let Some(pond) = app.get_webview_window("pond") {
            let s = st.settings.lock().unwrap().clone();
            // Keep the same native window, size and position when changing pets.
            let pet = serde_json::to_string(&s.animal).unwrap_or_default();
            let _ = pond.eval(format!("location.replace('/{}?pet='+encodeURIComponent({pet}))", pond_page(&s)));
        }
    }
    if key.starts_with("cursor_") {
        KEEP_SETTINGS_UP.store(true, std::sync::atomic::Ordering::Relaxed);
    }
    if key == "cursor_mode" {
        // a command runs on the main thread, and a window cannot be made from there
        let handle = app.clone();
        std::thread::spawn(move || set_cursor_pet(&handle));
    }
    if key.starts_with("cursor_") && key != "cursor_mode" {
        let look = cursor_look(&st.settings.lock().unwrap());
        emit_pets(&app, "pet-look", look);
    }
    push(&app);
}

/// what the pointer pet's page draws; nothing here depends on the keyboard pet's choices
fn cursor_look(s: &Settings) -> serde_json::Value {
    let animal = if s.cursor_animal.is_empty() { &s.animal } else { &s.cursor_animal };
    serde_json::json!({ "animal": animal, "sound": s.cursor_sound, "solid": s.cursor_solid, "scale": s.cursor_scale as f64 / 100.0 })
}

/// A see-through pointer-pet window and the screen it covers (physical px)
#[derive(Clone)]
struct PetScreen {
    label: String,
    area: ScreenArea,
    /// where the window really is: macOS keeps it below the menu bar, a Linux panel may push it too
    origin: (f64, f64),
}
/// x, y, width, height (physical px), scale
type ScreenArea = (f64, f64, f64, f64, f64);
static PET_SCREENS: Mutex<Vec<PetScreen>> = Mutex::new(Vec::new());

fn pet_screens() -> Vec<PetScreen> {
    PET_SCREENS.lock().unwrap_or_else(|e| e.into_inner()).clone()
}

fn screens(app: &AppHandle) -> Vec<ScreenArea> {
    let all = app.available_monitors().unwrap_or_default();
    all.iter().map(|m| (m.position().x as f64, m.position().y as f64, m.size().width as f64, m.size().height as f64, m.scale_factor())).collect()
}

/// The window's own place on the desktop; `area`'s corner while that is unknown.
fn origin(w: &tauri::WebviewWindow, area: ScreenArea) -> (f64, f64) {
    w.inner_position().map_or((area.0, area.1), |p| (p.x as f64, p.y as f64))
}

fn emit_pets(app: &AppHandle, event: &str, payload: impl serde::Serialize + Clone) {
    for s in pet_screens() {
        let _ = app.emit_to(s.label.as_str(), event, payload.clone());
    }
}

/// The pointer pet: one see-through window over each screen. They stay put, and each draws the part of the pet that is
/// on its screen, so the pet walks across the border in one piece whatever the two scales are. (One window moved from
/// screen to screen was late and had the wrong size for a moment.) Every click passes through and they never take the
/// focus. Brings the windows and the system arrow in line with the settings and with the screens there are now.
fn set_cursor_pet(app: &AppHandle) {
    static BUSY: Mutex<u32> = Mutex::new(0);
    let mut made = BUSY.lock().unwrap_or_else(|e| e.into_inner());
    let (on, replace, look) = {
        let st = app.state::<AppState>();
        let s = st.settings.lock().unwrap();
        (s.cursor_pet, s.cursor_replace, cursor_look(&s))
    };
    #[cfg(windows)]
    key_hook::PET.store(on, std::sync::atomic::Ordering::Relaxed);
    let want = if on { screens(app) } else { Vec::new() };
    let old = pet_screens();
    if old.iter().map(|s| s.area).collect::<Vec<_>>() != want {
        *PET_SCREENS.lock().unwrap_or_else(|e| e.into_inner()) = Vec::new();
        for s in old {
            if let Some(w) = app.get_webview_window(&s.label) {
                let _ = w.close();
            }
        }
        let args = app.config().app.windows.first().and_then(|w| w.additional_browser_args.clone()).unwrap_or_default();
        for area in want {
            *made += 1; // a closed window keeps its label for a moment
            let label = format!("cursor{}", *made);
            let window = tauri::WebviewWindowBuilder::new(app, &label, tauri::WebviewUrl::App("cursor/index.html".into()))
                .additional_browser_args(&args)
                .initialization_script(format!("window.KZ_CURSOR={look};"))
                .title("KeyZoo – thú con trỏ")
                .transparent(true)
                .decorations(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .resizable(false)
                .shadow(false)
                .focused(false)
                .focusable(false)
                .build();
            match window {
                Ok(w) => {
                    let _ = w.set_ignore_cursor_events(true);
                    cover(&w, area);
                    PET_SCREENS.lock().unwrap_or_else(|e| e.into_inner()).push(PetScreen { label, area, origin: origin(&w, area) });
                }
                Err(e) => eprintln!("cursor window: {e}"),
            }
        }
    }
    // no pet: keep the arrow
    #[cfg(windows)]
    pointer::dot(replace && !pet_screens().is_empty());
    #[cfg(not(windows))]
    let _ = replace;
}

fn cover(w: &tauri::WebviewWindow, (x, y, width, height, _): ScreenArea) {
    // a little short of the whole screen: a window that covers all of it counts as a full-screen app,
    // and Windows then holds back notifications (4 px, because the size is rounded to the screen's scale)
    let _ = w.set_position(PhysicalPosition::new(x as i32, y as i32));
    let want = tauri::PhysicalSize::new(width as u32, (height as u32).saturating_sub(4));
    // coming from a screen with another scale, Windows rescales the window after this size was set
    for _ in 0..10 {
        let _ = w.set_size(want);
        std::thread::sleep(std::time::Duration::from_millis(40));
        if w.inner_size().is_ok_and(|now| now.width.abs_diff(want.width) <= 2 && now.height.abs_diff(want.height) <= 3) {
            break;
        }
    }
}

/// The pet belongs to the pointer, so it goes over every window, also those that are always on top themselves: the
/// settings window, the pet at the keyboard. Each of them climbs to the top again whenever it is used.
#[cfg(windows)]
fn raise_pets(app: &AppHandle, pets: &[PetScreen]) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        SetWindowPos, HWND_TOPMOST, SWP_ASYNCWINDOWPOS, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOOWNERZORDER, SWP_NOSIZE,
    };
    for s in pets {
        if let Some(Ok(h)) = app.get_webview_window(&s.label).map(|w| w.hwnd()) {
            unsafe { SetWindowPos(h.0 as _, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER | SWP_ASYNCWINDOWPOS) };
        }
    }
}

/// macOS: one level above the always-on-top windows is enough, set again in case something put it back.
#[cfg(target_os = "macos")]
fn raise_pets(app: &AppHandle, pets: &[PetScreen]) {
    const STATUS_LEVEL: isize = 25;
    for w in pets.iter().filter_map(|s| app.get_webview_window(&s.label)) {
        let _ = w.clone().run_on_main_thread(move || {
            if let Ok(h) = w.ns_window() {
                let h = h as *mut objc2::runtime::AnyObject;
                unsafe {
                    let level: isize = objc2::msg_send![h, level];
                    if level != STATUS_LEVEL {
                        let _: () = objc2::msg_send![h, setLevel: STATUS_LEVEL];
                    }
                }
            }
        });
    }
}

#[cfg(target_os = "linux")]
fn raise_pets(app: &AppHandle, pets: &[PetScreen]) {
    use gtk::prelude::*;
    for w in pets.iter().filter_map(|s| app.get_webview_window(&s.label)) {
        let _ = w.clone().run_on_main_thread(move || {
            if let Some(g) = w.gtk_window().ok().and_then(|g| g.window()) {
                g.raise();
            }
        });
    }
}

/// The pointer in a screen's own CSS px, also when it is just outside it: the pet may reach over the border.
/// None = too far away for any part of the pet to show (the largest is drawn in a box of 970 px).
fn on_pet_screen((px, py): (f64, f64), (x, y, w, h, sf): ScreenArea) -> Option<(f64, f64)> {
    const REACH: f64 = 700.0;
    let (cx, cy) = ((px - x) / sf, (py - y) / sf);
    let near = cx > -REACH && cy > -REACH && cx < w / sf + REACH && cy < h / sf + REACH;
    near.then(|| ((cx * 2.0).round() / 2.0, (cy * 2.0).round() / 2.0))
}

/// Tell each pointer-pet window where the pointer is, and rebuild them when a screen comes, goes or changes.
fn follow_pointer(app: AppHandle) {
    std::thread::spawn(move || {
        let mut last: HashMap<String, Option<(f64, f64)>> = HashMap::new();
        let mut turn = 0u32;
        loop {
            let pets = pet_screens();
            if pets.is_empty() {
                last.clear();
                std::thread::sleep(std::time::Duration::from_millis(400));
                turn = turn.wrapping_add(1);
                // it is switched on but there was no screen to put it on (they were still waking up): try again
                if turn % 25 == 0 && app.state::<AppState>().settings.lock().unwrap().cursor_pet {
                    set_cursor_pet(&app);
                }
                continue;
            }
            std::thread::sleep(std::time::Duration::from_millis(10));
            turn = turn.wrapping_add(1);
            if turn % 200 == 0 {
                let now = screens(&app);
                // asked before the list is locked: the answer comes from the main thread
                #[cfg(not(windows))]
                let moved: Vec<_> = pets.iter().map(|s| app.get_webview_window(&s.label).map_or(s.origin, |w| origin(&w, s.area))).collect();
                // an empty list: the screens are off or changing, look again later
                if !now.is_empty() && now != pets.iter().map(|s| s.area).collect::<Vec<_>>() {
                    set_cursor_pet(&app);
                    continue;
                }
                // the system may move a window after it was placed (menu bar, panel)
                #[cfg(not(windows))]
                for s in PET_SCREENS.lock().unwrap_or_else(|e| e.into_inner()).iter_mut() {
                    if let Some(w) = pets.iter().position(|p| p.label == s.label).and_then(|i| moved.get(i).copied()) {
                        s.origin = w;
                    }
                }
            }
            if turn % 20 == 0 {
                raise_pets(&app, &pets);
            }
            let Ok(c) = app.cursor_position() else { continue };
            for s in pets {
                let at = on_pet_screen((c.x, c.y), (s.origin.0, s.origin.1, s.area.2, s.area.3, s.area.4));
                // a still pointer is repeated twice a second: the page may have missed it while it was loading
                if last.get(&s.label) != Some(&at) || turn % 50 == 0 {
                    let _ = app.emit_to(s.label.as_str(), "pet-at", at);
                    last.insert(s.label, at);
                }
            }
        }
    });
}

/// "Thay con chuột": Windows' own arrow and link hand become a small dot, drawn by the system, so aiming stays exact
/// and without lag while the pet walks behind it. The text, resize and waiting pointers stay as they are.
#[cfg(windows)]
mod pointer {
    use std::os::windows::process::CommandExt;
    use std::process::{Child, Command};
    use std::sync::Mutex;
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, WaitForSingleObject, INFINITE, PROCESS_SYNCHRONIZE};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        CreateIconFromResourceEx, GetSystemMetrics, SetSystemCursor, SystemParametersInfoW, OCR_APPSTARTING, OCR_HAND, OCR_NORMAL, SM_CXCURSOR,
        SPI_SETCURSORS,
    };

    pub const GUARD_ARG: &str = "--cursor-guard";
    /// The changed pointers outlive this process, whatever ends it. So a second copy of this exe waits for that and puts
    /// the user's own pointers back. Some = the dot is showing.
    static GUARD: Mutex<Option<Child>> = Mutex::new(None);

    pub fn guard(pid: u32) {
        unsafe {
            let h = OpenProcess(PROCESS_SYNCHRONIZE, 0, pid);
            if !h.is_null() {
                WaitForSingleObject(h, INFINITE);
                CloseHandle(h);
            }
        }
        restore();
    }

    /// load the pointers the user chose in Windows again
    fn restore() {
        unsafe { SystemParametersInfoW(SPI_SETCURSORS, 0, std::ptr::null_mut(), 0) };
    }

    pub fn dot(on: bool) {
        let mut guard = GUARD.lock().unwrap_or_else(|e| e.into_inner());
        if on == guard.is_some() {
            return;
        }
        if let Some(mut child) = guard.take() {
            restore();
            let _ = child.kill();
            let _ = child.wait();
            return;
        }
        let started = std::env::current_exe().and_then(|exe| {
            Command::new(exe).args([GUARD_ARG, &std::process::id().to_string()]).creation_flags(0x0800_0000).spawn() // CREATE_NO_WINDOW
        });
        match started {
            Ok(child) => *guard = Some(child),
            Err(e) => return eprintln!("cursor guard: {e}"), // nobody to put the arrow back: keep it
        }
        let side = unsafe { GetSystemMetrics(SM_CXCURSOR) }.clamp(16, 256);
        for (id, rgb, radius) in [(OCR_NORMAL, [0x2b, 0x22, 0x30], 4.6), (OCR_APPSTARTING, [0x2b, 0x22, 0x30], 4.6), (OCR_HAND, [0xf0, 0x7a, 0x14], 6.2)] {
            let image = picture(side, rgb, radius);
            unsafe {
                let cur = CreateIconFromResourceEx(image.as_ptr(), image.len() as u32, 0, 0x0003_0000, side, side, 0);
                if !cur.is_null() {
                    SetSystemCursor(cur, id); // takes the cursor over
                }
            }
        }
    }

    /// a cursor resource: hotspot in the middle, then a 32-bit bitmap of a round dot with a white rim.
    /// radius is for a 32 px cursor
    pub fn picture(side: i32, rgb: [u8; 3], radius: f32) -> Vec<u8> {
        let (mid, unit) = (side / 2, side as f32 / 32.0);
        let mut out = Vec::new();
        for v in [mid as u16, mid as u16] {
            out.extend(v.to_le_bytes());
        }
        out.extend(40u32.to_le_bytes()); // BITMAPINFOHEADER; the height counts the picture and its mask
        out.extend(side.to_le_bytes());
        out.extend((side * 2).to_le_bytes());
        out.extend(1u16.to_le_bytes());
        out.extend(32u16.to_le_bytes());
        out.extend([0; 24]);
        for y in (0..side).rev() {
            for x in 0..side {
                let d = ((x - mid) as f32).hypot((y - mid) as f32);
                let cover = |r: f32| (r * unit - d + 0.5).clamp(0.0, 1.0);
                let (ink, alpha) = (cover(radius - 1.7), cover(radius));
                for c in [rgb[2], rgb[1], rgb[0]] {
                    out.push((255.0 + (c as f32 - 255.0) * ink) as u8);
                }
                out.push((alpha * 255.0) as u8);
            }
        }
        out.resize(out.len() + ((side + 31) / 32 * 4 * side) as usize, 0); // the mask: all from the alpha channel
        out
    }
}

#[tauri::command]
fn get_autostart(app: AppHandle) -> bool {
    autostart::enabled(&app)
}

/// "Xem thử" next to a reminder in the settings window
#[tauri::command]
fn try_remind(app: AppHandle, kind: String) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.emit("try", kind);
    }
}

#[tauri::command]
fn check_update_now(app: AppHandle) {
    std::thread::spawn(move || check_update(&app, true));
}

#[tauri::command]
async fn show_closet(app: AppHandle) {
    open_panel(&app, "settings.html?panel=style");
    if let Some(settings) = app.get_webview_window("settings") {
        let _ = settings.emit_to("settings", "show-closet", ());
    }
}

/// the one big settings window (menu "Cài đặt…"); a second request brings the open one to the front
/// Trying the pointer pet means clicking other windows. The settings window has no taskbar button, so it would sink
/// behind them and seem gone: once a pointer option was used it stays on top until it is closed.
static KEEP_SETTINGS_UP: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

fn open_settings(app: &AppHandle) {
    open_panel(app, "settings.html");
}

fn open_panel(app: &AppHandle, page: &str) {
    if let Some(w) = app.get_webview_window("settings") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
        return;
    }
    // WebView2 refuses a second window in the same data folder unless it starts with the very same browser arguments
    let args = app.config().app.windows.first().and_then(|w| w.additional_browser_args.clone()).unwrap_or_default();
    let made = tauri::WebviewWindowBuilder::new(app, "settings", tauri::WebviewUrl::App(page.into()))
        .additional_browser_args(&args)
        .title("KeyZoo – Cài đặt")
        .skip_taskbar(true) // KeyZoo lives in the tray: no big taskbar button, not even for this window
        .inner_size(880.0, 640.0)
        .min_inner_size(680.0, 480.0)
        .center()
        .build();
    if let Err(e) = made {
        eprintln!("settings window: {e}");
    }
}

/// The mini-game window: a normal, focusable window (the pet window never takes the keyboard).
fn open_game(app: &AppHandle, rewards: bool) {
    if let Some(w) = app.get_webview_window("game") {
        if rewards { let _ = w.emit_to("game", "show-rewards", ()); }
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
        return;
    }
    let args = app.config().app.windows.first().and_then(|w| w.additional_browser_args.clone()).unwrap_or_default();
    let page = if rewards { "game.html?rewards=1" } else { "game.html" };
    let mut b = tauri::WebviewWindowBuilder::new(app, "game", tauri::WebviewUrl::App(page.into()))
        .additional_browser_args(&args)
        .title("KeyZoo – Câu cá")
        .skip_taskbar(true)
        .inner_size(480.0, 560.0)
        .resizable(false)
        .center();
    // a side panel: up to the screen height against the left or right edge, on the side away from the pet so it never covers it
    let pet = app.get_webview_window("main");
    if let Some(m) = pet.as_ref().and_then(|w| w.current_monitor().ok().flatten()).or_else(|| app.primary_monitor().ok().flatten()) {
        let (wa, sf) = (m.work_area(), m.scale_factor());
        let (x0, y0, ww, wh) = (wa.position.x as f64 / sf, wa.position.y as f64 / sf, wa.size.width as f64 / sf, wa.size.height as f64 / sf);
        let pet_x = pet.and_then(|w| Some(w.outer_position().ok()?.x as f64 / sf + w.outer_size().ok()?.width as f64 / sf / 2.0)).unwrap_or(x0 + ww);
        let x = if pet_x > x0 + ww / 2.0 { x0 } else { x0 + ww - 480.0 };
        // tall portrait (9:16) screens: cap the height and centre it instead of a 1900 px strip
        let h = (wh - 40.0).min(900.0).max(480.0); // 40: title bar and frame
        b = b.inner_size(480.0, h).position(x, y0 + ((wh - 40.0 - h) / 2.0).max(0.0));
    }
    if let Err(e) = b.build() {
        eprintln!("game window: {e}");
    }
}

fn pond_page(_s: &Settings) -> &'static str {
    "que/pond.html"
}

#[tauri::command]
async fn show_game(app: AppHandle, rewards: Option<bool>) {
    open_game(&app, rewards.unwrap_or(false));
}

#[tauri::command]
async fn show_buddy(app: AppHandle) {
    open_buddy(&app);
}

fn open_buddy(app: &AppHandle) {
    open_panel(app, "settings.html?panel=buddy");
    let _ = app.emit_to("settings", "show-buddy", ());
}

/// Both scenes share the bag. The main window runs the automatic fishing clock.
fn set_fishing_mode(app: &AppHandle, on: bool) {
    // the menu, the activity picker and the startup restore can all ask at once: one at a time, or two ponds race
    static BUSY: Mutex<()> = Mutex::new(());
    let _one = BUSY.lock().unwrap_or_else(|e| e.into_inner());
    fish_log(app, &format!("set_fishing_mode({on})"));
    let Some(main) = app.get_webview_window("main") else { return };
    let remember = |v: bool| {
        if let Some(st) = app.try_state::<AppState>() {
            st.settings.lock().unwrap().fishing = v;
            st.save();
            let _ = app.emit("fishing-mode", v);
        }
    };
    let pond = app.get_webview_window("pond");
    if !on {
        if let Some(w) = pond {
            let _ = main.show(); // back to the keyboard where it was
            let _ = w.close();
        }
        remember(false);
        return;
    }
    if pond.is_some() || !main.is_visible().unwrap_or(false) {
        return; // already fishing, or the user hid the pet
    }
    // a small window docked above the taskbar in the bottom-right corner, just big enough for the pond
    let Some(m) = main.current_monitor().ok().flatten().or_else(|| app.primary_monitor().ok().flatten()) else { return };
    let (wa, sf) = (m.work_area(), m.scale_factor());
    let (wx, wy, ww, wh) = (wa.position.x as f64 / sf, wa.position.y as f64 / sf, wa.size.width as f64 / sf, wa.size.height as f64 / sf);
    let (animal, saved, page, on_top) = {
        let s = app.state::<AppState>();
        let s = s.settings.lock().unwrap();
        (s.animal.clone(), s.pond_size, pond_page(&s), s.on_top)
    };
    let (w, h) = saved.unwrap_or_else(|| {
        let w = (ww / 4.4).clamp(360.0, 500.0);
        (w, w * 0.6)
    });
    let (w, h) = (w.clamp(POND_MIN.0, ww * 0.9), h.clamp(POND_MIN.1, wh * 0.9));
    let args = app.config().app.windows.first().and_then(|w| w.additional_browser_args.clone()).unwrap_or_default();
    let made = tauri::WebviewWindowBuilder::new(app, "pond", tauri::WebviewUrl::App(page.into()))
        .additional_browser_args(&args)
        .initialization_script(format!("window.KZ_PET=new URLSearchParams(location.search).get('pet')||{};", serde_json::to_string(&animal).unwrap_or_default()))
        .title("KeyZoo – câu cá")
        .transparent(true)
        .decorations(false)
        .always_on_top(on_top)
        .skip_taskbar(true)
        .resizable(true) // the page has a grip in its top-left corner (startResizeDragging); the bottom-right corner stays docked
        .min_inner_size(POND_MIN.0, POND_MIN.1)
        .shadow(false)
        .focused(false)
        .inner_size(w, h)
        .position(wx + ww - w - 12.0, wy + wh - h)
        .build();
    fish_log(app, &format!("pond window built: {}", made.is_ok()));
    match made {
        Ok(_) => {
            let _ = main.hide();
            remember(true);
        }
        Err(e) => {
            fish_log(app, &format!("pond window: {e}"));
            eprintln!("pond window: {e}");
        }
    }
    fish_log(app, "done");
}

const POND_MIN: (f64, f64) = (240.0, 150.0);

/// test builds: a line per fishing step in fishing.log next to settings.json, to find where a hang starts
fn fish_log(app: &AppHandle, what: &str) {
    use std::io::Write;
    let Some(st) = app.try_state::<AppState>() else { return };
    let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0);
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(st.path.with_file_name("fishing.log")) {
        let _ = writeln!(f, "{t} {what}");
    }
}

/// test builds: every 2 s ask the main thread for a no-op; a reply later than 3 s goes to fishing.log
fn watch_main_thread(app: AppHandle) {
    std::thread::spawn(move || loop {
        std::thread::sleep(std::time::Duration::from_secs(2));
        let (tx, rx) = std::sync::mpsc::channel();
        let t0 = std::time::Instant::now();
        if app.run_on_main_thread(move || { let _ = tx.send(()); }).is_err() {
            return;
        }
        if rx.recv_timeout(std::time::Duration::from_secs(3)).is_err() {
            fish_log(&app, "MAIN THREAD STUCK > 3 s");
            let _ = rx.recv();
            fish_log(&app, &format!("main thread back after {:.1} s", t0.elapsed().as_secs_f64()));
        }
    });
}

/// Switch between the keyboard and the current fishing scene.
#[tauri::command]
async fn set_fishing(app: AppHandle, on: bool) {
    set_fishing_mode(&app, on);
}

fn apply_size(win: &WebviewWindow, size: &str, full: bool) {
    let k = SIZES.iter().find(|s| s.0 == size).map(|s| s.2).unwrap_or(1.0);
    let _ = win.set_size(LogicalSize::new(BASE_W * k, (BASE_H + if full { FULL_EXTRA_H } else { 0.0 }) * k));
}

/// resize from the menu, keeping the bottom edge (where the pet sits) in place
fn resize_keep_bottom(win: &WebviewWindow, size: &str, full: bool) {
    let before = (win.outer_position(), win.outer_size(), win.scale_factor());
    apply_size(win, size, full);
    if let (Ok(p), Ok(old), Ok(sf)) = before {
        let k = SIZES.iter().find(|s| s.0 == size).map(|s| s.2).unwrap_or(1.0);
        let new_h = ((BASE_H + if full { FULL_EXTRA_H } else { 0.0 }) * k * sf).round() as i32;
        let _ = win.set_position(PhysicalPosition::new(p.x, p.y + old.height as i32 - new_h));
    }
}

/// restore the saved position if it is still on a connected monitor, else bottom-right
fn place(win: &WebviewWindow, pos: Option<(i32, i32)>) {
    if let Some((x, y)) = pos.filter(|&(x, y)| on_a_screen(win, x, y)) {
        let _ = win.set_position(PhysicalPosition::new(x, y));
        return;
    }
    place_bottom_right(win);
}

fn on_a_screen(win: &WebviewWindow, x: i32, y: i32) -> bool {
    win.available_monitors().map(|mons| mons.iter().any(|m| {
        let (p, s) = (m.position(), m.size());
        x + 40 >= p.x && y + 40 >= p.y && x + 40 <= p.x + s.width as i32 && y + 40 <= p.y + s.height as i32
    })).unwrap_or(true)
}

/// Every few seconds: keep the pet on screen. Windows 11 users saw it vanish while the app kept running:
/// another always-on-top app took the top spot, "show desktop" minimized it, or a screen was unplugged
/// and it was left outside every monitor. A pet the user hid from the menu stays hidden.
fn keep_visible(app: AppHandle) {
    std::thread::spawn(move || loop {
        std::thread::sleep(std::time::Duration::from_secs(5));
        let Some(win) = app.get_webview_window("main") else { continue };
        if !win.is_visible().unwrap_or(false) {
            continue;
        }
        let on_top = app.try_state::<AppState>().map(|s| s.settings.lock().unwrap().on_top).unwrap_or(true);
        // a focused settings or game window sits above the pet (see on_window_event): do not climb back over it
        let panel = ["settings", "game"].iter().any(|l| app.get_webview_window(l).is_some_and(|w| w.is_focused().unwrap_or(false)));
        #[cfg(windows)]
        if let Some(Ok(h)) = app.get_webview_window("pond").map(|w| w.hwnd()) {
            use windows_sys::Win32::UI::WindowsAndMessaging::{SetWindowPos, HWND_TOPMOST, SWP_ASYNCWINDOWPOS, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOOWNERZORDER, SWP_NOSIZE};
            if on_top && !panel {
                unsafe { SetWindowPos(h.0 as _, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER | SWP_ASYNCWINDOWPOS) };
            }
        }
        // Windows puts the taskbar button back after the window is shown again or Explorer restarts: keep taking it off
        #[cfg(windows)]
        let _ = win.set_skip_taskbar(true);
        #[cfg(windows)]
        if let Ok(h) = win.hwnd() {
            use windows_sys::Win32::UI::WindowsAndMessaging::{
                IsIconic, SetWindowPos, ShowWindow, HWND_TOPMOST, SWP_ASYNCWINDOWPOS, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOOWNERZORDER, SWP_NOSIZE,
                SW_SHOWNOACTIVATE,
            };
            let h = h.0 as windows_sys::Win32::Foundation::HWND;
            unsafe {
                if IsIconic(h) != 0 {
                    ShowWindow(h, SW_SHOWNOACTIVATE);
                }
                if on_top && !panel {
                    // back to the top of the always-on-top group, without taking focus
                    SetWindowPos(h, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_NOOWNERZORDER | SWP_ASYNCWINDOWPOS);
                }
            }
        }
        #[cfg(not(windows))]
        if win.is_minimized().unwrap_or(false) {
            let _ = win.unminimize();
        }
        if let Ok(p) = win.outer_position() {
            if !on_a_screen(&win, p.x, p.y) {
                place_bottom_right(&win);
            }
        }
    });
}

fn place_bottom_right(win: &WebviewWindow) {
    if let (Ok(Some(m)), Ok(sz)) = (win.current_monitor(), win.outer_size()) {
        let (mp, ms, sf) = (m.position(), m.size(), m.scale_factor());
        let x = mp.x + ms.width as i32 - sz.width as i32 - (24.0 * sf) as i32;
        let y = mp.y + ms.height as i32 - sz.height as i32 - (56.0 * sf) as i32; // clear the taskbar
        let _ = win.set_position(PhysicalPosition::new(x, y));
    }
}

/// right-click / tray menu: everything else lives in the settings window
fn build_menu(app: &AppHandle) -> tauri::Result<Menu<Wry>> {
    let settings = MenuItemBuilder::with_id("settings", "Cài đặt…").build(app)?;
    let update = MenuItemBuilder::with_id("update", format!("Kiểm tra cập nhật (đang v{})", updater::CURRENT)).build(app)?;
    let quit = MenuItemBuilder::with_id("quit", "Thoát").build(app)?;
    let game = MenuItemBuilder::with_id("game", "Câu cá & mini game…").build(app)?;
    let buddy = MenuItemBuilder::with_id("buddy", "Tiến độ pet và nhiệm vụ…").build(app)?;
    let companion = MenuItemBuilder::with_id("companion", "Đồng hành (dừng câu)").build(app)?;
    let manual = MenuItemBuilder::with_id("manual", "Tự câu").build(app)?;
    let auto = MenuItemBuilder::with_id("auto", "Auto câu cá").build(app)?;
    let desk = MenuItemBuilder::with_id("desk", "Về bàn phím").build(app)?;
    MenuBuilder::new(app).item(&buddy).item(&game).separator()
        .item(&companion).item(&manual).item(&auto).item(&desk).separator().item(&settings).item(&update).separator().item(&quit).build()
}

fn on_menu(app: &AppHandle, id: &str) {
    match id {
        "buddy" => open_buddy(app),
        "game" => open_game(app, false),
        "companion" | "manual" | "auto" | "desk" => {
            let _ = app.emit_to("main", "activity-choice", id);
        }
        "settings" => {
            if let Some(w) = app.get_webview_window("main").filter(|_| app.get_webview_window("pond").is_none()) {
                let _ = w.show(); // also the way back for a pet that went missing
            }
            open_settings(app);
        }
        "update" => {
            let app = app.clone();
            std::thread::spawn(move || check_update(&app, true));
        }
        "quit" => {
            app.state::<AppState>().save();
            app.exit(0);
        }
        _ => {}
    }
}

/// Tell the page about a newer version. manual = asked from the menu, so also answer "up to date" or "offline".
fn check_update(app: &AppHandle, manual: bool) -> bool {
    let latest = updater::latest();
    let ver = latest.as_deref().filter(|v| updater::newer(v, updater::CURRENT));
    if ver.is_some() || manual {
        let _ = app.emit("update", serde_json::json!({ "ver": ver, "current": updater::CURRENT, "offline": latest.is_none() }));
    }
    ver.is_some()
}

/// true when the pet is drawn without the GPU (Linux + nouveau): the page then drops its endless idle animation,
/// which would keep the CPU busy redrawing every frame
#[tauri::command]
fn lite() -> bool {
    cfg!(target_os = "linux") && std::path::Path::new("/sys/module/nouveau").exists()
}

/// "Cập nhật ngay": download, check and start the new version, then quit this one
#[tauri::command]
async fn install_update(app: AppHandle, ver: String) -> Result<(), String> {
    let res = tauri::async_runtime::spawn_blocking(move || updater::install(&ver)).await.map_err(|e| e.to_string())?;
    // could not update by itself: open the download page so the user can do it by hand
    let restart = res.inspect_err(|_| updater::open_page())?;
    if restart {
        app.state::<AppState>().save();
        app.exit(0);
    }
    Ok(())
}

/// Windows virtual-key code → DOM `KeyboardEvent.code` (what the page's keyboard map uses).
/// Keys with no sensible name (media keys, IME packets…) return None and are not shown.
#[cfg(windows)]
fn vk_code(vk: u32) -> Option<String> {
    let s = match vk {
        0x41..=0x5A => return Some(format!("Key{}", vk as u8 as char)),
        0x30..=0x39 => return Some(format!("Digit{}", vk - 0x30)),
        0x60..=0x69 => return Some(format!("Numpad{}", vk - 0x60)),
        0x70..=0x87 => return Some(format!("F{}", vk - 0x6F)),
        0x08 => "Backspace",
        0x09 => "Tab",
        0x0D => "Enter",
        0x10 | 0xA0 => "ShiftLeft",
        0xA1 => "ShiftRight",
        0x11 | 0xA2 => "ControlLeft",
        0xA3 => "ControlRight",
        0x12 | 0xA4 => "AltLeft",
        0xA5 => "AltRight",
        0x14 => "CapsLock",
        0x1B => "Escape",
        0x20 => "Space",
        0x21 => "PageUp",
        0x22 => "PageDown",
        0x23 => "End",
        0x24 => "Home",
        0x25 => "ArrowLeft",
        0x26 => "ArrowUp",
        0x27 => "ArrowRight",
        0x28 => "ArrowDown",
        0x2C => "PrintScreen",
        0x13 => "Pause",
        0x5D => "ContextMenu",
        0x90 => "NumLock",
        0x91 => "ScrollLock",
        0x2D => "Insert",
        0x2E => "Delete",
        0x5B => "MetaLeft",
        0x5C => "MetaRight",
        0x6A => "NumpadMultiply",
        0x6B => "NumpadAdd",
        0x6D => "NumpadSubtract",
        0x6E => "NumpadDecimal",
        0x6F => "NumpadDivide",
        0xBA => "Semicolon",
        0xBB => "Equal",
        0xBC => "Comma",
        0xBD => "Minus",
        0xBE => "Period",
        0xBF => "Slash",
        0xC0 => "Backquote",
        0xDB => "BracketLeft",
        0xDC | 0xE2 => "Backslash",
        0xDD => "BracketRight",
        0xDE => "Quote",
        _ => return None,
    };
    Some(s.to_string())
}

/// macOS / Linux key name (device_query `Keycode` as printed by Debug) → DOM `KeyboardEvent.code`.
/// Matching on the printed name keeps this independent of the crate's enum layout; unknown keys → None.
#[cfg_attr(windows, allow(dead_code))]
fn dq_code(name: &str) -> Option<String> {
    let b = name.as_bytes();
    if b.len() == 1 && b[0].is_ascii_uppercase() {
        return Some(format!("Key{name}"));
    }
    if b.len() == 4 && name.starts_with("Key") && b[3].is_ascii_digit() {
        return Some(format!("Digit{}", &name[3..]));
    }
    if (name.starts_with("Numpad") && b.len() == 7 && b[6].is_ascii_digit()) || (name.starts_with('F') && name[1..].parse::<u8>().is_ok()) {
        return Some(name.to_string());
    }
    let s = match name {
        "Escape" | "Space" | "Enter" | "Backspace" | "Tab" | "CapsLock" | "Home" | "End" | "PageUp" | "PageDown" | "Insert"
        | "Delete" | "Minus" | "Equal" | "Semicolon" | "Comma" | "Slash" | "NumpadSubtract" | "NumpadAdd" | "NumpadDivide"
        | "NumpadMultiply" | "NumpadEnter" | "NumpadDecimal" => name,
        "LShift" => "ShiftLeft",
        "RShift" => "ShiftRight",
        "LControl" => "ControlLeft",
        "RControl" => "ControlRight",
        "LAlt" | "LOption" => "AltLeft",
        "RAlt" | "ROption" => "AltRight",
        "Meta" | "LMeta" | "Command" | "LCommand" => "MetaLeft",
        "RMeta" | "RCommand" => "MetaRight",
        "Up" => "ArrowUp",
        "Down" => "ArrowDown",
        "Left" => "ArrowLeft",
        "Right" => "ArrowRight",
        "Grave" => "Backquote",
        "LeftBracket" => "BracketLeft",
        "RightBracket" => "BracketRight",
        "BackSlash" => "Backslash",
        "Apostrophe" => "Quote",
        "Dot" => "Period",
        _ => return None,
    };
    Some(s.to_string())
}

/// macOS / Linux: poll the keyboard and mouse state (device_query) and report newly pressed keys / buttons.
/// macOS asks for "Input Monitoring" permission; Linux needs an X11 (or XWayland) session.
#[cfg(not(windows))]
mod key_poll {
    use device_query::{DeviceQuery, DeviceState};
    use std::time::Duration;
    use tauri::{AppHandle, Emitter};

    pub fn start(app: AppHandle) {
        std::thread::spawn(move || {
            // no permission / no X display yet: keep trying, the user may grant it while the app runs
            // macOS: device_query's own check opens the Accessibility prompt on EVERY call, so a 3-second retry
            // made the prompt come back for ever. Ask once, then wait with the check that does not prompt.
            #[cfg(target_os = "macos")]
            {
                use macos_accessibility_client::accessibility::{application_is_trusted, application_is_trusted_with_prompt};
                if !application_is_trusted_with_prompt() {
                    while !application_is_trusted() {
                        std::thread::sleep(Duration::from_secs(3));
                    }
                }
                // Reading key state (CGEventSourceKeyState) also needs Input Monitoring; Accessibility alone gives the
                // mouse buttons but every key reads as "up". Ask once; macOS only applies the grant to a new process,
                // so restart when it arrives.
                #[link(name = "CoreGraphics", kind = "framework")]
                extern "C" {
                    fn CGPreflightListenEventAccess() -> bool;
                    fn CGRequestListenEventAccess() -> bool;
                }
                if !unsafe { CGPreflightListenEventAccess() } {
                    unsafe { CGRequestListenEventAccess() };
                    while !unsafe { CGPreflightListenEventAccess() } {
                        std::thread::sleep(Duration::from_secs(3));
                    }
                    app.restart();
                }
            }
            let dev = loop {
                if let Some(d) = DeviceState::checked_new() {
                    break d;
                }
                std::thread::sleep(Duration::from_secs(3));
            };
            let (mut keys, mut held, mut pet_held) = (Vec::new(), false, [false; 3]);
            loop {
                std::thread::sleep(Duration::from_millis(12));
                let now = dev.get_keys();
                for k in now.iter().filter(|k| !keys.contains(*k)) {
                    if let Some(c) = super::dq_code(&format!("{k:?}")) {
                        let _ = app.emit("key", c);
                    }
                }
                keys = now;
                // button_pressed[1] = left, [2] = right; "click" says which ("L" / "R")
                let b = dev.get_mouse().button_pressed;
                let (l, r) = (b.get(1).copied().unwrap_or(false), b.get(2).copied().unwrap_or(false));
                if (l || r) && !held {
                    let _ = app.emit("click", if l { "L" } else { "R" });
                }
                held = l || r;
                // the pointer pet taps with every button and stretches while the left one is held (no wheel here).
                // X11 counts left, middle, right
                let now = if cfg!(target_os = "linux") { [1, 3, 2] } else { [1, 2, 3] }.map(|i: usize| b.get(i).copied().unwrap_or(false));
                for (i, down) in ["L", "R", "M"].into_iter().enumerate() {
                    if now[i] && !pet_held[i] {
                        super::emit_pets(&app, "pet-input", down);
                    }
                }
                if pet_held[0] && !now[0] {
                    super::emit_pets(&app, "pet-input", "LU");
                }
                pet_held = now;
            }
        });
    }
}

/// Keyboard: Raw Input. Mouse buttons: a low-level mouse hook.
///
/// The keyboard used to be a low-level hook (WH_KEYBOARD_LL) too. With that hook installed, UniKey/EVKey could not
/// add Vietnamese accents in KeyZoo's own windows (proved by a live typing test: "aa" stayed "aa" with the hook,
/// became "â" without it), and switching the hook off while a text box had the focus was never reliable.
/// Raw Input only listens: it is not part of the chain a key travels through, so nothing can break.
/// It also reports physical keys only, which is what the pet should react to (UniKey's own rewriting with
/// Backspace + Unicode packets, macros and on-screen keyboards are not counted). Holding a key counts once.
#[cfg(windows)]
mod key_hook {
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::{mpsc, OnceLock};
    use tauri::{AppHandle, Emitter};
    use windows_sys::Win32::Foundation::{LPARAM, LRESULT, WPARAM};
    use windows_sys::Win32::UI::Input::{
        GetRawInputData, RegisterRawInputDevices, HRAWINPUT, RAWINPUT, RAWINPUTDEVICE, RAWINPUTHEADER, RIDEV_INPUTSINK, RID_INPUT, RIM_TYPEKEYBOARD,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        CallNextHookEx, CreateWindowExW, DispatchMessageW, GetMessageW, SetWindowsHookExW, HWND_MESSAGE, LLMHF_INJECTED, MSG, MSLLHOOKSTRUCT,
        WH_MOUSE_LL, WM_INPUT, WM_LBUTTONDOWN, WM_LBUTTONUP, WM_MBUTTONDOWN, WM_MOUSEWHEEL, WM_RBUTTONDOWN,
    };

    /// Ok(code) = key, Err(right button?) = mouse click. The mouse hook callback only queues and returns, so it
    /// never holds up the click.
    static QUEUE: OnceLock<mpsc::Sender<Result<String, bool>>> = OnceLock::new();
    /// The pointer pet is on: it also wants the middle button, the wheel and the left button coming up.
    pub static PET: AtomicBool = AtomicBool::new(false);
    static PET_QUEUE: OnceLock<mpsc::Sender<&'static str>> = OnceLock::new();
    static DOWN: [AtomicBool; 256] = [const { AtomicBool::new(false) }; 256];

    /// Raw Input gives the plain Shift/Ctrl/Alt codes; the page wants left or right, told apart by the scan code
    /// (right Shift = 0x36) or the "extended key" flag (right Ctrl / right Alt).
    pub fn sided_vk(vk: u16, make: u16, e0: bool) -> u32 {
        match vk {
            0x10 => if make == 0x36 { 0xA1 } else { 0xA0 },
            0x11 => if e0 { 0xA3 } else { 0xA2 },
            0x12 => if e0 { 0xA5 } else { 0xA4 },
            v => v as u32,
        }
    }

    unsafe fn on_raw(l: LPARAM) {
        let mut raw: RAWINPUT = std::mem::zeroed();
        let mut size = std::mem::size_of::<RAWINPUT>() as u32;
        let got = GetRawInputData(l as HRAWINPUT, RID_INPUT, &mut raw as *mut _ as *mut _, &mut size, std::mem::size_of::<RAWINPUTHEADER>() as u32);
        if got == u32::MAX || raw.header.dwType != RIM_TYPEKEYBOARD {
            return;
        }
        let k = raw.data.keyboard;
        if k.VKey == 0 || k.VKey >= 0xFF {
            return; // 0xFF: filler events some keyboards send with extended keys
        }
        // typed by software, not on a keyboard (no device): UniKey/EVKey rewriting a word with Backspace + Unicode packets
        if k.VKey == 0xE7 || (raw.header.hDevice.is_null() && k.VKey == 0x08) {
            return;
        }
        let (up, e0) = (k.Flags & 1 != 0, k.Flags & 2 != 0); // RI_KEY_BREAK, RI_KEY_E0
        let vk = sided_vk(k.VKey, k.MakeCode, e0);
        if up {
            DOWN[(vk & 0xFF) as usize].store(false, Ordering::Relaxed);
        } else if !DOWN[(vk & 0xFF) as usize].swap(true, Ordering::Relaxed) {
            if let (Some(q), Some(c)) = (QUEUE.get(), super::vk_code(vk)) {
                let _ = q.send(Ok(c));
            }
        }
    }

    unsafe extern "system" fn on_mouse(code: i32, w: WPARAM, l: LPARAM) -> LRESULT {
        let msg = w as u32;
        if code >= 0 && (msg == WM_LBUTTONDOWN || msg == WM_RBUTTONDOWN) {
            let m = &*(l as *const MSLLHOOKSTRUCT);
            if m.flags & LLMHF_INJECTED == 0 {
                if let Some(q) = QUEUE.get() {
                    let _ = q.send(Err(msg == WM_RBUTTONDOWN));
                }
            }
        }
        if code >= 0 && matches!(msg, WM_LBUTTONDOWN | WM_RBUTTONDOWN | WM_MBUTTONDOWN | WM_LBUTTONUP | WM_MOUSEWHEEL) && PET.load(Ordering::Relaxed) {
            let m = &*(l as *const MSLLHOOKSTRUCT);
            let ev = match msg {
                WM_LBUTTONDOWN => "L",
                WM_RBUTTONDOWN => "R",
                WM_MBUTTONDOWN => "M",
                WM_LBUTTONUP => "LU",
                // the high word is the wheel turn; below zero = towards the user (scrolling down)
                _ => if ((m.mouseData >> 16) as i16) < 0 { "W+" } else { "W-" },
            };
            if m.flags & LLMHF_INJECTED == 0 {
                if let Some(q) = PET_QUEUE.get() {
                    let _ = q.send(ev);
                }
            }
        }
        CallNextHookEx(std::ptr::null_mut(), code, w, l)
    }

    pub fn start(app: AppHandle) {
        let (tx, rx) = mpsc::channel::<Result<String, bool>>();
        let _ = QUEUE.set(tx);
        let (pet_tx, pet_rx) = mpsc::channel::<&'static str>();
        let _ = PET_QUEUE.set(pet_tx);
        let pet_app = app.clone();
        std::thread::spawn(move || {
            for ev in pet_rx {
                super::emit_pets(&pet_app, "pet-input", ev);
            }
        });
        std::thread::spawn(move || {
            for ev in rx {
                let _ = match ev {
                    Ok(code) => app.emit("key", code),
                    Err(right) => app.emit("click", if right { "R" } else { "L" }),
                };
            }
        });
        // one thread owns the hidden message window (keyboard) and the mouse hook, and pumps their messages
        std::thread::spawn(|| unsafe {
            let class: Vec<u16> = "Static".encode_utf16().chain(Some(0)).collect();
            let hwnd = CreateWindowExW(0, class.as_ptr(), std::ptr::null(), 0, 0, 0, 0, 0, HWND_MESSAGE, std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null());
            // usage page 1 / usage 6 = keyboards; INPUTSINK = also while another window has the focus
            let dev = RAWINPUTDEVICE { usUsagePage: 1, usUsage: 6, dwFlags: RIDEV_INPUTSINK, hwndTarget: hwnd };
            let ok = RegisterRawInputDevices(&dev, 1, std::mem::size_of::<RAWINPUTDEVICE>() as u32);
            #[cfg(debug_assertions)]
            eprintln!("rawinput window {} registered {ok}", !hwnd.is_null());
            let _ = ok;
            SetWindowsHookExW(WH_MOUSE_LL, Some(on_mouse), std::ptr::null_mut(), 0);
            let mut msg: MSG = std::mem::zeroed();
            while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {
                if msg.message == WM_INPUT {
                    on_raw(msg.lParam);
                    #[cfg(debug_assertions)]
                    eprintln!("rawkey"); // self-test: a key was seen (never which one)
                }
                DispatchMessageW(&msg);
            }
        });
    }
}

/// Start at login. A normal process uses the autostart plugin (HKCU Run key). An administrator account runs KeyZoo
/// elevated (manifest "highestAvailable"), and Windows does not start elevated programs from the Run key, so there
/// a logon task "KeyZoo" with highest privileges is used instead (no UAC prompt at login).
mod autostart {
    use tauri::AppHandle;
    use tauri_plugin_autostart::ManagerExt;

    pub fn enabled(app: &AppHandle) -> bool {
        #[cfg(windows)]
        if task::elevated() {
            return task::exists();
        }
        app.autolaunch().is_enabled().unwrap_or(false)
    }

    pub fn set(app: &AppHandle, on: bool) {
        #[cfg(windows)]
        if task::elevated() {
            if on {
                task::create();
            } else {
                task::delete();
            }
            let _ = app.autolaunch().disable(); // a Run entry would only fail at login
            return;
        }
        let _ = if on { app.autolaunch().enable() } else { app.autolaunch().disable() };
    }

    /// elevated now but autostart was set up by an earlier, non-elevated run: move it to the logon task
    pub fn migrate(app: &AppHandle) {
        #[cfg(windows)]
        if task::elevated() && app.autolaunch().is_enabled().unwrap_or(false) {
            set(app, true);
        }
        let _ = app;
    }

    #[cfg(windows)]
    mod task {
        use std::os::windows::process::CommandExt;
        use std::process::Command;
        const NAME: &str = "KeyZoo";
        const NO_WINDOW: u32 = 0x0800_0000;

        pub fn elevated() -> bool {
            unsafe { windows_sys::Win32::UI::Shell::IsUserAnAdmin() != 0 }
        }
        fn schtasks(args: &[&str]) -> bool {
            Command::new("schtasks").args(args).creation_flags(NO_WINDOW).output().map(|o| o.status.success()).unwrap_or(false)
        }
        pub fn exists() -> bool {
            schtasks(&["/Query", "/TN", NAME])
        }
        pub fn delete() {
            schtasks(&["/Delete", "/TN", NAME, "/F"]);
        }
        /// logon task for this user, highest privileges, no time limit, also on battery
        pub fn create() -> bool {
            let Ok(exe) = std::env::current_exe() else { return false };
            let esc = |s: &str| s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;");
            let user = format!(
                "{}\\{}",
                std::env::var("USERDOMAIN").unwrap_or_default(),
                std::env::var("USERNAME").unwrap_or_default()
            );
            let xml = format!(
                r#"<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>KeyZoo – thú cưng gõ phím</Description></RegistrationInfo>
  <Triggers><LogonTrigger><Enabled>true</Enabled><UserId>{user}</UserId><Delay>PT5S</Delay></LogonTrigger></Triggers>
  <Principals><Principal id="Author"><UserId>{user}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>HighestAvailable</RunLevel></Principal></Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <Enabled>true</Enabled>
  </Settings>
  <Actions Context="Author"><Exec><Command>{exe}</Command></Exec></Actions>
</Task>"#,
                user = esc(&user),
                exe = esc(&exe.to_string_lossy())
            );
            // schtasks wants the XML file in UTF-16 with a byte order mark
            let path = std::env::temp_dir().join("keyzoo-task.xml");
            let mut bytes = vec![0xFF, 0xFE];
            bytes.extend(xml.encode_utf16().flat_map(|u| u.to_le_bytes()));
            if std::fs::write(&path, bytes).is_err() {
                return false;
            }
            let ok = schtasks(&["/Create", "/TN", NAME, "/XML", &path.to_string_lossy(), "/F"]);
            let _ = std::fs::remove_file(&path);
            ok
        }
    }
}

/// Versions before KeyZoo started at login under the name "12 Con Giap". Remove that entry so the old
/// exe does not start next to this one; returns true if it was there (then autostart moves to KeyZoo).
#[cfg(windows)]
fn drop_legacy_autostart() -> bool {
    use windows_sys::Win32::System::Registry::{RegDeleteKeyValueW, HKEY_CURRENT_USER};
    let w = |s: &str| s.encode_utf16().chain(Some(0)).collect::<Vec<u16>>();
    let (key, name) = (w("Software\\Microsoft\\Windows\\CurrentVersion\\Run"), w("12 Con Giap"));
    unsafe { RegDeleteKeyValueW(HKEY_CURRENT_USER, key.as_ptr(), name.as_ptr()) == 0 }
}
#[cfg(not(windows))]
fn drop_legacy_autostart() -> bool {
    false
}

fn main() {
    #[cfg(windows)]
    if let Some(pid) = std::env::args().skip_while(|a| a != pointer::GUARD_ARG).nth(1) {
        return pointer::guard(pid.parse().unwrap_or(0));
    }
    // Linux with the nouveau driver (old GeForce cards): WebKitGTK's GPU painting fails there, the pet never shows
    // and the driver can hang the whole desktop (seen on a GeForce 210). Mesa's software OpenGL draws the same
    // picture on the CPU. (Turning WebKit's compositing or DMA-BUF renderer off instead leaves trails on the
    // transparent window.) Other drivers keep the GPU. Set before any thread starts; the user's own value wins.
    #[cfg(target_os = "linux")]
    if lite() && std::env::var_os("LIBGL_ALWAYS_SOFTWARE").is_none() {
        std::env::set_var("LIBGL_ALWAYS_SOFTWARE", "1");
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            if let Some(w) = app.get_webview_window("main").filter(|_| app.get_webview_window("pond").is_none()) {
                let _ = w.show();
            }
        }))
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .invoke_handler(tauri::generate_handler![get_settings, show_menu, show_closet, save_profile, save_reminders, pause_keys, install_update, lite, set_option, get_autostart, try_remind, check_update_now, set_fishing, show_game, show_buddy])
        .on_menu_event(|app, ev| on_menu(app, ev.id().as_ref()))
        .on_window_event(|win, ev| {
            if matches!(win.label(), "settings" | "game") {
                // the pet is always on top; a KeyZoo panel joins it while the user works in it, so the pet never covers it
                if let tauri::WindowEvent::Focused(f) = ev {
                    let keep = win.label() == "settings" && KEEP_SETTINGS_UP.load(std::sync::atomic::Ordering::Relaxed);
                    let _ = win.set_always_on_top(*f || keep);
                }
                if win.label() == "settings" && matches!(ev, tauri::WindowEvent::Destroyed) {
                    KEEP_SETTINGS_UP.store(false, std::sync::atomic::Ordering::Relaxed);
                }
            }
            if win.label() == "pond" {
                if matches!(ev, tauri::WindowEvent::CloseRequested { .. }) {
                    if let Some(main) = win.app_handle().get_webview_window("main") {
                        let _ = main.show();
                        let _ = win.app_handle().emit("fishing-mode", false);
                    }
                    if let Some(st) = win.app_handle().try_state::<AppState>() {
                        st.settings.lock().unwrap().fishing = false;
                        st.save();
                    }
                }
                if let (tauri::WindowEvent::Resized(sz), Ok(sf)) = (ev, win.scale_factor()) {
                    if sz.width > 0 && sz.height > 0 {
                        if let Some(st) = win.app_handle().try_state::<AppState>() {
                            st.settings.lock().unwrap().pond_size = Some((sz.width as f64 / sf, sz.height as f64 / sf));
                            st.save();
                        }
                    }
                }
            }
            if win.label() != "main" {
                return; // the settings window: its key-hook pause is handled by settings_guard()
            }
            // save on every move so the spot survives shutdowns and crashes
            if let tauri::WindowEvent::Moved(p) = ev {
                if let Some(st) = win.app_handle().try_state::<AppState>() {
                    st.settings.lock().unwrap().pos = Some((p.x, p.y));
                    st.save();
                }
            }
        })
        .setup(|app| {
            let preview = matches!(app.config().identifier.as_str(), "vn.congiap.desktoppet.zoo3d" | "vn.congiap.desktoppet.zoo3dqa");
            if !preview { updater::cleanup(); }
            let dir = app.path().app_config_dir()?;
            fs::create_dir_all(&dir)?;
            let path = dir.join("settings.json");
            let first_run = !path.exists();
            let mut settings: Settings = fs::read_to_string(&path)
                .ok()
                .and_then(|t| serde_json::from_str(&t).ok())
                .unwrap_or_default();
            if settings.animal == "thantai" {
                settings.animal = "rua".into();
            }
            if settings.remind.is_old_default() {
                settings.remind = Remind::default(); // untouched reminders move to the new defaults
            }
            if !settings.sound {
                // v1.7.0 and earlier: sound switched off
                settings.sound = true;
                settings.sound_kind = "off".into();
            }

            if preview {
                // The trial uses a separate app data directory and never migrates the installed copy.
                if first_run {
                    settings.animal = "dan".into();
                    settings.pets.insert("gautrucdo".into(), "Quế".into());
                    settings.que_3d = false;
                    settings.fishing = false;
                    settings.asked = true;
                    settings.sound_kind = "off".into();
                    settings.voice = "off".into();
                    settings.pond_size = Some((496.0, 292.0));
                }
            } else if drop_legacy_autostart() || first_run {
                autostart::set(app.handle(), true);
            } else {
                autostart::migrate(app.handle());
            }
            let menu = build_menu(app.handle())?;
            // first run: the settings window opens by itself to say hello
            if first_run { settings.tour_v3 = true; settings.tour_pointer = true; }
            let greet = !std::mem::replace(&mut settings.asked, true) || !settings.tour_v3 || !settings.tour_pointer;

            TrayIconBuilder::with_id("tray")
                .icon(app.default_window_icon().cloned().expect("app icon"))
                .tooltip("KeyZoo")
                .menu(&menu)
                .build(app)?;

            let win = app.get_webview_window("main").expect("main window");
            apply_size(&win, &settings.size, false);
            let _ = win.set_always_on_top(settings.on_top);
            place(&win, settings.pos);
            let _ = win.show();

            let (fishing, cursor_pet) = (settings.fishing, settings.cursor_pet);
            app.manage(AppState { path, settings: Mutex::new(settings), menu });
            app.state::<AppState>().save();
            watch_main_thread(app.handle().clone());
            if fishing {
                // it was out fishing when KeyZoo closed: back to the pond once the pet window is up
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(1500));
                    set_fishing_mode(&handle, true);
                });
            }
            follow_pointer(app.handle().clone());
            if cursor_pet {
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(1500));
                    set_cursor_pet(&handle);
                });
            }
            if preview && std::env::args_os().any(|arg| arg == "--rewards") {
                open_game(app.handle(), true);
            } else if preview && std::env::args_os().any(|arg| arg == "--buddy") {
                open_buddy(app.handle());
            } else if greet || (preview && std::env::args_os().any(|arg| arg == "--closet")) {
                open_settings(app.handle());
            }

            // debug builds only: KEYZOO_TEST_OFF="hook,keep,guard" leaves parts out, to find what breaks Vietnamese typing
            let off = |name: &str| cfg!(debug_assertions) && std::env::var("KEYZOO_TEST_OFF").is_ok_and(|v| v.split(',').any(|x| x == name));
            #[cfg(windows)]
            if !off("hook") {
                key_hook::start(app.handle().clone());
            }
            #[cfg(not(windows))]
            key_poll::start(app.handle().clone());
            // macOS: no Dock icon, like the Windows build has no taskbar button
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if !off("keep") {
                keep_visible(app.handle().clone());
            }
            // debug builds only: put the caret in the name box of the settings window (typing self-test)
            #[cfg(debug_assertions)]
            if std::env::var("KEYZOO_TEST_FOCUS").is_ok() {
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(6));
                    if let Some(w) = handle.get_webview_window("settings") {
                        let _ = w.set_focus();
                        let _ = w.eval("const n=document.getElementById('nm');n.value='';n.focus();");
                    }
                });
            }
            // debug builds only: KEYZOO_TEST_OPTIONS="full=1,size=l" applies options a few seconds after start,
            // off the main thread like a real click in the settings window (self-test for freezes)
            #[cfg(debug_assertions)]
            if let Ok(list) = std::env::var("KEYZOO_TEST_OPTIONS") {
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(5));
                    for kv in list.split(',') {
                        if let Some((k, v)) = kv.split_once('=') {
                            set_option(handle.clone(), k.into(), v.into());
                            std::thread::sleep(std::time::Duration::from_millis(700));
                        }
                    }
                });
            }

            // debug builds only: KEYZOO_TEST_UPDATE="2.0.1" runs the real self-update to that version a few seconds
            // after start (download, checksum, replace this exe, start it again) and writes the outcome next to the exe
            #[cfg(debug_assertions)]
            if let Ok(ver) = std::env::var("KEYZOO_TEST_UPDATE") {
                let handle = app.handle().clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(4));
                    let res = updater::install(&ver);
                    if let Ok(exe) = std::env::current_exe() {
                        let _ = std::fs::write(exe.with_extension("update.log"), format!("{res:?}"));
                    }
                    if res == Ok(true) {
                        handle.exit(0);
                    }
                });
            }

            // look for a new version a minute after start, then every 3 hours; each version is offered once per run
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(60));
                while !preview && !check_update(&handle, false) {
                    std::thread::sleep(std::time::Duration::from_secs(3 * 3600));
                }
            });

            // cursor position relative to the window (CSS px), so the eyes can follow the mouse
            // and the page can let clicks through its transparent parts
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                let mut last = (f64::NAN, f64::NAN);
                loop {
                    std::thread::sleep(std::time::Duration::from_millis(40));
                    let shown = |l: &str| handle.get_webview_window(l).filter(|w| w.is_visible().unwrap_or(false));
                    let Some(w) = shown("pond").or_else(|| shown("main")) else { continue };
                    if let (Ok(c), Ok(p), Ok(sf)) = (handle.cursor_position(), w.outer_position(), w.scale_factor()) {
                        let rel = (((c.x - p.x as f64) / sf).round(), ((c.y - p.y as f64) / sf).round());
                        if rel != last {
                            last = rel;
                            let _ = w.emit("cursor", rel);
                        }
                    }
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running KeyZoo");
}

#[cfg(test)]
mod tests {
    #[test]
    fn pointer_near_the_border_is_on_both_screens() {
        let (small, big) = ((0.0, 0.0, 1920.0, 1080.0, 1.0), (1920.0, -609.0, 3840.0, 2160.0, 2.0));
        assert_eq!(super::on_pet_screen((1900.0, 500.0), small), Some((1900.0, 500.0)));
        assert_eq!(super::on_pet_screen((1900.0, 500.0), big), Some((-10.0, 554.5)));
        assert_eq!(super::on_pet_screen((100.0, 500.0), big), None);
        assert_eq!(super::on_pet_screen((5000.0, 500.0), small), None);
    }

    #[cfg(windows)]
    #[test]
    fn dot_pointer_is_a_whole_cursor_resource() {
        for side in [32, 48] {
            let p = super::pointer::picture(side, [1, 2, 3], 4.6);
            let (n, mid) = (side as usize, side as usize / 2);
            assert_eq!(p.len(), 44 + n * n * 4 + n.div_ceil(32) * 4 * n);
            let at = |x: usize, y: usize| 44 + ((n - 1 - y) * n + x) * 4;
            assert_eq!(p[at(mid, mid)..at(mid, mid) + 4], [3, 2, 1, 255]); // solid at the hotspot
            assert_eq!(p[at(0, 0) + 3], 0); // see-through in the corner
        }
    }

    #[cfg(windows)]
    #[test]
    fn raw_input_modifiers_get_a_side() {
        use super::key_hook::sided_vk;
        assert_eq!(sided_vk(0x10, 0x2A, false), 0xA0); // left Shift
        assert_eq!(sided_vk(0x10, 0x36, false), 0xA1); // right Shift
        assert_eq!(sided_vk(0x11, 0x1D, true), 0xA3); // right Ctrl
        assert_eq!(sided_vk(0x12, 0x38, false), 0xA4); // left Alt
        assert_eq!(sided_vk(0x41, 0x1E, false), 0x41); // A stays A
        assert_eq!(super::vk_code(sided_vk(0x10, 0x36, false)).as_deref(), Some("ShiftRight"));
    }

    #[test]
    fn dq_names_map_to_dom_codes() {
        for (n, c) in [("A", "KeyA"), ("Key7", "Digit7"), ("F12", "F12"), ("Numpad3", "Numpad3"), ("LShift", "ShiftLeft"),
            ("Up", "ArrowUp"), ("Dot", "Period"), ("Apostrophe", "Quote"), ("LOption", "AltLeft"), ("Command", "MetaLeft"), ("Enter", "Enter")] {
            assert_eq!(super::dq_code(n).as_deref(), Some(c), "{n}");
        }
        for n in ["", "Fn", "Key", "VolumeUp", "AB", "F99x"] {
            assert_eq!(super::dq_code(n), None, "{n}");
        }
    }
}
