use std::sync::Mutex;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Runtime, State, Wry,
};

const MENU_TOGGLE_ID: &str = "toggle_visibility";
const MENU_QUIT_ID: &str = "quit";

pub struct TrayMenuState {
    toggle_item: Mutex<Option<MenuItem<Wry>>>,
    quit_item: Mutex<Option<MenuItem<Wry>>>,
}

impl Default for TrayMenuState {
    fn default() -> Self {
        Self {
            toggle_item: Mutex::new(None),
            quit_item: Mutex::new(None),
        }
    }
}

#[tauri::command]
pub fn set_tray_labels(
    state: State<'_, TrayMenuState>,
    toggle_label: String,
    quit_label: String,
) -> Result<(), String> {
    if let Ok(guard) = state.toggle_item.lock() {
        if let Some(item) = guard.as_ref() {
            item.set_text(&toggle_label).map_err(|e| e.to_string())?;
        }
    }
    if let Ok(guard) = state.quit_item.lock() {
        if let Some(item) = guard.as_ref() {
            item.set_text(&quit_label).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

fn show_and_focus_main<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn toggle_main_visibility<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let is_visible = window.is_visible().unwrap_or(false);
        let is_minimized = window.is_minimized().unwrap_or(false);

        if is_visible && !is_minimized {
            let _ = window.hide();
        } else {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

pub fn create_tray(app: &AppHandle<Wry>) -> tauri::Result<()> {
    let toggle_item = MenuItem::with_id(app, MENU_TOGGLE_ID, "Göster / Gizle", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, MENU_QUIT_ID, "Çıkış", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&toggle_item, &quit_item])?;

    let state = app.state::<TrayMenuState>();
    if let Ok(mut guard) = state.toggle_item.lock() {
        *guard = Some(toggle_item);
    }
    if let Ok(mut guard) = state.quit_item.lock() {
        *guard = Some(quit_item);
    }

    let mut builder = TrayIconBuilder::with_id("main-tray")
        .menu(&menu)
        .tooltip("Zikirmatik")
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            MENU_TOGGLE_ID => {
                toggle_main_visibility(app);
            }
            MENU_QUIT_ID => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_and_focus_main(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon().cloned() {
        builder = builder.icon(icon);
    }

    builder.build(app)?;
    Ok(())
}
