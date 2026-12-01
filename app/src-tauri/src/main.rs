// KeyZoo: transparent always-on-top desktop pet that types along with the user.
// The Rust side owns the window, the tray/right-click menu, saved settings and the global
// keyboard hook. Key presses are forwarded to the page only as a key *position* code
// (e.g. "KeyA", "Enter"); nothing typed is stored or sent anywhere.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::{collections::HashMap, fs, path::PathBuf, sync::Mutex};
use tauri::{
    menu::{CheckMenuItem, CheckMenuItemBuilder, Menu, MenuBuilder, MenuItem, MenuItemBuilder, SubmenuBuilder},
    tray::TrayIconBuilder,
    AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, State, WebviewWindow, Wry,
};
use tauri_plugin_autostart::MacosLauncher;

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
    // not zodiac: shown after a separator
    ("panda", "Gấu trúc"),
    ("capy", "Capybara"),
    ("tho", "Thỏ"),
    ("cao", "Cáo"),
    ("canhcut", "Chim cánh cụt"),
    ("ech", "Ếch"),
    ("thantai", "Mèo thần tài"),
];
const ZODIAC: usize = 12;
/// key sound packs: "kb" = recorded mechanical clicks, the others are generated in the page
const SOUNDS: [(&str, &str); 7] = [
    ("kb", "Bàn phím cơ (cóc cóc)"),
    ("oo", "Ớ ớ"),
    ("whip", "Quất roi (chát!)"),
    ("boing", "Boing boing"),
    ("pop", "Bong bóng (póc)"),
    ("meo", "Meo meo"),
    ("off", "Tắt tiếng"),
];
const KEYBOARDS: [(&str, &str); 2] = [("65", "65% (gọn)"), ("108", "108 phím (đầy đủ)")];
const SIZES: [(&str, &str, f64); 3] = [("s", "Nhỏ", 0.7), ("m", "Vừa", 1.0), ("l", "Lớn", 1.35)];
const BASE_W: f64 = 300.0;
const BASE_H: f64 = 360.0; // 272 for the pet + room above it for the speech bubble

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
}
impl Default for Remind {
    fn default() -> Self {
        Self { water: 60, stand: 0, eyes: 0, custom: 0, text: String::new(), work_end: "17:30".into() }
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
    /// synthesised troll sounds (whip on double-click, "ớ ớ", boing)
    troll: bool,
    /// the user's name, how the pet calls them (anh / chị / sếp / 3by / anything typed) and itself ("" = automatic)
    name: String,
    call: String,
    selfcall: String,
    /// keyboard kind ("65" compact or "108" full size) and whether it is turned to face the animal
    kb_layout: String,
    flip: bool,
    /// reminder intervals in minutes (0 = off)
    remind: Remind,
    /// keyboard accent and collar colours, "#rrggbb" or "" for the animal's own
    kb: String,
    collar: String,
    /// pet name per animal id, shown on the collar tag
    pets: HashMap<String, String>,
    /// the "get to know you" card was shown once
    asked: bool,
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
            troll: true,
            name: String::new(),
            call: "bạn".into(),
            selfcall: String::new(),
            kb_layout: "65".into(),
            flip: false,
            remind: Remind::default(),
            kb: String::new(),
            collar: String::new(),
            pets: HashMap::new(),
            asked: false,
        }
    }
}

struct MenuParts {
    menu: Menu<Wry>,
    animals: Vec<CheckMenuItem<Wry>>,
    sizes: Vec<CheckMenuItem<Wry>>,
    layouts: Vec<CheckMenuItem<Wry>>,
    top: CheckMenuItem<Wry>,
    flip: CheckMenuItem<Wry>,
    auto: CheckMenuItem<Wry>,
    sounds: Vec<CheckMenuItem<Wry>>,
    popups: CheckMenuItem<Wry>,
    troll: CheckMenuItem<Wry>,
    show: MenuItem<Wry>,
}

struct AppState {
    path: PathBuf,
    settings: Mutex<Settings>,
    menu: Mutex<Option<MenuParts>>,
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
    state: State<AppState>,
) {
    let colour = |c: &str| c.is_empty() || (c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|h| h.is_ascii_hexdigit()));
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
            s.pets.insert(animal, pet);
        }
    }
    s.asked = true;
    drop(s);
    state.save();
}

/// the settings card is open (true) or closed (false): see key_hook::pause
#[tauri::command]
fn pause_keys(pause: bool) {
    #[cfg(windows)]
    key_hook::pause(pause);
    let _ = pause;
}

/// save the reminder card: minutes per reminder (capped at 8 hours) and the custom text
#[tauri::command]
#[allow(clippy::too_many_arguments)]
fn save_reminders(water: u32, stand: u32, eyes: u32, custom: u32, text: String, work_end: String, state: State<AppState>) {
    let m = |v: u32| v.min(480);
    let text: String = text.trim().chars().filter(|c| !c.is_control()).take(60).collect();
    // "HH:MM" with a real hour and minute, anything else = off
    let ok = |t: &str| {
        let (h, mm) = t.split_once(':').unwrap_or(("x", "x"));
        h.len() == 2 && mm.len() == 2 && h.parse::<u8>().is_ok_and(|h| h < 24) && mm.parse::<u8>().is_ok_and(|m| m < 60)
    };
    let work_end = if ok(&work_end) { work_end } else { String::new() };
    state.settings.lock().unwrap().remind = Remind { water: m(water), stand: m(stand), eyes: m(eyes), custom: m(custom), text, work_end };
    state.save();
}

#[tauri::command]
fn show_menu(window: WebviewWindow, state: State<AppState>) {
    // clone and release the lock first: the popup runs a modal loop that dispatches menu events
    let menu = state.menu.lock().unwrap().as_ref().map(|p| p.menu.clone());
    if let Some(menu) = menu {
        let _ = window.popup_menu(&menu);
    }
}

fn apply_size(win: &WebviewWindow, size: &str) {
    let k = SIZES.iter().find(|s| s.0 == size).map(|s| s.2).unwrap_or(1.0);
    let _ = win.set_size(LogicalSize::new(BASE_W * k, BASE_H * k));
}

/// restore the saved position if it is still on a connected monitor, else bottom-right
fn place(win: &WebviewWindow, pos: Option<(i32, i32)>) {
    if let (Some((x, y)), Ok(mons)) = (pos, win.available_monitors()) {
        let on_screen = mons.iter().any(|m| {
            let (p, s) = (m.position(), m.size());
            x + 40 >= p.x && y + 40 >= p.y && x + 40 <= p.x + s.width as i32 && y + 40 <= p.y + s.height as i32
        });
        if on_screen {
            let _ = win.set_position(PhysicalPosition::new(x, y));
            return;
        }
    }
    place_bottom_right(win);
}

fn place_bottom_right(win: &WebviewWindow) {
    if let (Ok(Some(m)), Ok(sz)) = (win.current_monitor(), win.outer_size()) {
        let (mp, ms, sf) = (m.position(), m.size(), m.scale_factor());
        let x = mp.x + ms.width as i32 - sz.width as i32 - (24.0 * sf) as i32;
        let y = mp.y + ms.height as i32 - sz.height as i32 - (56.0 * sf) as i32; // clear the taskbar
        let _ = win.set_position(PhysicalPosition::new(x, y));
    }
}

fn build_menu(app: &AppHandle, s: &Settings, autostart: bool) -> tauri::Result<MenuParts> {
    let animals: Vec<CheckMenuItem<Wry>> = ANIMALS
        .iter()
        .map(|(id, name)| CheckMenuItemBuilder::with_id(format!("a:{id}"), *name).checked(*id == s.animal).build(app))
        .collect::<Result<_, _>>()?;
    let sizes: Vec<CheckMenuItem<Wry>> = SIZES
        .iter()
        .map(|(id, name, _)| CheckMenuItemBuilder::with_id(format!("s:{id}"), *name).checked(*id == s.size).build(app))
        .collect::<Result<_, _>>()?;
    let mut animal_menu = SubmenuBuilder::new(app, "Chọn con vật");
    for (n, i) in animals.iter().enumerate() {
        if n == ZODIAC {
            animal_menu = animal_menu.separator();
        }
        animal_menu = animal_menu.item(i);
    }
    let mut size_menu = SubmenuBuilder::new(app, "Kích thước");
    for i in &sizes {
        size_menu = size_menu.item(i);
    }
    let top = CheckMenuItemBuilder::with_id("top", "Luôn nằm trên cùng").checked(s.on_top).build(app)?;
    let auto = CheckMenuItemBuilder::with_id("auto", "Mở cùng Windows").checked(autostart).build(app)?;
    let sounds: Vec<CheckMenuItem<Wry>> = SOUNDS
        .iter()
        .map(|(id, name)| CheckMenuItemBuilder::with_id(format!("snd:{id}"), *name).checked(*id == s.sound_kind).build(app))
        .collect::<Result<_, _>>()?;
    let mut sound_menu = SubmenuBuilder::new(app, "Tiếng gõ phím");
    for i in &sounds {
        sound_menu = sound_menu.item(i);
    }
    let sound_menu = sound_menu.build()?;
    let popups = CheckMenuItemBuilder::with_id("popups", "Hiện chữ khi gõ").checked(s.popups).build(app)?;
    let troll = CheckMenuItemBuilder::with_id("troll", "Tiếng troll (bấm đúp để quất roi)").checked(s.troll).build(app)?;
    let profile = MenuItemBuilder::with_id("profile", "Đặt Tên - Màu Sắc…").build(app)?;
    let remind = MenuItemBuilder::with_id("remind", "Nhắc nhở…").build(app)?;
    let flip = CheckMenuItemBuilder::with_id("flip", "Quay về phía thú cưng").checked(s.flip).build(app)?;
    let layouts: Vec<CheckMenuItem<Wry>> = KEYBOARDS
        .iter()
        .map(|(id, name)| CheckMenuItemBuilder::with_id(format!("kb:{id}"), *name).checked(*id == s.kb_layout).build(app))
        .collect::<Result<_, _>>()?;
    let mut kb_menu = SubmenuBuilder::new(app, "Bàn phím");
    for i in &layouts {
        kb_menu = kb_menu.item(i);
    }
    let kb_menu = kb_menu.separator().item(&flip).build()?;
    let show = MenuItemBuilder::with_id("toggle", "Ẩn thú cưng").build(app)?;
    let quit = MenuItemBuilder::with_id("quit", "Thoát").build(app)?;
    let menu = MenuBuilder::new(app)
        .item(&animal_menu.build()?)
        .item(&size_menu.build()?)
        .item(&kb_menu)
        .item(&profile)
        .item(&remind)
        .separator()
        .item(&sound_menu)
        .item(&popups)
        .item(&troll)
        .item(&top)
        .item(&auto)
        .separator()
        .item(&show)
        .item(&quit)
        .build()?;
    Ok(MenuParts { menu, animals, sizes, layouts, top, flip, auto, sounds, popups, troll, show })
}

fn on_menu(app: &AppHandle, id: &str) {
    let st = app.state::<AppState>();
    let Some(win) = app.get_webview_window("main") else { return };
    let parts = st.menu.lock().unwrap();
    let Some(p) = parts.as_ref() else { return };

    if let Some(a) = id.strip_prefix("a:") {
        st.settings.lock().unwrap().animal = a.to_string();
        for (item, (id, _)) in p.animals.iter().zip(ANIMALS) {
            let _ = item.set_checked(*id == a);
        }
        let _ = win.emit("animal", a);
        let _ = win.show();
    } else if let Some(k) = id.strip_prefix("snd:") {
        st.settings.lock().unwrap().sound_kind = k.to_string();
        for (item, (id, _)) in p.sounds.iter().zip(SOUNDS) {
            let _ = item.set_checked(id == k);
        }
        let _ = win.emit("soundkind", k);
    } else if let Some(kb) = id.strip_prefix("kb:") {
        st.settings.lock().unwrap().kb_layout = kb.to_string();
        for (item, (k, _)) in p.layouts.iter().zip(KEYBOARDS) {
            let _ = item.set_checked(k == kb);
        }
        let _ = win.emit("layout", kb);
    } else if let Some(sz) = id.strip_prefix("s:") {
        st.settings.lock().unwrap().size = sz.to_string();
        for (i, item) in p.sizes.iter().enumerate() {
            let _ = item.set_checked(SIZES[i].0 == sz);
        }
        apply_size(&win, sz);
    } else {
        match id {
            "top" => {
                let mut s = st.settings.lock().unwrap();
                s.on_top = !s.on_top;
                let _ = p.top.set_checked(s.on_top);
                let _ = win.set_always_on_top(s.on_top);
            }
            "troll" => {
                let mut s = st.settings.lock().unwrap();
                s.troll = !s.troll;
                let _ = p.troll.set_checked(s.troll);
                let _ = win.emit("troll", s.troll);
            }
            "popups" => {
                let mut s = st.settings.lock().unwrap();
                s.popups = !s.popups;
                let _ = p.popups.set_checked(s.popups);
                let _ = win.emit("popups", s.popups);
            }
            "auto" => {
                let on = autostart::enabled(app);
                autostart::set(app, !on);
                let _ = p.auto.set_checked(autostart::enabled(app));
            }
            "profile" | "remind" => {
                let _ = win.show();
                let _ = win.set_focus();
                let _ = win.emit(id, ());
            }
            "flip" => {
                let mut s = st.settings.lock().unwrap();
                s.flip = !s.flip;
                let _ = p.flip.set_checked(s.flip);
                let _ = win.emit("flip", s.flip);
            }
            "toggle" => {
                let visible = win.is_visible().unwrap_or(true);
                let _ = if visible { win.hide() } else { win.show() };
                let _ = p.show.set_text(if visible { "Hiện thú cưng" } else { "Ẩn thú cưng" });
            }
            "quit" => {
                drop(parts);
                st.save();
                app.exit(0);
                return;
            }
            _ => {}
        }
    }
    drop(parts);
    st.save();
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
            let dev = loop {
                if let Some(d) = DeviceState::checked_new() {
                    break d;
                }
                std::thread::sleep(Duration::from_secs(3));
            };
            let (mut keys, mut held) = (Vec::new(), false);
            loop {
                std::thread::sleep(Duration::from_millis(12));
                let now = dev.get_keys();
                for k in now.iter().filter(|k| !keys.contains(*k)) {
                    if let Some(c) = super::dq_code(&format!("{k:?}")) {
                        let _ = app.emit("key", c);
                    }
                }
                keys = now;
                // button_pressed[1] = left, [2] = right
                let down = dev.get_mouse().button_pressed.iter().skip(1).take(2).any(|b| *b);
                if down && !held {
                    let _ = app.emit("click", ());
                }
                held = down;
            }
        });
    }
}

/// Low-level keyboard + mouse hooks. Mouse: only button presses are forwarded ("click").
/// Keyboard: only real key presses count: keys injected by software
/// (UniKey/EVKey rewriting Vietnamese text with Backspace + Unicode packets, macros,
/// on-screen keyboards) are skipped, and holding a key down counts once.
#[cfg(windows)]
mod key_hook {
    use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
    use std::sync::{mpsc, OnceLock};
    use tauri::{AppHandle, Emitter};
    use windows_sys::Win32::Foundation::{LPARAM, LRESULT, WPARAM};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        CallNextHookEx, GetMessageW, PeekMessageW, PostThreadMessageW, PM_NOREMOVE, SetWindowsHookExW, UnhookWindowsHookEx, KBDLLHOOKSTRUCT,
        LLKHF_INJECTED, LLMHF_INJECTED, MSG, MSLLHOOKSTRUCT, WH_KEYBOARD_LL, WH_MOUSE_LL, WM_APP, WM_KEYDOWN, WM_KEYUP,
        WM_LBUTTONDOWN, WM_RBUTTONDOWN, WM_SYSKEYDOWN, WM_SYSKEYUP,
    };
    use windows_sys::Win32::System::Threading::GetCurrentThreadId;

    /// While our own window takes text (the settings card), the keyboard hook must be removed: with it installed in
    /// the focused process, UniKey/EVKey stop adding Vietnamese accents there (found by testing, see main.js openSetup).
    const PAUSE: u32 = WM_APP + 1;
    const RESUME: u32 = WM_APP + 2;
    static THREAD: AtomicU32 = AtomicU32::new(0);
    /// wanted state, read by the hook thread when it starts: the page can ask for a pause (first-run card)
    /// before that thread is running, and such a request must not be lost
    static PAUSED: AtomicBool = AtomicBool::new(false);
    pub fn pause(on: bool) {
        PAUSED.store(on, Ordering::SeqCst);
        let t = THREAD.load(Ordering::SeqCst);
        if t != 0 {
            unsafe { PostThreadMessageW(t, if on { PAUSE } else { RESUME }, 0, 0) };
        }
    }

    /// Hook callbacks only queue the event and return: Windows runs every low-level hook (UniKey's too) in a
    /// chain while the key waits, and emitting to the page from inside the callback broke Vietnamese typing
    /// in our own window. Some(code) = key, None = mouse click.
    static QUEUE: OnceLock<mpsc::Sender<Option<String>>> = OnceLock::new();
    static DOWN: [AtomicBool; 256] = [const { AtomicBool::new(false) }; 256];

    unsafe extern "system" fn on_key(code: i32, w: WPARAM, l: LPARAM) -> LRESULT {
        if code >= 0 {
            let k = &*(l as *const KBDLLHOOKSTRUCT);
            let vk = (k.vkCode & 0xFF) as usize;
            let msg = w as u32;
            if k.flags & LLKHF_INJECTED == 0 {
                if msg == WM_KEYDOWN || msg == WM_SYSKEYDOWN {
                    if !DOWN[vk].swap(true, Ordering::Relaxed) {
                        if let (Some(q), Some(c)) = (QUEUE.get(), super::vk_code(k.vkCode)) {
                            let _ = q.send(Some(c));
                        }
                    }
                } else if msg == WM_KEYUP || msg == WM_SYSKEYUP {
                    DOWN[vk].store(false, Ordering::Relaxed);
                }
            }
        }
        CallNextHookEx(std::ptr::null_mut(), code, w, l)
    }

    unsafe extern "system" fn on_mouse(code: i32, w: WPARAM, l: LPARAM) -> LRESULT {
        let msg = w as u32;
        if code >= 0 && (msg == WM_LBUTTONDOWN || msg == WM_RBUTTONDOWN) {
            let m = &*(l as *const MSLLHOOKSTRUCT);
            if m.flags & LLMHF_INJECTED == 0 {
                if let Some(q) = QUEUE.get() {
                    let _ = q.send(None);
                }
            }
        }
        CallNextHookEx(std::ptr::null_mut(), code, w, l)
    }

    pub fn start(app: AppHandle) {
        let (tx, rx) = mpsc::channel::<Option<String>>();
        let _ = QUEUE.set(tx);
        std::thread::spawn(move || {
            for ev in rx {
                let _ = match ev {
                    Some(code) => app.emit("key", code),
                    None => app.emit("click", ()),
                };
            }
        });
        // the hook lives on its own thread, which must pump messages for Windows to call it
        std::thread::spawn(|| unsafe {
            let mut msg: MSG = std::mem::zeroed();
            PeekMessageW(&mut msg, std::ptr::null_mut(), 0, 0, PM_NOREMOVE); // create the queue before anyone posts to it
            THREAD.store(GetCurrentThreadId(), Ordering::SeqCst);
            let kb_hook = || SetWindowsHookExW(WH_KEYBOARD_LL, Some(on_key), std::ptr::null_mut(), 0);
            let mut kb = if PAUSED.load(Ordering::SeqCst) { std::ptr::null_mut() } else { kb_hook() };
            SetWindowsHookExW(WH_MOUSE_LL, Some(on_mouse), std::ptr::null_mut(), 0);
            while GetMessageW(&mut msg, std::ptr::null_mut(), 0, 0) > 0 {
                // act on the latest wanted state, not on the message order
                let want = PAUSED.load(Ordering::SeqCst);
                if (msg.message == PAUSE || msg.message == RESUME) && want && !kb.is_null() {
                    UnhookWindowsHookEx(kb);
                    kb = std::ptr::null_mut();
                } else if (msg.message == PAUSE || msg.message == RESUME) && !want && kb.is_null() {
                    DOWN.iter().for_each(|d| d.store(false, Ordering::Relaxed)); // key-ups were missed while paused
                    kb = kb_hook();
                }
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
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.show();
            }
        }))
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .invoke_handler(tauri::generate_handler![get_settings, show_menu, save_profile, save_reminders, pause_keys])
        .on_menu_event(|app, ev| on_menu(app, ev.id().as_ref()))
        .on_window_event(|win, ev| {
            // save on every move so the spot survives shutdowns and crashes
            if let tauri::WindowEvent::Moved(p) = ev {
                if let Some(st) = win.app_handle().try_state::<AppState>() {
                    st.settings.lock().unwrap().pos = Some((p.x, p.y));
                    st.save();
                }
            }
        })
        .setup(|app| {
            let dir = app.path().app_config_dir()?;
            fs::create_dir_all(&dir)?;
            let path = dir.join("settings.json");
            let first_run = !path.exists();
            let mut settings: Settings = fs::read_to_string(&path)
                .ok()
                .and_then(|t| serde_json::from_str(&t).ok())
                .unwrap_or_default();
            if !settings.sound {
                // v1.7.0 and earlier: sound switched off
                settings.sound = true;
                settings.sound_kind = "off".into();
            }

            if drop_legacy_autostart() || first_run {
                autostart::set(app.handle(), true);
            } else {
                autostart::migrate(app.handle());
            }
            let autostart = autostart::enabled(app.handle());
            let parts = build_menu(app.handle(), &settings, autostart)?;

            TrayIconBuilder::with_id("tray")
                .icon(app.default_window_icon().cloned().expect("app icon"))
                .tooltip("KeyZoo")
                .menu(&parts.menu)
                .build(app)?;

            let win = app.get_webview_window("main").expect("main window");
            apply_size(&win, &settings.size);
            let _ = win.set_always_on_top(settings.on_top);
            place(&win, settings.pos);
            let _ = win.show();

            app.manage(AppState { path, settings: Mutex::new(settings), menu: Mutex::new(Some(parts)) });
            app.state::<AppState>().save();

            #[cfg(windows)]
            key_hook::start(app.handle().clone());
            #[cfg(not(windows))]
            key_poll::start(app.handle().clone());
            // macOS: no Dock icon, like the Windows build has no taskbar button
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            // cursor position relative to the window (CSS px), so the eyes can follow the mouse
            // and the page can let clicks through its transparent parts
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                let mut last = (f64::NAN, f64::NAN);
                loop {
                    std::thread::sleep(std::time::Duration::from_millis(40));
                    let Some(w) = handle.get_webview_window("main") else { continue };
                    if !w.is_visible().unwrap_or(false) {
                        continue;
                    }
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
