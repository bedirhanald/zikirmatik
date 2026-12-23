mod tray;

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Manager, State, WindowEvent};

pub struct AppBehaviorState {
    pub close_to_tray: AtomicBool,
}

impl Default for AppBehaviorState {
    fn default() -> Self {
        Self {
            close_to_tray: AtomicBool::new(true),
        }
    }
}

#[tauri::command]
fn set_close_to_tray(state: State<'_, AppBehaviorState>, enabled: bool) {
    state.close_to_tray.store(enabled, Ordering::Relaxed);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(tray::TrayMenuState::default())
        .manage(AppBehaviorState::default())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![
            tray::set_tray_labels,
            set_close_to_tray
        ])
        .setup(|app| {
            tray::create_tray(app.handle())?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let state = window.state::<AppBehaviorState>();
                if state.close_to_tray.load(Ordering::Relaxed) {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("Zikirmatik uygulaması başlatılırken bir hata oluştu");
}
